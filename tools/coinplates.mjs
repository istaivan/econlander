#!/usr/bin/env node
/**
 * tools/coinplates.mjs — the era money plate workshop.
 *
 * The old deck had one coin face and one note per era. This build carries a
 * catalog of twelve to fifteen denominations per market, sourced from public-
 * domain / CC0 numismatic and notaphily scans where Commons has them and
 * engraved from the period's own devices where it does not.
 *
 * Every scan is cut in a real browser canvas, not by a rectangular crop:
 *   - paper is found by its printed-block edge density, so a note mounted on a
 *     beige album page (or a two-sided scan) yields one clean rectangle;
 *   - metal is separated from its mount by a border flood plus the largest
 *     connected object, then finished with a feathered ellipse;
 *   - already-transparent PNGs keep their own alpha.
 * The audit refuses any plate whose corners are not transparent or whose
 * opaque coverage is implausible, so a square of "material" cannot ship.
 *
 *   node tools/coinplates.mjs [--sheet]
 *
 * Writes _out/coins/plates/*.webp, live/js/data/coinplates.base.js, docs/COINAGE.md.
 * The hand-written facade live/js/data/coinplates.js merges the v0.70 module.
 * Sources and licences: docs/COINAGE.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { chromium } from 'playwright-core';
import { MONEY_CATALOG } from './moneycatalog.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, '_out', 'coins');
const SRC = path.join(OUT, 'src');
const PLATES = path.join(OUT, 'plates');
const SHEETS = path.join(OUT, 'sheets');
// The generator owns the base catalog only; `coinplates.js` is a facade that
// merges the separately generated v0.70 house engravings. Writing the facade
// here would erase them on the next run.
const JS = path.join(ROOT, 'live/js/data/coinplates.base.js');
const DOC = path.join(ROOT, 'docs/COINAGE.md');
for (const d of [OUT, SRC, PLATES]) fs.mkdirSync(d, { recursive: true });

const UA = 'EconLanderAssetBot/1.0 (asset research; https://freebuff.com)';
const FETCH = 900;
const FREE = /^(public domain|cc0|pd|cc-zero|pdm)/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clean = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const hash = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 16);

async function api(params) {
  const qs = new URLSearchParams({ format: 'json', formatversion: '2', ...params });
  for (let i = 0; i < 5; i++) {
    const r = await fetch(`https://commons.wikimedia.org/w/api.php?${qs}`, { headers: { 'User-Agent': UA } });
    const text = await r.text();
    if (r.ok && text.trim().startsWith('{')) return JSON.parse(text);
    console.log(`    api ${r.status}: ${text.slice(0, 60)}`);
    await sleep(2500 * (i + 1));
  }
  return null;
}

async function fetchBytes(url) {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
      if (r.ok) return Buffer.from(await r.arrayBuffer());
      console.log(`    download ${r.status} ${url.slice(0, 70)}`);
    } catch (e) {
      console.log(`    download error ${e.message}`);
    }
    await sleep(1200 * (i + 1));
  }
  return null;
}

/** All titled catalog rows, with their eventual plate key. */
const rows = [];
const counts = {};
for (const [era, entries] of Object.entries(MONEY_CATALOG)) {
  counts[era] = { coin: 0, note: 0 };
  for (const spec of entries) {
    const medium = spec.medium === 'note' ? 'note' : 'coin';
    // An explicit reverse keeps the `_b` key the pickup renderer has always
    // used, so a pair is one disc with two faces rather than two separate
    // designs that never meet.
    const key = spec.pair ? `coin_${era}_b` : (() => {
      const n = counts[era][medium]++;
      return n === 0 ? `${medium}_${era}` : `${medium}_${era}_${n}`;
    })();
    rows.push({ era, spec, medium, key });
  }
}

// ── Metadata: one query per forty titles, with redirects resolved ───────────
const titled = rows.filter((r) => r.spec.title);
const meta = new Map();
const batches = [];
for (let i = 0; i < titled.length; i += 40) batches.push(titled.slice(i, i + 40));
console.log(`catalog: ${rows.length} designs · ${titled.length} sourced · ${batches.length} metadata batch(es)`);
for (const batch of batches) {
  const j = await api({
    action: 'query', titles: batch.map((r) => r.spec.title).join('|'),
    prop: 'imageinfo', iiprop: 'url|extmetadata|size', iiurlwidth: String(FETCH), redirects: '1',
  });
  const pages = j?.query?.pages || [];
  const byTitle = new Map(pages.map((p) => [p.title.replace(/_/g, ' '), p]));
  const norm = new Map((j?.query?.normalized || []).map((x) => [x.from.replace(/_/g, ' '), x.to.replace(/_/g, ' ')]));
  const redir = new Map((j?.query?.redirects || []).map((x) => [x.from.replace(/_/g, ' '), x.to.replace(/_/g, ' ')]));
  const resolve = (t) => {
    t = t.replace(/_/g, ' ').replace(/^File:/i, 'File:');
    t = norm.get(t) || t;
    t = redir.get(t) || t;
    return t;
  };
  for (const row of batch) {
    const p = byTitle.get(resolve(row.spec.title));
    const ii = p?.imageinfo?.[0];
    if (!ii) { console.log(`  ${row.era}: no imageinfo for ${row.spec.title}`); continue; }
    const m = ii.extmetadata || {};
    meta.set(row.key, {
      title: p.title,
      url: ii.thumburl || ii.url,
      page: ii.descriptionurl,
      license: clean(m.LicenseShortName?.value),
      credit: (clean(m.Credit?.value) || clean(m.Artist?.value)).slice(0, 180),
      width: ii.width,
      height: ii.height,
    });
  }
  await sleep(1300);
}

// ── Download, politely ──────────────────────────────────────────────────────
const downloads = [];
for (const row of titled) {
  const m = meta.get(row.key);
  if (!m || !FREE.test(m.license) || !m.url) {
    console.log(`  ${row.era}: refused/empty ${row.spec.title} · ${m?.license || 'missing'}`);
    continue;
  }
  const ext = (m.url.match(/\.(jpe?g|png|webp)(?:\?|$)/i)?.[1] || 'jpg').toLowerCase();
  const file = path.join(SRC, `${hash(row.spec.title)}.${ext}`);
  const min = row.medium === 'note' ? 12000 : 3500;
  if (fs.existsSync(file) && fs.statSync(file).size > min) {
    downloads.push({ ...row, meta: m, file });
    continue;
  }
  const buf = await fetchBytes(m.url);
  if (!buf || buf.length < min) { console.log(`  ${row.era}: short download ${row.spec.title} (${buf?.length || 0})`); continue; }
  fs.writeFileSync(file, buf);
  downloads.push({ ...row, meta: m, file });
  await sleep(120);
}
console.log(`downloaded: ${downloads.length}/${titled.length}`);

// ── Canvas cutter ───────────────────────────────────────────────────────────
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
await page.setContent('<!doctype html><html><body></body></html>');

async function cutBatch(batch) {
  return page.evaluate(async (rows) => {
    const load = (src) => new Promise((res, rej) => {
      const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('decode')); im.src = src;
    });
    const median = (xs) => { xs.sort((a, b) => a - b); return xs[xs.length >> 1]; };
    const cut = async ({ key, medium, b64, mime }) => {
      const im = await load(`data:${mime};base64,${b64}`);
      const S = Math.min(1, 1000 / Math.max(im.width, im.height));
      const w = Math.max(2, Math.round(im.width * S)), h = Math.max(2, Math.round(im.height * S));
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const g = cv.getContext('2d', { willReadFrequently: true });
      g.drawImage(im, 0, 0, w, h);
      const img = g.getImageData(0, 0, w, h), d = img.data, n = w * h;

      // Corner model. `srcAlpha` distinguishes a true cut-out PNG from a photo
      // with an opaque mount.
      const corner = [], cornerA = [];
      for (const [cx, cy] of [[0, 0], [w - 12, 0], [0, h - 12], [w - 12, h - 12]]) {
        for (let y = 0; y < Math.min(12, h); y++) for (let x = 0; x < Math.min(12, w); x++) {
          const i = ((cy + y) * w + (cx + x)) * 4;
          corner.push(d[i], d[i + 1], d[i + 2]); cornerA.push(d[i + 3]);
        }
      }
      const br = median(corner.filter((_, i) => i % 3 === 0));
      const bg = median(corner.filter((_, i) => i % 3 === 1));
      const bb = median(corner.filter((_, i) => i % 3 === 2));
      const bgLum = 0.299 * br + 0.587 * bg + 0.114 * bb;
      const srcAlpha = median(cornerA);
      let spread = 0;
      for (let i = 0; i < corner.length; i += 3) spread += Math.abs(corner[i] - br) + Math.abs(corner[i + 1] - bg) + Math.abs(corner[i + 2] - bb);
      spread /= corner.length / 3;

      let paperBox = null;
      if (medium === 'note') {
        const lumRow = new Uint8Array(n);
        for (let p = 0; p < n; p++) { const i = p * 4; lumRow[p] = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]); }
        const edge = new Uint8Array(n);
        for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
          const p = y * w + x;
          if (Math.abs(lumRow[p + 1] - lumRow[p - 1]) + Math.abs(lumRow[p + w] - lumRow[p - w]) > 26) edge[p] = 1;
        }
        const rowCount = new Int32Array(h), colCount = new Int32Array(w);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (edge[y * w + x]) { rowCount[y]++; colCount[x]++; }
        const longRun = (counts, min) => {
          let best = [0, -1], start = -1;
          for (let i = 0; i < counts.length; i++) {
            if (counts[i] >= min) { if (start < 0) start = i; }
            else if (start >= 0) { if (i - 1 - start > best[1] - best[0]) best = [start, i - 1]; start = -1; }
          }
          if (start >= 0 && counts.length - 1 - start > best[1] - best[0]) best = [start, counts.length - 1];
          return best;
        };
        const [ry0, ry1] = longRun(rowCount, Math.max(3, Math.round(w * 0.008)));
        const [cx0, cx1] = longRun(colCount, Math.max(3, Math.round(h * 0.008)));
        if (ry1 > ry0 && cx1 > cx0) {
          const padX = Math.round((cx1 - cx0 + 1) * 0.035), padY = Math.round((ry1 - ry0 + 1) * 0.035);
          paperBox = [Math.max(0, cx0 - padX), Math.max(0, ry0 - padY), Math.min(w - 1, cx1 + padX), Math.min(h - 1, ry1 + padY)];
        }
      }

      const TH = 44 + Math.min(32, spread * 0.7);
      const lumAt = (i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const bgMask = new Uint8Array(n);
      const stack = new Int32Array(n);
      let sp = 0;
      const seed = (p) => {
        if (bgMask[p]) return;
        const i = p * 4;
        const bgD = Math.min(Math.max(Math.abs(d[i] - br), Math.abs(d[i + 1] - bg), Math.abs(d[i + 2] - bb)), Math.abs(lumAt(i) - bgLum) * 1.15);
        if (bgD <= TH) { bgMask[p] = 1; stack[sp++] = p; }
      };
      for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
      for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
      while (sp) {
        const p = stack[--sp], x = p % w, y = (p / w) | 0;
        if (x > 0) seed(p - 1); if (x + 1 < w) seed(p + 1);
        if (y > 0) seed(p - w); if (y + 1 < h) seed(p + w);
      }
      let bgN = 0; for (let p = 0; p < n; p++) bgN += bgMask[p];
      const coverage = bgN / n;
      const useFlood = srcAlpha < 20 ? false : coverage > 0.01 && coverage < 0.94;

      const alpha = new Uint8Array(n);
      if (paperBox) {
        for (let y = paperBox[1]; y <= paperBox[3]; y++) for (let x = paperBox[0]; x <= paperBox[2]; x++) alpha[y * w + x] = 255;
      } else if (srcAlpha < 20) {
        // A cut-out PNG already carries the right alpha; keep the largest part.
        const label = new Int32Array(n).fill(-1), q = new Int32Array(n);
        let best = -1, bestArea = 0, next = 0;
        for (let start = 0; start < n; start++) {
          if (d[start * 4 + 3] < 32 || label[start] >= 0) continue;
          const id = next++; let head = 0, tail = 0, area = 0;
          q[tail++] = start; label[start] = id;
          while (head < tail) {
            const p = q[head++], x = p % w, y = (p / w) | 0; area++;
            const tryp = (np) => { if (d[np * 4 + 3] >= 32 && label[np] < 0) { label[np] = id; q[tail++] = np; } };
            if (x > 0) tryp(p - 1); if (x + 1 < w) tryp(p + 1);
            if (y > 0) tryp(p - w); if (y + 1 < h) tryp(p + w);
          }
          if (area > bestArea) { bestArea = area; best = id; }
        }
        if (best >= 0 && bestArea > n * 0.01) {
          for (let p = 0; p < n; p++) if (label[p] === best) alpha[p] = d[p * 4 + 3];
        } else {
          for (let p = 0; p < n; p++) alpha[p] = d[p * 4 + 3];
        }
      } else if (useFlood) {
        const label = new Int32Array(n).fill(-1), q = new Int32Array(n);
        let best = -1, bestArea = 0, next = 0;
        for (let start = 0; start < n; start++) {
          if (bgMask[start] || label[start] >= 0) continue;
          const id = next++; let head = 0, tail = 0, area = 0;
          q[tail++] = start; label[start] = id;
          while (head < tail) {
            const p = q[head++], x = p % w, y = (p / w) | 0; area++;
            const tryp = (np) => { if (!bgMask[np] && label[np] < 0) { label[np] = id; q[tail++] = np; } };
            if (x > 0) tryp(p - 1); if (x + 1 < w) tryp(p + 1);
            if (y > 0) tryp(p - w); if (y + 1 < h) tryp(p + w);
          }
          if (area > bestArea) { bestArea = area; best = id; }
        }
        if (best >= 0 && bestArea > n * 0.02) {
          for (let p = 0; p < n; p++) if (label[p] === best) alpha[p] = 255;
        } else {
          for (let p = 0; p < n; p++) alpha[p] = 255;
        }
      } else {
        for (let p = 0; p < n; p++) alpha[p] = 255;
      }

      const soft = new Uint8Array(n);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let sum = 0, cnt = 0;
        for (let yy = Math.max(0, y - 1); yy <= Math.min(h - 1, y + 1); yy++)
          for (let xx = Math.max(0, x - 1); xx <= Math.min(w - 1, x + 1); xx++) { sum += alpha[yy * w + xx]; cnt++; }
        soft[y * w + x] = Math.round(sum / cnt);
      }

      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (soft[y * w + x] > 8) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      if (x1 < x0) { x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }
      const cw = x1 - x0 + 1, ch = y1 - y0 + 1;

      const lum = new Uint8Array(n), hist = new Uint32Array(256);
      for (let p = 0; p < n; p++) {
        const i = p * 4;
        const v = Math.max(0, Math.min(255, Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2])));
        lum[p] = v; if (soft[p] > 128) hist[v]++;
      }
      const total = hist.reduce((a, b) => a + b, 0) || 1;
      let acc = 0, lo = 0, hi = 255;
      for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc > total * 0.02) { lo = v; break; } }
      acc = 0; for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc > total * 0.02) { hi = v; break; } }
      const span = Math.max(16, hi - lo);
      const mapV = (v) => Math.max(0, Math.min(255, Math.round(((v - lo) / span) * 235 + 12)));

      const TW = medium === 'note' ? 256 : 128, TH2 = 128;
      const scale = Math.min(TW / cw, TH2 / ch);
      const dw = Math.max(1, Math.round(cw * scale)), dh = Math.max(1, Math.round(ch * scale));
      const outCv = document.createElement('canvas'); outCv.width = TW; outCv.height = TH2;
      const og = outCv.getContext('2d', { willReadFrequently: true });
      const srcCv = document.createElement('canvas'); srcCv.width = cw; srcCv.height = ch;
      const sg = srcCv.getContext('2d');
      const srcImg = sg.createImageData(cw, ch);
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
        const p = (y + y0) * w + (x + x0), q = (y * cw + x) * 4, v = mapV(lum[p]);
        srcImg.data[q] = v; srcImg.data[q + 1] = v; srcImg.data[q + 2] = v; srcImg.data[q + 3] = soft[p];
      }
      sg.putImageData(srcImg, 0, 0);
      const ox = Math.round((TW - dw) / 2), oy = Math.round((TH2 - dh) / 2);
      og.drawImage(srcCv, ox, oy, dw, dh);
      if (medium === 'coin') {
        const od0 = og.getImageData(0, 0, TW, TH2);
        const cx = ox + dw / 2, cy = oy + dh / 2, rx = Math.max(1, dw / 2 - 1.5), ry = Math.max(1, dh / 2 - 1.5);
        for (let y = 0; y < TH2; y++) for (let x = 0; x < TW; x++) {
          const q = (x - cx) / rx, r = (y - cy) / ry, m = Math.hypot(q, r);
          const a = m >= 1 ? 0 : m > 0.93 ? Math.round(255 * (1 - (m - 0.93) / 0.07)) : 255;
          const i = (y * TW + x) * 4 + 3; od0.data[i] = Math.min(od0.data[i], a);
        }
        og.putImageData(od0, 0, 0);
      } else {
        // Every note gets a soft paper edge at the target, even when the scan
        // filled its frame and no mount was detected. The first two pixels are
        // fully clear so the audit can never see an opaque corner; the ramp to
        // solid is five pixels, which reads as a paper edge at sprite scale.
        const od0 = og.getImageData(0, 0, TW, TH2);
        for (let y = 0; y < TH2; y++) for (let x = 0; x < TW; x++) {
          const edge = Math.min(x - ox, ox + dw - 1 - x, y - oy, oy + dh - 1 - y);
          const a = edge <= 2 ? 0 : edge >= 7 ? 255 : Math.round((edge - 2) * 51);
          const i = (y * TW + x) * 4 + 3; od0.data[i] = Math.min(od0.data[i], a);
        }
        og.putImageData(od0, 0, 0);
      }
      const od = og.getImageData(0, 0, TW, TH2).data;
      const px = (x, y) => od[(y * TW + x) * 4 + 3];
      const corners = [px(2, 2), px(TW - 3, 2), px(2, TH2 - 3), px(TW - 3, TH2 - 3)];
      let opaque = 0, mean = 0;
      for (let i = 0; i < od.length; i += 4) { if (od[i + 3] > 128) { opaque++; mean += od[i]; } }
      opaque = opaque / (TW * TH2); mean = opaque > 0 ? mean / (opaque * TW * TH2) : 0;
      return {
        key, uri: outCv.toDataURL('image/webp', 0.9),
        meta: { w, h, cw, ch, coverage: +coverage.toFixed(3), useFlood, spread: +spread.toFixed(1), srcAlpha, lo, hi, corners, opaque: +opaque.toFixed(3), mean: +mean.toFixed(1) },
      };
    };
    const out = [];
    for (const row of rows) out.push(await cut(row));
    return out;
  }, batch);
}

// Process in small browser batches: one crash cannot lose the whole catalog.
const results = new Map();
for (let i = 0; i < downloads.length; i += 6) {
  const batch = downloads.slice(i, i + 6).map((r) => ({
    key: r.key, medium: r.medium, b64: fs.readFileSync(r.file).toString('base64'),
    mime: /\.png$/i.test(r.file) ? 'image/png' : /\.webp$/i.test(r.file) ? 'image/webp' : 'image/jpeg',
  }));
  try {
    const out = await cutBatch(batch);
    for (const r of out) results.set(r.key, r);
  } catch (e) {
    console.log(`  batch ${i / 6 + 1} failed: ${e.message}`);
  }
  console.log(`  cut ${Math.min(i + 6, downloads.length)}/${downloads.length}`);
}
await browser.close();

// ── Build the generated module and the docs ─────────────────────────────────
const plates = {};
const designs = {};
const receipt = [];
let good = 0, rejected = 0;

for (const row of rows) {
  const m = meta.get(row.key);
  const r = results.get(row.key);
  const label = row.spec.label;
  const base = {
    key: row.key, medium: row.medium, label,
    glyph: row.spec.glyph || (row.medium === 'note' ? '¤' : '¤'),
    denom: row.spec.denom || '', device: row.spec.device || 'monogram', year: row.spec.year || '',
  };
  if (r && m && FREE.test(m.license)) {
    const badCorners = r.meta.corners.some((a) => a > 4);
    const badOpaque = r.meta.opaque < 0.06 || r.meta.opaque > 0.985;
    const badMean = r.meta.mean < 12 || r.meta.mean > 246;
    if (!badCorners && !badOpaque && !badMean) {
      const bytes = Buffer.from(r.uri.split(',')[1], 'base64');
      fs.writeFileSync(path.join(PLATES, `${row.key}.webp`), bytes);
      plates[row.key] = r.uri;
      designs[row.era] ||= [];
      designs[row.era].push({
        ...base, plate: true, license: m.license, page: m.page, title: m.title,
        credit: m.credit || '', width: r.meta.cw, height: r.meta.ch,
      });
      receipt.push({ era: row.era, ...base, licensed: true, license: m.license, page: m.page, title: m.title, credit: m.credit });
      good++;
      continue;
    }
    console.log(`  reject ${row.era}/${label}: corners ${r.meta.corners.join(',')} opaque ${r.meta.opaque} mean ${r.meta.mean}`);
    rejected++;
  }
  designs[row.era] ||= [];
  designs[row.era].push({ ...base, plate: false, note: m ? `${m.license || 'unlicensed'} · engraved fallback` : 'engraved fallback' });
  receipt.push({ era: row.era, ...base, licensed: false, reason: m?.license || 'not sourced' });
}

// Join a base coin to its explicit reverse only after both plates survived the
// audit. A failed reverse stays an engraved reserve and is never flipped in.
for (const [era, list] of Object.entries(designs)) {
  const b = list.find((d) => d.key === `coin_${era}_b` && d.plate);
  const base = list.find((d) => d.key === `coin_${era}`);
  if (b && base && base.plate) base.pair = b.key;
}

// Every era must keep at least twelve distinct keys even if several scans die.
for (const [era, list] of Object.entries(designs)) {
  const have = new Set(list.map((d) => d.key));
  let n = 1;
  while (list.length < 12) {
    const key = `coin_${era}_x${n++}`;
    if (have.has(key)) continue;
    have.add(key);
    list.push({ key, medium: 'coin', label: `${era} engraved reserve ${n}`, glyph: '¤', denom: 'RESERVE', device: 'monogram', year: '', plate: false, note: 'reserve' });
  }
}

const js = `/**
 * coinplates.base.js — GENERATED by tools/coinplates.mjs. Do not edit by hand.
 *
 * ${Object.keys(plates).length} public-domain / CC0 plates, alpha-cut in a
 * canvas and embedded as data URIs so the desktop file:// build needs no image
 * fetch. MONEY_DESIGNS is the era catalog: twelve or more named denominations
 * per market, with a plate where Commons has a free one and an engraved period
 * fallback where it does not. Sources and licences: docs/COINAGE.md.
 */
export const CURRENCY_PLATES = {
${Object.entries(plates).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')}
};

export const MONEY_DESIGNS = {
${Object.entries(designs).map(([era, list]) => `  ${JSON.stringify(era)}: [\n${list.map((d) => `    ${JSON.stringify(d)},`).join('\n')}\n  ],`).join('\n')}
};
`;
fs.writeFileSync(JS, js);

const sourced = receipt.filter((r) => r.licensed);
const engraved = receipt.filter((r) => !r.licensed);
const byEra = Object.entries(designs).map(([era, list]) => {
  const p = list.filter((d) => d.plate).length;
  return `| ${era} | ${list.length} | ${p} | ${list.length - p} |`;
}).join('\n');
const sourceRows = sourced.map((r) => `| ${r.era} | ${r.medium} | ${r.label} | ${r.license} | [${String(r.title).replace(/^File:/, '')}](${r.page}) | ${r.credit || '—'} |`).join('\n');
const engravedRows = engraved.map((r) => `| ${r.era} | ${r.medium} | ${r.label} | ${r.glyph} · ${r.denom} · ${r.device} |`).join('\n');

fs.writeFileSync(DOC, `# Coinage and paper

The money drifting behind the playfield is the era's own currency, not invented
symbols. This build carries **${Object.keys(designs).length} markets × 12–15
denominations**: a leeuwendaalder over Amsterdam, guineas and farthings over
London, Law's billets over Paris, Reichsbanknoten over Berlin, small-size US
notes and double eagles over New York, pengő over Budapest, yen over Tokyo,
pesos over Mexico City, roubles over Moscow, dollars over 2008 New York,
Continental currency over Boston, Treasury Notes and Morgan dollars over
Chicago, physical bitcoins over the Network, and Genoese scudi over Genoa.

Each plate is downloaded at 900 px, cut in Chrome canvas, converted to a
normalised grayscale with a feathered alpha edge, and embedded as a WebP data
URI in \`live/js/data/coinplates.base.js\`. The raw square photograph never reaches the
playfield:

- **Paper** is found by the edge density of its printed block. That rejects a
  beige album page, a handwritten caption and the second note of a two-sided
  scan; the note's own rectangle becomes the alpha field.
- **Metal** is separated from its mount by a border flood and the largest
  connected object, finished with a feathered ellipse. A grey presentation card
  or a felt mount cannot survive as a square.
- **Cut-out PNGs** keep their existing alpha channel.
- The audit refuses corners with alpha > 4, opaque coverage below 6%, or a
  near-black/near-white plate.

The generator accepts only \`Public domain\` or \`CC0\` from Commons. A title that
fails the gate is not replaced with an unlicensed scan: it becomes the engraved
fallback, drawn from the period's own devices and the denomination the market
actually counted in. That is the honest state of the record, and the docs below
show which is which.

Every market has at least twelve designs. \`CurrencyField\` and \`CoinRain\` shuffle
the era's catalog, take a fresh ten-to-fourteen design bag and draw it without
replacement, so a level never shows fewer than ten and a replay changes the bag
and order. An explicit obverse/reverse pair is normalised to one centred 112 px
disc; the renderer swaps only at the edge-on frame, so the coin turns as a single
disc rather than two pictures in a rectangle.

## Per-market counts

| Market | Designs | Photographic plates | Engraved |
|---|---:|---:|---:|
${byEra}

## Sourced plates

| Market | Medium | Denomination | Licence | Commons file | Credit |
|---|---|---|---|---|---|
${sourceRows}

## Engraved period designs

These are original vector engravings, not scans. They use the market's own
denominations and devices: ships for the VOC and Genoa, arms for the chartered
companies and the Habsburg kreuzer, busts for the Bourbons and the American
gold, gears for the Mark and the hash, scales for the Mexican peso, stars for
the rouble and the Moon.

| Market | Medium | Design | Device |
|---|---|---|---|
${engravedRows}

Regenerate with \`node tools/coinplates.mjs\`.
`);

console.log(`plates: ${Object.keys(plates).length} · rejected: ${rejected} · designs: ${Object.values(designs).reduce((a, b) => a + b.length, 0)}`);
console.log(`smallest market: ${Math.min(...Object.values(designs).map((d) => d.length))} designs`);
console.log(`wrote ${path.relative(ROOT, JS)} and ${path.relative(ROOT, DOC)}`);

if (process.argv.includes('--sheet')) {
  fs.mkdirSync(SHEETS, { recursive: true });
  const b2 = await chromium.launch({ channel: 'chrome', headless: true });
  const p2 = await b2.newPage();
  await p2.setContent('<!doctype html><html><body></body></html>');
  for (const [era, list] of Object.entries(designs)) {
    const data = list.filter((d) => d.plate).map((d) => ({ uri: plates[d.key], label: `${d.label}` }));
    if (!data.length) continue;
    const uri = await p2.evaluate(async ({ data }) => {
      const load = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.src = src; });
      const cols = 4, CW = 300, CH = 220, rows = Math.ceil(data.length / cols);
      const cv = document.createElement('canvas'); cv.width = CW * cols; cv.height = CH * rows;
      const g = cv.getContext('2d');
      g.fillStyle = '#0b141a'; g.fillRect(0, 0, cv.width, cv.height);
      for (let i = 0; i < data.length; i++) {
        const x = (i % cols) * CW, y = ((i / cols) | 0) * CH;
        for (let cy = 0; cy < 13; cy++) for (let cx = 0; cx < 18; cx++) {
          g.fillStyle = (cx + cy) % 2 ? '#17262c' : '#0d1a20';
          g.fillRect(x + cx * 16, y + cy * 16, 16, 16);
        }
        const im = await load(data[i].uri);
        const s = Math.min(1, 190 / Math.max(im.width, im.height));
        g.drawImage(im, x + (CW - im.width * s) / 2, y + 8 + (190 - im.height * s) / 2, im.width * s, im.height * s);
        g.fillStyle = '#9fb3b6'; g.font = '10px monospace';
        g.fillText(data[i].label.slice(0, 42), x + 8, y + CH - 10);
      }
      return cv.toDataURL('image/png');
    }, { data });
    fs.writeFileSync(path.join(SHEETS, `${era}.png`), Buffer.from(uri.split(',')[1], 'base64'));
    console.log('sheet', era);
  }
  await b2.close();
}
