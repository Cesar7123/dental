// Interacciones mínimas en TypeScript vanilla. Sin librerías de animación.
// Regla: los transforms se escriben solo dentro de requestAnimationFrame. Los eventos
// (pointermove, scroll) únicamente actualizan objetivos o programan un frame.

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const desktop = window.matchMedia('(min-width: 960px)');

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

function initTopbar(): void {
  const topbar = document.querySelector<HTMLElement>('[data-topbar]');
  if (!topbar) return;

  let frame = 0;
  const update = (): void => {
    frame = 0;
    topbar.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  const schedule = (): void => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  update();
}

function initMenu(): void {
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  const label = document.querySelector<HTMLElement>('[data-menu-label]');
  if (!toggle || !nav) return;

  const setOpen = (open: boolean): void => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Cerrar' : 'Menú';
  };

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  nav.querySelectorAll<HTMLAnchorElement>('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !nav.classList.contains('is-open')) return;
    setOpen(false);
    toggle.focus();
  });

  desktop.addEventListener('change', (event: MediaQueryListEvent) => {
    if (event.matches) setOpen(false);
  });
}

function initMobileCta(): void {
  const cta = document.querySelector<HTMLElement>('[data-mobile-cta]');
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const endTargets = [
    document.querySelector<HTMLElement>('[data-contact]'),
    document.querySelector<HTMLElement>('[data-footer]'),
  ].filter((target): target is HTMLElement => target !== null);

  if (!cta || !hero || !('IntersectionObserver' in window)) return;

  let heroHidden = false;
  const endVisible = new Set<Element>();
  const update = (): void => {
    const visible = heroHidden && endVisible.size === 0;
    cta.classList.toggle('is-visible', visible);
    document.body.classList.toggle('has-mobile-cta', visible);
  };

  new IntersectionObserver((entries) => {
    for (const entry of entries) heroHidden = !entry.isIntersecting;
    update();
  }).observe(hero);

  const endObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) endVisible.add(entry.target);
      else endVisible.delete(entry.target);
    }
    update();
  });
  endTargets.forEach((target) => endObserver.observe(target));
}

function initReveals(): void {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (items.length === 0) return;

  const reveal = (element: Element): void => element.classList.add('is-in');

  if (!('IntersectionObserver' in window)) {
    items.forEach(reveal);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        reveal(entry.target);
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
  );
  items.forEach((item) => observer.observe(item));

  // Red de seguridad: nada puede quedarse invisible (impresión, capturas, observador bloqueado).
  const revealAll = (): void => items.forEach(reveal);
  window.addEventListener('beforeprint', revealAll);
  window.setTimeout(revealAll, 6000);
}

function initWordFill(): void {
  const host = document.querySelector<HTMLElement>('[data-fill]');
  if (!host || reduceMotion.matches) return;

  const words = Array.from(host.querySelectorAll<HTMLElement>('.fill-word'));
  const count = words.length;
  let frame = 0;
  let lastProgress = -1;

  const update = (): void => {
    frame = 0;
    const vh = window.innerHeight;
    const rect = host.getBoundingClientRect();
    const start = vh * 0.85;
    const travel = rect.height + vh * 0.55;
    const progress = clamp((start - rect.top) / travel, 0, 1);
    if (Math.abs(progress - lastProgress) < 0.001) return;
    lastProgress = progress;

    const scaled = progress * (count + 2);
    words.forEach((word, index) => {
      const lit = clamp(scaled - index, 0, 1);
      word.style.setProperty('--fill', (0.25 + 0.75 * lit).toFixed(3));
    });
  };
  const schedule = (): void => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  update();
}

function initRail(): void {
  const rail = document.querySelector<HTMLElement>('[data-rail]');
  if (!rail) return;

  const pause = document.querySelector<HTMLButtonElement>('[data-rail-pause]');
  const pauseLabel = document.querySelector<HTMLElement>('[data-rail-pause-label]');
  const prev = document.querySelector<HTMLButtonElement>('[data-rail-prev]');
  const next = document.querySelector<HTMLButtonElement>('[data-rail-next]');

  const SPEED = 26;
  const END_HOLD_MS = 1600;
  const RESUME_MS = 1800;

  let userPaused = false;
  let hovered = false;
  let focused = false;
  let interacting = false;
  let inView = true;
  let velocity = 0;
  let endHoldUntil = 0;
  let resumeTimer = 0;
  let frame = 0;
  let last = 0;

  const setUserPaused = (paused: boolean): void => {
    userPaused = paused;
    if (pause) pause.setAttribute('aria-pressed', String(paused));
    if (pauseLabel) pauseLabel.textContent = paused ? 'Reanudar' : 'Pausar';
    kick();
  };

  const canAutoplay = (): boolean =>
    !reduceMotion.matches && !userPaused && !hovered && !focused && !interacting && inView;

  const maxScroll = (): number => rail.scrollWidth - rail.clientWidth;

  const tick = (now: number): void => {
    frame = 0;
    const dt = Math.min(64, now - last);
    last = now;

    let target = canAutoplay() ? SPEED : 0;
    if (target > 0 && rail.scrollLeft >= maxScroll() - 1) {
      if (endHoldUntil === 0) endHoldUntil = now + END_HOLD_MS;
      if (now < endHoldUntil) {
        target = 0;
      } else {
        rail.scrollLeft = 0;
        endHoldUntil = 0;
      }
    } else if (target > 0) {
      endHoldUntil = 0;
    }

    // Easing exponencial: al pausar desacelera y al reanudar vuelve a velocidad de crucero.
    velocity += (target - velocity) * (1 - Math.exp(-dt / 260));
    if (Math.abs(velocity) > 0.005) {
      rail.scrollLeft = Math.min(maxScroll(), rail.scrollLeft + velocity * (dt / 1000));
    }

    if (canAutoplay() || Math.abs(velocity) > 0.005) {
      frame = requestAnimationFrame(tick);
    }
  };

  const kick = (): void => {
    if (frame) return;
    if (!canAutoplay() && Math.abs(velocity) <= 0.005) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const holdForInteraction = (): void => {
    interacting = true;
    window.clearTimeout(resumeTimer);
  };

  const releaseAfterInteraction = (): void => {
    window.clearTimeout(resumeTimer);
    resumeTimer = window.setTimeout(() => {
      interacting = false;
      kick();
    }, RESUME_MS);
  };

  rail.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') {
      hovered = true;
    }
  });
  rail.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') {
      hovered = false;
      kick();
    }
  });
  rail.addEventListener('pointerdown', holdForInteraction);
  rail.addEventListener('pointerup', releaseAfterInteraction);
  rail.addEventListener('pointercancel', releaseAfterInteraction);
  rail.addEventListener(
    'wheel',
    () => {
      holdForInteraction();
      releaseAfterInteraction();
    },
    { passive: true },
  );

  rail.addEventListener('focusin', () => {
    focused = true;
  });
  rail.addEventListener('focusout', (event: FocusEvent) => {
    focused = rail.contains(event.relatedTarget as Node | null);
    if (!focused) kick();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry?.isIntersecting ?? true;
      kick();
    }).observe(rail);
  }

  const wrap = document.querySelector<HTMLElement>('[data-rail-wrap]');
  let edgeFrame = 0;
  const syncEdges = (): void => {
    edgeFrame = 0;
    if (!wrap) return;
    wrap.toggleAttribute('data-can-start', rail.scrollLeft > 4);
    wrap.toggleAttribute('data-can-end', rail.scrollLeft < maxScroll() - 4);
  };
  const scheduleEdges = (): void => {
    if (!edgeFrame) edgeFrame = requestAnimationFrame(syncEdges);
  };
  rail.addEventListener('scroll', scheduleEdges, { passive: true });
  window.addEventListener('resize', scheduleEdges);
  syncEdges();

  const step = (direction: 1 | -1): void => {
    setUserPaused(true);
    rail.scrollBy({ left: direction * rail.clientWidth * 0.8, behavior: 'smooth' });
  };
  prev?.addEventListener('click', () => step(-1));
  next?.addEventListener('click', () => step(1));

  if (reduceMotion.matches) {
    pause?.setAttribute('hidden', '');
    return;
  }

  pause?.addEventListener('click', () => setUserPaused(!userPaused));
  kick();
}

function initHero(): void {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const slot = document.querySelector<HTMLElement>('[data-hero-slot]');
  if (!hero || !slot) return;

  const bg = hero.querySelector<HTMLElement>('[data-hero-bg]');
  const lensInner = hero.querySelector<HTMLElement>('[data-hero-lens-inner]');
  const frameEl = hero.querySelector<HTMLElement>('[data-hero-frame]');

  // Mide el hueco de la lente en coordenadas del hero: la ventana queda exactamente sobre el fondo.
  const measure = (): void => {
    const heroRect = hero.getBoundingClientRect();
    const slotRect = slot.getBoundingClientRect();
    const top = slotRect.top - heroRect.top;
    const left = slotRect.left - heroRect.left;
    const right = heroRect.width - (left + slotRect.width);
    const bottom = heroRect.height - (top + slotRect.height);

    hero.style.setProperty('--clip-t', `${top.toFixed(2)}px`);
    hero.style.setProperty('--clip-r', `${right.toFixed(2)}px`);
    hero.style.setProperty('--clip-b', `${bottom.toFixed(2)}px`);
    hero.style.setProperty('--clip-l', `${left.toFixed(2)}px`);
    hero.classList.add('is-ready');
  };

  measure();
  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(measure);
    observer.observe(hero);
    observer.observe(slot);
  } else {
    window.addEventListener('resize', measure);
  }
  void document.fonts?.ready.then(measure);

  if (!bg || !lensInner || !frameEl) return;
  if (reduceMotion.matches || !finePointer.matches) return;

  // Profundidad: fondo 18 px a favor del puntero, contenido de la lente 26 px en contra, marco 4 px en contra.
  const BG_DEPTH = 18;
  const LENS_DEPTH = 26;
  const FRAME_DEPTH = 4;
  const EASE = 0.08;

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let frame = 0;
  let heroInView = true;
  let pageVisible = !document.hidden;

  const apply = (): void => {
    bg.style.transform = `translate3d(${(currentX * BG_DEPTH).toFixed(2)}px, ${(currentY * BG_DEPTH).toFixed(2)}px, 0)`;
    lensInner.style.transform = `translate3d(${(-currentX * LENS_DEPTH).toFixed(2)}px, ${(-currentY * LENS_DEPTH).toFixed(2)}px, 0)`;
    frameEl.style.transform = `translate3d(${(-currentX * FRAME_DEPTH).toFixed(2)}px, ${(-currentY * FRAME_DEPTH).toFixed(2)}px, 0)`;
  };

  const loop = (): void => {
    frame = 0;
    currentX += (targetX - currentX) * EASE;
    currentY += (targetY - currentY) * EASE;
    apply();
    if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
      request();
    }
  };

  const request = (): void => {
    if (!frame && heroInView && pageVisible) frame = requestAnimationFrame(loop);
  };

  hero.addEventListener('pointermove', (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    const rect = hero.getBoundingClientRect();
    targetX = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    targetY = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
    request();
  });

  hero.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
    request();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      heroInView = entry?.isIntersecting ?? true;
      if (heroInView) request();
    }).observe(hero);
  }

  document.addEventListener('visibilitychange', () => {
    pageVisible = !document.hidden;
    if (pageVisible) request();
  });
}

function initContactParallax(): void {
  const media = document.querySelector<HTMLElement>('[data-contact-media]');
  const img = media?.querySelector<HTMLElement>('img') ?? null;
  if (!media || !img || reduceMotion.matches || !desktop.matches) return;

  let frame = 0;
  const update = (): void => {
    frame = 0;
    const rect = media.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = clamp(
      (rect.top + rect.height / 2 - vh / 2) / (vh / 2 + rect.height / 2),
      -1,
      1,
    );
    img.style.transform = `translate3d(0, ${(-progress * 22).toFixed(2)}px, 0)`;
  };
  const schedule = (): void => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  update();
}

initTopbar();
initMenu();
initMobileCta();
initReveals();
initWordFill();
initRail();
initHero();
initContactParallax();
