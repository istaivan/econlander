#!/usr/bin/env node
/**
 * streetvarietytest.mjs — the backdrop contract.
 *
 * One era used to have one postcard, then thirty-two. The contract is now one
 * thousand and twenty-four logical street plans per era: 128 block/post/depth
 * layouts x 8 skyline mutators. An era walks fifty-seven of them across its
 * session block, and the two mid-tier screens take opposite halves, so a
 * replay is a different waterfront even before the live far/near tiers mix
 * their four skyline idioms and four prop sets.
 */
import {
  STREETS, streetPlan, streetPlanForVariant, streetOffsets,
  streetWatchers, watcherHeat,
} from '../live/js/systems/diversity.js';

let pass = 0, fail = 0;
const check = (ok, label, value) => {
  if (ok) { pass++; console.log(`PASS ${label}${value === undefined ? '' : ` · ${JSON.stringify(value)}`}`); }
  else { fail++; console.log(`FAIL ${label}${value === undefined ? '' : ` · ${JSON.stringify(value)}`}`); }
};

const eras = Object.keys(STREETS);
check(eras.length === 21, 'twenty-one eras have a street kit', eras.length);

const basePlans = new Set();
const layouts = new Set();
const places = new Set();
const depths = new Set();
for (let v = 0; v < 128; v++) {
  const p = streetPlanForVariant(v);
  basePlans.add(p.signature);
  layouts.add(p.layout);
  places.add(p.place);
  depths.add(p.depth);
}
check(basePlans.size === 128, 'one hundred and twenty-eight base street plans exist', basePlans.size);
check(layouts.size === 16, 'sixteen block rhythms are represented', layouts.size);
check(places.size === 4, 'four landmark postings are represented', places.size);
check(depths.size === 2, 'two far-tier depths are represented', depths.size);

for (const baseId of eras) {
  const seen = new Set();
  for (let session = 1; session <= 57; session++) {
    seen.add(streetPlan({ baseId, session, id: `${baseId}~s${session}` }).variant);
  }
  check(seen.size === 57, `${baseId} walks 57 distinct plans across its block`, seen.size);
  const logical = new Set();
  for (let v = 0; v < 128; v++) for (let m = 0; m < 8; m++) logical.add(streetPlanForVariant(v, baseId, m).signature);
  check(logical.size === 1024, `${baseId} exposes 1,024 logical plans`, logical.size);
}

// The A/B mid-tier screens must be different plans, not the same postcard
// shifted by one session.
for (let v = 0; v < 128; v++) {
  const a = streetPlanForVariant(v);
  const b = streetPlanForVariant((v + 64) % 128, '', 7);
  if (a.signature === b.signature) { check(false, 'the A and B screens differ', v); break; }
  if (v === 127) check(true, 'the A and B screens differ for every plan');
}

// A plan must be usable by the drawing code without a live scene.
const chicago = streetPlan({ baseId: 'chicago1893', session: 7, id: 'chicago1893~s7' });
check(chicago.water, 'the Chicago fair is a waterfront plan', chicago.water);
check([0, 1, 2, 3].includes(chicago.place), 'the wheel takes one of four postings', chicago.place);
check(Number.isFinite(chicago.seed), 'every plan carries a skyline seed', chicago.seed);

const off0 = streetOffsets(0);
const off1 = streetOffsets(1);
check(off1.step === 96 && off1.far === 480 && off1.mid === 1344 && off1.near === 2496,
  'all three tiers move on the chart clock, far < mid < near', off1);
check(off0.far < off1.far && off0.mid < off1.mid && off0.near < off1.near,
  'the tiers advance together', { off0, off1 });

const street = STREETS.chicago1893;
const cold = streetWatchers({ id: 'cold' }, street, 3, { heat: 0.1 });
const hot = streetWatchers({ id: 'hot' }, street, 3, { heat: 1 });
check(cold.length === 3, 'a cold book gets three lookouts, one per tier', cold.length);
check(hot.length === 6, 'a hot book gets six lookouts', hot.length);
check(new Set(cold.map((w) => w.tier)).size === 3, 'the cold roster covers far, mid and near');
check(hot.every((w) => w.tool === 'camera'), 'the fair lookouts carry period cameras');
const coldSame = streetWatchers({ id: 'heat' }, street, 3, { heat: 0 });
const hotSame = streetWatchers({ id: 'heat' }, street, 3, { heat: 1 });
check(hotSame.slice(0, 3).every((w, i) => w.period < coldSame[i].period),
  'heat shortens the same lookout cycles', hotSame.slice(0, 3).map((w, i) => [w.period, coldSame[i].period]));

const plain = { run: { score: 0, weapons: { z: 1, x: 1, c: 1 }, curios: [], stats: {} }, karma: { tier: 0 }, m: {}, legCoins: 0 };
const built = {
  run: { score: 60000, weapons: { z: 4, x: 4, c: 4 }, curios: ['a', 'b', 'c', 'd'], stats: { pickups: 900 } },
  karma: { tier: 3, school: 'credit' }, m: { rear: true, tobin: true, narrative: true }, legCoins: 80,
};
check(watcherHeat(plain) < 0.2, 'an empty book keeps the background quiet', watcherHeat(plain));
check(watcherHeat(built) > 0.8, 'karma, buffs, score, pickups and weapons raise the incidence', watcherHeat(built));

console.log(`\nSTREET VARIETY ${pass} passed / ${fail} failed`);
process.exit(fail ? 1 : 0);
