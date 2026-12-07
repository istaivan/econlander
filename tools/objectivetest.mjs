/**
 * tools/objectivetest.mjs — the legibility gate for every grammar.
 *
 * v0.65 closes the thin-plane debt: every projection now prints one sentence
 * naming what the session is for, beside the counter the mode already owns.
 * This gate proves two things:
 *   1. every MODE has a sentence in MODE_OBJECTIVE (data, no browser);
 *   2. the five rules that were thinnest (containment, aftermath, tower,
 *      island, relief) boot with their sentence and a live counter in the HUD.
 *
 * The counter is read from the scene, not restated, so a mode that loses its
 * counter fails here rather than in a play tester's lap.
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { MODES, MODE_OBJECTIVE, MODE_CONTROL } from '../live/js/data/campaign.js';

const base = process.argv[2] || 'http://127.0.0.1:8080/';
const THIN = ['containment', 'aftermath', 'tower', 'island', 'relief',
  'icarus', 'arkanoid', 'assault', 'assaultplus',
  'rushn', 'netrek', 'blacktiger', 'gauntlet', 'gauntlet2',
  'gyromite', 'vsgumshoe', 'munchkin', 'venture'];
const fails = [];
const check = (ok, label, detail) => {
  console.log(ok ? 'PASS' : 'FAIL', label, detail === undefined ? '' : JSON.stringify(detail));
  if (!ok) fails.push(label);
};

check(MODES.length === 57, 'the deck has fifty-seven grammars', MODES.length);
for (const mode of MODES) {
  const ctl = MODE_CONTROL[mode];
  check(typeof ctl === 'string' && ctl.length >= 20, `${mode} has a bespoke control line`, ctl || 'MISSING');
}
for (const mode of MODES) {
  const text = MODE_OBJECTIVE[mode];
  check(typeof text === 'string' && text.length >= 8, `${mode} has an objective sentence`, text || 'MISSING');
}

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
const errors = [];
for (const mode of THIN) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => { errors.push(`${mode}: ${e.message}`); console.log('PAGEERROR', mode, e.message); });
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForTimeout(1600);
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
  await page.waitForTimeout(1700);
  const row = await page.evaluate(() => {
    const s = window.__BLL__.game.scene.getScene('Play');
    const t = s?.hudTexts?.objective;
    let mech = null;
    if (s.stage.mode === 'icarus') {
      mech = { platforms: s.icarusPlatforms.length, laurels: s.icarusLaurels.length };
    } else if (s.stage.mode === 'arkanoid') {
      const before = s.bricks.filter((k) => k.alive).length;
      const k = s.bricks.find((k) => k.alive);
      s.ball.stuck = false; s.ball.x = k.x + k.w / 2; s.ball.y = k.y + k.h / 2;
      s.ball.vx = 0; s.ball.vy = 0;
      s.updateArkanoid(0.016);
      mech = { before, after: s.bricks.filter((k) => k.alive).length, wall: s.arkanoidWall };
    } else if (s.stage.mode === 'assault' || s.stage.mode === 'assaultplus') {
      const targets = s.assaultTargets.length;
      s.legKills = s.assaultTargets[0];
      s.updateAssaultWaves();
      mech = { targets, wave: s.assaultWave };
    } else if (s.stage.mode === 'rushn') {
      mech = { targets: s.rushTargets.length };
    } else if (s.stage.mode === 'netrek') {
      mech = { planets: s.netPlanets.length, base: s.netBaseOpen };
    } else if (s.stage.mode === 'blacktiger') {
      mech = { platforms: s.btPlatforms.length, relics: s.btRelics.length };
    } else if (s.stage.mode === 'gauntlet' || s.stage.mode === 'gauntlet2') {
      mech = { keys: s.gauntletKeys.length };
    } else if (s.stage.mode === 'gyromite') {
      mech = { gates: s.gyroGates.length, bombs: s.gyroBombs.length };
    } else if (s.stage.mode === 'vsgumshoe') {
      mech = { bags: s.gumBags.length };
    } else if (s.stage.mode === 'munchkin') {
      mech = { dots: s.munchDots.length, ghosts: s.munchGhosts.length };
    } else if (s.stage.mode === 'venture') {
      mech = { treasures: s.venTreasures.length, warden: s.venWarden.hp };
    }
    return {
      mode: s?.stage?.mode,
      text: t?.text || '',
      visible: t?.visible !== false,
      width: t ? Math.round(t.width) : 0,
      mech,
    };
  });
  check(row.mode === mode, `${mode} boots its own session`, row.mode);
  check(row.text.startsWith(MODE_OBJECTIVE[mode]), `${mode} HUD carries its objective`, row.text);
  check(row.visible && row.text.length > MODE_OBJECTIVE[mode].length + 4,
    `${mode} objective line carries a live counter, not a static label`, { visible: row.visible, text: row.text });
  check(row.width > 120 && row.width < 1240, `${mode} objective fits one legible line`, row.width);
  if (mode === 'icarus') check(row.mech.platforms === 5 && row.mech.laurels === 3, 'icarus carries five ledges and three laurels', row.mech);
  if (mode === 'arkanoid') check(row.mech.after === row.mech.before - 1 && row.mech.wall === 1, 'arkanoid ball removes a brick from the collateral wall', row.mech);
  if (mode === 'assault') check(row.mech.targets === 3 && row.mech.wave === 1, 'assault opens three waves and advances on a cleared field', row.mech);
  if (mode === 'rushn') check(row.mech.targets === 3, 'rushn opens three landing commitments', row.mech);
  if (mode === 'netrek') check(row.mech.planets === 3 && row.mech.base === false, 'netrek opens three planets and a sealed starbase', row.mech);
  if (mode === 'blacktiger') check(row.mech.platforms === 3 && row.mech.relics === 3, 'blacktiger carries three ledges and three relics', row.mech);
  if (mode === 'gauntlet') check(row.mech.keys === 3, 'gauntlet opens three keys', row.mech);
  if (mode === 'gauntlet2') check(row.mech.keys === 4, 'gauntlet2 opens four keys', row.mech);
  if (mode === 'gyromite') check(row.mech.gates === 2 && row.mech.bombs === 3, 'gyromite opens two columns and three charges', row.mech);
  if (mode === 'vsgumshoe') check(row.mech.bags === 3, 'vsgumshoe opens three collection bags', row.mech);
  if (mode === 'munchkin') check(row.mech.dots === 12 && row.mech.ghosts === 3, 'munchkin opens twelve dots and three ghosts', row.mech);
  if (mode === 'venture') check(row.mech.treasures === 3 && row.mech.warden === 14, 'venture opens three treasures and a fourteen-hit warden', row.mech);
  if (mode === 'assaultplus') check(row.mech.targets === 5 && row.mech.wave === 1, 'assault plus opens five waves and advances on a cleared field', row.mech);
  await page.close();
}

await browser.close();
console.log('ERRORS:', errors.length ? errors : 'none');
console.log('FAILURES:', fails.length ? fails : 'none');
if (errors.length || fails.length) process.exit(1);
fs.writeFileSync('_smoke/objectivetest.ok', new Date().toISOString() + '\n');
