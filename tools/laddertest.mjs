/**
 * tools/laddertest.mjs — the v0.64 ladder acceptance test.
 *
 * A ladder is a state, not a teleport. This boots THE TOWER and proves, with
 * the real keyboard path:
 *   1. standing away from a rail and pressing Up does nothing;
 *   2. entering a rail starts a climb and leaves the body between floors;
 *   3. the climb completes at the next floor;
 *   4. reversing mid-climb returns to the floor it started from, not a third;
 *   5. holding Down descends the same rail back to the lower floor.
 *
 * Enemies are swept every 100 ms so a guard cannot turn the acceptance test
 * into a combat test; the ladder code is what is under test.
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const base = process.argv[2] || 'http://127.0.0.1:8080/';
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => { errors.push(e.message); console.log('PAGEERROR', e.message); });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rows = [];
const check = (name, ok, detail) => {
  rows.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' :: ' + detail : ''}`);
  console.log(rows[rows.length - 1]);
};

await page.goto(base, { waitUntil: 'load' });
await sleep(1600);
await page.mouse.click(640, 340);

await page.waitForFunction(() => !!window.__BLL__, { timeout: 10000 });
await page.evaluate(async () => {
  const G = window.__BLL__;
  const runmod = await import('/js/core/run.js');
  G.run = runmod.createRun('graham', 20261204);
  const idx = G.run.stages.findIndex((s) => s.mode === 'tower');
  G.run.stageIndex = Math.max(0, idx);
  G.run.hull = 100;
  runmod.syncClient(G.run);
  for (const s of G.game.scene.getScenes(true)) G.game.scene.stop(s.scene.key);
  G.game.scene.start('Play', {});
});
await sleep(1800);

const read = () => page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  return s ? {
    mode: s.stage?.mode,
    floor: s.towerFloor,
    climb: s.climb ? { i: s.climb.i, dir: s.climb.dir } : null,
    x: Math.round(s.ship.x), y: Math.round(s.ship.y),
    ladders: s.towerLadders, floors: s.towerFloors,
    hull: Math.round(s.hull),
  } : null;
});
const sweep = () => page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  if (!s) return;
  s.enemies.length = 0; s.eBullets.length = 0; s.hull = s.maxHull;
});
const place = (x) => page.evaluate((px) => {
  const s = window.__BLL__.game.scene.getScene('Play');
  s.ship.x = px; s.ship.vx = 0; s.towerFloor = 0; s.climb = null; s.ladderCool = 0;
  s.ship.y = s.towerFloors[0] - 14;
}, x);
async function holdAndGuard(key, ms) {
  await page.keyboard.down(key);
  for (let t = 0; t < ms; t += 100) { await sleep(100); await sweep(); }
  await page.keyboard.up(key);
  await sleep(60);
}

const boot = await read();
check('tower boots', boot?.mode === 'tower', JSON.stringify({ floor: boot?.floor, x: boot?.x }));

// 1. Up away from a rail is not a climb.
await place(520);
await holdAndGuard('ArrowUp', 320);
let s = await read();
check('no rail, no climb', s.floor === 0 && s.climb === null && Math.abs(s.y - (s.floors[0] - 14)) < 2,
  `floor=${s.floor} climb=${JSON.stringify(s.climb)} y=${s.y}`);

// 2. Enter the bottom rail; the body must be between floors.
await place(980);
await page.keyboard.down('ArrowUp');
await sleep(280);
await sweep();
s = await read();
const between = s.y < s.floors[0] - 20 && s.y > s.floors[1] + 20;
check('climb is continuous', !!s.climb && s.climb.dir === 1 && between,
  `floor=${s.floor} climb=${JSON.stringify(s.climb)} y=${s.y}`);
await page.screenshot({ path: '_smoke/laddertest-mid.png' });
await sleep(520);
await sweep();
await page.keyboard.up('ArrowUp');
await sleep(80);
s = await read();
check('climb reaches floor 2', s.floor === 1 && s.climb === null && Math.abs(s.y - (s.floors[1] - 14)) < 2,
  `floor=${s.floor} climb=${JSON.stringify(s.climb)} y=${s.y}`);

// 3. Begin a descent, then reverse before the bottom.
await sleep(380);
await page.keyboard.down('ArrowDown');
await sleep(260);
await sweep();
s = await read();
check('descent starts', !!s.climb && s.climb.dir === -1, `climb=${JSON.stringify(s.climb)} y=${s.y}`);
await page.keyboard.up('ArrowDown');
await page.keyboard.down('ArrowUp');
await sleep(420);
await sweep();
await page.keyboard.up('ArrowUp');
await sleep(80);
s = await read();
check('reversal returns to the same floor', s.floor === 1 && s.climb === null,
  `floor=${s.floor} climb=${JSON.stringify(s.climb)} y=${s.y}`);

// 4. Descend the same ladder to the ground floor.
await sleep(380);
await holdAndGuard('ArrowDown', 850);
s = await read();
check('descends to floor 1', s.floor === 0 && s.climb === null && Math.abs(s.y - (s.floors[0] - 14)) < 2,
  `floor=${s.floor} climb=${JSON.stringify(s.climb)} y=${s.y}`);

check('no page errors', errors.length === 0, errors.join(' | '));
await browser.close();
fs.writeFileSync('_smoke/laddertest.log', rows.join('\n') + '\n');
const failed = rows.filter((r) => r.startsWith('FAIL')).length;
if (!failed && !errors.length) fs.writeFileSync('_smoke/laddertest.ok', new Date().toISOString() + '\n');
console.log(`LADDERTEST ${rows.length - failed}/${rows.length} passed`);
process.exit(failed || errors.length ? 1 : 0);
