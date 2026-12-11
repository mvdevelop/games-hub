/**
 * Gera os ícones PWA (PNG) do Games-Hub sem dependências externas:
 * fundo em degradê azul→ciano + glifo de gamepad em branco.
 * Codifica PNG de forma validável (zlib nativo do Node).
 *
 * Uso: node scripts/gen-pwa-icons.mjs
 */
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, '..', 'public', 'pwa');
mkdirSync(outDir, { recursive: true });

// ---------- codificação PNG mínima ----------
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePNG(size, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  // scanlines com filtro byte 0
  const raw = Buffer.alloc(size * (1 + size * 4));
  for (let y = 0; y < size; y++) {
    raw[y * (1 + size * 4)] = 0; // filtro none
    rgba.copy(raw, y * (1 + size * 4) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------- desenho ----------
function lerp(a, b, t) {
  return Math.round(a + (b - a) * t);
}

// fundo: degradê diagonal (azul #2563eb -> ciano #06b6d4)
function bgPixel(x, y, size) {
  const t = (x + y) / (2 * size);
  const r = lerp(0x25, 0x06, t);
  const g = lerp(0x63, 0xb6, t);
  const b = lerp(0xeb, 0xd4, t);
  return [r, g, b];
}

// gamepad: corpo arredondado + D-pad + 2 botões + 2 "grips"
function inRoundedRect(px, py, x0, y0, x1, y1, rad) {
  if (px < x0 || px > x1 || py < y0 || py > y1) return false;
  const cx = px < x0 + rad ? x0 + rad : px > x1 - rad ? x1 - rad : px;
  const cy = py < y0 + rad ? y0 + rad : py > y1 - rad ? y1 - rad : py;
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy <= rad * rad;
}

function inCircle(px, py, cx, cy, r) {
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy <= r * r;
}

function glyphPixel(x, y, size) {
  const u = size / 100; // unidade
  // corpo do gamepad
  const body = inRoundedRect(x, y, 25 * u, 38 * u, 75 * u, 62 * u, 10 * u);
  // grips laterais
  const gripL = inCircle(x, y, 30 * u, 62 * u, 12 * u);
  const gripR = inCircle(x, y, 70 * u, 62 * u, 12 * u);
  // D-pad (cruz)
  const dpad =
    inRoundedRect(x, y, 34 * u, 47 * u, 40 * u, 53 * u, 1 * u) ||
    inRoundedRect(x, y, 30 * u, 49 * u, 34 * u, 51 * u, 1 * u);
  // botões
  const btn1 = inCircle(x, y, 62 * u, 46 * u, 3.2 * u);
  const btn2 = inCircle(x, y, 68 * u, 52 * u, 3.2 * u);
  const on = body || gripL || gripR;
  if (!on) return null;
  // recorte: D-pad e botões ficam "furados" (mostram o fundo)
  if (dpad || btn1 || btn2) return null;
  return [255, 255, 255]; // branco
}

function makeIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const [r, g, b] = bgPixel(x, y, size);
      const glyph = glyphPixel(x, y, size);
      const o = (y * size + x) * 4;
      if (glyph) {
        rgba[o] = glyph[0];
        rgba[o + 1] = glyph[1];
        rgba[o + 2] = glyph[2];
      } else {
        rgba[o] = r;
        rgba[o + 1] = g;
        rgba[o + 2] = b;
      }
      rgba[o + 3] = 255;
    }
  }
  return encodePNG(size, rgba);
}

const targets = [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['apple-touch-icon.png', 180],
];

for (const [name, size] of targets) {
  const png = makeIcon(size);
  writeFileSync(join(outDir, name), png);
  console.log(`wrote public/pwa/${name} (${png.length} bytes)`);
}
