#!/usr/bin/env node
/**
 * tools/crouchtest.mjs — the humanoid crouch gate.
 *
 * Rush'n Attack already existed as `rushn`; what it lacked was a down-arrow
 * crouch with a low shot. This drives the real scene: idle pose, hold down,
 * crouch pose, fire, and the bullet leaves at the lowered muzzle.
 */
import { chromium } from 'playwright-core';

const base = process.argv[2] || 'http://127.0.0.1:8080/';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const fails = [];
const errors = [];
page.on('pageerror', (e) => { errors.push(e.message); console.log('PAGEERROR', e.message); });
const check = (ok, name, detail) => {
  console.log((ok ? 'PASS ' : 'FAIL ') + name, detail === undefined ? '' : JSON.stringify(detail));
  if (!ok) fails.push(name);
};

await page.goto(base, { waitUntil: 'load' });
await page.waitForTimeout(1600);
await page.mouse.click(640, 340);
const boot = await page.evaluate(async () => {
  const G = window.__BLL__;
  const runmod = await import('/js/core/run.js');
  G.run = runmod.createRun('graham', 20261204);
  const i = G.run.stages.findIndex((s) => s.mode === 'rushn');
  G.run.stageIndex = i;
  for (const s of G.game.scene.getScenes(true)) G.game.scene.stop(s.scene.key);
  G.game.scene.start('Play', {});
  return { i, id: G.run.stages[i]?.id };
});
await page.waitForTimeout(1000);
const idle = await page.evaluate(() => {
  const p = window.__BLL__.game.scene.getScene('Play');
  return { crouching: !!p?.crouching, pose: p?.ship?.pose, y: p?.ship?.y };
});
check(idle.crouching === false, 'starts standing', idle);
check(idle.pose !== 'crouch', 'idle pose is not crouch', idle);

await page.keyboard.down('ArrowDown');
// Rush'n Attack spawns at y=360 and falls to the beach at BOT-40 (564) before
// the crouch is a grounded stance. 420 ms caught the runner mid-fall; wait
// through the landing so the gate tests crouch, not gravity.
await page.waitForTimeout(900);
const down = await page.evaluate(() => {
  const p = window.__BLL__.game.scene.getScene('Play');
  return { crouching: !!p?.crouching, pose: p?.ship?.pose, y: p?.ship?.y, onGround: !!p?.rushOnGround };
});
check(down.crouching === true, 'down-arrow sets crouching', down);
check(down.pose === 'crouch', 'crouch pose reaches the draw path', down);
check(down.onGround, 'crouch is a grounded stance', down);

const shot = await page.evaluate(() => {
  const p = window.__BLL__.game.scene.getScene('Play');
  p.lastFire = 0;
  p.fire('rushn');
  const b = p.bullets[p.bullets.length - 1];
  return b ? { dx: b.x - p.ship.x, dy: b.y - p.ship.y } : null;
});
check(!!shot && shot.dy >= 8, 'crouch fire leaves the low muzzle', shot);
await page.screenshot({ path: '_smoke/crouch.png' });

await page.keyboard.up('ArrowDown');
await page.waitForTimeout(220);
const up = await page.evaluate(() => {
  const p = window.__BLL__.game.scene.getScene('Play');
  return { crouching: !!p?.crouching, pose: p?.ship?.pose };
});
check(up.crouching === false, 'releasing down stands back up', up);

console.log('ERRORS:', errors.length ? errors : 'none');
console.log('FAILURES:', fails.length ? fails : 'none');
await browser.close();
if (errors.length || fails.length) process.exit(1);
