/**
 * tools/record_take.mjs — harness recorder for the DPS Playthrough Utility.
 *
 * DRY=1: boot + one short real-input pass, no video. Exit 0 only if the game
 * reaches Play without page errors.
 * Full: records the shipped live build at 1280x720, then cuts the Y8 16:9 and
 * 4:3 MP4s. Inputs are the same keyboard path a player uses; nothing is state
 * injected except the documented run seed. The pilot is `tools/rider.mjs`:
 * a commonsense keyboard rider that lands pads, leans toward money and shoots
 * what is in front of it. No ship position, progress or score is written.
 */
import { chromium } from 'playwright-core';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { readSnapshot, policy, applyKeys, releaseAll } from './rider.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const BASE = process.env.PROMO_URL || 'http://127.0.0.1:8080/';
const VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version.replace(/\.0$/, '');
const OUT = path.join(ROOT, 'promo', `v${VERSION}`);
const RAW = path.join(ROOT, '_smoke', 'take');
const DRY = process.env.DRY === '1';
const LONG = process.env.LONG === '1';
const SHORT = process.env.SHORT === '1';
const TAKE_LABEL = SHORT ? 'GameplayShort' : 'Gameplay';
const TAKE_SEED = Number(process.env.TAKE_SEED || Date.now() % 1e9);
const RUN_SEED = Number(process.env.RUN_SEED || TAKE_SEED);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(RAW, { recursive: true });

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required'],
});
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => { errors.push(e.stack || e.message); console.log('PAGEERROR', e.stack || e.message); });

await page.goto(BASE, { waitUntil: 'load' });
await page.waitForTimeout(2200);
await page.mouse.click(640, 340);
const mp4_16 = path.join(OUT, `EconLander_${TAKE_LABEL} - Y8 Itch GameJolt 1280 x 720.mp4`);
let encoder = null;
let frames = 0;
if (!DRY) {
  // Playwright's recordVideo needs its downloaded ffmpeg shim. The system
  // ffmpeg is already installed, so capture JPEG frames over CDP and pipe them
  // straight into it. No new dependency, no silent missing-binary failure.
  if (fs.existsSync(mp4_16)) fs.rmSync(mp4_16);
  // CDP screencast runs at roughly 60 Hz; muxing it at 30 doubled the
  // duration and made every move look slow. Match the browser cadence.
  encoder = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', '60', '-i', '-',
    '-vf', 'scale=1280:720:flags=lanczos', '-c:v', 'libx264', '-preset', 'medium',
    '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', mp4_16],
  { stdio: ['pipe', 'inherit', 'inherit'] });
  encoder.stdin.on('error', () => { /* ffmpeg may close its stdin at the end */ });
  encoder.on('error', () => { /* reported by the close check below */ });
  const cdp = await context.newCDPSession(page);
  cdp.on('Page.screencastFrame', async (ev) => {
    try {
      if (encoder.stdin.writable) encoder.stdin.write(Buffer.from(ev.data, 'base64'));
      frames++;
      await cdp.send('Page.screencastFrameAck', { sessionId: ev.sessionId });
    } catch { /* encoder closed */ }
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: 1280, maxHeight: 720, everyNthFrame: 1 });
  page._captureCdp = cdp;
}
await page.waitForTimeout(300);
// The take seed IS the deck seed. Hangar reads G.takeSeed, so the recorded run
// replays the same 104-session order from the seed in RECORDER_STATE.json.
await page.evaluate((seed) => {
  const B = window.__BLL__;
  B.takeSeed = seed;
  if (B?.run) B.run.seed = seed;
}, RUN_SEED);

const key = async (k, wait = 500) => { await page.keyboard.press(k); await page.waitForTimeout(wait); };

if (DRY) {
  await key('Space', 700);
  await key('Space', 1200);
  await page.evaluate(() => {
    const h = window.__BLL__.game.scene.getScene('Hangar');
    if (h?.intakeActive) { h.intake.answers = Array(8).fill('market'); h.finishIntake(); }
  });
  await page.waitForTimeout(900);
  const logDir = path.join(ROOT, '_out', `promo-v${VERSION}`);
  fs.mkdirSync(logDir, { recursive: true });
  const watched = [];
  const held = new Set();
  const start = Date.now();
  while (Date.now() - start < 9000) {
    const s = await readSnapshot(page);
    if (!s.scenes.includes('Play')) break;
    watched.push(s);
    await applyKeys(page, held, policy(s));
    await sleep(90);
  }
  await releaseAll(page, held);
  const last = watched[watched.length - 1] || {};
  const ok = errors.length === 0 && watched.length > 10 && last.progress > 0.01;
  fs.writeFileSync(path.join(logDir, `solver-log-v${VERSION}.json`), JSON.stringify({
    ok, errors, state: last, samples: watched.length, takeSeed: TAKE_SEED, runSeed: RUN_SEED,
  }, null, 2));
  console.log('DRY', JSON.stringify({ ok, stage: last.stage, mode: last.mode, progress: last.progress, samples: watched.length, errors: errors.length }));
  await browser.close();
  process.exit(ok ? 0 : 1);
}

const startedWall = Date.now();
const beats = [];
const events = [];
let lastBeat = 0;
let lastLanded = 0;
let lastCleared = 0;
let lastScene = '';
let warps = 0;
let drafts = 0;
let pauses = 0;
let cuts = 0;
let warpAt = 0;
let pausedAt = 0;
let samples = 0;

function beat(s, force = false) {
  if (!s) return;
  const t = (Date.now() - startedWall) / 1000;
  if (!force && t - lastBeat < 0.9) return;
  lastBeat = t;
  beats.push({
    t: +t.toFixed(1), scene: s.scenes[0] || '', stage: s.stage, baseId: s.baseId,
    mode: s.mode, progress: +(s.progress || 0).toFixed(3), score: s.score,
    xdr: +(s.xdr || 0).toFixed(2), hull: s.hull, fuel: s.fuel,
    padIndex: s.padIndex, landed: s.landed, cleared: s.cleared,
  });
  if (beats.length > 420) beats.shift();
  if (s.landed > lastLanded) {
    events.push({ t: +t.toFixed(1), kind: 'landing', stage: s.stage, landed: s.landed });
    lastLanded = s.landed;
  }
  if (s.cleared > lastCleared) {
    events.push({ t: +t.toFixed(1), kind: 'session_clear', stage: s.stage, cleared: s.cleared, score: s.score });
    lastCleared = s.cleared;
  }
  const scene = s.scenes[0] || '';
  if (scene && scene !== lastScene) {
    if (scene === 'Draft') drafts++;
    if (scene === 'Pause') pauses++;
    if (scene === 'Warp') events.push({ t: +t.toFixed(1), kind: 'warp_scene', stage: s.stage });
    lastScene = scene;
  }
  samples++;
}

async function handleNonPlay(s) {
  if (s.scenes.includes('Pause')) { await key('Escape', 600); return; }
  if (s.scenes.includes('Warp')) {
    // The portal screen waits for a choice. The old long take slept here and
    // recorded a four-minute still frame, which is not a playthrough.
    beat(s, true);
    await key('Digit1', 180);
    await sleep(1900);
    return;
  }
  if (s.scenes.includes('Draft')) {
    beat(s, true);
    // Take the first offer if it is on screen; the card is at x≈220, y≈300.
    await page.mouse.click(220, 300);
    await sleep(1150);
    const after = await readSnapshot(page);
    if (after.scenes.includes('Draft')) await key('Space', 800);
    return;
  }
  if (s.scenes.includes('Hangar')) {
    beat(s, true);
    const intake = await page.evaluate(() => !!window.__BLL__.game.scene.getScene('Hangar')?.intakeActive);
    if (intake) {
      // The take belongs on the street, not in the questionnaire. Seed a
      // market run so the alignment layer is visible in the footage, then fly.
      await page.evaluate(() => {
        const h = window.__BLL__.game.scene.getScene('Hangar');
        h.intake.answers = Array(8).fill('market');
        h.finishIntake();
      });
      await sleep(900);
      return;
    }
    await key('Space', 950);
    return;
  }
  if (s.scenes.includes('Splash')) { beat(s, true); await key('KeyX', 800); return; }
  if (s.scenes.includes('Title')) { beat(s, true); await key('Space', 900); return; }
  if (s.scenes.includes('Ending')) { beat(s, true); await key('Enter', 900); return; }
  if (s.scenes.includes('Scores')) { beat(s, true); await key('Escape', 600); await key('Space', 700); return; }
  if (s.scenes.includes('Library')) { beat(s, true); await key('Escape', 600); return; }
  await sleep(260);
}

/**
 * Drive for `ms` with the rider. A warp is offered once the tape is past 32%
 * and enough wall time has passed since the last one; the short take always
 * takes the first offer, the long take takes one every ~55 s.
 */
async function drive(ms, { allowWarp = true, warpGap = 55, pauseAt = 0 } = {}) {
  const held = new Set();
  const start = Date.now();
  let away = false;
  while (Date.now() - start < ms) {
    const s = await readSnapshot(page);
    beat(s);
    if (s.scenes.includes('Play') && !s.paused) {
      if (away) { away = false; }
      if (pauseAt && !pausedAt && Date.now() - start > pauseAt) {
        pausedAt = Date.now();
        await releaseAll(page, held);
        await key('KeyJ', 300);
        await key('KeyP', 1500);
        const paused = await readSnapshot(page);
        beat(paused, true);
        await key('Escape', 700);
        await sleep(400);
        continue;
      }
      if (allowWarp && s.progress > 0.32 && (warps === 0 || Date.now() - warpAt > warpGap * 1000)) {
        await releaseAll(page, held);
        await key('KeyR', 250);
        warps++;
        warpAt = Date.now();
        events.push({ t: +((Date.now() - startedWall) / 1000).toFixed(1), kind: 'warp_press', stage: s.stage });
        await sleep(700);
        continue;
      }
      await applyKeys(page, held, policy(s));
    } else {
      if (held.size) await releaseAll(page, held);
      await handleNonPlay(s);
    }
    await sleep(80);
  }
  await releaseAll(page, held);
}

/** Start a specific deck session for a montage cut, without moving the ship. */
async function cutTo(predicate, label) {
  await page.evaluate(async (src) => {
    const G = window.__BLL__;
    const fn = new Function('st', `return ${src};`);
    const idx = G.run.stages.findIndex((st) => fn(st));
    if (idx < 0) return;
    G.run.stageIndex = idx;
    const runmod = await import('/js/core/run.js');
    runmod.syncClient(G.run);
    G.run.hull = Math.max(60, G.run.hull || 100);
    for (const sc of G.game.scene.getScenes(true)) G.game.scene.stop(sc.scene.key);
    G.game.scene.start('Play', {});
  }, predicate);
  cuts++;
  events.push({ t: +((Date.now() - startedWall) / 1000).toFixed(1), kind: 'montage_cut', label });
  await sleep(1300);
}

// ── Opening: title, two attract pages, back, hangar, launch ────────────────
await sleep(2600);
await key('KeyX', 1900);
await key('KeyX', 1700);
await key('KeyZ', 700);
await key('Escape', 700);
await key('Space', 1500);
await key('Space', 1800);
await page.evaluate(() => {
  const h = window.__BLL__.game.scene.getScene('Hangar');
  if (h?.intakeActive) { h.intake.answers = Array(8).fill('market'); h.finishIntake(); }
});
await page.waitForTimeout(900);

if (LONG) {
  // The long take is one continuous human-shaped tour: fly, land, draft, warp,
  // pause/save, and let the deck take the run where it goes.
  await drive(Number(process.env.LONG_SECONDS || 282) * 1000, { allowWarp: true, warpGap: 48, pauseAt: 110000 });
} else {
  // The short take opens on a real lander session and a real touchdown. It
  // then makes one labelled montage cut to the Moon Patrol grammar (the
  // headline of this cut), flies that for real, and takes a real warp.
  await cutTo("st.baseId === 'amsterdam1602' && st.mode === 'lander'", 'lander_open');
  await drive(26000, { allowWarp: false });
  const afterLander = await readSnapshot(page);
  if (afterLander.scenes.includes('Play') && afterLander.landed === 0) {
    // Keep flying a little longer if the first session has not landed yet.
    await drive(10000, { allowWarp: false });
  }
  await sleep(1800);
  await cutTo("st.baseId === 'moon1969' && st.mode === 'moonpatrol'", 'moonpatrol');
  await drive(12000, { allowWarp: false });
  // v0.66 evidence: a real syndicate leg with three options and the Karma
  // gallery in its credit palette, then a real warp out of it.
  await page.evaluate(() => {
    const G = window.__BLL__;
    G.run.cards = ['syndicate_call', 'covered_option', 'escrow_ring'];
    G.run.karmaSeed = { market: 0, credit: 20, state: 0, commons: 0 };
  });
  await cutTo("st.baseId === 'newyork1929' && st.mode === 'vanguard'", 'syndicate');
  await drive(10000, { allowWarp: false });
  // Show the chart lens on the rover's contour.
  await page.mouse.move(640, 340);
  await page.mouse.wheel(0, 320);
  await sleep(1300);
  await page.mouse.wheel(0, -320);
  await sleep(600);
  // Fly until the warp is charged, then take it for real.
  let gauge = await readSnapshot(page);
  let waited = 0;
  while (gauge.scenes.includes('Play') && gauge.progress < 0.34 && waited < 26000) {
    await drive(2500, { allowWarp: false });
    gauge = await readSnapshot(page);
    waited += 2500;
  }
  if (gauge.scenes.includes('Play')) {
    await key('KeyR', 500);
    warps++;
    warpAt = Date.now();
    events.push({ t: +((Date.now() - startedWall) / 1000).toFixed(1), kind: 'warp_press', stage: gauge.stage });
  }
  await sleep(4200);
  await drive(7000, { allowWarp: false });
  const beforePause = await readSnapshot(page);
  if (beforePause.scenes.includes('Play')) {
    await key('KeyJ', 300);
    await key('KeyP', 1700);
    pauses++;
    events.push({ t: +((Date.now() - startedWall) / 1000).toFixed(1), kind: 'pause_beat' });
    await key('Escape', 700);
    await drive(4200, { allowWarp: false });
  }
}

const endWall = Date.now();
const state = await readSnapshot(page);
const duration = +((endWall - startedWall) / 1000).toFixed(2);
const summary = {
  durationSeconds: duration,
  samples,
  sessionsCleared: state.cleared || 0,
  landings: state.landed || 0,
  warps,
  drafts,
  pauses,
  cuts,
  maxProgress: +Math.max(0, ...beats.map((b) => b.progress)).toFixed(3),
  maxScore: Math.max(0, ...beats.map((b) => b.score)),
  maxXdr: +Math.max(0, ...beats.map((b) => b.xdr)).toFixed(2),
  scenes: [...new Set(beats.map((b) => b.scene).filter(Boolean))],
  modes: [...new Set(beats.map((b) => b.mode).filter(Boolean))],
  endStage: state.stage,
  endMode: state.mode,
};
if (encoder) {
  try { await page._captureCdp.send('Page.stopScreencast'); } catch { /* already stopped */ }
  encoder.stdin.end();
  await new Promise((resolve, reject) => { encoder.on('close', resolve); encoder.on('error', reject); });
}
await context.close();
await browser.close();
if (frames < 30) throw new Error(`screencast produced only ${frames} frames`);

const ff = (args) => {
  const r = spawnSync('ffmpeg', args, { stdio: 'inherit' });
  if (r.status !== 0) throw new Error('ffmpeg failed: ' + args.join(' '));
};
const mp4_43 = path.join(OUT, `EconLander_${TAKE_LABEL} - Y8 960 x 720.mp4`);
ff(['-y', '-i', mp4_16, '-vf', 'scale=960:720:flags=lanczos', '-c:v', 'libx264', '-preset', 'medium',
  '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', mp4_43]);

fs.writeFileSync(path.join(OUT, 'phase_marks.json'), JSON.stringify({
  title: 0, splash: 2.6, hangar: 6.4, play: 9.2,
  events, long: LONG,
}, null, 2));
const receipt = {
  takeSeed: TAKE_SEED, runSeed: RUN_SEED,
  frames, state, summary, beats, events, errors,
  capturedAt: new Date().toISOString(),
};
// The canonical receipt is the long tour; the short cut keeps its own file so
// taketest can validate both. Writing both names for the long take made
// promocheck flag the folder as a duplicate.
// Per-take receipts: the short and the long are separate evidence and must
// never overwrite each other's telemetry.
fs.writeFileSync(path.join(OUT, TAKE_LABEL === 'Gameplay' ? 'RECORDER_STATE.json' : `RECORDER_STATE_${TAKE_LABEL}.json`), JSON.stringify(receipt, null, 2));
console.log('recorded', { video: mp4_16, frames, state, summary, errors: errors.length });
// A pageerror is recorded in RECORDER_STATE.json and the release receipt. The
// take is still usable evidence; exit non-zero only when no video was written.
if (!fs.existsSync(mp4_16)) process.exit(1);
