#!/usr/bin/env node
/**
 * tools/anomalytest.mjs — the trophy cabinet, across grammars.
 *
 * Proves four things a screenshot cannot: the hard targets of the other
 * grammars are recognised as trophies, a trophy kill in one of them drops a
 * rare instrument, the strange effects change the systems they name, and the
 * stage-clear plaque speaks the market's own language.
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
  G.run.stageIndex = G.run.stages.findIndex((s) => s.mode === 'moonpatrol');
  G.run.hull = 100;
  for (const s of G.game.scene.getScenes(true)) G.game.scene.stop(s.scene.key);
  G.game.scene.start('Play', {});
});
await page.waitForTimeout(1300);

const coverage = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  const original = s.stage.mode;
  const cases = [
    ['moonpatrol', { type: 'ufo' }, true],
    ['seapatrol', { kind: 'plane' }, true],
    ['containment', { kind: 'particle', r: 7 }, true],
    ['loop', { kind: 'quanta', r: 9 }, true],
    ['icarus', { kind: 'harpy', r: 12 }, true],
    ['dogfight', { kind: 'fighter', hp: 16 }, true],
    ['assault', { kind: 'tank' }, true],
    ['rushn', { kind: 'raider' }, true],
    ['vsgumshoe', { kind: 'enforcer' }, true],
    ['rotorwing', { kind: 'chopper' }, true],
    ['gyruss', { hp: 2 }, true],
    ['moonpatrol', { type: 'moonrock', r: 20, vx: 100 }, false],
    ['seapatrol', { kind: 'drone', r: 13, vx: 80 }, false],
  ];
  const out = cases.map(([mode, e, want]) => {
    s.stage.mode = mode;
    const got = !!s.isTrophyTarget(e);
    return { mode, got, want, ok: got === want };
  });
  s.stage.mode = original;
  return out;
});
check(coverage.every((c) => c.ok), 'hard targets across ten grammars are trophies; ordinary traffic is not', coverage);

const cross = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  const original = s.stage.mode;
  s.stage.mode = 'seapatrol';
  const before = { score: s.run.score, coins: s.coins.length, drops: s.anomalyDrops };
  const e = { kind: 'plane', hp: 0, r: 13, x: 500, y: 260, vx: 0, vy: 0, t: 0, color: '#ff5a4a', dmg: 8, value: 1 };
  s.enemies.push(e);
  s.killEnemy(e, 'state');
  const after = { score: s.run.score, coins: s.coins.length, drops: s.anomalyDrops,
    anomalies: s.coins.filter((c) => c.kind === 'anomaly').length };
  s.stage.mode = original;
  return { before, after, banner: s.bannerText.text };
});
check(cross.after.drops === cross.before.drops + 1 && cross.after.anomalies === 1,
  'a hard target in another grammar drops a rare instrument', cross);
check(cross.after.score > cross.before.score && /TROPHY CLAIM/.test(cross.banner),
  'the parallel trophy kill is named and paid', cross);

const effects = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  const spec = (id, tag, dur) => ({ id, tag, name: tag, color: '#ff8ad8', dur, text: 'test' });
  const out = {};

  s.enemies.push(...[0, 1, 2].map((i) => ({ kind: 'test', hp: 1, r: 12, x: 300 + i * 60, y: 200, vx: 0, vy: 0, t: 0, color: '#fff', dmg: 1, value: 1 })));
  s.eBullets.push({ x: 300, y: 300, vx: 0, vy: 0, r: 3, life: 2, dmg: 7 }, { x: 400, y: 300, vx: 0, vy: 0, r: 3, life: 2, dmg: 7 });
  const coinsBefore = s.coins.length;
  s.activateAnomaly(spec('margin_call', 'MARGIN CALL', 0));
  out.margin = { enemies: s.enemies.length };
  s.activateAnomaly(spec('reverse_repo', 'REVERSE REPO', 9));
  out.repo = { shots: s.eBullets.length, coins: s.coins.length - coinsBefore };

  s.shield = 0;
  s.activateAnomaly(spec('too_big', 'TOO BIG TO FAIL', 0));
  out.big = { shield: s.shield };

  s.progress = 0.5;
  s.activateAnomaly(spec('backdated_tape', 'BACKDATED TAPE', 0));
  out.back = { progress: s.progress };

  s.anomaly = null;
  s.enemies.length = 0;
  s.bullets.length = 0;
  s.lastFire = -10;
  s.fire('moonpatrol');
  const baseDmg = Math.max(...s.bullets.map((b) => b.dmg || 0));
  s.bullets.length = 0;
  s.lastFire = -10;
  s.activateAnomaly(spec('short_squeeze', 'SHORT SQUEEZE', 10));
  s.fire('moonpatrol');
  out.short = { baseDmg, bullets: s.bullets.length, maxDmg: Math.max(...s.bullets.map((b) => b.dmg || 0)), pierce: Math.max(...s.bullets.map((b) => b.pierce || 0)) };

  s.anomaly = null;
  s.bullets.length = 0;
  s.lastFire = -10;
  s.activateAnomaly(spec('ghost_ledger', 'GHOST LEDGER', 10));
  s.fire('moonpatrol');
  out.ghost = { echoes: s.bullets.filter((b) => b._echo).length };

  s.anomaly = null;
  s.bullets.length = 0;
  s.lastFire = -10;
  s.activateAnomaly(spec('phantom_syndicate', 'PHANTOM SYNDICATE', 12));
  s.fire('moonpatrol');
  out.phantom = { ghosts: s.bullets.filter((b) => b.phantom).length };

  s.anomaly = null;
  s.fuel = 5;
  s.run.weapons = { z: 1, x: 1, c: 1 };
  s.weaponCool.z = 99;
  s.activateAnomaly(spec('free_lunch', 'FREE LUNCH', 8));
  const zBefore = s.bullets.length;
  s.fireSystem('z');
  out.lunch = { fuel: s.fuel, shots: s.bullets.length - zBefore };

  s.anomaly = null;
  s.activateAnomaly(spec('negative_interest', 'NEGATIVE INTEREST', 10));
  s.shield = 0; s.hull = 50;
  s.regen(1);
  const healed = s.hull;
  s.ship.invuln = 0;
  s.damage(20, 'test');
  out.interest = { healed, afterHit: s.hull };

  s.anomaly = null;
  s.activateAnomaly(spec('dividend', 'DIVIDEND YIELD', 10));
  const scoreBefore = s.run.score;
  s.updateAnomaly(1);
  out.dividend = { gained: s.run.score - scoreBefore };

  s.anomaly = null;
  s.activateAnomaly(spec('open_outcry', 'OPEN OUTCRY', 10));
  const outcryBefore = { score: s.run.score, coins: s.coins.length };
  const mark = { kind: 'drone', hp: 0, r: 13, x: 500, y: 260, vx: 0, vy: 0, t: 0, color: '#fff', dmg: 5, value: 1 };
  s.enemies.push(mark);
  s.killEnemy(mark, 'state');
  out.outcry = { score: s.run.score - outcryBefore.score, coins: s.coins.length - outcryBefore.coins };

  s.anomaly = null;
  return out;
});
check(effects.margin.enemies === 0, 'MARGIN CALL liquidates every live hazard', effects.margin);
check(effects.repo.shots === 0 && effects.repo.coins >= 2, 'REVERSE REPO turns hostile fire into coin', effects.repo);
check(effects.big.shield >= 80, 'TOO BIG TO FAIL writes the shield up', effects.big);
check(effects.back.progress <= 0.4, 'BACKDATED TAPE rewinds the chart', effects.back);
check(effects.short.bullets > 0 && effects.short.maxDmg >= effects.short.baseDmg * 2.4 && effects.short.pierce >= 2, 'SHORT SQUEEZE multiplies damage and pierces', effects.short);
check(effects.ghost.echoes > 0, 'GHOST LEDGER fires backwards', effects.ghost);
check(effects.phantom.ghosts === 2, 'PHANTOM SYNDICATE adds two ghost guns', effects.phantom);
check(effects.lunch.fuel === 5 && effects.lunch.shots > 0, 'FREE LUNCH fires without fuel or cooldown', effects.lunch);
check(effects.interest.healed > 50 && effects.interest.afterHit >= 44, 'NEGATIVE INTEREST heals and cuts damage', effects.interest);
check(effects.dividend.gained > 0, 'DIVIDEND YIELD streams score', effects.dividend);
check(effects.outcry.score > 0 && effects.outcry.coins >= 2, 'OPEN OUTCRY pays double and drops an extra coin', effects.outcry);

const dialect = await page.evaluate(() => {
  const s = window.__BLL__.game.scene.getScene('Play');
  s.beginStageClear({ baseId: 'paris1720', n: 3, place: 'PARIS', to: '1721-06-01T15:00:00Z', palette: [] }, 100, true, 200, 4, null);
  return { title: s.stageClear?.title?.text, sub: s.stageClear?.sub?.text, angle: s.stageClear?.title?.angle };
});
check(/ÉTAPE 3 TERMINÉE/.test(dialect.title || '') && /BOURSE/.test(dialect.sub || ''),
  'the closing plaque uses the market’s own language', dialect);
check(dialect.angle !== 0, 'the plaque typography varies by leg', dialect);

const lock = await page.evaluate(async () => {
  const input = await import('/js/core/input.js');
  input.lockInput(120);
  const now = input.inputLocked();
  await new Promise((r) => setTimeout(r, 150));
  return { now, later: input.inputLocked() };
});
check(lock.now && !lock.later, 'the stage-end input lock expires after its beat', lock);

await page.screenshot({ path: '_smoke/anomalies.png' });
console.log('ERRORS:', errors.length ? errors : 'none');
console.log('FAILURES:', fails.length ? fails : 'none');
await browser.close();
if (fails.length || errors.length) process.exit(1);
fs.writeFileSync('_smoke/anomalytest.ok', new Date().toISOString() + '\n');
