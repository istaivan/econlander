#!/usr/bin/env node
/**
 * tools/endsealtest.mjs — the win page's Malbolge gate, in the real scene.
 *
 * A completed deck with all 64 sigils must run the seal, verify its output and
 * print MALBOLGE SEAL VERIFIED. A failed seal must not claim the cow ending.
 */
import { chromium } from 'playwright-core';

const base = process.argv[2] || 'http://127.0.0.1:8080/';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => { errors.push(e.message); console.log('PAGEERROR', e.message); });
await page.goto(base, { waitUntil: 'load' });
await page.waitForTimeout(1600);
await page.mouse.click(640, 340);
const boot = await page.evaluate(async () => {
  const G = window.__BLL__;
  const runmod = await import('/js/core/run.js');
  const run = runmod.createRun('seal', 20261206);
  run.cleared = run.stages.map((s) => s.id);
  run.clientResults = {};
  run.secrets = Array.from({ length: 64 }, (_, i) => i);
  run.hiveSeen = {};
  run.score = 999999;
  run.xdr = 999;
  run.cards = [];
  run.stats = { kills: 0, pickups: 0, landed: 0, laws: 0 };
  G.run = run;
  for (const s of G.game.scene.getScenes(true)) G.game.scene.stop(s.scene.key);
  G.game.scene.start('Ending', { run });
  return { cleared: run.cleared.length, secrets: run.secrets.length };
});
await page.waitForTimeout(1500);
const state = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Ending');
  const texts = s.children.list.filter((o) => o.type === 'Text').map((o) => o.text);
  return {
    texts: texts.filter((t) => /MALBOLGE|CORNERED|COW IN THE CLOUDS|THE VOYAGE IS COMPLETE/.test(t)),
    hasSeal: texts.some((t) => t.includes('MALBOLGE SEAL VERIFIED')),
    hasCow: texts.some((t) => t.includes('THE COW IN THE CLOUDS')),
  };
});
console.log('BOOT', boot);
console.log('ENDING', state);
if (!state.hasSeal) { console.error('FAIL seal was not verified in the ending'); }
if (!state.hasCow) { console.error('FAIL cow epilogue was not selected'); }
if (errors.length) console.error('PAGE ERRORS', errors);
await page.screenshot({ path: '_smoke/ending-seal.png' });
await browser.close();
if (!state.hasSeal || !state.hasCow || errors.length) process.exit(1);
