# ProperImplan Dental — landing page

Landing estática en español de México para captar solicitudes de valoración en La Paz, B.C.S.
Conversión principal: **Agendar valoración por WhatsApp**. Secundarias: mensaje por Facebook y “Cómo llegar”.

## Stack

- [Astro](https://astro.build) 7 en modo estático (`output: "static"`), TypeScript strict.
- CSS vanilla con custom properties por componente. Sin Tailwind, Bootstrap ni frameworks de UI.
- TypeScript vanilla para interacciones (`src/scripts/interactions.ts`). Sin React, Vue, Svelte ni librerías de animación.
- `@astrojs/sitemap` para `sitemap-index.xml`.
- Fuentes autoalojadas con Fontsource: Inter (variable), Instrument Serif (itálica, solo hero), Poppins (500 y 800, logo).
- Imágenes locales con `astro:assets` (`<Image>`), WebP.
- Playwright para smoke tests responsive, CTA, menú, acordeón, sin JS y reduced motion.
- pnpm 11 como único gestor de paquetes. Node 22 (Astro 7 requiere `>=22.23.4`).

## Comandos

| Comando                             | Acción                                                                       |
| ----------------------------------- | ---------------------------------------------------------------------------- |
| `pnpm install`                      | Instala dependencias                                                         |
| `pnpm dev`                          | Servidor de desarrollo en `http://localhost:4321`                            |
| `pnpm build`                        | Genera `dist/` (HTML, CSS, JS mínimo, sitemap, robots)                       |
| `pnpm preview`                      | Sirve `dist/` para revisar la build                                          |
| `pnpm check`                        | `astro check` (tipos y diagnósticos de `.astro`/`.ts`)                       |
| `pnpm format` / `pnpm format:check` | Prettier sobre el proyecto                                                   |
| `pnpm test:e2e`                     | Build + preview + Playwright (desktop y móvil)                               |
| `pnpm assets:placeholders`          | Regenera los placeholders visuales desde `scripts/generate-placeholders.mjs` |

## Estructura

```text
src/
  assets/            imágenes procesadas por Astro (placeholders, ver “Assets pendientes”)
  components/        Topbar, Hero (lente), Confidence, Declaration, Services, Doctor,
                     Process, Faq, Contact, Footer, MobileCta, Brand
  data/
    site.ts          SITE_CONFIG: marca, contacto, dirección, enlaces y flags de confirmación
    content.ts       servicios, proceso, FAQ, SEO y todo el copy editable
  layouts/
    BaseLayout.astro head, SEO, Open Graph, JSON-LD Dentist, señal js/motion
  pages/
    index.astro      orden de secciones
  scripts/
    interactions.ts  lente (parallax), reveals, llenado de palabras, rail, menú, barra móvil
  styles/
    global.css       tokens, base, tipografía, botones, paneles y reduced motion
public/
  favicon.svg, og-image.jpg, robots.txt, site.webmanifest
scripts/
  generate-placeholders.mjs  genera hero, doctor, clínica y OG desde SVG
tests/
  landing.spec.ts    smoke tests e2e
```

## Dónde editar

- **Teléfono, WhatsApp, correo, dirección, Facebook, enlace de Maps, dominio**: `src/data/site.ts` (`SITE_CONFIG`). Ningún componente escribe estos datos a mano.
- **Copy, servicios, proceso, FAQ, SEO (title/description)**: `src/data/content.ts`.
- **Horario**: `SITE_CONFIG.hours`. Mientras empiece con `TODO_CONFIRMAR`, no se muestra. Al confirmarlo, reemplazar el valor y aparece en contacto.
- **Dominio**: `SITE_CONFIG.domainConfirmed`. Con `false` no se emite canonical ni `og:url` ni `url` en el schema. Cambiar a `true` solo cuando el dominio esté publicado.
- **Colores y tipografía**: tokens en `src/styles/global.css`.

## Assets pendientes (placeholders actuales)

Fotos provisionales de Unsplash (licencia Unsplash, uso gratuito; no son la clínica ni el doctor):

- `hero-poster.webp`: [Benyamin Bohlouli](https://unsplash.com/photos/e7MJLM5VGjY), consultorio dental moderno de otra clínica, solo como referencia visual.
- `clinic.webp`: [Kari Bjorn Photography](https://unsplash.com/photos/Fdku_oMrDvk), sala dental blanca sin personas.

El retrato del doctor y la imagen OG siguen siendo placeholders generados en `scripts/generate-placeholders.mjs`. No se usa ninguna persona de stock como si fuera el Dr. Ballado ni pacientes.

| Archivo                       | Estado                                                  | Reemplazo esperado                                                                                                      |
| ----------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `src/assets/hero-poster.webp` | Foto de Unsplash provisional (consultorio sin personas) | Foto real de la clínica o sonrisa natural, sin texto incrustado. Mantener 2400×1600 o mayor.                            |
| `src/assets/doctor.webp`      | Monograma “HB”                                          | Retrato real del Dr. Ballado. Ajustar el `alt` si cambia.                                                               |
| `src/assets/clinic.webp`      | Foto de Unsplash provisional (consultorio sin personas) | Interior o equipo reales de la clínica. Actualizar el `alt` (dice que es imagen de stock de referencia, no la clínica). |
| `public/og-image.jpg`         | Placeholder 1200×630                                    | Imagen real de marca para compartir.                                                                                    |

No hay video. El hero funciona solo con imagen, con dos capas de la misma fuente. Si el cliente entrega video real o licenciado: añadirlo como capa inferior con `poster`, `muted`, `playsinline`, `loop` y pausa con `prefers-reduced-motion`.

## Datos y contenido pendientes de confirmar

- **Horario**: oculto (`TODO_CONFIRMAR_HORARIO`).
- **Cédula profesional**: no se publica (`TODO_CONFIRMAR_CEDULA`).
- **Credenciales del doctor** (universidad, título, especialidades, años de experiencia, membresías): no se publican. Están marcadas en `src/components/Doctor.astro` como comentario.
- **Servicios y áreas**: se publican como redacción prudente basada en el enfoque público y la spec. Confirmar con el doctor antes de publicar, en especial endodoncia, periodoncia y muelas del juicio, que son datos públicos por verificar.
- **Respuestas de la FAQ**: redactadas sin diagnóstico a distancia ni promesas. Revisarlas con el doctor.
- **Aviso de privacidad**: enlace placeholder (`#aviso-de-privacidad`). Hace falta el texto legal y una página o sección real.
- **Dominio** `properimplan.com`: caído al construir. Ver `domainConfirmed` arriba. El sitemap y robots apuntan a ese dominio; no publicarlos en un dominio que no sea el final.

## Decisiones tomadas

- **Sin formulario**. No hay backend, así que ningún campo “envía” nada. Todo CTA abre WhatsApp, correo, teléfono, Facebook o Maps con datos prellenados. Si el cliente lo pide, debe componer un mensaje de WhatsApp o correo, validar campos, pedir consentimiento y explicar qué pasará.
- **Sin precios, reseñas, garantías, estrellas, cifras de pacientes ni resultados clínicos**.
- **Barra móvil inferior** (`MobileCta`): aparece tras el hero, se oculta al llegar a contacto o footer y reserva espacio en el `body` para no tapar contenido. Solo existe con JS.
- **Menú móvil** solo con JS. Sin JS la navegación de topbar no aparece en móvil, pero la página completa sigue siendo legible en orden.
- **Mapa** como enlace a Google Maps, sin iframe.
- **Schema**: `Dentist` con nombre, descripción, teléfono, correo, dirección, `sameAs` de Facebook, `hasMap` y `areaServed`. Sin horario ni geo hasta validarlos.

## Lente del hero

Dos capas de la misma imagen con el mismo tamaño (`inset: -48px`). La de abajo está desenfocada y oscurecida. La de arriba se recorta con `clip-path` a la ventana. `interactions.ts` mide el hueco del titular (`data-hero-slot`) y escribe `--clip-*` en el hero, por lo que el registro en reposo es exacto en cualquier ancho. El parallax solo escribe transforms en `requestAnimationFrame`: fondo 18 px a favor del puntero, contenido de la lente 26 px en contra, marco 4 px en contra. Solo con puntero fino y sin `prefers-reduced-motion`. Se pausa fuera de pantalla y con la pestaña oculta.

## Despliegue estático

`pnpm build` genera `dist/`, que puede subirse a cualquier hosting estático (Netlify, Cloudflare Pages, GitHub Pages, Vercel en modo estático, un servidor Nginx o cPanel). No hay adapter SSR ni backend.

Antes de publicar: confirmar que `properimplan.com` apunta al hosting y activar `domainConfirmed`. Si se publica en otra URL, cambiar `site` en `astro.config.mjs` y `canonicalUrl` en `SITE_CONFIG`.

## Checklist antes de publicar

- [ ] Confirmar el dominio final. Activar `domainConfirmed`, actualizar `site` y `canonicalUrl`, y revisar `robots.txt` y el sitemap.
- [ ] Confirmar horario y, si se confirma, cargarlo en `SITE_CONFIG.hours`.
- [ ] Validar servicios, áreas y respuestas de la FAQ con el doctor.
- [ ] Decidir si se publican credenciales. Si sí, incluirlas con datos verificados y sin años ni cifras inventadas.
- [ ] Reemplazar los placeholders de imagen (ver “Assets pendientes”) y revisar los `alt`.
- [ ] Redactar y enlazar el aviso de privacidad real.
- [ ] Probar cada enlace (WhatsApp, teléfono, correo, Facebook, Maps) en un teléfono real.
- [ ] Revisar Lighthouse móvil y escritorio sobre el dominio publicado.
- [ ] Validar el schema con el probador de resultados enriquecidos de Google.

## Alineación de Google Business Profile y Facebook (pendiente, no verificado)

Esta landing no tiene acceso a los perfiles externos y no afirma que estén actualizados. Antes de publicar o al hacerlo, revisar manualmente:

- [ ] **Nombre**: ProperImplan Dental, idéntico en GBP, Facebook y la web.
- [ ] **Dirección**: Villas del Encanto 234, La Paz, B.C.S., México, C.P. 23085, idéntica en todos lados.
- [ ] **Teléfono**: 55 3420 1026 como teléfono de negocio. Si GBP usa otro, unificar.
- [ ] **WhatsApp**: +52 612 229 3799 en la sección de contacto y en mensajería de Facebook.
- [ ] **Sitio web**: el dominio final, una vez confirmado.
- [ ] **Categoría principal de GBP**: dentista o clínica dental, según lo disponible en Google. Revisar categorías secundarias para implantología o prótesis.
- [ ] **Facebook**: botón de llamada a la acción apuntando a WhatsApp o al sitio, y la dirección en la sección de información.
- [ ] **Horario**: el mismo en GBP y Facebook. No publicar uno distinto al que confirme el cliente.

## Verificación realizada

- `pnpm check`, `pnpm build` y `pnpm test:e2e` pasan. La suite cubre:
  - Una sola `h1`, schema `Dentist` con NAP exacto y canonical omitido mientras el dominio no esté confirmado.
  - Sin textos `TODO` ni claims prohibidos visibles. Todos los `img` con `alt`.
  - Todos los CTA de WhatsApp con mensaje prellenado. Teléfono, correo, Facebook y Maps enlazados.
  - Menú móvil (`aria-expanded`, Escape y retorno de foco) y acordeón de FAQ.
  - Modo sin JS (contenido legible, lente oculta) y `prefers-reduced-motion` (contenido visible, sin parallax).
  - Sin scroll horizontal en 320, 375, 414, 768, 1024, 1440, 1920 y 2560 px.

## Notas técnicas

- Astro 7 ejecuta `preview` en segundo plano si detecta un agente o un entorno sin TTY. Por eso el script de Playwright usa `pnpm preview --ignore-lock`. Ver `playwright.config.ts`.
- `scripts/generate-placeholders.mjs` requiere `sharp` (devDependency).
