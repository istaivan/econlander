#!/usr/bin/env node
/**
 * tools/cardtest.mjs — every card must do what its text says.
 *
 * Two checks:
 *   1. STATIC. Every `effect` key used by a card is read by the engine. A key
 *      that appears only in the data is an advertisement, not a mechanic.
 *   2. RUNTIME. A run that holds each passive card produces a modifier object
 *      containing that key (and for the numeric ones, moves the value).
 *
 * One-time effects (repair, destroyFor, convertScore, reroll) are resolved at
 * the draft and intentionally do not appear as passives.
 */
import fs from 'node:fs';
import path from 'node:path';
import { CARDS } from '../live/js/data/cards.js';
import { CONCEPTS } from '../live/js/data/concepts.js';
import { createRun, modifiers } from '../live/js/core/run.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const engine = ['live/js/scenes/play.js', 'live/js/core/run.js', 'live/js/scenes/draft.js', 'live/js/core/state.js']
  .map((p) => fs.readFileSync(path.join(ROOT, p), 'utf8')).join('\n');

const ONE_TIME = new Set(['repair', 'destroyFor', 'convertScore', 'reroll']);
const keys = new Set();
for (const card of CARDS) for (const k of Object.keys(card.effect || {})) keys.add(k);

let failures = 0;
let passes = 0;
const check = (ok, label, extra) => {
  if (ok) { passes++; console.log('PASS', label); }
  else { failures++; console.log('FAIL', label, extra === undefined ? '' : JSON.stringify(extra)); }
};

check(CARDS.length === 67, 'the deck is sixty-seven cards', CARDS.length);
check(new Set(CARDS.map((c) => c.id)).size === CARDS.length, 'card ids are unique');
check(CARDS.every((c) => c.text && c.quote && c.concept), 'every card has text, a quote and a concept');
check(CARDS.every((c) => CONCEPTS.some((x) => x.key === c.concept)), 'every card concept exists in the Ledger',
  CARDS.filter((c) => !CONCEPTS.some((x) => x.key === c.concept)).map((c) => c.id));

for (const k of [...keys].sort()) {
  if (ONE_TIME.has(k)) {
    check(new RegExp(`\\b${k}\\b`).test(engine), `one-time effect '${k}' is resolved by the draft`);
  } else {
    check(new RegExp(`\\b${k}\\b`).test(engine), `effect '${k}' is read by the engine`);
  }
}

// Runtime: each passive modifier key must survive aggregation.
const baseline = modifiers(createRun('graham', 20261205));
for (const card of CARDS) {
  const passive = Object.keys(card.effect || {}).filter((k) => !ONE_TIME.has(k));
  if (!passive.length) continue;
  const run = createRun('graham', 20261205);
  run.cards.push(card.id);
  const m = modifiers(run);
  const missing = passive.filter((k) => m[k] === undefined);
  check(missing.length === 0, `runtime: ${card.id} produces ${passive.join(', ')}`, missing);
}

// A few directional assertions where the arithmetic is the promise.
for (const [id, key, dir] of [
  ['margin', 'shieldMax', 1], ['overcollateral', 'hullMax', 1], ['gold_peg', 'volCap', -1],
  ['tobin', 'tobin', 1], ['long_vol', 'volScore', 1], ['multiplier', 'multiplier', 1],
]) {
  const run = createRun('graham', 20261205);
  run.cards.push(id);
  const m = modifiers(run);
  check(dir > 0 ? m[key] > baseline[key] : m[key] !== baseline[key], `direction: ${id} moves ${key}`);
}

fs.writeFileSync(path.join(ROOT, '_smoke/cardtest.ok'), `${passes} passed / ${failures} failed\n`);
console.log(`\nCARDS ${passes} passed / ${failures} failed`);
process.exit(failures ? 1 : 0);
