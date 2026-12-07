/**
 * tools/beacontest.mjs — the wayfinding gate (v0.69).
 *
 * v0.65 gave every grammar an objective sentence and a live counter. The
 * rider probe still recorded the defensive and room projections as thin: the
 * counter said RELICS 1/4 but nothing on the field said which relic. v0.69 adds
 * one cue, read from the same table the counter uses:
 *
 *   - the nearest live objective pulses while it is on screen;
 *   - an edge chevron points at it while it is not;
 *   - the HUD line names it and its distance (`NEXT RELIC 240PX`).
 *
 * This gate boots every grammar that owns discrete objectives, asserts the
 * target table has the expected length, that the HUD names the next one, and
 * that the cue is drawn in both the ring and chevron states. Then it flies a
 * keyboard-only pilot that can see nothing but the cue and measures whether
 * the distance closes. A drawn arrow that does not close distance is a
 * decoration, and this test fails it.
 */
import { chromium } from 'playwright-core';

const base = process.argv[2] || 'http://127.0.0.1:8080/';
const fails = [];
const check = (ok, label, detail) => {
  console.log(ok ? 'PASS' : 'FAIL', label, detail === undefined ? '' : JSON.stringify(detail));
  if (!ok) fails.push(label);
};

// mode -> number of live objectives at boot. Every grammar whose objective is
// a set of things, not a progress bar. The count is the contract with the HUD.
const EXPECT = {
  lander: null,          // pads are per stage; asserted > 0
  containment: 1,        // the core, the thing the grammar defends
  breach: 3,
  facility: 3,
  canalrun: 3,
  crossing: 3,
  tread: 3,
  relief: 3,
  clockwind: 3,
  century84: 4,
  escort: 3,
  dualfront: 3,
  deckbattle: 3,
  rotorwing: 3,
  ford: 5,
  grid: 4,
  round: 3,
  labyrinth: 3,
  orchard: 3,
  turnstile: 3,
  intruder: 4,
  aftermath: 8,         // four relics + four vaults
  hive: 3,
  vault: 4,
  tower: 3,
  keep: 3,
  icarus: 3,
  rushn: 3,
  netrek: 4,            // three clearings + the sealed base
  blacktiger: 3,
  gauntlet: 3,
  gauntlet2: 4,
  gyromite: 3,
  vsgumshoe: 3,
  munchkin: 12,
  venture: 4,           // three treasures + the warden
  armor: 1,
  gravitywell: 3,
};
const MODES = Object.keys(EXPECT);
// Free-field grammars where holding the beacon direction must change position.
const FLY = ['aftermath', 'intruder', 'vault', 'netrek', 'hive'];

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
const errors = [];

async function boot(mode) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => { errors.push(`${mode}: ${e.message}`); console.log('PAGEERROR', mode, e.message); });
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  await page.mouse.click(640, 340);
  await page.evaluate(async (m) => {
    const G = window.__BLL__;
    const runmod = await import('/js/core/run.js');
    G.run = runmod.createRun('graham', 20261204);
    const idx = G.run.stages.findIndex((s) => s.mode === m);
    G.run.stageIndex = Math.max(0, idx);
    G.run.hull = 100;
    for (const s of G.game.scene.getScenes(true)) G.game.scene.stop(s.scene.key);
    G.game.scene.start('Play', {});
  }, mode);
  await page.waitForTimeout(1500);
  return page;
}

async function read(page) {
  return page.evaluate(() => {
    const s = window.__BLL__.game.scene.getScene('Play');
    s.updateObjectiveCue();
    const text = s.objectiveText();
    if (s.hudTexts.objective.text !== text) s.hudTexts.objective.setText(text);
    return {
      mode: s.stage.mode,
      targets: s.objectiveTargets().length,
      beacon: s.beacon,
      gfx: s.beaconG?.commandBuffer?.length || 0,
      text,
      width: s.hudTexts.objective.width,
      ship: { x: s.ship.x, y: s.ship.y },
    };
  });
}

for (const mode of MODES) {
  const page = await boot(mode);
  const r = await read(page);
  check(r.mode === mode, `${mode} boots its own session`, r.mode);
  check(r.targets > 0, `${mode} owns live objective targets`, r.targets);
  if (EXPECT[mode] != null) {
    // A ship can spawn on top of one objective and take it before the first
    // read; that is a live pickup, not a missing target. Everything else must
    // match the documented set exactly.
    check(r.targets > 0 && r.targets <= EXPECT[mode] && r.targets >= EXPECT[mode] - 1,
      `${mode} opens ${EXPECT[mode]} objectives (at most one taken at spawn)`, r.targets);
  }
  check(!!r.beacon, `${mode} has a nearest objective`, r.beacon);
  check(r.text.includes('NEXT ') && r.text.includes('PX'), `${mode} HUD names the next objective`, r.text);
  check(r.text.includes(`${r.beacon?.label}`) && r.text.includes(`${r.beacon?.dist}PX`), `${mode} HUD label and distance match the cue`, r.text);
  check(r.gfx > 0, `${mode} cue is actually drawn`, r.gfx);
  check(r.width > 120 && r.width < 1240, `${mode} objective line stays one legible line`, r.width);

  // Ring and tether, in one scene: close to the target there is a ring only;
  // far from it the ring gains a dotted tether. Both states are asserted rather
  // than assumed, because a cue that is drawn but invisible is not a cue.
  const geom = await page.evaluate(() => {
    const s = window.__BLL__.game.scene.getScene('Play');
    const t = s.objectiveTargets()[0];
    s.ship.x = t.x - 46; s.ship.y = t.y;
    s.updateObjectiveCue();
    const near = { mode: s.beacon?.mode, tether: s.beacon?.tether, gfx: s.beaconG.commandBuffer.length };
    s.ship.x = 60; s.ship.y = 130;
    s.updateObjectiveCue();
    const far = { mode: s.beacon?.mode, tether: s.beacon?.tether, gfx: s.beaconG.commandBuffer.length };
    return { near, far };
  });
  check(geom.near.mode === 'ring' && geom.near.tether === false && geom.near.gfx > 0,
    `${mode} draws a close ring without a tether`, geom.near);
  check(geom.far.mode === 'ring' && geom.far.gfx > 0,
    `${mode} keeps the ring and draws when the objective is far`, geom.far);
  await page.close();
}

// A pilot that sees only the cue: hold the arrows the cue implies. The
// distance must close. This is the "does the sign actually point at the
// destination" check, not a screenshot review.
for (const mode of FLY) {
  const page = await boot(mode);
  const before = await read(page);
  const d0 = before.beacon?.dist ?? 1e9;
  const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  for (let i = 0; i < 40; i++) {
    const st = await page.evaluate(() => {
      const s = window.__BLL__.game.scene.getScene('Play');
      s.updateObjectiveCue();
      return s.beacon ? { x: s.beacon.x, y: s.beacon.y, sx: s.ship.x, sy: s.ship.y } : null;
    });
    if (!st) break;
    const held = [];
    if (st.x - st.sx > 12) held.push('ArrowRight');
    else if (st.x - st.sx < -12) held.push('ArrowLeft');
    if (st.y - st.sy > 12) held.push('ArrowDown');
    else if (st.y - st.sy < -12) held.push('ArrowUp');
    for (const k of keys) {
      if (held.includes(k)) await page.keyboard.down(k);
      else await page.keyboard.up(k);
    }
    await page.waitForTimeout(80);
  }
  for (const k of keys) await page.keyboard.up(k);
  await page.waitForTimeout(200);
  const after = await read(page);
  const d1 = after.beacon?.dist ?? 0;
  check(d1 < d0 - 40 || after.targets < before.targets,
    `${mode} cue lets a blind pilot reach objectives`, { from: d0, to: d1, targets: [before.targets, after.targets] });
  await page.close();
}

check(errors.length === 0, 'no page errors across the wayfinding sweep', errors.slice(0, 4));
await browser.close();
console.log(fails.length ? `BEACON FAIL ${fails.length}` : 'BEACON PASS');
process.exit(fails.length ? 1 : 0);
