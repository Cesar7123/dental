# AGENTS.md — ProperImplan Dental

Guía para sesiones futuras de OpenCode en este repo.

## Stack cerrado

- Astro 7, `output: "static"`, TypeScript strict. No cambiar a SSR, adapter ni backend.
- CSS vanilla con custom properties y estilos por componente. Sin Tailwind ni Bootstrap.
- TypeScript vanilla para interacciones. Sin React, Vue, Svelte ni librerías de animación.
- pnpm 11 es el único gestor de paquetes. No generar `package-lock.json` ni `yarn.lock`.
- Node 22 (Astro 7 requiere `>=22.23.4`).

**No agregar React, Tailwind, backend, CMS, base de datos ni formularios sin aprobación explícita del usuario.**

## Skills a usar

- `copywriting`: copy, titulares, CTA, FAQ en español de México.
- `frontend-design` y `taste`: composición, tipografía y acabado visual.
- `ux-designer`: jerarquía, fricción y conversión móvil.
- `localseoskills` (y `local-schema`, `local-seo-audit`): NAP, title/meta, encabezados, schema y alineación con GBP/Facebook.
- `modern-web-guidance`: HTML semántico, CSS moderno, accesibilidad y performance.
- `caveman`: solo para reportes de progreso, nunca para simplificar el diseño ni omitir validaciones.

## Datos que no se deben inventar

- Horario, cédula, universidad, especialidades, años de experiencia, membresías.
- Precios, reseñas, estrellas, “miles de pacientes”, garantías, certificaciones, resultados clínicos.
- Claims como “sin dolor”, “en una sola visita”, “desde $”, duración exacta o curación.
- Fotos de stock como si fueran el doctor, la clínica o pacientes.

Datos de contacto: solo desde `src/data/site.ts` (`SITE_CONFIG`). Copy editable: `src/data/content.ts`. Los componentes no repiten teléfono, WhatsApp, correo ni dirección.

El dominio `properimplan.com` está caído: no emitir canonical ni `og:url` hasta que `SITE_CONFIG.domainConfirmed` sea `true`.

## Comandos de verificación

```sh
pnpm check           # astro check (tipos)
pnpm build           # dist/ estático + sitemap
pnpm test:e2e        # build + preview + Playwright (desktop y móvil)
pnpm format:check    # Prettier
```

Antes de cerrar un cambio, correr `pnpm check`, `pnpm build` y `pnpm test:e2e`. No bajar TypeScript strict ni desactivar pruebas para pasar.

Playwright levanta `pnpm preview --ignore-lock`. No quitar `--ignore-lock`: sin él Astro pasa el preview a segundo plano y Playwright lo ve como fallo.

## Desarrollo

Para el servidor de desarrollo usar modo background:

```sh
astro dev --background
```

Gestionar con `astro dev stop`, `astro dev status` y `astro dev logs`.

## Reglas de código

- Mantener la lente del hero como único mecanismo estrella. No agregar cursores personalizados, partículas ni animaciones que compitan con ella.
- Transforms solo dentro de `requestAnimationFrame`. Nunca en `pointermove` o `scroll`.
- Todo estado oculto para reveal depende de `html.motion`, nunca de forma incondicional. Sin JS y con reduced-motion el contenido debe verse.
- Botones pill con área táctil de 44px mínimo y foco visible.
- Imágenes con `alt` descriptivo en español. `alt=""` solo en decoración real.
- Un solo `h1`. Jerarquía `h2`/`h3`.

## Assets

El retrato del doctor y la OG se generan con `pnpm assets:placeholders` (`scripts/generate-placeholders.mjs`). Hero y clínica son fotos provisionales de Unsplash documentadas en README; no regenerarlas desde el script. Reemplazarlos por material real del cliente cuando lo entregue y actualizar el `alt` correspondiente. No usar assets de Serena, Kolpu ni Behance.

## Documentación

- Stack, comandos, checklist y decisiones pendientes: `README.md`.
- Guías oficiales de Astro: https://docs.astro.build
