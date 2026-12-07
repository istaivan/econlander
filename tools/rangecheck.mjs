#!/usr/bin/env node
/**
 * tools/rangecheck.mjs — the lander's go-around must be a real second chance.
 *
 * v0.60 shipped a go-around that added only 30 fuel. The furthest legal pad is
 * 952 px from the drop point, so a pilot who reached the runway on fumes could
 * never reach it. This probe starts a real lander session, forces the
 * go-around state, and checks the tank and rewrite window. It also confirms
 * that every pad is inside the ship's 18 px wall clamp.
 *
 *   node tools/rangecheck.mjs
 */
import { chromium } from 'playwright-core';

const BASE = process.env.PROMO_URL || 'http://127.0.0.1:8080/';
const SEED = Number(process.env.TAKE_SEED || 501622107);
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

await page.evaluate(async () => {
  const G = window.__BLL__;
  if (!G.run) G.run = (await import('/js/core/run.js')).createRun('graham', 20261205);
  const idx = G.run.stages.findIndex((st) => st.baseId === 'boston1775' && st.mode === 'lander');
  G.run.stageIndex = idx;
  const runmod = await import('/js/core/run.js');
  runmod.syncClient(G.run);
  G.run.hull = 100;
  for (const sc of G.game.scene.getScenes(true)) G.game.scene.stop(sc.scene.key);
  G.game.scene.start('Play', {});
});
await sleep(1200);

const result = await page.evaluate(() => {
  const G = window.__BLL__;
  const scene = G.game.scene.getScene('Play');
  if (!scene || scene.stage.mode !== 'lander') return { error: 'lander session did not start', mode: scene?.stage?.mode };
  const pads = scene.stage.pads || [];
  const far = pads.reduce((a, b) => Math.max(a, b), 0);
  scene.padIndex = pads.length - 1;
  scene.fuel = 0;
  scene.progress = 0.995;
  scene.goAround();
  const padX = far * 1280;
  return {
    id: scene.stage.id,
    pads,
    fuelMax: scene.m.fuelMax,
    fuel: scene.fuel,
    progress: +scene.progress.toFixed(3),
    padX: +padX.toFixed(0),
    shipX: +scene.ship.x.toFixed(0),
    reachable: padX >= 18 && padX <= 1280 - 18,
    rewritten: scene.progress <= far - 0.4 + 0.051,
  };
});

// The far pad has to be a real touchdown, not only a legal coordinate. Put the
// ship over it with a soft descent and let the production landing path run.
let touchdown = null;
if (!result.error) {
  await page.evaluate(() => {
    const scene = window.__BLL__.game.scene.getScene('Play');
    const pads = scene.stage.pads || [];
    const x = pads[pads.length - 1] * 1280;
    scene.padIndex = pads.length - 1;
    scene.ship.x = x;
    scene.ship.y = scene.landerGround(x) - 30;
    scene.ship.vx = 0; scene.ship.vy = 40; scene.ship.angle = 0;
    scene.fuel = scene.m.fuelMax;
  });
  await sleep(900);
  touchdown = await page.evaluate(() => {
    const scene = window.__BLL__.game.scene.getScene('Play');
    return scene ? { landed: scene.landedPads, cleared: !!scene.cleared } : { landed: null, cleared: true };
  });
}

const failures = [];
if (result.error) failures.push(result.error);
if (touchdown && touchdown.landed !== 1) failures.push(`far-pad touchdown did not land (landed=${touchdown.landed})`);
if (touchdown && !touchdown.cleared) failures.push('far-pad touchdown did not clear the leg');
if (result.fuel !== result.fuelMax) failures.push(`go-around fuel ${result.fuel} != max ${result.fuelMax}`);
if (!result.reachable) failures.push(`far pad x=${result.padX} outside 18..1262`);
if (!result.rewritten) failures.push(`go-around progress ${result.progress} is not a full window before pad ${result.pads?.at(-1)}`);
if (errors.length) failures.push(`${errors.length} page error(s): ${errors.join(' | ')}`);

console.log(`RANGE CHECK ${result.id || ''} · pads ${result.pads?.join(', ') || '-'} · fuel ${result.fuel}/${result.fuelMax} · progress ${result.progress} · far pad x=${result.padX}`);
if (failures.length) {
  for (const f of failures) console.log(`FAIL ${f}`);
  process.exitCode = 1;
} else {
  console.log('RANGE CHECK OK — go-around refills the tank and rewinds a full approach; far pad is inside the wall clamp');
}
await browser.close();
