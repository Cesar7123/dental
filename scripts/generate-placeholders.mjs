// Genera los placeholders visuales de la landing a partir de SVG.
// Sustituir cada archivo por el material real del cliente cuando esté disponible
// (ver README, sección "Assets pendientes"). Ejecutar con: pnpm assets:placeholders
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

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

// hero-poster.webp y clinic.webp son fotos de Unsplash provisionales (ver README):
// este script ya no los genera para no sobrescribirlos.
const outputs = [
  { svg: doctorSvg, file: 'src/assets/doctor.webp', format: 'webp', quality: 82 },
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
