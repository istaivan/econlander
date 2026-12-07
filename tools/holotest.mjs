#!/usr/bin/env node
/**
 * tools/holotest.mjs — the holographic Bitcoin cameo.
 *
 * The joke is a real photographed coin in a vector game: one per Play scene,
 * brighter than the field, with a clipped rainbow sheen and cast light that
 * reaches nearby rain and tape pieces. This gate boots the Bitcoin market and a
 * non-Bitcoin era, asserts the photographed texture and light contract in both,
 * and saves a frame for visual review.
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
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

async function boot(era) {
  await page.evaluate(async (wanted) => {
    const G = window.__BLL__;
    const runmod = await import('/js/core/run.js');
    G.run = runmod.createRun('graham', 20261204);
    G.run.stageIndex = G.run.stages.findIndex((s) => s.baseId === wanted);
    for (const s of G.game.scene.getScenes(true)) G.game.scene.stop(s.scene.key);
    G.game.scene.start('Play', {});
  }, era);
  await page.waitForTimeout(1300);
}

async function inspect() {
  return page.evaluate(() => {
    const p = window.__BLL__.game.scene.getScene('Play');
    const h = p?.coinRain?.holo;
    if (!h) return null;
    return {
      era: p.stage.baseId || p.stage.id,
      texture: h.img?.texture?.key,
      visible: !!h.img?.visible,
      alpha: +(h.img?.alpha || 0).toFixed(3),
      blend: h.img?.blendMode,
      depth: h.img?.depth,
      sheen: h.sheen?.length || 0,
      sheenCrop: h.sheen?.[0]?.isCropped || false,
      near: h.lightAt(h.x, h.y).strength,
      far: h.lightAt(h.x + 1000, h.y + 1000).strength,
      color: h.lightColor(),
      fieldHolo: p.currency?.holo === h,
      rainCount: p.coinRain?.pieces?.length || 0,
    };
  });
}

await page.goto(base, { waitUntil: 'load' });
await page.waitForTimeout(1500);
await page.mouse.click(640, 340);

await boot('bitcoin2026');
const btc = await inspect();
check(!!btc, 'Bitcoin scene has a photographed coin', btc);
check(btc?.texture === 'holo_bitcoin_cc0', 'texture is the CC0 photograph', btc?.texture);
check(btc?.visible === true && btc?.alpha >= 0.75, 'coin is visible and brighter than the rain', btc);
check(btc?.blend === 1, 'coin uses additive light', btc?.blend);
check(btc?.sheen === 3, 'three clipped holographic strips', btc?.sheen);
check(btc?.sheenCrop === true, 'strips are cropped to the coin silhouette', btc?.sheenCrop);
check(btc?.near > 0.9, 'light is strongest at the disc', btc?.near);
check(btc?.far === 0, 'light falls to zero away from the disc', btc?.far);
check(btc?.fieldHolo === true, 'rain and tape field share one light source', btc?.fieldHolo);
check(btc?.rainCount >= 10, 'ordinary rain is still present', btc?.rainCount);
await page.screenshot({ path: path.join(ROOT, '_smoke/holo-bitcoin.png') });

await boot('amsterdam1602');
const old = await inspect();
check(!!old, 'the photographed coin appears outside the Bitcoin era', old);
check(old?.texture === 'holo_bitcoin_cc0' && old?.sheen === 3, 'same photograph and sheen in an older market', old);
await page.screenshot({ path: path.join(ROOT, '_smoke/holo-amsterdam.png') });

console.log('ERRORS:', errors.length ? errors : 'none');
console.log('FAILURES:', fails.length ? fails : 'none');
await browser.close();
if (errors.length || fails.length) process.exit(1);
