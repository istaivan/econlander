#!/usr/bin/env node
/**
 * tools/budgettest.mjs — the 432-session budget audit.
 *
 * Checks the things a player would notice if a level were only scaffolded:
 * every session has a distinct window, a par, a fee and a scaled client floor;
 * pressure and par rise across the deck; every era still draws all eight
 * grammars; a boss only closes its era; lander pads are present and varied;
 * and the ticker actually responds to the session's own return.
 */
import fs from 'node:fs';
import path from 'node:path';
import { buildCampaign, SESSIONS_PER_ERA, MODES, CAMPAIGN_LENGTH } from '../live/js/data/campaign.js';
import { sessionBudget } from '../live/js/systems/budget.js';
import { tickerAt } from '../live/js/systems/commerce.js';

let failures = 0;
let passes = 0;
const check = (ok, label, extra) => {
  if (ok) { passes++; console.log('PASS', label); }
  else { failures++; console.log('FAIL', label, extra === undefined ? '' : JSON.stringify(extra)); }
};

const SEEDS = [1, 501622107, 20261205];
const decks = [];
for (const seed of SEEDS) {
  const deck = buildCampaign(seed);
  decks.push(deck);
  check(deck.length === CAMPAIGN_LENGTH, `seed ${seed}: ${CAMPAIGN_LENGTH} sessions`, deck.length);
  check(new Set(deck.map((s) => s.id)).size === CAMPAIGN_LENGTH, `seed ${seed}: ids unique`);
  check(new Set(deck.map((s) => s.baseId)).size === CAMPAIGN_LENGTH / SESSIONS_PER_ERA, `seed ${seed}: every era present`);
  check(new Set(deck.map((s) => s.baseId + '|' + s.anchors.map((a) => a[0]).join(','))).size === CAMPAIGN_LENGTH,
    `seed ${seed}: every session is a distinct dated window`);

  for (const era of new Set(deck.map((s) => s.baseId))) {
    const block = deck.filter((s) => s.baseId === era);
    check(block.length === SESSIONS_PER_ERA, `seed ${seed}: ${era} has ${SESSIONS_PER_ERA} sessions`, block.length);
    check(new Set(block.map((s) => s.mode)).size === MODES.length, `seed ${seed}: ${era} draws all grammars`);
    check(block.every((s) => MODES.includes(s.mode)), `seed ${seed}: ${era} modes are real`);
    const bosses = block.filter((s) => s.boss);
    check(bosses.length <= 1 && (bosses.length === 0 || block[SESSIONS_PER_ERA - 1].boss), `seed ${seed}: ${era} boss, if any, closes the block`);
    check(new Set(block.map((s) => s.sessionBrief)).size === SESSIONS_PER_ERA, `seed ${seed}: ${era} briefs are distinct`);
  }

  const budgets = deck.map((s) => sessionBudget(s));
  check(budgets.every((b) => Number.isFinite(b.par) && b.par > 0), `seed ${seed}: par is finite for all ${CAMPAIGN_LENGTH}`);
  check(budgets.every((b) => b.fee >= 4 && Number.isFinite(b.fee)), `seed ${seed}: fee is paid for all ${CAMPAIGN_LENGTH}`);
  check(budgets.every((b) => b.pressure >= 0.8 && b.pressure <= 1.9), `seed ${seed}: pressure stays in band`);
  check(budgets.every((b) => b.clientGoal > b.clientStake), `seed ${seed}: client floor is above the stake`);
  check(budgets.every((b) => b.clientGoal <= Math.ceil(b.clientFloor * 1.05)), `seed ${seed}: client floor never exceeds the era floor`);
  // v0.70 conditions deliberately thin or crowd the field. The floor is the
  // playable minimum after the three-row fold, not the old neutral 18.
  check(budgets.every((b) => b.enemyCap >= 10 && b.coinEvery > 0 && b.commerceEvery > 0), `seed ${seed}: cadences and caps are usable`);

  const opening = budgets.slice(0, SESSIONS_PER_ERA).reduce((a, b) => a + b.pressure, 0) / SESSIONS_PER_ERA;
  const closing = budgets.slice(-SESSIONS_PER_ERA).reduce((a, b) => a + b.pressure, 0) / SESSIONS_PER_ERA;
  check(closing > opening * 1.25, `seed ${seed}: pressure rises across the deck`, { opening, closing });
  const parOpen = budgets.slice(0, SESSIONS_PER_ERA).reduce((a, b) => a + b.par, 0) / SESSIONS_PER_ERA;
  const parClose = budgets.slice(-SESSIONS_PER_ERA).reduce((a, b) => a + b.par, 0) / SESSIONS_PER_ERA;
  check(parClose > parOpen * 1.3, `seed ${seed}: par rises across the deck`, { parOpen, parClose });

  const landers = deck.filter((s) => s.mode === 'lander');
  check(landers.every((s) => s.pads && s.pads.length >= 3), `seed ${seed}: every lander session has pads`);
  check(landers.every((s) => s.pads.every((p) => p >= 0.1 && p <= 0.92)), `seed ${seed}: pads stay on the field`);

  // A window with a strong move must at least be capable of disagreeing with
  // a flat tape: the ticker takes the drift argument and prints differently.
  const moved = deck.find((s) => Math.abs(s.windowReturn) > 0.12);
  if (moved) {
    const flat = tickerAt(moved.baseId, 0.5, 12, 0);
    const drifty = tickerAt(moved.baseId, 0.5, 12, moved.windowReturn);
    check(flat !== drifty, `seed ${seed}: ticker follows the window's return`, { flat, drifty });
  }
  const bad = budgets.filter((b) => Object.values(b).some((v) => typeof v === 'number' && !Number.isFinite(v)));
  check(bad.length === 0, `seed ${seed}: no NaN or Infinity in any budget`, bad.length);
}

fs.writeFileSync(path.resolve(import.meta.dirname, '..', '_smoke/budgettest.ok'), `${passes} passed / ${failures} failed\n`);
console.log(`\nBUDGET ${passes} passed / ${failures} failed`);
process.exit(failures ? 1 : 0);
