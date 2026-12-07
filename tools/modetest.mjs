/**
 * tools/modetest.mjs — boots every grammar in its own page.
 *
 * In 0.58 the grammar is chosen independently of the era, and every era block
 * contains all eight. So the test is the grammar matrix, not a leg list: for
 * each mode, find a real session that draws it (the first one in a fixed deck)
 * and boot that session. A page per mode is deliberate. Scene.restart()
 * destroys and rebuilds every Text in a live renderer, and Phaser 4 can throw
 * inside updateUVs during that churn; a player never restarts a scene mid-frame,
 * so the honest test is a clean load of the session the player would see.
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const base = process.argv[2] || 'http://127.0.0.1:8080/';
const MODES = ['lander', 'scramble', 'gyruss', 'zaxxon', 'vanguard', 'sectionz', 'viewpoint', 'moonpatrol',
  'breach', 'facility', 'loop', 'containment', 'dogfight', 'armor', 'seapatrol',
  'circuit', 'interceptor', 'rally', 'labyrinth', 'orbitwatch', 'gravitywell',
  'intruder', 'aftermath', 'hive', 'vault', 'tower', 'island',
  'canalrun', 'crossing', 'tread', 'relief', 'clockwind', 'century84', 'escort', 'dualfront',
  'deckbattle', 'rotorwing',
  'ford', 'orchard', 'keep', 'round', 'minecart', 'turnstile', 'grid',
  'icarus', 'arkanoid', 'assault', 'assaultplus',
  'rushn', 'netrek', 'blacktiger', 'gauntlet', 'gauntlet2',
  'gyromite', 'vsgumshoe', 'munchkin', 'venture'];
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
const errors = [];
const rows = [];

for (let i = 0; i < MODES.length; i++) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => { errors.push(`${MODES[i]}: ${e.message}`); console.log('PAGEERROR', MODES[i], e.message); });
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForTimeout(1600);
  await page.mouse.click(640, 340);
  const found = await page.evaluate(async (mode) => {
    const G = window.__BLL__;
    const runmod = await import('/js/core/run.js');
    G.run = runmod.createRun('graham', 20261204);
    const idx = G.run.stages.findIndex((s) => s.mode === mode);
    G.run.stageIndex = Math.max(0, idx);
    G.run.hull = 100;
    const g = G.game;
    for (const s of g.scene.getScenes(true)) g.scene.stop(s.scene.key);
    g.scene.start('Play', {});
    return { idx, stage: G.run.stages[Math.max(0, idx)]?.id, baseId: G.run.stages[Math.max(0, idx)]?.baseId };
  }, MODES[i]);
  await page.waitForTimeout(2000);
  await page.keyboard.down('Space');
  await page.waitForTimeout(450);
  await page.keyboard.up('Space');
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(400);
  await page.keyboard.up('ArrowUp');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(400);
  await page.keyboard.up('ArrowRight');
  await page.screenshot({ path: `_smoke/mode-${String(i + 1).padStart(2, '0')}-${MODES[i]}.png` });
  rows.push(await page.evaluate(() => {
    const G = window.__BLL__;
    const s = G.game.scene.getScene('Play');
    return {
      stage: G.run.stageIndex + 1, mode: s?.stage?.mode, baseId: s?.stage?.baseId,
      place: s?.stage?.place, session: s?.stage?.session,
      enemies: s?.enemies?.length, bullets: s?.bullets?.length, score: Math.round(G.run.score),
      hull: Math.round(s?.hull ?? -1), ship: s?.ship ? [Math.round(s.ship.x), Math.round(s.ship.y)] : null,
      ticker: s?.tickerText?.text?.slice(0, 24),
      scene: s?.scene?.key, active: G.game.scene.getScenes(true).map((x) => x.scene.key),
    };
  }));
  if (rows[i].mode !== MODES[i]) errors.push(`${MODES[i]}: booted ${rows[i].mode}`);
  if (!rows[i].ticker || !/TICKER/.test(rows[i].ticker)) errors.push(`${MODES[i]}: ticker missing`);
  console.log(MODES[i], JSON.stringify(rows[i]), 'deck', JSON.stringify(found));
  await page.close();
}

console.log('ERRORS:', errors.length ? errors : 'none');
await browser.close();
if (errors.length) process.exit(1);
fs.writeFileSync('_smoke/modetest.ok', new Date().toISOString() + '\n');
