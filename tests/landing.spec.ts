import { expect, test, type Page } from '@playwright/test';

const WIDTHS = [320, 375, 414, 768, 1024, 1440, 1920, 2560];
const WA_PREFIX = 'https://wa.me/526122293799?text=';
const FORBIDDEN_CLAIMS = [
  /desde\s*\$/i,
  /sin dolor/i,
  /garant[ií]a/i,
  /en una sola visita/i,
  /miles de pacientes/i,
  /\bTODO\b/,
];

async function gotoLanding(page: Page): Promise<void> {
  await page.goto('/');
  await page.waitForLoadState('load');
}

test.describe('contenido y SEO', () => {
  test('una sola h1 con el titular de la lente y jerarquía h2', async ({ page }) => {
    await gotoLanding(page);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toContainText('Recupera tu sonrisa');
    await expect(page.locator('h1')).toContainText('con un plan claro');
    expect(await page.locator('h2').count()).toBeGreaterThanOrEqual(5);
  });

  test('título, meta description, idioma y schema Dentist con NAP exacto', async ({ page }) => {
    await gotoLanding(page);
    await expect(page).toHaveTitle(
      'ProperImplan Dental | Implantes y rehabilitación bucal en La Paz, B.C.S.',
    );
    await expect(page.locator('html')).toHaveAttribute('lang', 'es-MX');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /La Paz/);

    const schemaText = await page.locator('script[type="application/ld+json"]').textContent();
    const schema = JSON.parse(schemaText ?? '{}') as Record<string, unknown>;
    expect(schema['@type']).toBe('Dentist');
    expect(schema.name).toBe('ProperImplan Dental');
    expect(schema.telephone).toBe('+52 55 3420 1026');
    expect(schema.email).toBe('properimplan@yahoo.com.mx');
    expect(schema.sameAs).toEqual(['https://www.facebook.com/properimplan/']);
    expect(schema.address).toMatchObject({
      streetAddress: 'Villas del Encanto 234',
      addressLocality: 'La Paz',
      postalCode: '23085',
    });
    expect(schema).not.toHaveProperty('openingHours');
    expect(schema.geo).toMatchObject({
      latitude: 24.10049872839492,
      longitude: -110.33060648807609,
    });
  });

  test('canonical omitido mientras el dominio no esté confirmado', async ({ page }) => {
    await gotoLanding(page);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      /og-image\.jpg$/,
    );
  });

  test('no hay textos TODO ni afirmaciones prohibidas visibles', async ({ page }) => {
    await gotoLanding(page);
    const text = await page.locator('body').innerText();
    for (const pattern of FORBIDDEN_CLAIMS) {
      expect(text, `patrón prohibido: ${pattern}`).not.toMatch(pattern);
    }
  });

  test('todas las imágenes tienen atributo alt', async ({ page }) => {
    await gotoLanding(page);
    const missing = await page.locator('img:not([alt])').count();
    expect(missing).toBe(0);
  });

  test('robots.txt y sitemap generados en el build', async ({ request }) => {
    const robots = await request.get('/robots.txt');
    expect(robots.ok()).toBeTruthy();
    expect(await robots.text()).toContain('Sitemap: https://properimplan.com/sitemap-index.xml');

    const sitemap = await request.get('/sitemap-index.xml');
    expect(sitemap.ok()).toBeTruthy();
  });
});

test.describe('CTA y enlaces de contacto', () => {
  test('todos los enlaces de WhatsApp llevan el número y un mensaje prellenado', async ({
    page,
  }) => {
    await gotoLanding(page);
    const hrefs = await page
      .locator('a[href^="https://wa.me/"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
    expect(hrefs.length).toBeGreaterThan(5);
    for (const href of hrefs) {
      expect(href.startsWith('https://wa.me/526122293799')).toBeTruthy();
      if (href.includes('?')) {
        expect(href.startsWith(WA_PREFIX)).toBeTruthy();
        expect(decodeURIComponent(href.slice(WA_PREFIX.length)).length).toBeGreaterThan(10);
      }
    }
  });

  test('CTA principal de hero y topbar apuntan a WhatsApp', async ({ page }) => {
    await gotoLanding(page);
    const heroHref = await page
      .locator('.hero a', { hasText: 'Agendar valoración' })
      .getAttribute('href');
    const topbarHref = await page.locator('.topbar__cta').getAttribute('href');
    expect(heroHref?.startsWith(WA_PREFIX)).toBeTruthy();
    expect(topbarHref?.startsWith(WA_PREFIX)).toBeTruthy();
  });

  test('teléfono, correo, Facebook y Cómo llegar están enlazados', async ({ page }) => {
    await gotoLanding(page);
    await expect(page.locator('a[href="tel:+525534201026"]').first()).toBeVisible();
    await expect(page.locator('a[href="mailto:properimplan@yahoo.com.mx"]').first()).toBeVisible();
    await expect(
      page.locator('a[href="https://www.facebook.com/properimplan/"]').first(),
    ).toHaveAttribute('target', '_blank');
    await expect(
      page.locator('a[href^="https://www.google.com/maps/search/"]').first(),
    ).toHaveAttribute('rel', /noopener/);
  });

  test('mapa incrustado y Cómo llegar apuntan a la misma ubicación', async ({ page }) => {
    await gotoLanding(page);
    const iframe = page.locator('#contacto iframe');
    await expect(iframe).toHaveAttribute('src', /google\.com\/maps\/embed\?pb=/);
    await expect(iframe).toHaveAttribute('title', /ProperImplan Dental/);
    await expect(iframe).toHaveAttribute('loading', 'lazy');
    await expect(page.locator('.contact__link')).toHaveAttribute(
      'href',
      'https://www.google.com/maps/search/?api=1&query=24.10049872839492,-110.33060648807609',
    );
  });

  test('icono de WhatsApp y Facebook en contacto con nombre accesible', async ({ page }) => {
    await gotoLanding(page);
    await expect(page.locator('#contacto a[aria-label="Escribir por WhatsApp"]')).toHaveAttribute(
      'href',
      /^https:\/\/wa\.me\/526122293799\?text=/,
    );
    await expect(page.locator('#contacto a.icon-btn[target="_blank"]')).toHaveAttribute(
      'href',
      'https://www.facebook.com/properimplan/',
    );
  });

  test('servicios abren WhatsApp con mensaje específico', async ({ page }) => {
    await gotoLanding(page);
    const cards = page.locator('.rail-card__cta');
    await expect(cards).toHaveCount(6);
    const first = await cards.first().getAttribute('href');
    expect(decodeURIComponent(first ?? '')).toContain('implantes dentales');
  });

  test('horario, cédula y credenciales no se muestran', async ({ page }) => {
    await gotoLanding(page);
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/Horario/);
    expect(text).not.toMatch(/Cédula/i);
    expect(text).not.toMatch(/UNAM/);
  });
});

test.describe('menú, acordeón y rail', () => {
  test('menú móvil: aria-expanded, Escape y retorno de foco', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await gotoLanding(page);

    const toggle = page.locator('[data-menu-toggle]');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('[data-nav]')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
  });

  test('acordeón de preguntas abre una respuesta a la vez', async ({ page }) => {
    await gotoLanding(page);
    const items = page.locator('.faq__item');
    expect(await items.count()).toBe(6);

    await items.nth(0).locator('summary').click();
    await expect(items.nth(0)).toHaveAttribute('open', '');

    await items.nth(1).locator('summary').click();
    await expect(items.nth(1)).toHaveAttribute('open', '');
    await expect(items.nth(0)).not.toHaveAttribute('open', '');
  });

  test('rail de servicios tiene control de pausa accesible', async ({ page }) => {
    await gotoLanding(page);
    const pause = page.locator('[data-rail-pause]');
    await pause.scrollIntoViewIfNeeded();
    if (await pause.isVisible()) {
      await expect(pause).toHaveAttribute('aria-pressed', 'false');
      await pause.click();
      await expect(pause).toHaveAttribute('aria-pressed', 'true');
      await expect(pause).toContainText('Reanudar');
    }
    await expect(page.locator('[data-rail]')).toHaveAttribute('role', 'region');
  });
});

test.describe('modo sin JavaScript y reduced motion', () => {
  test('sin JS la página sigue completa y legible', async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 375, height: 800 },
    });
    const page = await context.newPage();
    await gotoLanding(page);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.confidence__card').first()).toBeVisible();
    await expect(page.locator('.rail-card').first()).toBeVisible();
    await expect(page.locator('#contacto')).toBeVisible();
    await expect(page.locator('.hero__lens')).toBeHidden();
    await expect(page.locator('[data-menu-toggle]')).toBeHidden();
    await context.close();
  });

  test('reduced motion: contenido visible de inmediato y sin parallax', async ({ browser }) => {
    const context = await browser.newContext({
      reducedMotion: 'reduce',
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    await gotoLanding(page);
    const html = page.locator('html');
    await expect(html).not.toHaveClass(/\bmotion\b/);

    const reveal = page.locator('.declaration__line').first();
    await reveal.scrollIntoViewIfNeeded();
    await expect(reveal).toHaveCSS('opacity', '1');

    await page.mouse.move(100, 100);
    await page.mouse.move(1300, 700, { steps: 8 });
    await page.waitForTimeout(400);
    const bgTransform = await page
      .locator('[data-hero-bg]')
      .evaluate((el) => getComputedStyle(el).transform);
    expect(bgTransform === 'none' || bgTransform === 'matrix(1, 0, 0, 1, 0, 0)').toBeTruthy();
    await context.close();
  });
});

test.describe('lente del hero', () => {
  test('la ventana de la lente queda registrada con el hueco del titular', async ({ page }) => {
    await gotoLanding(page);
    await page.waitForFunction(() =>
      document.querySelector('[data-hero]')?.classList.contains('is-ready'),
    );
    const lensVisible = await page.locator('.hero__lens').isVisible();
    expect(lensVisible).toBeTruthy();

    const slot = await page.locator('[data-hero-slot]').boundingBox();
    const hero = await page.locator('[data-hero]').boundingBox();
    const clipTop = await page
      .locator('[data-hero]')
      .evaluate((el) => getComputedStyle(el).getPropertyValue('--clip-t').trim());
    expect(slot).not.toBeNull();
    expect(hero).not.toBeNull();
    if (slot && hero) {
      expect(Math.abs(parseFloat(clipTop) - (slot.y - hero.y))).toBeLessThan(1.5);
    }
  });
});

test.describe('anchos responsive', () => {
  for (const width of WIDTHS) {
    test(`sin scroll horizontal a ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await gotoLanding(page);
      const overflow = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(overflow.scroll).toBeLessThanOrEqual(overflow.client);
    });
  }
});
