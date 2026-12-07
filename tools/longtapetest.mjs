#!/usr/bin/env node
/**
 * tools/longtapetest.mjs — the Long Tape extraction and scene gate.
 *
 * Checks the generated series contract, then opens the real scene from the
 * title and verifies the chart and its printed marks are present.
 */
import { chromium } from 'playwright-core';
import { LONG_TAPE as D } from '../live/js/data/longtape.js';

const fails = [];
const check = (ok, name, detail) => {
  console.log((ok ? 'PASS ' : 'FAIL ') + name, detail === undefined ? '' : JSON.stringify(detail));
  if (!ok) fails.push(name);
};
check(D.years.length === 508 && D.levels.length === 508, '508 annual composite samples', { years: D.years.length });
check(D.years[0] === 1509 && D.years.at(-1) === 2016, 'series runs 1509–2016', { first: D.years[0], last: D.years.at(-1) });
check(D.levels.every((v) => v >= 0 && v <= 1), 'levels are normalized log space', { min: Math.min(...D.levels), max: Math.max(...D.levels) });
check(D.annotations.length >= 30, 'printed annotations preserved', D.annotations.length);
check(D.annotations.some((a) => a.year === 1720 && /SOUTH SEA/.test(a.label)), 'South Sea mark present');
check(D.modern.years[0] === 1871 && D.modern.years.at(-1) >= 2025, 'Shiller comparison reaches the present', { first: D.modern.years[0], last: D.modern.years.at(-1) });
check(D.sources.some((s) => /Rate of Return on Everything/.test(s.title)), 'better long-run dataset named');
check(D.sources.some((s) => /Shiller/.test(s.title)), 'modern comparison source named');
// The poster's thick arrows are a forecast meme, not history. The series must
// show the real 1929-32 crash and must not end on the red arrow's smooth top.
const l1929 = D.levels[D.years.indexOf(1929)], l1932 = D.levels[D.years.indexOf(1932)];
check(l1929 - l1932 > 0.08, '1929-32 crash is visible, not an arrow-smoothed line', { l1929, l1932 });
check(D.levels.at(-1) < 0.9, '2016 ends on the thin curve, not the red arrow top', D.levels.at(-1));
check(!D.annotations.some((a) => /DEFLATION|FORECAST|2050/.test(a.label)), 'no forecast-arrow labels in the series');

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => { errors.push(e.message); console.log('PAGEERROR', e.message); });
await page.goto(process.argv[2] || 'http://127.0.0.1:8080/', { waitUntil: 'load' });
await page.waitForTimeout(1500);
await page.mouse.click(640, 340);
await page.keyboard.press('KeyT');
await page.waitForTimeout(900);
const state = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('LongTape');
  const texts = [];
  const walk = (o) => {
    if (!o) return;
    if (o.type === 'Text') texts.push(o.text);
    if (o.list) o.list.forEach(walk);
  };
  s?.children.list.forEach(walk);
  return {
    active: !!s && s.scene.isActive(),
    hasChart: !!s?.chart,
    hasGuide: !!s?.guide,
    focus: s?.focusYear,
    hasComposite: texts.some((t) => t.includes('COMPOSITE')),
    hasShiller: texts.some((t) => t.includes('S&P REAL PRICE')),
    sources: texts.filter((t) => /Rate of Return|Shiller|Nutbrown|Dimson/.test(t)).length,
  };
});
check(state.active, 'T opens the Long Tape from the title', state);
check(state.hasChart && state.hasGuide, 'chart and guide are live', state);
check(state.focus === 1720, 'starts on the South Sea mark', state);
check(state.hasComposite && state.hasShiller, 'both series are explained', state);
check(state.sources >= 3, 'source panel rendered', state.sources);
check(errors.length === 0, 'no page errors', errors);
await page.screenshot({ path: '_smoke/longtape.png' });
await browser.close();
console.log('FAILURES:', fails.length ? fails : 'none');
if (fails.length || errors.length) process.exit(1);
