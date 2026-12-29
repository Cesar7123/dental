// Genera los placeholders visuales de la landing a partir de SVG.
// Sustituir cada archivo por el material real del cliente cuando esté disponible
// (ver README, sección "Assets pendientes"). Ejecutar con: pnpm assets:placeholders
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const heroSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1500" viewBox="0 0 2400 1500">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0" stop-color="#F4F7FC"/>
      <stop offset="0.45" stop-color="#C9DAF5"/>
      <stop offset="1" stop-color="#2D57F2"/>
    </linearGradient>
    <radialGradient id="bloom" cx="0.62" cy="0.34" r="0.45">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.95"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="arch" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#DCE9F7" stop-opacity="0.22"/>
    </linearGradient>
  </defs>
  <rect width="2400" height="1500" fill="url(#sky)"/>
  <rect width="2400" height="1500" fill="url(#bloom)"/>
  <path d="M1040 1500 V620 A260 260 0 0 1 1560 620 V1500 Z" fill="url(#arch)"/>
  <g fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="2">
    <circle cx="1300" cy="820" r="420"/>
    <circle cx="1300" cy="820" r="560"/>
    <circle cx="1300" cy="820" r="700"/>
  </g>
  <circle cx="1300" cy="820" r="150" fill="#FFFFFF" fill-opacity="0.55"/>
</svg>`;

const doctorSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1250" viewBox="0 0 1000 1250">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0" stop-color="#EAF3FB"/>
      <stop offset="0.6" stop-color="#B9CFF2"/>
      <stop offset="1" stop-color="#1E3FC7"/>
    </linearGradient>
  </defs>
  <rect width="1000" height="1250" fill="url(#g)"/>
  <g fill="none" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="2">
    <circle cx="500" cy="560" r="330"/>
    <circle cx="500" cy="560" r="430"/>
  </g>
  <text x="500" y="690" text-anchor="middle" font-family="Poppins, Helvetica, Arial, sans-serif" font-weight="800" font-size="290" fill="#FFFFFF" fill-opacity="0.92" letter-spacing="-8">HB</text>
</svg>`;

const clinicSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F4F7FC"/>
      <stop offset="1" stop-color="#DCE9F7"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="1200" fill="url(#g)"/>
  <path d="M560 1200 V430 A240 240 0 0 1 1040 430 V1200 Z" fill="#FFFFFF" fill-opacity="0.8"/>
  <path d="M600 1200 V430 A200 200 0 0 1 1000 430 V1200" fill="none" stroke="#2D57F2" stroke-opacity="0.18" stroke-width="2"/>
  <g fill="none" stroke="#2D57F2" stroke-opacity="0.16" stroke-width="2">
    <circle cx="800" cy="640" r="360"/>
    <circle cx="800" cy="640" r="480"/>
  </g>
</svg>`;

const ogSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0B1016"/>
      <stop offset="1" stop-color="#151C25"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <g fill="none" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="2">
    <circle cx="930" cy="315" r="170"/>
    <circle cx="930" cy="315" r="250"/>
    <circle cx="930" cy="315" r="330"/>
  </g>
  <circle cx="930" cy="315" r="70" fill="#2D57F2"/>
  <text x="80" y="250" font-family="Poppins, Helvetica, Arial, sans-serif" font-weight="800" font-size="92" fill="#F4F7FC">ProperImplan</text>
  <text x="84" y="318" font-family="Poppins, Helvetica, Arial, sans-serif" font-weight="500" font-size="36" letter-spacing="10" fill="#A8B4C2">DENTAL</text>
  <text x="80" y="430" font-family="Helvetica, Arial, sans-serif" font-weight="400" font-size="34" fill="#E6EEF8">Implantes y rehabilitación bucal en La Paz, B.C.S.</text>
</svg>`;

const outputs = [
  { svg: heroSvg, file: 'src/assets/hero-poster.webp', format: 'webp', quality: 80 },
  { svg: doctorSvg, file: 'src/assets/doctor.webp', format: 'webp', quality: 82 },
  { svg: clinicSvg, file: 'src/assets/clinic.webp', format: 'webp', quality: 80 },
  { svg: ogSvg, file: 'public/og-image.jpg', format: 'jpeg', quality: 86 },
];

for (const item of outputs) {
  const pipeline = sharp(Buffer.from(item.svg));
  const buffer =
    item.format === 'webp'
      ? await pipeline.webp({ quality: item.quality }).toBuffer()
      : await pipeline.jpeg({ quality: item.quality, mozjpeg: true }).toBuffer();
  await writeFile(path.join(root, item.file), buffer);
  console.log(`✔ ${item.file} (${(buffer.length / 1024).toFixed(0)} KB)`);
}
