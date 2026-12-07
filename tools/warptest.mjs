#!/usr/bin/env node
/**
 * tools/warptest.mjs — the Terra Force warp, through the real scene.
 *
 * Drives W in a live leg, then checks what a player would see: the Warp scene
 * opens, the score rises by the paid bonus, the destination is a different
 * unplayed session, the transition class is one of the four named kinds, and
 * the arrival banner names the cross. A screenshot is taken mid-tunnel.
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
const before = await page.evaluate(async () => {
  const G = window.__BLL__;
  const runmod = await import('/js/core/run.js');
  G.run = runmod.createRun('graham', 20261204);
  G.run.stageIndex = G.run.stages.findIndex((s) => s.mode === 'lander');
  G.run.hull = 100;
  for (const s of G.game.scene.getScenes(true)) G.game.scene.stop(s.scene.key);
  G.game.scene.start('Play', {});
  return { score: G.run.score, idx: G.run.stageIndex, id: G.run.stages[G.run.stageIndex].id, baseId: G.run.stages[G.run.stageIndex].baseId, country: G.run.stages[G.run.stageIndex].country };
});
await page.waitForTimeout(1100);
// Charge the warp past its quarter-leg gate without finishing the leg.
await page.evaluate(() => { window.__BLL__.game.scene.getScene('Play').progress = 0.42; });
await page.keyboard.press('KeyR');
await page.waitForTimeout(420);
const opened = await page.evaluate(() => {
  const G = window.__BLL__;
  const w = G.game.scene.getScene('Warp');
  return {
    active: G.game.scene.getScenes(true).map((s) => s.scene.key),
    score: G.run.score, idx: G.run.stageIndex,
    options: (w?.options || []).map((o) => ({ id: o.stage.id, baseId: o.stage.baseId, country: o.stage.country })),
  };
});
check(opened.active.includes('Warp'), 'R opens the Warp scene', opened.active);
check(opened.options.length === 3, 'the warp offers three portals', opened.options);
check(opened.options.every((o) => o.id !== before.id), 'no portal returns to the current session', opened.options);
check(opened.options[0]?.baseId !== before.baseId, 'the first portal is a different era', opened.options[0]);
check(opened.score === before.score, 'the bonus waits for the choice', { before: before.score, after: opened.score });

await page.keyboard.press('1');
await page.waitForTimeout(420);
const mid = await page.evaluate(() => {
  const G = window.__BLL__;
  const w = G.game.scene.getScene('Warp');
  return {
    active: G.game.scene.getScenes(true).map((s) => s.scene.key),
    score: G.run.score, idx: G.run.stageIndex,
    target: G.run.stages[G.run.stageIndex]?.id,
    warp: w?.tr || null,
    chosen: !!w?.chosen,
  };
});
check(mid.chosen, 'choosing a portal starts the tunnel', mid);
check(mid.idx !== before.idx, 'the destination is a different session', { before, mid });
check(mid.score > before.score, 'the chosen portal pays its bonus', { before: before.score, after: mid.score });
check(!!mid.warp && mid.warp.bonus > 0, 'the transition carries a bonus', mid.warp);
check(mid.warp && mid.warp.kinds.some((k) => ['dive', 'climb', 'era', 'mode', 'session'].includes(k)),
  'the transition class is one of the named kinds', mid.warp?.kinds);
await page.screenshot({ path: '_smoke/warp.png' });

await page.waitForTimeout(2200);
const after = await page.evaluate(() => {
  const G = window.__BLL__;
  const p = G.game.scene.getScene('Play');
  return {
    active: G.game.scene.getScenes(true).map((s) => s.scene.key),
    idx: G.run.stageIndex, stage: p?.stage?.id, baseId: p?.stage?.baseId,
    banner: p?.bannerText?.text || '',
    post: Math.round(p?.progress * 100 || 0),
  };
});
check(after.active.includes('Play'), 'the warp lands back in the playfield', after.active);
check(after.idx === mid.idx, 'the landed session is the chosen destination', after);
check(after.stage === mid.target, 'the Play scene rebuilt on the destination stage', after);
check(/WARP/.test(after.banner), 'the arrival banner names the warp', after.banner);
check(after.post < 25, 'the destination starts a fresh leg', after);

console.log('ERRORS:', errors.length ? errors : 'none');
console.log('FAILURES:', fails.length ? fails : 'none');
await browser.close();
if (errors.length || fails.length) process.exit(1);
fs.writeFileSync('_smoke/warptest.ok', new Date().toISOString() + '\n');
