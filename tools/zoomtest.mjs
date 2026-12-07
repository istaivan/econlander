/**
 * tools/zoomtest.mjs — the middle wheel is a playfield/graph lens everywhere.
 *
 * Starts a real Play scene in every grammar family that draws a chart surface,
 * rolls the wheel one notch, and asserts the same screen coordinate maps to a
 * different point on the tape. The surface function is the one both physics and
 * drawing use, so a changed surface is a changed playfield, not a label.
 *
 * Run: node tools/zoomtest.mjs
 */
import { chromium } from 'playwright-core';

const base = process.argv[2] || 'http://127.0.0.1:8080/';
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
let failures = 0;
const check = (ok, label, detail) => {
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${detail ? ' ' + JSON.stringify(detail) : ''}`);
};
const wait = (n) => page.waitForTimeout(n);

await page.goto(base, { waitUntil: 'load' });
await wait(2200);
await page.mouse.click(640, 360);
await wait(700);

const startMode = async (mode) => {
  await page.evaluate(async (m) => {
    const G = window.__BLL__;
    const g = G.game;
    for (const s of g.scene.getScenes(true)) g.scene.stop(s.scene.key);
    const { createRun } = await import('/js/core/run.js');
    G.run = createRun('graham', 20261207);
    G.run.stageIndex = G.run.stages.findIndex((s) => s.mode === m);
    G.run.lives = 3; G.run.hull = 100;
    g.scene.start('Play', {});
  }, mode);
  await wait(1700);
};

const surfaces = {
  lander: `s.landerGround(500)`,
  breach: `s.hullFloor(200)`,
  seapatrol: `s.seaY(200)`,
  facility: `s.planY(200)`,
  loop: `s.loopY(200)`,
  containment: `s.coreY(200)`,
  island: `s.islandGround(200)`,
  circuit: `s.roadX(300)`,
  dogfight: `300 + (1 - s.tape.at(s.zoomP(200, 0.2))) * 180`,
  armor: `300 + (1 - s.tape.at(s.zoomP(200, 0.2))) * 150`,
  gravitywell: `240 + (1 - s.tape.at(s.zoomP(200, 0.2))) * 240`,
  orbitwatch: `240 + (1 - s.tape.at(s.zoomP(200, 0.2))) * 240`,
  moonpatrol: `s.moonGroundAt(500)`,
};

for (const [mode, expr] of Object.entries(surfaces)) {
  await startMode(mode);
  const before = await page.evaluate((pl) => {
    const s = window.__BLL__.game.scene.getScene('Play');
    s.timeZoom = 1;
    // eslint-disable-next-line no-new-func
    return { zoom: s.timeZoom, y: new Function('s', `return (${pl});`)(s) };
  }, expr);
  await page.mouse.move(640, 360);
  await page.mouse.wheel(0, 120);
  await wait(120);
  const after = await page.evaluate((pl) => {
    const s = window.__BLL__.game.scene.getScene('Play');
    // eslint-disable-next-line no-new-func
    return { zoom: s.timeZoom, y: new Function('s', `return (${pl});`)(s) };
  }, expr);
  check(after.zoom > 1.01 && Math.abs(after.y - before.y) > 0.08,
    `${mode}: wheel zooms the chart surface`, { before, after });
}

// One notch must be visible, not a rounding wiggle; the old lens multiplied by
// 1.35 and this check holds that gesture.
await startMode('lander');
const gesture = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  s.timeZoom = 1;
  return s.timeZoom;
});
await page.mouse.wheel(0, 120);
await wait(120);
const gestureAfter = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  return { zoom: s.timeZoom, label: s.chartLensLabel() };
});
await page.mouse.wheel(0, -120);
await wait(120);
const back = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  return { zoom: s.timeZoom, label: s.chartLensLabel() };
});
check(gestureAfter.zoom > gesture * 1.2 && /CHART LENS/.test(gestureAfter.label) && back.zoom < gestureAfter.zoom,
  'wheel zooms out and back in, and names the lens', { before: gesture, out: gestureAfter, back });

console.log(`ERRORS: ${errors.length ? errors.join(' | ') : 'none'}`);
console.log(failures ? `FAILURES: ${failures}` : 'FAILURES: none');
await browser.close();
process.exit(failures || errors.length ? 1 : 0);
