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
  const track = document.querySelector<HTMLElement>('[data-rail-track]');
  if (!rail || !track) return;

  const prev = document.querySelector<HTMLButtonElement>('[data-rail-prev]');
  const next = document.querySelector<HTMLButtonElement>('[data-rail-next]');
  const wrap = document.querySelector<HTMLElement>('[data-rail-wrap]');
  const cards = Array.from(track.children) as HTMLElement[];

  const STIFFNESS = 260;
  const DAMPING = 18;
  const SWIPE_DISTANCE = 40;
  const SWIPE_VELOCITY = 500;
  const EDGE_RESISTANCE = 0.35;

  let index = 0;
  let position = 0;
  let velocity = 0;
  let target = 0;
  let frame = 0;
  let last = 0;
  let renderQueued = false;
  let viewportWidth = 0;

  let dragging = false;
  let moved = false;
  let axis: 'x' | 'y' | null = null;
  let startX = 0;
  let startY = 0;
  let startPosition = 0;
  let lastX = 0;
  let lastTime = 0;
  let dragVelocity = 0;
  let suppressClick = false;

  const perView = (): number => (window.matchMedia('(min-width: 768px)').matches ? 3 : 1);
  const maxIndex = (): number => Math.max(0, cards.length - perView());
  const stepSize = (): number => {
    const first = cards[0];
    const second = cards[1];
    return first && second ? second.offsetLeft - first.offsetLeft : 0;
  };
  const positionFor = (i: number): number => -i * stepSize();

  const render = (): void => {
    track.style.transform = `translate3d(${position}px, 0, 0)`;
  };

  const queueRender = (): void => {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(() => {
      renderQueued = false;
      render();
    });
  };

  const syncControls = (): void => {
    wrap?.toggleAttribute('data-can-start', index > 0);
    wrap?.toggleAttribute('data-can-end', index < maxIndex());
    if (prev) prev.disabled = index <= 0;
    if (next) next.disabled = index >= maxIndex();
  };

  const stop = (): void => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  };

  const settle = (now: number): void => {
    const dt = Math.min(1 / 30, Math.max(0, (now - last) / 1000));
    last = now;
    const substeps = 4;
    const h = dt / substeps;
    for (let i = 0; i < substeps; i += 1) {
      velocity += (-STIFFNESS * (position - target) - DAMPING * velocity) * h;
      position += velocity * h;
    }
    render();
    if (Math.abs(position - target) < 0.1 && Math.abs(velocity) < 0.1) {
      position = target;
      velocity = 0;
      render();
      frame = 0;
      return;
    }
    frame = requestAnimationFrame(settle);
  };

  const springTo = (nextIndex: number, initialVelocity = 0): void => {
    index = Math.min(maxIndex(), Math.max(0, nextIndex));
    target = positionFor(index);
    syncControls();
    if (reduceMotion.matches) {
      stop();
      position = target;
      velocity = 0;
      render();
      return;
    }
    velocity = initialVelocity;
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(settle);
    }
  };

  rail.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    stop();
    dragging = true;
    moved = false;
    axis = null;
    suppressClick = false;
    startX = event.clientX;
    startY = event.clientY;
    lastX = event.clientX;
    startPosition = position;
    lastTime = event.timeStamp;
    dragVelocity = 0;
  });

  rail.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (!axis) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (axis === 'y') {
        dragging = false;
        return;
      }
      rail.setPointerCapture(event.pointerId);
      rail.classList.add('is-dragging');
    }
    moved = true;
    const min = positionFor(maxIndex());
    let raw = startPosition + dx;
    if (raw > 0) raw *= EDGE_RESISTANCE;
    else if (raw < min) raw = min + (raw - min) * EDGE_RESISTANCE;
    position = raw;
    const elapsed = Math.max(1, event.timeStamp - lastTime);
    dragVelocity = ((event.clientX - lastX) / elapsed) * 1000;
    lastX = event.clientX;
    lastTime = event.timeStamp;
    queueRender();
  });

  const release = (event: PointerEvent, cancelled: boolean): void => {
    if (!dragging) return;
    dragging = false;
    rail.classList.remove('is-dragging');
    if (!moved || axis !== 'x') {
      springTo(index);
      return;
    }
    suppressClick = true;
    if (cancelled) {
      springTo(index);
      return;
    }
    const dx = event.clientX - startX;
    let nextIndex = index;
    if (dx < -SWIPE_DISTANCE || dragVelocity < -SWIPE_VELOCITY) nextIndex = index + 1;
    else if (dx > SWIPE_DISTANCE || dragVelocity > SWIPE_VELOCITY) nextIndex = index - 1;
    springTo(nextIndex, dragVelocity);
  };

  rail.addEventListener('pointerup', (event) => release(event, false));
  rail.addEventListener('pointercancel', (event) => release(event, true));
  rail.addEventListener(
    'click',
    (event) => {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    },
    true,
  );

  rail.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      springTo(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      springTo(index + 1);
    }
  });

  prev?.addEventListener('click', () => springTo(index - 1));
  next?.addEventListener('click', () => springTo(index + 1));

  const onLayout = (): void => {
    stop();
    index = Math.min(maxIndex(), index);
    target = positionFor(index);
    position = target;
    velocity = 0;
    render();
    syncControls();
  };

  window.addEventListener('resize', () => {
    if (window.innerWidth === viewportWidth) return;
    viewportWidth = window.innerWidth;
    onLayout();
  });

  viewportWidth = window.innerWidth;
  onLayout();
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
