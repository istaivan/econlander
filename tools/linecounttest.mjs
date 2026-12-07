#!/usr/bin/env node
/**
 * tools/linecounttest.mjs — the tandem line-count gate.
 *
 * The ROADMAP block and the final splash page must read the same generated
 * rows. This checks the file contract, boots the last splash page, verifies
 * the vector page and its landers exist, and records a screenshot.
 */
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import { LINECOUNT } from '../live/js/data/linecount.js';

const fails = [];
const check = (ok, name, detail) => {
  console.log((ok ? 'PASS ' : 'FAIL ') + name, detail === undefined ? '' : JSON.stringify(detail));
  if (!ok) fails.push(name);
};

const roadmap = fs.readFileSync('ROADMAP.md', 'utf8');
const block = roadmap.match(/<!-- LINECOUNT:START -->([\s\S]*?)<!-- LINECOUNT:END -->/)?.[1] || '';
for (const row of LINECOUNT.rows) {
  check(block.includes(`| ${row.label} | ${row.files} | ${row.lines.toLocaleString('en-US')} |`),
    `ROADMAP row ${row.label}`, { files: row.files, lines: row.lines });
}
check(block.includes(`| **TOTAL (authored)** | **${LINECOUNT.total.files}** | **${LINECOUNT.total.lines.toLocaleString('en-US')}** |`),
  'ROADMAP total matches generated data', LINECOUNT.total);

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => { errors.push(e.message); console.log('PAGEERROR', e.message); });
await page.goto(process.argv[2] || 'http://127.0.0.1:8080/', { waitUntil: 'load' });
await page.waitForTimeout(1500);
await page.mouse.click(640, 340);
const state = await page.evaluate(() => {
  const G = window.__BLL__;
  for (const s of G.game.scene.getScenes(true)) G.game.scene.stop(s.scene.key);
  G.game.scene.start('Splash', { index: 9999, from: 'title' });
  return true;
});
await page.waitForTimeout(1200);
const splash = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Splash');
  return {
    index: s.index,
    pages: s.pages.length,
    last: s.pages[s.pages.length - 1]?.id,
    hasArt: !!s.lineArt,
    hasTimer: !!s.lineArtTimer,
    texts: s.children.list.filter((o) => o.type === 'Text').length,
  };
});
check(state, 'splash booted', true);
check(splash.last === 'linecount', 'line count is the final page', splash);
check(splash.index === splash.pages - 1, 'final page is selected by index clamp', splash);
check(splash.hasArt && splash.hasTimer, 'lander art and its timer are live', splash);
check(errors.length === 0, 'no page errors', errors);
await page.screenshot({ path: '_smoke/splash-linecount.png' });
await browser.close();
console.log('FAILURES:', fails.length ? fails : 'none');
if (fails.length || errors.length) process.exit(1);
