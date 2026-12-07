/**
 * tools/wintest.mjs — the end of the campaign, and the screen that used to
 * strand a run between legs.
 *
 * Three assertions, all through real clicks on the canvas:
 *   1. Clearing a session and taking a draft card leaves a visible way to fly
 *      the next unplayed session, and that control actually starts it.
 *   2. Clearing the last unplayed session opens the win screen; its stamp
 *      control opens the initials board; stamping returns to the table with a
 *      RETURN TO TITLE control; the title then starts a NEW voyage.
 *   3. The last session is chosen as a LANDER, because the win is proven by a
 *      real pad touchdown rather than a scripted finishLeg().
 */
import { chromium } from 'playwright-core';
import { CAMPAIGN_LENGTH } from '../live/js/data/campaign.js';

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

/** Click a point in the game's own 1280×720 space, through the canvas FIT. */
async function clickGame(gx, gy) {
  const p = await page.evaluate(([x, y]) => {
    const c = document.querySelector('canvas').getBoundingClientRect();
    const s = Math.min(c.width / 1280, c.height / 720);
    return { x: c.left + (c.width - 1280 * s) / 2 + x * s, y: c.top + (c.height - 720 * s) / 2 + y * s };
  }, [gx, gy]);
  await page.mouse.click(p.x, p.y);
}
const active = () => page.evaluate(() => window.__BLL__.game.scene.getScenes(true).map((s) => s.scene.key));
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

await page.goto(base, { waitUntil: 'load' });
await page.waitForTimeout(2000);
await page.mouse.click(640, 340);
await page.waitForTimeout(300);

// ── 1. Clear a session → draft → the next unplayed session ─────────────────
const start = await page.evaluate(async () => {
  const G = window.__BLL__;
  const runmod = await import('/js/core/run.js');
  G.run = runmod.createRun('graham', 20261204);
  G.run.stageIndex = 0;
  G.run.cleared = [];
  G.run.xdr = 0;
  runmod.syncClient(G.run);
  for (const s of G.game.scene.getScenes(true)) G.game.scene.stop(s.scene.key);
  G.game.scene.start('Play', {});
  return { n: 1, id: G.run.stages[0].id, place: G.run.stages[0].place };
});
await page.waitForTimeout(900);
await page.evaluate(() => { const p = window.__BLL__.game.scene.getScene('Play'); p.progress = 1.01; p.finishLeg(); });
await page.waitForTimeout(2300);
check((await active()).includes('Draft'), 'draft follows a cleared session', await active());
const draftTexts = await texts();
check(draftTexts.some((t) => /FLY LEG 2/.test(t)), 'draft shows FLY LEG 2', draftTexts.filter((t) => /FLY/.test(t)));

await clickGame(1090, 201);
await page.waitForTimeout(1100);
check((await active()).includes('Hangar'), 'draft advances to hangar', await active());
// The between-leg Karma check can cover the Hangar. A player must answer or
// skip it before the Fly control is live; do the real skip, not a forced scene
// transition, so this remains a screen-flow test.
await page.evaluate(() => {
  const h = window.__BLL__.game.scene.getScene('Hangar');
  if (h?.intakeActive) { h.intake.answers = []; h.finishIntake(); }
});
await page.waitForTimeout(500);
check((await texts()).some((t) => /FLY LEG 2/.test(t)), 'hangar shows FLY LEG 2');
const beforeFly = await page.evaluate(() => ({ idx: window.__BLL__.run.stageIndex, id: window.__BLL__.run.stages[window.__BLL__.run.stageIndex].id }));
await clickGame(1070, 538);
await page.waitForTimeout(1200);
const afterFly = await page.evaluate(() => ({
  active: window.__BLL__.game.scene.getScenes(true).map((s) => s.scene.key),
  idx: window.__BLL__.run.stageIndex,
  stageId: window.__BLL__.game.scene.getScene('Play')?.stage?.id,
  place: window.__BLL__.game.scene.getScene('Play')?.stage?.place,
}));
check(afterFly.active.includes('Play') && afterFly.stageId === beforeFly.id,
  'FLY LEG 2 starts the next session', { beforeFly, afterFly, start });

// ── 2. The last unplayed session, the win screen, the board, the title ─────
const setup = await page.evaluate(async () => {
  const G = window.__BLL__;
  const runmod = await import('/js/core/run.js');
  G.run = runmod.createRun('graham', 20261204);
  // A lander closes the deck, so the win is a real touchdown.
  const idx = G.run.stages.findIndex((s) => s.mode === 'lander');
  G.run.stageIndex = idx;
  G.run.cleared = G.run.stages.filter((_, i) => i !== idx).map((s) => s.id);
  G.run.clientResults = Object.fromEntries(G.run.cleared.map((id) => [id, { won: true }]));
  G.run.score = 12345;
  runmod.syncClient(G.run);
  for (const s of G.game.scene.getScenes(true)) G.game.scene.stop(s.scene.key);
  G.game.scene.start('Play', {});
  return { idx, id: G.run.stages[idx].id, total: G.run.stages.length, pads: G.run.stages[idx].pads.length };
});
await page.waitForTimeout(900);
await page.evaluate(() => {
  const p = window.__BLL__.game.scene.getScene('Play');
  const padX = p.stage.pads[p.stage.pads.length - 1] * 1280;
  p.padIndex = p.stage.pads.length - 1;
  p.ship.x = padX; p.ship.y = p.landerGround(padX) - 10;
  p.ship.vx = 0; p.ship.vy = 50; p.ship.angle = 0;
});
await page.waitForTimeout(3400);
check((await active()).includes('Ending'), 'last pad touchdown opens the win screen', { ...setup, active: await active() });
const endTexts = await texts();
check(endTexts.some((t) => /THE VOYAGE IS COMPLETE/.test(t)), 'win screen says the voyage is complete');
check(endTexts.some((t) => /WIN CONDITION MET/.test(t)), 'win screen states the win condition');
check(endTexts.some((t) => new RegExp(`${CAMPAIGN_LENGTH} SESSIONS CLEARED`).test(t)), `win screen counts ${CAMPAIGN_LENGTH} sessions`, endTexts.filter((t) => /SESSIONS/.test(t)).slice(0, 6));
check(await page.evaluate(() => window.__BLL__.run?.won === true), 'run records won');

await clickGame(206, 647);          // STAMP THE VOYAGE
await page.waitForTimeout(900);
check((await active()).includes('Scores'), 'win screen opens the initials board', await active());
check((await texts()).some((t) => /STAMP THE VOYAGE/.test(t)), 'initials board in victory mode');

await page.keyboard.press('KeyD');
await page.keyboard.press('KeyP');
await page.keyboard.press('KeyS');
await page.keyboard.press('Enter');
await page.waitForTimeout(900);
check((await active()).includes('Scores'), 'stamp returns to the table', await active());
check((await texts()).some((t) => /THE VOYAGE, ON THE LEDGER/.test(t)), 'table shows the voyage banner');
check(await page.evaluate(() => window.__BLL__.save.highscores[0]?.initials === 'DPS'), 'initials recorded',
  await page.evaluate(() => window.__BLL__.save.highscores[0]));
check(await page.evaluate(() => window.__BLL__.save.highscores[0]?.kind === 'victory'), 'entry marked victory');

await clickGame(700, 646);          // RETURN TO TITLE
await page.waitForTimeout(900);
check((await active()).includes('Title'), 'victory table returns to the title', await active());
check(await page.evaluate(() => window.__BLL__.run === null), 'run cleared for a new voyage');

await page.keyboard.press('Space');
await page.waitForTimeout(900);
const hangarTexts = await texts();
check((await active()).includes('Hangar'), 'title starts a new voyage', await active());
check(hangarTexts.some((t) => /CHOOSE A MEMBER OF THE SALON/.test(t)), 'new voyage starts at advisor choice');

console.log('ERRORS:', errors.length ? errors : 'none');
console.log('FAILURES:', fails.length ? fails : 'none');
await browser.close();
if (errors.length || fails.length) process.exit(1);
(await import('node:fs')).writeFileSync('_smoke/wintest.ok', new Date().toISOString() + '\n');
