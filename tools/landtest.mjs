#!/usr/bin/env node
/**
 * tools/landtest.mjs — a correct pad touchdown is its own success state.
 *
 * Drives the real lander onto pad 1, then checks: the success cue fired, the
 * vector +N effect exists, control/tape is held for a beat, and the pad index
 * and stats advanced. A hard landing (crash) is deliberately not exercised
 * here; that path has its own red banner and damage.
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const base = process.argv[2] || 'http://127.0.0.1:8080/';
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
const fails = [];
page.on('pageerror', (e) => { errors.push(e.message); console.log('PAGEERROR', e.message); });
const check = (ok, name, detail) => {
  console.log((ok ? 'PASS ' : 'FAIL ') + name, detail === undefined ? '' : JSON.stringify(detail));
  if (!ok) fails.push(name);
};

await page.goto(base, { waitUntil: 'load' });
await page.waitForTimeout(1800);
await page.mouse.click(640, 340);
await page.evaluate(async () => {
  const G = window.__BLL__;
  const runmod = await import('/js/core/run.js');
  G.run = runmod.createRun('graham', 20261204);
  // Any lander session will do: pads are supplied for every era that draws the
  // lander, including eras whose native grammar had none.
  G.run.stageIndex = G.run.stages.findIndex((s) => s.mode === 'lander');
  G.run.hull = 100;
  for (const s of G.game.scene.getScenes(true)) G.game.scene.stop(s.scene.key);
  G.game.scene.start('Play', {});
});
await page.waitForTimeout(900);
const before = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  const x = s.stage.pads[0] * 1280;
  s.ship.x = x; s.ship.y = s.landerGround(x) - 10;
  s.ship.vx = 0; s.ship.vy = 50; s.ship.angle = 0;
  return { score: s.run.score, pad: s.padIndex, hull: s.ship.hull };
});
await page.waitForTimeout(320);
const after = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  return {
    score: s.run.score, pad: s.padIndex, landed: s.run.stats.landed,
    fx: s.landFx.length, hold: s.landHold, banner: s.bannerText.text,
    hull: s.hull,
  };
});
check(after.pad === 1, 'correct pad advances the pad index', after);
check(after.landed === 1, 'the landing is counted', after);
check(after.fx > 0, 'the vector success effect is alive', after);
check(after.hold > 0, 'the game holds for a beat after success', after);
check(after.score > before.score, 'the touchdown pays a visible bonus', { before, after });
check(/TOUCHDOWN/.test(after.banner), 'the banner says TOUCHDOWN, not HARD LANDING', after);

// Ballast: a coin is mass on the descent stage, and the chart runs slower for
// it. The last pad gets the time the player paid for in pickups.
const ballast = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  s.landerBallast = 0;
  s.collect({ x: s.ship.x, y: s.ship.y, t: 0, face: 1, value: 1 });
  const afterOne = s.landerBallast;
  s.landerBallast = 0.45;
  return { afterOne, slow: s.chartSlow(), capped: s.landerBallast };
});
check(ballast.afterOne > 0.01 && ballast.afterOne < 0.03, 'a lander coin adds ballast', ballast);
check(ballast.slow < 0.6, 'ballast slows the chart, not the label', ballast);

// Go-around widens the window on each attempt, so the last pad cannot become
// a permanent loop of resets.
const around = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  s.padIndex = Math.max(0, (s.stage.pads || []).length - 1);
  s.progress = 1;
  s.goAround();
  const first = { progress: s.progress, goArounds: s.goArounds };
  s.progress = 1;
  s.goAround();
  return { first, second: { progress: s.progress, goArounds: s.goArounds } };
});
check(around.first.goArounds === 1 && around.first.progress < 0.75, 'first go-around opens a real approach window', around);
check(around.second.progress < around.first.progress, 'each go-around opens a wider window', around);
await page.screenshot({ path: '_smoke/touchdown.png' });

console.log('ERRORS:', errors.length ? errors : 'none');
console.log('FAILURES:', fails.length ? fails : 'none');
await browser.close();
if (fails.length || errors.length) process.exit(1);
fs.writeFileSync('_smoke/landtest.ok', new Date().toISOString() + '\n');
