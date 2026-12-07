#!/usr/bin/env node
/**
 * tools/gen070plates.mjs — the five-era house engraving plates.
 *
 * These are not scans and do not claim to be. They are small transparent WebP
 * engravings in the game's vector language, used where a free period scan is
 * unavailable or would be a false attribution. The generator is deterministic;
 * rerunning it rewrites the same twelve data URIs. WebP is the cabinet format:
 * it keeps the same alpha at a fraction of the PNG payload and matches
 * `moneytest`'s data-URI contract.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'live/js/data/coinplates070.js');
const W = 128, H = 128;

const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
const crc = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, sum]);
};

function rgba() { return Buffer.alloc(W * H * 4); }
function set(px, x, y, r, g, b, a = 255) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 4;
  px[i] = r; px[i + 1] = g; px[i + 2] = b; px[i + 3] = a;
}
function mix(px, x, y, r, g, b, a = 255) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 4;
  const sa = a / 255, da = px[i + 3] / 255;
  const oa = sa + da * (1 - sa);
  if (!oa) return;
  px[i] = Math.round((r * sa + px[i] * da * (1 - sa)) / oa);
  px[i + 1] = Math.round((g * sa + px[i + 1] * da * (1 - sa)) / oa);
  px[i + 2] = Math.round((b * sa + px[i + 2] * da * (1 - sa)) / oa);
  px[i + 3] = Math.round(oa * 255);
}
const inCircle = (x, y, cx, cy, r) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
function png(px) {
  const raw = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y++) {
    raw[y * (W * 4 + 1)] = 0;
    px.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

function coin(era, palette, glyphLines) {
  const px = rgba();
  const [base, dark, light] = palette.map(hex);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!inCircle(x, y, 64, 64, 52)) continue;
    const edge = Math.hypot(x - 64, y - 64) / 52;
    const shade = 0.72 + 0.28 * (1 - edge);
    mix(px, x, y, base[0] * shade, base[1] * shade, base[2] * shade, 255);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x - 64, y - 64);
    if (d >= 44 && d <= 47) mix(px, x, y, dark[0], dark[1], dark[2], 210);
    if (d >= 18 && d <= 20) mix(px, x, y, light[0], light[1], light[2], 220);
  }
  // Twelve spokes: a period device that reads at 32 px.
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    for (let t = 22; t < 42; t++) mix(px, Math.round(64 + Math.cos(a) * t), Math.round(64 + Math.sin(a) * t), light[0], light[1], light[2], 160);
  }
  // A small square seal at the centre.
  for (let y = 56; y < 72; y++) for (let x = 56; x < 72; x++) {
    if (x === 56 || x === 71 || y === 56 || y === 71) mix(px, x, y, dark[0], dark[1], dark[2], 230);
    else mix(px, x, y, light[0], light[1], light[2], 170);
  }
  return png(px);
}

function note(era, palette) {
  const px = rgba();
  const [paper, ink, accent] = palette.map(hex);
  for (let y = 28; y < 100; y++) for (let x = 8; x < 120; x++) {
    if ((x < 12 && y < 34) || (x > 115 && y < 34) || (x < 12 && y > 93) || (x > 115 && y > 93)) continue;
    mix(px, x, y, paper[0], paper[1], paper[2], 248);
  }
  for (let i = 0; i < 3; i++) {
    const y = 40 + i * 8;
    for (let x = 18; x < 92; x++) mix(px, x, y, ink[0], ink[1], ink[2], 150);
  }
  for (let y = 32; y < 96; y++) { mix(px, 8, y, ink[0], ink[1], ink[2], 210); mix(px, 119, y, ink[0], ink[1], ink[2], 210); }
  for (let x = 8; x < 120; x++) { mix(px, x, 28, ink[0], ink[1], ink[2], 210); mix(px, x, 99, ink[0], ink[1], ink[2], 210); }
  for (let y = 44; y < 82; y++) for (let x = 96; x < 114; x++) {
    const d = Math.hypot(x - 105, y - 63);
    if (d < 17) mix(px, x, y, accent[0], accent[1], accent[2], 80 + Math.round(120 * (1 - d / 17)));
    if (d >= 15 && d <= 17) mix(px, x, y, ink[0], ink[1], ink[2], 180);
  }
  return png(px);
}

const specs = [
  ['coin_phrygia700bc', 'coin', ['#c8a060', '#5a3a18', '#ffe0a0']],
  ['coin_phrygia700bc_1', 'coin', ['#b89050', '#4a2e14', '#e8c888']],
  ['coin_sardis550bc', 'coin', ['#e0c050', '#6a4a10', '#fff0a0']],
  ['coin_sardis550bc_1', 'coin', ['#c8a840', '#4a3a0c', '#f0d878']],
  ['coin_moon1969', 'coin', ['#c8d8e0', '#3a4a58', '#ffffff']],
  ['coin_moon1969_1', 'coin', ['#a8c0d0', '#2a3a48', '#e8f4ff']],
  ['note_newyork1869', 'note', ['#e8d8a8', '#2a2418', '#b08a30']],
  ['note_newyork1869_1', 'note', ['#d8c898', '#241e14', '#8a6a20']],
  ['note_newyork1986', 'note', ['#c8d8d8', '#18242a', '#4a8090']],
  ['note_newyork1986_1', 'note', ['#b8c8d0', '#14202a', '#3a6a80']],
  ['note_houston2001', 'note', ['#d8d8b8', '#1c2a20', '#4a9070']],
  ['note_houston2001_1', 'note', ['#c8c8a8', '#18241c', '#3a8060']],
];
const tmpPng = path.join(ROOT, '_out', 'coin070.tmp.png');
const tmpWebp = path.join(ROOT, '_out', 'coin070.tmp.webp');
const plates = {};
for (const [key, kind, palette] of specs) {
  const pngBytes = kind === 'coin' ? coin(key, palette) : note(key, palette);
  fs.writeFileSync(tmpPng, pngBytes);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmpPng,
    '-vf', 'format=rgba', '-c:v', 'libwebp', '-lossless', '1',
    '-compression_level', '6', tmpWebp]);
  const webpBytes = fs.readFileSync(tmpWebp);
  plates[key] = `data:image/webp;base64,${webpBytes.toString('base64')}`;
}
fs.rmSync(tmpPng, { force: true });
fs.rmSync(tmpWebp, { force: true });
const lines = Object.entries(plates).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n');
fs.writeFileSync(OUT, `/**\n * coinplates070.js — GENERATED by tools/gen070plates.mjs.\n * House engravings for the five v0.70 eras, not scans. Transparent corners.\n */\nexport const CURRENCY_PLATES_070 = {\n${lines}\n};\n`);
console.log(`wrote ${OUT} · ${Object.keys(plates).length} plates · ${(fs.statSync(OUT).size / 1024).toFixed(1)} KB`);
