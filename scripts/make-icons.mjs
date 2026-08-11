// Generates the PWA / home-screen icons into public/.
// Run with: node scripts/make-icons.mjs
// No dependencies — writes PNGs directly using Node's zlib.

import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";

const MOSS = [74, 107, 63]; // #4a6b3f
const PAPER = [247, 246, 242]; // #f7f6f2

/* ----------------------------------------------------------------- png */

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(size, rgb) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) {
    const row = y * (size * 3 + 1);
    raw[row] = 0; // filter: none
    for (let x = 0; x < size; x++) {
      const i = row + 1 + x * 3;
      const p = (y * size + x) * 3;
      raw[i] = rgb[p];
      raw[i + 1] = rgb[p + 1];
      raw[i + 2] = rgb[p + 2];
    }
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/* ---------------------------------------------------------------- draw */

// The app's "eaten" mark: a moss field, a paper ring, a paper dot.
// `inset` shrinks the mark so it survives Android's maskable safe zone.
function drawMark(size, inset = 1) {
  const rgb = new Uint8Array(size * size * 3);
  const c = size / 2;
  const ring = size * 0.3 * inset;
  const stroke = size * 0.036 * inset;
  const dot = size * 0.085 * inset;
  const SS = 4; // supersample factor, for antialiasing

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let hits = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const dx = x + (sx + 0.5) / SS - c;
          const dy = y + (sy + 0.5) / SS - c;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < dot || Math.abs(d - ring) < stroke / 2) hits++;
        }
      }
      const a = hits / (SS * SS);
      const i = (y * size + x) * 3;
      for (let k = 0; k < 3; k++) rgb[i + k] = Math.round(MOSS[k] + (PAPER[k] - MOSS[k]) * a);
    }
  }
  return rgb;
}

/* ---------------------------------------------------------------- main */

mkdirSync("public", { recursive: true });

const icons = [
  ["public/apple-touch-icon.png", 180, 1],
  ["public/icon-192.png", 192, 1],
  ["public/icon-512.png", 512, 1],
  ["public/icon-maskable-512.png", 512, 0.72],
];

for (const [path, size, inset] of icons) {
  writeFileSync(path, encodePng(size, drawMark(size, inset)));
  console.log(`${path}  ${size}x${size}`);
}
