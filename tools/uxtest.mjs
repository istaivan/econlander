/**
 * tools/uxtest.mjs — the v0.54 quality-of-life gates.
 *
 * These are the concerns that lived on the roadmap: a deck with no contents
 * page, a board that stored only one screen, event flashes with no intensity
 * control, a music HUD sitting on the hangar footer, and touch controls that
 * were not scoped to flight. Each check below drives the real UI.
 */
import { chromium } from 'playwright-core';

const base = process.argv[2] || 'http://127.0.0.1:8080/';
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => { errors.push(e.message); console.log('PAGEERROR', e.message); });
page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.text())) console.log('CONSOLE', m.text()); });

const fails = [];
const check = (ok, label, detail) => {
  console.log(ok ? 'PASS' : 'FAIL', label, detail === undefined ? '' : JSON.stringify(detail));
  if (!ok) fails.push(label);
};
async function clickGame(gx, gy) {
  const p = await page.evaluate(([x, y]) => {
    const c = document.querySelector('canvas').getBoundingClientRect();
    const s = Math.min(c.width / 1280, c.height / 720);
    return { x: c.left + (c.width - 1280 * s) / 2 + x * s, y: c.top + (c.height - 720 * s) / 2 + y * s };
  }, [gx, gy]);
  await page.mouse.click(p.x, p.y);
}
const texts = () => page.evaluate(() => {
  const out = [];
  const walk = (o) => {
    if (!o) return;
    if (o.type === 'Text') out.push(o.text);
    if (o.list) o.list.forEach(walk);
  };
  window.__BLL__.game.scene.getScenes(true).forEach((s) => s.children?.list?.forEach(walk));
  return out;
});
const start = async (key, data = {}) => {
  await page.evaluate(([k, d]) => {
    const g = window.__BLL__.game;
    for (const s of g.scene.getScenes(true)) g.scene.stop(s.scene.key);
    g.scene.start(k, d);
  }, [key, data]);
  await page.waitForTimeout(800);
};

await page.goto(base, { waitUntil: 'load' });
await page.waitForTimeout(2200);
await page.mouse.click(640, 340);
await page.waitForTimeout(300);

// ── 1. Splash contents page, and a row that actually jumps ─────────────────
// v0.71 puts the tutorials first, so the contents page is now page 6. Walk
// the deck with the real key rather than assuming the old index.
await start('Splash', { index: 0, from: 'title' });
for (let i = 0; i < 5; i++) {
  await page.keyboard.press('KeyX');
  await page.waitForTimeout(120);
}
let deckTexts = await texts();
check(deckTexts.some((t) => t === 'CONTENTS'), 'deck opens a contents page');
check(await page.evaluate(() => window.__BLL__.game.scene.getScene('Splash').index === 5), 'contents is the sixth tutorial page');
await clickGame(1000, 205);                      // HOW TO FLY A MARKET, fifth column
await page.waitForTimeout(600);
deckTexts = await texts();
check(deckTexts.some((t) => t === 'HOW TO FLY A MARKET'), 'contents row jumps to its page');
check(await page.evaluate(() => window.__BLL__.game.scene.getScene('Splash').index === 4), 'jump lands on fly page');
// The page-count label is right-aligned and the dots are given only the space
// left of it. Before v0.65 a 31-page deck ran the last dots under the label.
const pager = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Splash');
  let copyright = null;
  const walk = (o) => {
    if (o?.type === 'Text' && /^\u00a9 2026/.test(o.text)) copyright = o;
    if (o?.list) o.list.forEach(walk);
  };
  s.children.list.forEach(walk);
  const dots = s.dotZones.map((z) => z.getBounds());
  const cb = copyright.getBounds();
  return {
    dots: dots.length,
    copyright: { x: cb.x, y: cb.y, w: cb.width, h: cb.height },
    dotBoxes: dots.map((b) => ({ x: b.x, y: b.y, w: b.width, h: b.height })),
    pages: s.pages.length,
  };
});
const boxesOverlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
check(pager.dots === pager.pages, 'one pager dot per manual page {dots,pages}', { dots: pager.dots, pages: pager.pages });
check(!pager.dotBoxes.some((b) => boxesOverlap(b, pager.copyright)),
  'pager dots clear the footer copyright', pager);

// ── 2. High-score board: 24 stored, three pages, buttons and keys ──────────
await page.evaluate(() => {
  const G = window.__BLL__;
  G.save.highscores = Array.from({ length: 20 }, (_, i) => ({
    initials: 'S' + String(i + 1).padStart(2, '0'),
    score: 30000 - i * 1000,
    stages: 12 - (i % 12),
    date: '2026-12-05',
    kind: i === 0 ? 'victory' : 'run',
  }));
});
await start('Scores', { tableOnly: true });
check((await texts()).some((t) => t === 'PAGE 1 / 3'), 'board shows page 1 of 3');
check(await page.evaluate(() => window.__BLL__.game.scene.getScene('Scores').page === 0), 'board starts on page 0');
await clickGame(247, 550);                       // NEXT
await page.waitForTimeout(800);
check((await texts()).some((t) => t === 'PAGE 2 / 3'), 'NEXT button turns the page');
check(await page.evaluate(() => window.__BLL__.game.scene.getScene('Scores').page === 1), 'page state advances');
await page.keyboard.press('ArrowLeft');
await page.waitForTimeout(800);
check((await texts()).some((t) => t === 'PAGE 1 / 3'), 'ArrowLeft returns a page');
check(await page.evaluate(() => window.__BLL__.save.highscores.length === 20), 'board retains all twenty entries');

// ── 3. Hangar HUD no longer sits on the TITLE button ───────────────────────
await page.evaluate(() => { window.__BLL__.run = null; });
await start('Hangar');
const hangar = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Hangar');
  const hud = s.musicHud.root.getBounds();
  let title = null;
  const walk = (o) => {
    if (o.type === 'Text' && o.text === 'TITLE ESC') title = o;
    if (o.list) o.list.forEach(walk);
  };
  s.children.list.forEach(walk);
  const b = title?.parentContainer ? title.parentContainer.getBounds() : null;
  const overlap = !!(b && !(hud.x + hud.width <= b.x || b.x + b.width <= hud.x || hud.y + hud.height <= b.y || b.y + b.height <= hud.y));
  return { hud: { x: hud.x, y: hud.y, w: hud.width, h: hud.height }, title: b && { x: b.x, y: b.y, w: b.width, h: b.height }, overlap };
});
check(!hangar.overlap, 'hangar HUD clears the TITLE button', hangar);
check(hangar.hud.y < 120, 'hangar HUD moved to the header');

// ── 4. Flash intensity setting persists ────────────────────────────────────
await page.evaluate(async () => {
  const G = window.__BLL__;
  const runmod = await import('/js/core/run.js');
  G.run = runmod.createRun('graham', 20261204);
  for (const s of G.game.scene.getScenes(true)) G.game.scene.stop(s.scene.key);
  G.game.scene.start('Play', {});
});
await page.waitForTimeout(1000);
// The music cabinet must be escapable by key, not only by walking all 216
// rows. N is the shuffle key and must never return the track already playing.
const beforeShuffle = await page.evaluate(() => window.__BLL__.audio.track?.id || null);
await page.keyboard.press('KeyN');
await page.waitForTimeout(450);
const afterShuffle = await page.evaluate(() => window.__BLL__.audio.track?.id || null);
check(Boolean(beforeShuffle && afterShuffle && beforeShuffle !== afterShuffle), 'N shuffles to a different music track', { beforeShuffle, afterShuffle });
await page.keyboard.press('KeyP');
await page.waitForTimeout(500);
await clickGame(500, 396);                       // OPTIONS (centre of the 9-item menu row)
await page.waitForTimeout(500);
check((await texts()).some((t) => t === 'FLASH INTENSITY'), 'options offer flash intensity');
await clickGame(487, 325);                       // FLASH −
await page.waitForTimeout(300);
const flash = await page.evaluate(() => ({
  value: window.__BLL__.settings.flashIntensity,
  saved: JSON.parse(localStorage.getItem('bitcoinLunarLander.v050') || '{}').settings?.flashIntensity,
}));
check(Math.abs(flash.value - 0.8) < 1e-9, 'flash intensity steps down', flash);
check(flash.saved === flash.value, 'flash setting is written to the local save', flash);

// ── 5. The coin-fall layer is alive and stays scenery-dim ──────────────────
const rain = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  const ps = s?.coinRain?.pieces || [];
  return {
    count: ps.length,
    minAlpha: ps.length ? Math.min(...ps.map((p) => p.img.alpha)) : null,
    maxAlpha: ps.length ? Math.max(...ps.map((p) => p.img.alpha)) : null,
    tone: s?.coinRain?.tone,
  };
});
check(rain.count === 20, 'coin rain is present in flight', rain);
// v0.68 mixes photographic coins and notes in the rain; the note pieces sit a
// little lower than the metal, but both stay inside the subdued scenery range.
check(rain.minAlpha >= 0.18 && rain.maxAlpha <= 0.47, 'coin rain keeps the subdued design-visible alpha', rain);
check(rain.tone === 0x9fb0b8, 'coin rain is cool silver, not pickup gold', rain);

// ── 5b. Middle-wheel chart lens and the local tick rail ────────────────────
await page.keyboard.press('Escape');   // first closes the options panel
await page.waitForTimeout(250);
await page.keyboard.press('Escape');   // second resumes the playfield
await page.waitForTimeout(450);
await page.mouse.move(640, 340);
await page.mouse.wheel(0, 320);
await page.waitForTimeout(250);
const lens = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  return {
    zoom: s?.timeZoom,
    ticks: s?.localTicks?.filter((t) => t.visible).length,
    label: s?.hudTexts?.zoom?.text,
  };
});
check(lens.zoom > 1, 'wheel lengthens the chart window', lens);
check(lens.ticks === 7, 'seven local date/price marks are visible', lens);
  check(/CHART LENS/.test(lens.label || ''), 'HUD names the chart window', lens);
await page.mouse.wheel(0, -2000);
await page.waitForTimeout(200);
const reset = await page.evaluate(() => window.__BLL__.game.scene.getScene('Play')?.timeZoom);
check(reset === 1, 'wheel returns to the one-leg window', reset);

// ── 6. Touch overlay exists only in flight (real 932×430 touch page) ───────
const mobile = await browser.newPage({ viewport: { width: 932, height: 430 }, isMobile: true, hasTouch: true });
const mErrors = [];
mobile.on('pageerror', (e) => { mErrors.push(e.message); console.log('MOBILE PAGEERROR', e.message); });
await mobile.goto(base, { waitUntil: 'load' });
await mobile.waitForTimeout(2200);
const shown = () => mobile.evaluate(() => document.getElementById('touch')?.classList.contains('on'));
check(!(await shown()), 'touch overlay hidden on the title');
await mobile.touchscreen.tap(466, 215);
await mobile.waitForTimeout(300);
await mobile.keyboard.press('Space');
await mobile.waitForTimeout(700);
await mobile.keyboard.press('Enter');
await mobile.waitForTimeout(500);
// v0.64 opens with THE INTAKE before the first launch. This test is about the
// touch overlay, so it accepts the interview's skip path rather than replaying
// eight questions that karmatest already gates.
await mobile.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Hangar');
  if (s?.intakeActive) s.finishIntake();
});
await mobile.waitForTimeout(2200);
check(await shown(), 'touch overlay shown in flight');
await mobile.keyboard.press('KeyP');
await mobile.waitForTimeout(600);
check(!(await shown()), 'touch overlay hidden while paused');
await mobile.keyboard.press('Escape');
await mobile.waitForTimeout(600);
check(await shown(), 'touch overlay restored on resume');
await mobile.close();

// ── 7. ESC belongs to the game, not an embedding macro-site ────────────────
// The capture-phase guard must return to the title and stop the event before
// a shell's bubble listener can see it. (A cross-origin iframe parent cannot
// be reached from here; this is the in-page contract the iframe depends on.)
await start('Splash', { index: 0, from: 'title' });
await page.evaluate(() => {
  window.__escHits = 0;
  window.addEventListener('keydown', (e) => { if (e.code === 'Escape') window.__escHits++; });
  document.addEventListener('keydown', (e) => { if (e.code === 'Escape') window.__escHits++; });
});
await page.keyboard.press('Escape');
await page.waitForTimeout(500);
const esc = await page.evaluate(() => ({
  hits: window.__escHits,
  scenes: window.__BLL__.game.scene.getScenes(true).map((s) => s.scene.key),
}));
check(esc.scenes.includes('Title'), 'ESC from the splash returns to the title', esc);
check(esc.hits === 0, 'ESC never reaches a later window or document listener', esc);

console.log('ERRORS:', errors.length ? errors : 'none', mErrors.length ? mErrors : '');
console.log('FAILURES:', fails.length ? fails : 'none');
await browser.close();
if (errors.length || mErrors.length || fails.length) process.exit(1);
(await import('node:fs')).writeFileSync('_smoke/uxtest.ok', new Date().toISOString() + '\n');
