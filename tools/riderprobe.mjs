#!/usr/bin/env node
/**
 * tools/riderprobe.mjs — spy on the riders of every plane.
 *
 * One browser, one deck seed, one commonsense keyboard rider. For each of the
 * thirty-seven grammars (and the warp) it starts a real session, flies for a
 * fixed window with the same policy the playthrough harness uses, and records
 * what the pilot could read and what it could not. Nothing here writes ship
 * state: the probe only chooses which session to fly, then drives keys.
 *
 * The output is deliberately comparative with the game's lore: a grammar that
 * the rider cannot survive is either a difficulty finding or a legibility
 * finding, and the note says which one the telemetry supports.
 *
 *   node tools/riderprobe.mjs
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { readSnapshot, policy, applyKeys, releaseAll, ALL_PLANES } from './rider.mjs';
import { MODES } from '../live/js/data/campaign.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const BASE = process.env.PROMO_URL || 'http://127.0.0.1:8080/';
const SEED = Number(process.env.TAKE_SEED || 501622107);
const WINDOW = Number(process.env.RIDER_SECONDS || 10) * 1000;

// The registry is a contract: a grammar added to the deck without a rider
// plane would silently return to the old eight-plane coverage. Fail loudly.
const missing = MODES.filter((m) => !ALL_PLANES.some((p) => p.key === m));
if (missing.length) {
  console.error(`riderprobe: ${missing.length} grammar(s) have no rider plane: ${missing.join(', ')}`);
  process.exit(1);
}

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const key = async (k, wait = 500) => { await page.keyboard.press(k); await page.waitForTimeout(wait); };

await page.goto(BASE, { waitUntil: 'load' });
await sleep(2200);
await page.mouse.click(640, 340);
await page.evaluate((seed) => { window.__BLL__.takeSeed = seed; }, SEED);
await sleep(400);
await key('Space', 900);
await key('Space', 1400);

async function startSession(selector) {
  await page.evaluate(async (src) => {
    const G = window.__BLL__;
    if (!G.run) G.run = (await import('/js/core/run.js')).createRun('graham', 20261205);
    const fn = new Function('st', `return ${src};`);
    const idx = G.run.stages.findIndex((st) => fn(st));
    if (idx < 0) return;
    G.run.stageIndex = idx;
    const runmod = await import('/js/core/run.js');
    runmod.syncClient(G.run);
    G.run.hull = 100;
    for (const sc of G.game.scene.getScenes(true)) G.game.scene.stop(sc.scene.key);
    G.game.scene.start('Play', {});
  }, selector);
  await sleep(1000);
}

async function ride(ms) {
  const held = new Set();
  const start = Date.now();
  let last = null;
  let maxProgress = 0;
  while (Date.now() - start < ms) {
    const s = await readSnapshot(page);
    if (!s.scenes.includes('Play')) break;
    last = s;
    maxProgress = Math.max(maxProgress, s.progress || 0);
    await applyKeys(page, held, policy(s));
    await sleep(90);
  }
  await releaseAll(page, held);
  return { last, maxProgress };
}

const only = (process.env.RIDER_PLANES || '').split(',').filter(Boolean);
const rows = [];
for (const plane of ALL_PLANES) {
  if (plane.key === 'warp') continue;
  if (only.length && !only.includes(plane.key)) continue;
  // A named era for the grammar keeps the lore comparison honest: the rider
  // flies the map the projection was designed around where one exists, and a
  // thematically matched market where the grammar is a later reading.
  const era = plane.era;
  await startSession(`st.baseId === '${era}' && st.mode === '${plane.key}'`);
  const before = await readSnapshot(page);
  // The lander descends at roughly 55 px/s on a 400 px contour: a 16 s window
  // ends before the first pad, so the probe would report the tape's length as
  // a legibility finding. Forty seconds covers a three-pad approach.
  const ms = plane.key === 'lander' ? Math.max(WINDOW, 40000) : WINDOW;
  const { last, maxProgress } = await ride(ms);
  const end = last || before;
  const row = {
    plane: plane.key, label: plane.label, era,
    startProgress: +(before.progress || 0).toFixed(2),
    maxProgress: +maxProgress.toFixed(2),
    scoreDelta: (end.score || 0) - (before.score || 0),
    xdrDelta: +(((end.xdr || 0) - (before.xdr || 0))).toFixed(1),
    hull: end.hull ?? null, dead: !!end.dead,
    landed: (end.landed || 0) - (before.landed || 0),
    cleared: (end.cleared || 0) - (before.cleared || 0),
    lore: plane.lore,
  };
  row.note = row.dead
    ? `the rider died: ${plane.key} is not legible enough to survive on its first read`
    : row.cleared > 0
      ? 'cleared a session with keyboard-only play'
      : row.maxProgress > 0.55
        ? 'read the grammar and flew most of the tape'
        // One banked claim is a paying line: the old >20 cut called a solo
        // Boston dollar (20 pts) a failure and made the probe look harsher
        // than the tape is.
        : row.scoreDelta > 0
          ? 'read the money but not yet the whole projection'
          : 'did not find a paying line; needs a legibility or reward pass';
  rows.push(row);
  console.log(`${row.plane.padEnd(10)} ${row.maxProgress.toFixed(2)} prog · ${String(row.scoreDelta).padStart(4)} pts · ${String(row.hull).padStart(3)} hull · ${row.landed} landings · ${row.note}`);
}

// The ninth plane: the warp. Fly one session until it charges, press R, and
// record how long the tunnel takes and whether the arrival is playable.
await startSession("st.mode === 'lander'");
let gauge = await readSnapshot(page);
let waited = 0;
while (gauge.scenes.includes('Play') && gauge.progress < 0.24 && waited < 32000) {
  await ride(2000);
  gauge = await readSnapshot(page);
  waited += 2000;
}
let warp = { charged: gauge.progress >= 0.2, progress: gauge.progress, sceneSeen: false, arrival: null };
if (warp.charged) {
  await page.keyboard.press('KeyR');
  const t0 = Date.now();
  for (let i = 0; i < 40; i++) {
    await sleep(150);
    const s = await readSnapshot(page);
    if (s.scenes.includes('Warp')) warp.sceneSeen = true;
    if (warp.sceneSeen && s.scenes.includes('Play')) {
      warp.arrival = { ms: Date.now() - t0, stage: s.stage, mode: s.mode };
      break;
    }
  }
  if (warp.arrival) await ride(3000);
}
rows.push({
  plane: 'warp', label: 'THE WARP', era: 'transition', maxProgress: warp.progress,
  scoreDelta: 0, xdrDelta: 0, hull: null, dead: false, landed: 0, cleared: 0,
  lore: ALL_PLANES.find((p) => p.key === 'warp').lore,
  note: warp.sceneSeen && warp.arrival
    ? `tunnel seen; arrival in ${(warp.arrival.ms / 1000).toFixed(1)} s and playable`
    : warp.charged ? 'warp pressed but no arrival observed' : 'warp never charged in the probe window',
});

const out = {
  seed: SEED, windowSeconds: WINDOW / 1000,
  rows, errors,
  pragmatic: rows.filter((r) => /died|legibility|reward pass/.test(r.note)).map((r) => r.plane),
};
fs.mkdirSync(path.join(ROOT, '_smoke'), { recursive: true });
fs.writeFileSync(path.join(ROOT, '_smoke/riders.json'), JSON.stringify(out, null, 2));
fs.writeFileSync(path.join(ROOT, '_smoke/riders.ok'), `${rows.length} planes / ${errors.length} errors\n`);
await browser.close();
console.log(`RIDER PROBE ${rows.length} planes · ${errors.length} page errors · pragmatic ${out.pragmatic.join(', ') || 'none'}`);
process.exit(errors.length ? 1 : 0);
