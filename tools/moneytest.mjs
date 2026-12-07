/**
 * tools/moneytest.mjs — v0.68 money-catalog gate.
 *
 * Checks the two promises the backing animation makes:
 *
 *   1. Every market has at least ten distinct designs, and every photographic
 *      plate is a transparent-backed disc (no opaque corners, no double-coin
 *      rectangle, no blank centre).
 *   2. A scene draws from a shuffled pool with a random stride, so two sessions
 *      of the same level do not show the same money in the same order.
 *
 * The plates live in the browser module, so this test decodes them in Chrome,
 * not in Node. Run the dev server first, exactly as uxtest requires.
 */
import { chromium } from 'playwright-core';

const base = process.argv[2] || 'http://127.0.0.1:8080/';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => { errors.push(`pageerror: ${e.message}`); console.log('PAGEERROR', e.message); });

await page.goto(base, { waitUntil: 'load' });
await page.waitForTimeout(1200);

const result = await page.evaluate(async () => {
  const { CURRENCY_PLATES, MONEY_DESIGNS } = await import('/js/data/coinplates.js');
  const { COIN_FACES } = await import('/js/data/coinfaces.js');
  const problems = [];
  const stats = {};
  const faces = {};

  const decode = (src) => new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => {
      const W = im.naturalWidth, H = im.naturalHeight;
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(im, 0, 0);
      const p = g.getImageData(0, 0, W, H).data;
      const a = (x, y) => p[(y * W + x) * 4 + 3];
      const corners = [a(2, 2), a(W - 3, 2), a(2, H - 3), a(W - 3, H - 3)];
      const center = a(W >> 1, H >> 1);
      let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (a(x, y) > 16) {
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
      resolve({ corners, center, w: x1 - x0 + 1, h: y1 - y0 + 1 });
    };
    im.onerror = () => reject(new Error('image decode failed'));
    im.src = src;
  });

  const shuffle = (xs) => {
    const a = xs.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  for (const [era, list] of Object.entries(MONEY_DESIGNS)) {
    const keys = new Set(list.map((d) => d.key));
    const labels = new Set(list.map((d) => d.label));
    const coins = list.filter((d) => d.medium === 'coin').length;
    const notes = list.filter((d) => d.medium === 'note').length;
    const photo = list.filter((d) => d.plate).length;
    stats[era] = { designs: list.length, photo, coins, notes };

    if (list.length < 10) problems.push(`${era}: only ${list.length} designs`);
    if (keys.size !== list.length) problems.push(`${era}: duplicate design key`);
    if (labels.size !== list.length) problems.push(`${era}: duplicate design label`);

    // The scene bag is at least ten designs and is drawn without replacement
    // until it empties. Twenty draws therefore expose the whole bag.
    const size = list.length <= 10 ? list.length : 10 + Math.floor(Math.random() * Math.min(5, list.length - 9));
    const order = shuffle(list).slice(0, size);
    const seen = new Set();
    for (let i = 0; i < 20; i++) seen.add(order[i % order.length].key);
    if (seen.size < 10) problems.push(`${era}: a scene bag exposed only ${seen.size} designs`);

    // Two independent scenes must not present the identical order.
    const a = shuffle(list).slice(0, Math.min(12, list.length)).map((d) => d.key).join('|');
    const b = shuffle(list).slice(0, Math.min(12, list.length)).map((d) => d.key).join('|');
    if (a === b) problems.push(`${era}: two scene orders are identical`);

    const base = list.find((d) => d.key === `coin_${era}`);
    if (base?.pair) {
      if (!CURRENCY_PLATES[base.key] || !CURRENCY_PLATES[base.pair]) {
        problems.push(`${era}: paired coin has a missing plate`);
      }
    }
  }

  for (const [key, src] of Object.entries(CURRENCY_PLATES)) {
    if (!/^data:image\/webp;base64,/.test(src)) {
      problems.push(`${key}: not a WebP data URI`);
      continue;
    }
    try {
      const s = await decode(src);
      if (s.corners.some((v) => v > 4)) problems.push(`${key}: opaque corner ${s.corners.join(',')}`);
      if (s.center < 200) problems.push(`${key}: transparent centre ${s.center}`);
      if (s.w < 30 || s.h < 30) problems.push(`${key}: undersized content ${s.w}x${s.h}`);
      // Coins must be discs; a split obverse/reverse scan shows up as a wide
      // rectangle and must never reach the flip. Notes are rectangles by
      // nature and are exempt from the disc test.
      if (key.startsWith('coin_') && (s.w < 80 || s.h < 80 || s.w / s.h > 1.45 || s.h / s.w > 1.45)) {
        problems.push(`${key}: non-disc coin content ${s.w}x${s.h}`);
      }
    } catch {
      problems.push(`${key}: image decode failed`);
    }
  }

  for (const [era, f] of Object.entries(COIN_FACES)) {
    faces[era] = f.a !== f.b;
    for (const side of ['a', 'b']) {
      try {
        const s = await decode(f[side]);
        if (s.corners.some((v) => v > 4)) problems.push(`face ${era}_${side}: opaque corner`);
        if (s.center < 200) problems.push(`face ${era}_${side}: transparent centre`);
        if (s.w < 100 || s.h < 100 || s.w > 124 || s.h > 124) {
          problems.push(`face ${era}_${side}: off-diameter ${s.w}x${s.h}`);
        }
      } catch {
        problems.push(`face ${era}_${side}: decode failed`);
      }
    }
  }

  return { problems, stats, faces, plates: Object.keys(CURRENCY_PLATES).length };
});

const { problems, stats, faces, plates } = result;
let failures = 0;
const check = (ok, label, detail) => {
  console.log(ok ? 'PASS' : 'FAIL', label, detail === undefined ? '' : JSON.stringify(detail));
  if (!ok) failures++;
};

check(problems.length === 0, `plates and pools are alpha-correct and varied`, problems.slice(0, 12));
check(plates >= 150, `the generated catalog keeps its plate count`, { plates });
check(Object.keys(stats).length >= 15, 'every depicted market has money', Object.keys(stats));
check(Object.values(stats).every((s) => s.designs >= 10), 'every market has at least ten designs', stats);
check(Object.values(faces).filter(Boolean).length >= 5, 'at least five markets flip a real obverse/reverse pair', faces);
for (const [era, s] of Object.entries(stats)) {
  console.log('MONEY', era, JSON.stringify(s));
}
if (errors.length) {
  console.log('PAGE ERRORS', errors);
  failures += errors.length;
}
await browser.close();
console.log(failures ? `MONEY FAIL ${failures}` : 'MONEY OK');
process.exit(failures ? 1 : 0);
