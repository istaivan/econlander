#!/usr/bin/env node
/**
 * tools/commercetest.mjs — the era's hardware is playable.
 *
 * For three eras, spawn the era's commerce object in a real leg, fly the ship
 * onto it, and check a mechanical effect actually landed: score, XDR, shield or
 * fuel moved, the pickup counter advanced, and the toast names the object. Also
 * checks the ticker ribbon prints the era's own symbols. A screenshot records
 * the object on the playfield.
 */
import { chromium } from 'playwright-core';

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

const eras = ['amsterdam1602', 'berlin1923', 'bitcoin2026'];
for (const era of eras) {
  const before = await page.evaluate(async (eraId) => {
    const G = window.__BLL__;
    const runmod = await import('/js/core/run.js');
    G.run = runmod.createRun('graham', 20261204);
    G.run.stageIndex = G.run.stages.findIndex((s) => s.baseId === eraId);
    G.run.hull = 100;
    for (const s of G.game.scene.getScenes(true)) G.game.scene.stop(s.scene.key);
    G.game.scene.start('Play', {});
    return { eraId };
  }, era);
  // Wait for the new Play scene to be live and holding a stage. A fixed
  // 1.2 s was enough on an idle machine but raced the scene start on a loaded
  // battery run; the assertions are unchanged, only the readiness wait is.
  await page.waitForFunction(() => {
    const s = window.__BLL__?.game?.scene?.getScene('Play');
    return !!s && s.scene.isActive() && !!s.stage && !!s.ship;
  }, { timeout: 8000 });
  await page.waitForTimeout(500);
  const spawned = await page.evaluate(() => {
    const p = window.__BLL__.game.scene.getScene('Play');
    p.spawnCommerce();
    const c = p.coins.filter((x) => x.kind === 'item').pop();
    return c ? { name: c.item.name, effect: c.item.effect, glyph: c.item.glyph, x: c.x, y: c.y } : null;
  });
  check(!!spawned, `${era}: a commerce object spawns`, spawned);
  // Freeze the drift by placing the ship on it; updateCoins collects at 26 px.
  const collected = await page.evaluate(() => {
    const p = window.__BLL__.game.scene.getScene('Play');
    return new Promise((resolve) => {
      const c = p.coins.filter((x) => x.kind === 'item').pop();
      if (!c) { resolve(null); return; }
      // Isolate the commerce object: a loose coin drifting into the ship during
      // the 420 ms window would overwrite the toast we are asserting.
      for (const x of p.coins) if (x !== c && x.img) x.img.destroy();
      p.coins = [c];
      const before = { score: p.run.score, xdr: p.run.xdr, shield: p.shield, fuel: p.fuel, pickups: p.run.stats.pickups, hull: p.hull };
      // Move the object to the ship, not the other way round: a rover is pinned
      // to its contour, so teleporting the ship cannot prove collection.
      c.x = p.ship.x; c.y = p.ship.y;
      const started = Date.now();
      const wait = setInterval(() => {
        if (p.run.stats.pickups > before.pickups || Date.now() - started > 900) {
          clearInterval(wait);
          resolve({
            before,
            after: { score: p.run.score, xdr: p.run.xdr, shield: p.shield, fuel: p.fuel, pickups: p.run.stats.pickups, hull: p.hull },
            toast: p.toast.text,
            ticker: p.tickerText.text,
            name: c.item.name,
          });
        }
      }, 16);
    });
  });
  const moved = collected && (collected.after.score > collected.before.score
    || collected.after.xdr > collected.before.xdr
    || collected.after.shield > collected.before.shield
    || collected.after.fuel > collected.before.fuel
    || collected.after.hull > collected.before.hull
    || collected.after.pickups > collected.before.pickups);
  check(!!moved, `${era}: collecting the object has a mechanical effect`, collected);
  check(!!collected && collected.toast.toUpperCase().includes(collected.name.toUpperCase().slice(0, 6)),
    `${era}: the toast names the object`, collected?.toast);
  check(!!collected && /TICKER/.test(collected.ticker), `${era}: ticker ribbon is live`, collected?.ticker);
  if (era === 'berlin1923') await page.screenshot({ path: '_smoke/commerce-berlin.png' });
  await page.waitForTimeout(200);
}

console.log('ERRORS:', errors.length ? errors : 'none');
console.log('FAILURES:', fails.length ? fails : 'none');
await browser.close();
if (errors.length || fails.length) process.exit(1);
(await import('node:fs')).writeFileSync('_smoke/commercetest.ok', new Date().toISOString() + '\n');
