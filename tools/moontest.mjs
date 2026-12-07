#!/usr/bin/env node
/**
 * tools/moontest.mjs — the Moon Patrol leg, driven through the real scene.
 *
 * Proves the new mode is not a screenshot: the rover starts on the lunar
 * contour, the five local marks exist, the wheel widens the chart window, Up
 * lifts the rover off the ground, and Space fires forward. The screenshot is
 * evidence for a human, not the assertion.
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
  // The deck is seeded, so the Moon sector is found by era + grammar, never by
  // a hard-coded index. Every era draws every grammar, so this always exists.
  G.run.stageIndex = G.run.stages.findIndex((s) => s.baseId === 'moon1969' && s.mode === 'moonpatrol');
  G.run.hull = 100;
  for (const s of G.game.scene.getScenes(true)) G.game.scene.stop(s.scene.key);
  G.game.scene.start('Play', {});
});
await page.waitForTimeout(1600);
const before = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  return {
    mode: s?.stage?.mode, place: s?.stage?.place,
    y: s?.ship?.y, ground: s?.moonGroundAt(s.ship.x), onGround: s?.ship?.onGround,
    roverTicks: s?.roverTicks?.length,
    localTicks: s?.localTicks?.filter((t) => t.visible).length,
    labels: s?.roverTicks?.map((t) => t.text),
  };
});
check(before.mode === 'moonpatrol', 'the Moon session draws Moon Patrol', before);
check(before.place === 'TRANQUILITY BASE', 'the session is Tranquility Base', before);
check(before.onGround && Math.abs(before.y - before.ground) < 2, 'rover starts on the lunar contour', before);
check(before.roverTicks === 5, 'five marks sit under the rover', before);
check(before.localTicks === 7, 'seven local marks span the tape', before);
const clock = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  const step = Math.floor(Math.min(1, s.progress) * 96) / 96;
  return { session: s.sessionMinutes, expected: step * 96 * 15, progress: s.progress };
});
check(Math.abs(clock.session - clock.expected) < 1e-6, 'session clock is the chart step, not wall time', clock);
// Progress is continuous; the session clock only moves when the chart crosses
// a 15-minute mark. A fixed 1.2 s wait can land inside one mark, especially on
// a fast machine, so wait for the mark the gate is actually asserting.
let clock2 = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  return { session: s.sessionMinutes, progress: s.progress };
});
for (let i = 0; i < 16 && clock2.session <= clock.session; i++) {
  await page.waitForTimeout(250);
  clock2 = await page.evaluate(() => {
    const s = window.__BLL__.game.scene.getScene('Play');
    return { session: s.sessionMinutes, progress: s.progress };
  });
}
check(clock2.session > clock.session, 'the clock ticks forward with the graph', { clock, clock2 });
check((clock2.session - clock.session) % 15 === 0, 'clock advances in 15-minute marks', clock2);

await page.mouse.move(640, 340);
await page.mouse.wheel(0, 320);
await page.waitForTimeout(220);
const zoom = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  return { zoom: s.timeZoom, label: s.hudTexts.zoom.text, visible: s.localTicks.filter((t) => t.visible).length };
});
check(zoom.zoom > 1, 'wheel lengthens the lunar chart window', zoom);
// The lens is labelled CHART LENS since 0.63; uxtest carries the same
// expectation, so the two harnesses cannot drift apart again.
check(/CHART LENS/.test(zoom.label), 'HUD names the chart window', zoom);

const startY = await page.evaluate(() => window.__BLL__.game.scene.getScene('Play').ship.y);
await page.keyboard.down('ArrowUp');
await page.waitForTimeout(320);
await page.keyboard.up('ArrowUp');
const jump = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  return { y: s.ship.y, ground: s.moonGroundAt(s.ship.x), onGround: s.ship.onGround };
});
check(jump.y < startY - 4, 'ArrowUp lifts the rover off the contour', { startY, ...jump });

await page.keyboard.down('Space');
await page.waitForTimeout(220);
await page.keyboard.up('Space');
const shot = await page.evaluate(() => window.__BLL__.game.scene.getScene('Play').bullets.length);
check(shot > 0, 'Space fires forward from the rover', shot);

// Craters are real pits. Drive a rover into the bowl and it loses a life.
const crater = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  let found = null;
  for (let x = 420; x < 1140; x += 4) {
    const c = s.moonCraterAt(x);
    if (c && c.strength > 0.9) { found = c; break; }
  }
  if (!found) return null;
  s.ship.x = found.center; s.ship.y = s.moonGroundAt(found.center);
  s.ship.vy = 0; s.ship.onGround = true; s.ship.invuln = 0;
  s.ship.shield = 0; s.lives = 2; s.hull = 100;
  return { center: found.center, width: found.width };
});
await page.waitForTimeout(300);
const craterAfter = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  return { lives: s.lives, hull: s.hull, maxHull: s.maxHull, banner: s.bannerText.text };
});
check(crater && craterAfter.lives === 1, 'a crater takes a life if the rover does not jump', { crater, craterAfter });
check(craterAfter.hull <= craterAfter.maxHull * 0.5 + 0.5, 'the crater is fatal, not a scrape', craterAfter);

// A boulder is solid from above. Landing on the crown damages the rover.
const rockBefore = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  s.ship.x = 700; s.ship.y = s.moonGroundAt(700) - 120; s.ship.vy = 260;
  s.ship.onGround = false; s.ship.invuln = 0; s.shield = 0; s.hull = 100;
  s.enemies.push({ type: 'moonrock', hp: 2, r: 20, x: 700, y: s.moonGroundAt(700) - 7,
    vx: 0, vy: 0, t: 0, color: '#f0b34a', dmg: 12, value: 1 });
  return { hull: s.hull, rocks: s.enemies.filter((e) => e.type === 'moonrock' && Math.abs(e.x - 700) < 8).length };
});
await page.waitForTimeout(320);
const rockAfter = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  return { hull: s.hull, rocks: s.enemies.filter((e) => e.type === 'moonrock' && Math.abs(e.x - 700) < 8).length, toast: s.toast.text };
});
check(rockAfter.hull < rockBefore.hull, 'landing on a rock damages the rover', { rockBefore, rockAfter });
check(rockAfter.rocks === 0 && /ROCK TAKES THE LANDING/.test(rockAfter.toast), 'the boulder is consumed by the landing', rockAfter);

// The trophy cabinet: at least twelve distinct strange instruments, and a
// tertiary kill of the hard Moon Patrol air target pays the sky claim.
const cabinet = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  s.run.anomalySeen = [];
  const ids = new Set();
  for (let i = 0; i < 14; i++) ids.add(s.nextAnomalySpec().id);
  s.run.anomalySeen = [];
  return { size: ids.size, ids: [...ids] };
});
check(cabinet.size >= 12, 'the rare-instrument cabinet has at least twelve unique effects', cabinet);
const skyBefore = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  // Keep the claim isolated from traffic spawned by the longer probe: a
  // second UFO or a stray shot must not overwrite the banner under test.
  s.enemies.length = 0;
  s.bullets.length = 0;
  s.coins = s.coins.filter((c) => c.kind !== 'anomaly');
  s.ship.x = 500; s.ship.y = s.moonGroundAt(500); s.ship.vy = 0; s.ship.onGround = true;
  const e = { type: 'ufo', hp: 0.4, r: 16, x: 620, y: 260, vx: 0, vy: 0, t: 0,
    color: '#8fe3d6', dmg: 8, value: 1, baseY: 260 };
  s.enemies.push(e);
  s.bullets.push({ x: 600, y: 260, vx: 300, vy: 0, r: 4, life: 1, dmg: 5, color: '#ff8ad8', school: 'c' });
  return { score: s.run.score, xdr: s.run.xdr, anomalies: s.coins.filter((c) => c.kind === 'anomaly').length };
});
await page.waitForTimeout(420);
const skyAfter = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  return { score: s.run.score, xdr: s.run.xdr, anomalies: s.coins.filter((c) => c.kind === 'anomaly').length,
    banner: s.bannerText.text, sub: s.bannerSub.text };
});
check(skyAfter.score >= skyBefore.score + 900, 'a tertiary UFO kill pays the sky claim', { skyBefore, skyAfter });
check(skyAfter.anomalies === 1, 'the sky claim drops a rare instrument', skyAfter);
check(/SKY CLAIM/.test(skyAfter.banner), 'the sky claim is named, not a quiet bonus', skyAfter);

// Collect and trigger one instrument; Ticker Lag must actually slow the chart.
const instrument = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  const c = s.coins.find((x) => x.kind === 'anomaly');
  if (!c) return null;
  // Some instruments are one-shot (TOO BIG TO FAIL writes the shield and is
  // consumed in the same update), so use a timed one to observe the active
  // slot. The cabinet test above still covers the real random draw.
  c.spec = { id: 'ticker_lag', tag: 'TICKER LAG', name: 'Time Dilation', color: '#a9b7ff', dur: 9, text: 'test' };
  c.y = s.moonGroundAt(c.x) - 30; c.vy = 0;
  s.ship.x = c.x; s.ship.y = c.y;
  return { tag: c.spec.tag, id: c.spec.id };
});
await page.waitForTimeout(220);
const active = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  const tag = s.anomaly?.spec?.tag || null;
  s.anomaly = null;
  s.activateAnomaly({ id: 'ticker_lag', tag: 'TICKER LAG', name: 'Time Dilation', color: '#a9b7ff', dur: 9, text: 'test' });
  return { tag, slow: s.chartSlow(), active: s.anomaly?.spec?.tag };
});
check(instrument && active.tag === instrument.tag, 'the dropped instrument is collected and activated', { instrument, active });
check(active.slow <= 0.56 && /TICKER LAG/.test(active.active), 'Ticker Lag slows the chart to 55%', active);

// The stage closes in the market's own language, then holds the world still.
const clearStart = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  s.finishLeg();
  return { title: s.stageClear?.title?.text, sub: s.stageClear?.sub?.text, t: s.stageClear?.t };
});
await page.waitForTimeout(250);
const clearHold = await page.evaluate(async () => {
  const s = window.__BLL__.game.scene.getScene('Play');
  const input = await import('/js/core/input.js');
  return { t: s.stageClear?.t, alpha: s.stageClear?.title?.alpha, locked: input.inputLocked(),
    scenes: window.__BLL__.game.scene.getScenes(true).map((x) => x.scene.key) };
});
check(/MISSION \d+ COMPLETE/.test(clearStart.title || ''), 'Moon Patrol closes in the mission dialect', clearStart);
check(clearHold.t > 0.15 && clearHold.alpha > 0.9 && clearHold.scenes.includes('Play'), 'the stage-clear plaque holds before the next screen', clearHold);
check(clearHold.locked, 'the stage-end keyboard lock is armed with the plaque', clearHold);
await page.waitForTimeout(1100);
const draftArrived = await page.evaluate(() => window.__BLL__.game.scene.getScenes(true).map((x) => x.scene.key));
check(draftArrived.includes('Draft') || draftArrived.includes('Ending'), 'the close hands off to the next screen after the pause', draftArrived);
// A held fire key must not walk the Draft. The 2.4 s lock is still active in
// the first beat of the next scene, so this Space is deliberately ignored.
await page.keyboard.press('Space');
await page.waitForTimeout(220);
const stillDraft = await page.evaluate(() => window.__BLL__.game.scene.getScenes(true).map((x) => x.scene.key));
check(stillDraft.includes('Draft'), 'a queued fire press cannot take the stage-end card choice', stillDraft);
await page.waitForTimeout(900);
await page.keyboard.press('Space');
await page.waitForTimeout(350);
const afterDraft = await page.evaluate(() => window.__BLL__.game.scene.getScenes(true).map((x) => x.scene.key));
check(afterDraft.includes('Hangar') || afterDraft.includes('Ending'), 'once the lock expires, a deliberate Space advances the Draft', afterDraft);
await page.screenshot({ path: '_smoke/moonpatrol.png' });

console.log('ERRORS:', errors.length ? errors : 'none');
console.log('FAILURES:', fails.length ? fails : 'none');
await browser.close();
if (fails.length || errors.length) process.exit(1);
fs.writeFileSync('_smoke/moontest.ok', new Date().toISOString() + '\n');
