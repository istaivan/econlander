#!/usr/bin/env node
/**
 * tools/cubetest.mjs — the v0.70 cross-product contract.
 *
 * The cube is small data with a large logical surface. This gate checks the
 * dimensions, the resolver identity, explicit street kind coverage, stable
 * three-row weather, and that the folded effect actually reaches the budget.
 */
import { CUBE_COUNTS, CUBE, enemy, personFor, propForStreet, conditionsForStage, conditionTotals, conditionLabel, conditionSeed } from '../live/js/systems/cube.js';
import { sessionBudget } from '../live/js/systems/budget.js';
import { buildCampaign } from '../live/js/data/campaign.js';

const fails = [];
const check = (ok, name, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail)}`);
  if (!ok) fails.push(name);
};

check(CUBE_COUNTS.enemies === 144, '18 enemy kinds x 8 houses = 144', CUBE_COUNTS.enemies);
check(CUBE_COUNTS.cast === 72, '9 cast roles x 8 looks = 72', CUBE_COUNTS.cast);
check(CUBE_COUNTS.props === 32, '8 prop themes x 4 parts = 32', CUBE_COUNTS.props);
check(CUBE_COUNTS.conditions === 8, '8 level conditions', CUBE_COUNTS.conditions);

const enemyIds = new Set();
for (const k of CUBE.enemyKinds) for (const h of CUBE.houses) {
  const e = enemy(k.kind, h.house);
  if (!e || !e.name || !e.id) fails.push(`enemy ${k.kind}/${h.house}`);
  else enemyIds.add(e.id);
}
check(enemyIds.size === 144, 'all 144 enemy identities resolve uniquely', enemyIds.size);

const people = new Set();
for (const r of CUBE.castRoles) for (const l of CUBE.castLooks) {
  const p = personFor(r.role, l.look);
  if (!p || !p.hat || !p.palette || !p.line) fails.push(`person ${r.role}/${l.look}`);
  else people.add(p.id);
}
check(people.size === 72, 'all 72 cast identities resolve uniquely', people.size);

const props = new Set();
for (const t of CUBE.propThemes) for (const p of CUBE.propParts) {
  const x = propForStreet(t.kind, p.draw);
  if (!x || !x.palette) fails.push(`prop ${t.theme}/${p.draw}`);
  else props.add(x.id);
}
check(props.size === 32, 'all 32 prop identities resolve uniquely', props.size);
const unmapped = Object.keys(CUBE.themeByStreet).filter((k) => propForStreet(k, 'crate')?.theme !== CUBE.themeByStreet[k]);
check(unmapped.length === 0, 'every street kind resolves its explicit theme', unmapped);
check(propForStreet('not-a-street', 'crate')?.theme === 'wharf', 'unknown street uses the declared wharf guard');

const deck = buildCampaign(501622107);
check(deck.length > 0, 'campaign resolves', deck.length);
const bad = [];
const seen = new Set();
for (const stage of deck) {
  const rows = conditionsForStage(stage);
  const sig = rows.map((r) => r.id).join(',');
  if (rows.length !== 3 || new Set(rows.map((r) => r.id)).size !== 3) bad.push(`${stage.id}: not three unique`);
  if (seen.has(sig) === false) seen.add(sig);
  if (sig !== conditionsForStage(stage).map((r) => r.id).join(',')) bad.push(`${stage.id}: unstable`);
  const b = sessionBudget(stage);
  if (b.conditions.map((r) => r.id).join(',') !== sig) bad.push(`${stage.id}: budget disagrees`);
  if (!b.conditionLabel || b.conditionLabel.split(' · ').length !== 3) bad.push(`${stage.id}: label`);
  if (!(b.condition.enemyCap > 0) || !(b.condition.hull > 0) || !(b.condition.fuel > 0)) bad.push(`${stage.id}: effect`);
}
check(bad.length === 0, 'every deck slot draws a stable, unique three-condition row', bad.slice(0, 6));
check(seen.size >= Math.min(8, deck.length), 'the weather families are represented', seen.size);

const calm = conditionTotals(CUBE.conditions.filter((c) => c.id === 'calm'));
check(calm.enemyCap === 1 && calm.hull === 1 && calm.score === 1 && calm.forecast === 'clear', 'calm folds to the identity row', calm);
const hot = conditionTotals(CUBE.conditions.filter((c) => c.id === 'margin'));
check(hot.hull < 1 && hot.score > 1 && hot.elite > 0, 'margin compounds risk and score', hot);
check(conditionSeed({ id: 'a', deck: 1 }) === conditionSeed({ id: 'a', deck: 1 }), 'the stage seed is deterministic');
check(conditionLabel(conditionsForStage(deck[0])).includes(' · '), 'HUD label joins the three rows');

console.log('FAILURES:', fails.length ? fails : 'none');
process.exit(fails.length ? 1 : 0);
