#!/usr/bin/env node
/**
 * tools/coinfaces.mjs — the numismatic face harness.
 *
 * The imported plates are square photographs: the coin sits inside a transparent
 * field, and one Paris source is a side-by-side obverse/reverse composite. The
 * game must never show that square, and a spinning coin needs two clean faces.
 *
 * This harness crops each photographed face to a 128 px disc with a feathered
 * circular alpha mask, verifies the four corners are fully transparent, and
 * writes:
 *   live/js/data/coinfaces.js   the two faces per era, as data URIs
 *   _out/coins/faces/*.png      the individual discs
 *   _out/coins/FACES.png        a checkerboard contact sheet (visual proof)
 *   docs/COINAGE.md             the face table (appended)
 *
 * Paris 1720 is deliberately rejected: its only free source is two overlapping
 * coins side by side, and a clean disc cannot be cut from the occluded half.
 * The game draws the engraved Louis face there instead of shipping a square.
 *
 *   node tools/coinfaces.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { CURRENCY_PLATES, MONEY_DESIGNS } from '../live/js/data/coinplates.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, '_out', 'coins', 'faces');
const JS = path.join(ROOT, 'live/js/data/coinfaces.js');
fs.mkdirSync(OUT, { recursive: true });

// Every era with a surviving obverse becomes a clean disc. An explicit `_b`
// reverse joins it as the second face of the same disc; an era without one
// keeps the obverse for both sides rather than inventing a reverse.
const PLAN = [];
for (const era of Object.keys(MONEY_DESIGNS)) {
  const a = `coin_${era}`;
  if (!CURRENCY_PLATES[a]) continue;
  PLAN.push({ era, a, b: CURRENCY_PLATES[`coin_${era}_b`] ? `coin_${era}_b` : null });
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
await page.setContent('<!doctype html><html><body></body></html>');

const result = await page.evaluate(async ({ plan, plates }) => {
  const S = 128, TAU = Math.PI * 2;
  const load = (src) => new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => rej(new Error('image did not decode'));
    im.src = src;
  });
  const disc = async (src) => {
    const im = await load(src);
    // Normalise both faces to the same diameter before masking. The source
    // plates are already trimmed, but their content boxes can differ by a few
    // pixels; without this step the obverse and reverse change apparent size at
    // the edge-on swap, which is the "two rectangles" failure in a coin flip.
    const probe = document.createElement('canvas'); probe.width = S; probe.height = S;
    const pg = probe.getContext('2d', { willReadFrequently: true });
    pg.drawImage(im, 0, 0, S, S);
    const pd = pg.getImageData(0, 0, S, S).data;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (pd[(y * S + x) * 4 + 3] > 16) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < x0) { x0 = 0; y0 = 0; x1 = S - 1; y1 = S - 1; }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    const scale = 112 / Math.max(bw, bh);
    const dw = bw * scale, dh = bh * scale;
    const cv = document.createElement('canvas');
    cv.width = S; cv.height = S;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, x0, y0, bw, bh, (S - dw) / 2, (S - dh) / 2, dw, dh);
    // Feathered circular alpha: solid to r=60, transparent by r=63.5.
    g.globalCompositeOperation = 'destination-in';
    const grad = g.createRadialGradient(S / 2, S / 2, 60, S / 2, S / 2, 63.5);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.beginPath(); g.arc(S / 2, S / 2, 63.5, 0, TAU); g.fill();
    g.globalCompositeOperation = 'source-over';
    // Alpha audit: every corner must be empty, and the centre must be opaque.
    const px = (x, y) => g.getImageData(x, y, 1, 1).data[3];
    const corners = [px(2, 2), px(S - 3, 2), px(2, S - 3), px(S - 3, S - 3)];
    return { uri: cv.toDataURL('image/png'), corners, center: px(S / 2, S / 2), diameter: Math.round(Math.max(dw, dh)) };
  };
  const out = [];
  for (const row of plan) {
    if (!row.a) { out.push({ ...row, faces: null }); continue; }
    const a = await disc(plates[row.a]);
    const b = row.b ? await disc(plates[row.b]) : { ...a };
    out.push({ era: row.era, faces: { a: a.uri, b: b.uri }, audit: { a, b }, rejected: row.rejected || null });
  }
  // Contact sheet on a checkerboard: transparent corners are visible as checks.
  const CW = 170, CH = 190;
  const sheet = document.createElement('canvas');
  sheet.width = CW * 2; sheet.height = CH * out.length;
  const sg = sheet.getContext('2d');
  sg.fillStyle = '#0b141a'; sg.fillRect(0, 0, sheet.width, sheet.height);
  for (let r = 0; r < out.length; r++) {
    for (let c = 0; c < 2; c++) {
      const x = c * CW, y = r * CH;
      for (let cy = 0; cy < 10; cy++) for (let cx = 0; cx < 10; cx++) {
        sg.fillStyle = (cx + cy) % 2 ? '#17262c' : '#0d1a20';
        sg.fillRect(x + 5 + cx * 16, y + 5 + cy * 16, 16, 16);
      }
      const face = out[r].faces ? (c === 0 ? out[r].faces.a : out[r].faces.b) : null;
      if (face) {
        const im = await load(face);
        sg.drawImage(im, x + 21, y + 21, 128, 128);
      }
      sg.fillStyle = '#8fa6a8'; sg.font = '11px monospace';
      sg.fillText(`${out[r].era} ${c === 0 ? 'A' : 'B'}${face ? '' : ' (engraved)'}`, x + 8, y + CH - 8);
    }
  }
  return { rows: out, sheet: sheet.toDataURL('image/png') };
}, { plan: PLAN, plates: CURRENCY_PLATES });

let bad = 0;
const lines = [];
for (const row of result.rows) {
  if (!row.faces) {
    console.log(`${row.era}: no clean photograph — ${row.rejected}`);
    lines.push(`| ${row.era} | — | engraved | ${row.rejected} |`);
    continue;
  }
  for (const side of ['a', 'b']) {
    const audit = row.audit[side];
    const cornersOk = audit.corners.every((a) => a <= 2);
    const centerOk = audit.center > 200;
    const bytes = Buffer.from(row.faces[side].split(',')[1], 'base64');
    fs.writeFileSync(path.join(OUT, `${row.era}_${side}.png`), bytes);
    console.log(`${row.era} ${side}: ${(bytes.length / 1024).toFixed(1)} KB · corners ${audit.corners.join(',')} · centre ${audit.center} · ${cornersOk && centerOk ? 'ok' : 'BAD'}`);
    if (!cornersOk || !centerOk) bad++;
  }
  const truePair = row.b && row.b !== row.a;
  lines.push(`| ${row.era} | obverse | ${truePair ? 'reverse' : 'same face'} | ${truePair ? 'two-sided disc' : 'single-face disc'} | ${row.rejected || '—'} |`);
}
fs.writeFileSync(path.join(ROOT, '_out', 'coins', 'FACES.png'), Buffer.from(result.sheet.split(',')[1], 'base64'));

const NL = String.fromCharCode(10);
const body = `/**\n * coinfaces.js — GENERATED by tools/coinfaces.mjs. Do not edit by hand.\n *\n * Alpha-correct 128 px faces for the eras with a clean numismatic photograph.\n * Each face is a circular disc with a feathered edge and fully transparent\n * corners; the raw square photograph never reaches the playfield. Where a\n * reverse exists both sides are stored and the coin swaps face at the edge-on\n * point of its spin. Paris 1720 is absent on purpose: its only free source is\n * a side-by-side composite, so the game draws the engraved face instead.\n *\n * Sources and licences: docs/COINAGE.md.\n */\nexport const COIN_FACES = {\n${result.rows.filter((r) => r.faces).map((r) => `  ${r.era}: {${NL}    a: '${r.faces.a}',${NL}    b: '${r.faces.b}',${NL}  },`).join(NL)}\n};\n`;
fs.writeFileSync(JS, body);

const note = `\n## Clean coin faces (v0.68)\n\n\`tools/coinfaces.mjs\` cuts each photographed face to a 128 px disc, normalises\nthe obverse and reverse to the same 112 px diameter, and verifies all four\ncorners are transparent. A coin with both faces swaps its texture at the\nedge-on point of the spin, so the obverse and reverse are two sides of one disc\nrather than two pictures. The raw square source is never drawn.\n\n| Era | A | B | Flip | Rejected |\n|---|---|---|---|---|\n${lines.join('\n')}\n\nThe contact sheet is \`_out/coins/FACES.png\`.\n`;
const DOC = path.join(ROOT, 'docs/COINAGE.md');
fs.writeFileSync(DOC, fs.readFileSync(DOC, 'utf8').replace(/\n## Clean coin faces[\s\S]*$/, '') + note);

console.log(`FACES ${result.rows.filter((r) => r.faces).length} eras · ${bad} bad · ${path.relative(ROOT, JS)}`);
await browser.close();
process.exit(bad ? 1 : 0);
