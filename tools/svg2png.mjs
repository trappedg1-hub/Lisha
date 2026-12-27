// SVG -> PNG. sharp/librsvg handles group transforms that resvg panics on.
import sharp from 'sharp';
import { readFileSync } from 'node:fs';

const [, , src, dst, widthArg] = process.argv;
const svg = readFileSync(src, 'utf8');
const m = svg.match(/width="(\d+)"[^>]*height="(\d+)"/) ?? svg.match(/viewBox="([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)"/);
const width = Number(widthArg ?? (m ? m[1] : 620));
const density = Math.min(600, Math.max(96, Math.round((72 * width) / Number(m ? m[1] : width)) * 2));
await sharp(Buffer.from(svg), { density })
  .resize({ width, fit: 'inside' })
  .png()
  .toFile(dst);
console.log('rendered', dst);
