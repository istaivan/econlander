#!/usr/bin/env node
/**
 * tools/portaltest.mjs — the era-escape gate.
 *
 * The complaint: a run can sit in one country for fifty-seven stages. The fix
 * is three portals, the first of which is a different era whenever one
 * remains, plus a warp charge cut by leg performance and settled doctrine.
 * This test exercises the pure data layer; warptest drives the real scene.
 */
import { createRun } from '../live/js/core/run.js';
import { warpOptions, warpCharge, SESSIONS_PER_ERA, CAMPAIGN_LENGTH } from '../live/js/data/campaign.js';
import { STAGES } from '../live/js/data/markets.js';

let pass = 0;
const fails = [];
const check = (ok, msg) => { if (ok) pass++; else fails.push(msg); };

const run = createRun('graham', 20261204);
const opened = warpOptions(run, 0, 3);
check(opened.length === 3, `three portals (${opened.length})`);
check(new Set(opened.map((o) => o.index)).size === 3, 'portal indices unique');
check(opened.every((o) => o.index !== 0), 'no portal returns to the current stage');
check(opened.every((o) => o.stage && o.stage.id), 'every portal has a stage');
const src = run.stages[0];
check(opened[0].stage.baseId !== src.baseId, `first portal changes era (${src.baseId} → ${opened[0].stage.baseId})`);
const country = opened.find((o) => o.stage.country !== src.country);
check(!!country, `a portal changes country (${src.country} → ${country?.stage.country})`);

// Determinism: the same run and position give the same portals.
const again = warpOptions(run, 0, 3);
check(JSON.stringify(opened.map((o) => o.index)) === JSON.stringify(again.map((o) => o.index)), 'portals deterministic');

// Every era is reachable within two portals from the start: the deck is a
// cycle, and the first portal is always a different era, so there is no
// country lock-in by construction.
const eras = new Set(run.stages.map((s) => s.baseId));
check(eras.size === STAGES.length, `${STAGES.length} eras on the v0.70 deck (${eras.size})`);
check(CAMPAIGN_LENGTH === STAGES.length * SESSIONS_PER_ERA, `${STAGES.length * SESSIONS_PER_ERA} sessions (${CAMPAIGN_LENGTH})`);
check(SESSIONS_PER_ERA === 57, '57 sessions per era');

// The charge: base 20%, par play cuts it, a settled doctrine cuts more.
const base = warpCharge({ score: 0, legStart: 0, par: 800 });
check(base.threshold === 0.2, `base charge 20% (${base.threshold})`);
const atPar = warpCharge({ score: 800, legStart: 0, par: 800 });
check(atPar.threshold < base.threshold, `at-par charge ${atPar.threshold} < 0.2`);
check(atPar.cut > 0, `at-par cut ${atPar.cut}`);
const good = warpCharge({ score: 1600, legStart: 0, par: 800, tier: 3, conviction: 0.6 });
check(good.threshold <= 0.06 + 1e-9, `max cut floors at 6% (${good.threshold})`);
check(good.threshold < atPar.threshold, 'performance + doctrine cuts more than par alone');
const weak = warpCharge({ score: 100, legStart: 0, par: 800, tier: 0, conviction: 0.05 });
check(weak.threshold > 0.19, `weak leg stays near 20% (${weak.threshold})`);
const floor = warpCharge({ score: 99999, legStart: 0, par: 1, tier: 3, conviction: 1 });
check(floor.threshold >= 0.06, `charge never below 6% (${floor.threshold})`);

// Near the end, portals must still be unique and never invent a destination.
const late = createRun('graham', 20261204);
late.cleared = late.stages.slice(0, late.stages.length - 2).map((s) => s.id);
late.stageIndex = late.stages.length - 2;
const tail = warpOptions(late, late.stageIndex, 3);
check(tail.length <= 2, `tail exposes only unplayed portals (${tail.length})`);
check(new Set(tail.map((o) => o.index)).size === tail.length, 'tail portals unique');

// A finished deck has no portals and does not fabricate one.
const done = createRun('graham', 20261204);
done.cleared = done.stages.map((s) => s.id);
check(warpOptions(done, 0, 3).length === 0, 'finished deck offers no portal');

console.log(`PORTAL ${pass} checks · 3 portals · charge ${base.threshold}→${floor.threshold}`);
if (fails.length) {
  for (const f of fails.slice(0, 20)) console.log('FAIL', f);
  console.log(`PORTAL FAIL ${fails.length}`);
  process.exit(1);
}
console.log('PORTAL PASS');
