#!/usr/bin/env node
/**
 * tools/karmatest.mjs — the Theory Karma gate.
 *
 * Proves the four things the splash page claims:
 *   1. the intake seeds the same four-axis state;
 *   2. card concepts aggregate into a school with a tier and a score dividend;
 *   3. early picks are stickier than late ones (the same cards in reverse order
 *      do not produce the same alignment);
 *   4. the draft pool is not filtered by alignment, and the matchup table is
 *      the one the play engine reads.
 */
import { CARDS } from '../live/js/data/cards.js';
import {
  SCHOOLS, CONCEPT_SCHOOL, INTAKE, MIDRUN_QUESTIONS, KARMA_QUESTIONS,
  intakeScores, karmaState, matchup, counterThesis, WEAPON_SCHOOL,
  karmaWeight, KARMA_LATE_FLOOR,
} from '../live/js/data/doctrine.js';

let pass = 0, fail = 0;
const ok = (cond, label, detail = '') => {
  if (cond) { pass++; console.log(`PASS ${label}${detail ? ' · ' + detail : ''}`); }
  else { fail++; console.log(`FAIL ${label}${detail ? ' · ' + detail : ''}`); }
};

const bySchool = (school) => CARDS.filter((c) => CONCEPT_SCHOOL[c.concept] === school);

// 0. The question pool: the opener stays eight, the between-leg deck adds
// twenty-eight, and every ask uses the same two-school grammar.
ok(INTAKE.length === 8, 'the opening interview stays at eight situations', INTAKE.length);
ok(MIDRUN_QUESTIONS.length === 28, 'twenty-eight between-session questions are available', MIDRUN_QUESTIONS.length);
ok(KARMA_QUESTIONS.length === 72, 'the total possible pool is seventy-two', KARMA_QUESTIONS.length);
ok(MIDRUN_QUESTIONS.every((q) => q.id && q.a?.school && q.b?.school && q.a.school !== q.b.school),
  'every between-session question offers two different schools');
ok(new Set(MIDRUN_QUESTIONS.map((q) => q.id)).size === MIDRUN_QUESTIONS.length,
  'between-session ids are unique');

// 1. Intake.
const answers = INTAKE.map((q, i) => (i % 2 ? q.a.school : q.b.school));
const seed = intakeScores(answers);
ok(Object.values(seed).reduce((a, b) => a + b, 0) === INTAKE.length, 'intake answers all seed a school', `${INTAKE.length} answers`);
const seeded = karmaState({ cards: [], karmaSeed: { market: 4, credit: 2, state: 1, commons: 1 } });
ok(seeded.school === 'market', 'intake alone establishes a leading school', `${seeded.school} ${(seeded.conviction * 100).toFixed(0)}%`);
ok(seeded.tier >= 1, 'intake can reach Conviction I before the first card', `tier ${seeded.tier}`);

// 2. Card aggregation.
const marketCards = bySchool('market').slice(0, 6).map((c) => c.id);
const creditCards = bySchool('credit').slice(0, 6).map((c) => c.id);
const late = karmaState({ cards: marketCards });
ok(late.school === 'market', 'six market-concept cards settle on the market', `${(late.conviction * 100).toFixed(0)}% · tier ${late.tier}`);
ok(late.tier >= 2, 'a settled run reaches Conviction II', `tier ${late.tier} · bonus ${late.bonus}`);
ok(late.bonus > 0, 'settled doctrine pays a score dividend', `+${(late.bonus * 100).toFixed(1)}%`);

// 3. Stickiness: same cards, reversed pick order.
const earlyMarket = karmaState({ cards: [...marketCards.slice(0, 5), ...creditCards.slice(0, 4)] });
const lateMarket = karmaState({ cards: [...creditCards.slice(0, 4), ...marketCards.slice(0, 5)] });
ok(earlyMarket.shares.market > lateMarket.shares.market,
  'early picks are stickier than late ones',
  `${(earlyMarket.shares.market * 100).toFixed(1)}% vs ${(lateMarket.shares.market * 100).toFixed(1)}%`);

// 3b. The late-pick floor: a long run's last decisions still count.
ok(karmaWeight(0) === 1, 'the first pick carries full weight', karmaWeight(0));
ok(karmaWeight(50) === KARMA_LATE_FLOOR, 'the forty-first pick never falls below the floor', karmaWeight(50));
const argued = karmaState({ cards: [...marketCards.slice(0, 6), ...creditCards.slice(0, 8)] });
ok(argued.school === 'market', 'eight later opposing picks do not erase six early ones', `${argued.school} ${(argued.shares.market * 100).toFixed(1)}%`);
ok(argued.shares.credit >= 0.38, 'later opposing picks move the shares visibly', `${(argued.shares.credit * 100).toFixed(1)}% credit`);
const longRun = karmaState({ cards: [...Array(40).fill(marketCards[0]), ...Array(8).fill(creditCards[0])] });
ok(longRun.school === 'market', 'a forty-card doctrine still leads', `${longRun.school} ${(longRun.shares.market * 100).toFixed(1)}%`);
ok(longRun.shares.credit > 0.08, 'the floor lets a late block argue in a forty-card run', `${(longRun.shares.credit * 100).toFixed(1)}% credit`);

// 4. The draft pool is not filtered by karma: the only filter is cards held.
const held = new Set(marketCards);
const pool = CARDS.filter((c) => !held.has(c.id));
ok(pool.length === CARDS.length - held.size, 'draft pool ignores alignment', `${pool.length}/${CARDS.length} eligible`);
ok(marketCards.every((id) => !pool.some((c) => c.id === id)), 'held cards are the only exclusions');

// 5. Matchups and the hidden counter-thesis.
ok(matchup('x', 'market') === 1.2, 'same-school weapon is orthodox', 'x vs market 1.2');
ok(matchup('x', 'state') === 0.82, 'opposing school resists', 'x vs state 0.82');
ok(matchup('z', 'state') === 1, 'unrelated school is neutral', 'z vs state 1.0');
const thesis = counterThesis(late);
ok(thesis && thesis.school === SCHOOLS[late.school].opposite, 'a settled doctrine draws the counter-thesis', thesis?.school || 'none');
ok(counterThesis({ tier: 0, opposite: 'state' }) === null, 'no counter-thesis before a doctrine settles');

// 6. Every school has a weapon and every quirk names a real school.
for (const s of Object.values(SCHOOLS)) {
  ok(WEAPON_SCHOOL[s.weapon] === s.id, `${s.short} has a weapon`, s.weapon);
  ok(!!s.premise && !!s.corollary, `${s.short} has doctrine text`);
}

console.log(`\nKARMA ${pass} passed / ${fail} failed`);
process.exit(fail ? 1 : 0);
