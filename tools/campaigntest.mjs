#!/usr/bin/env node
/**
 * tools/campaigntest.mjs — the deck, without a browser.
 *
 * The campaign is deterministic data, so it can be checked directly: 432
 * sessions, sixteen eras of thirty-seven, every era drawing all thirty-seven
 * grammars, unique ids, era-owned lookups resolving, and a warp that always has
 * a legal destination whose transition class is derived from the two stages.
 */
import {
  buildCampaign, warpTransition, pickWarp, warpChoices,
  SESSIONS_PER_ERA, CAMPAIGN_LENGTH, MODES,
} from '../live/js/data/campaign.js';
import { STAGES, CURRENCIES } from '../live/js/data/markets.js';
import { UNITS } from '../live/js/data/subunits.js';
import { CLIENTS } from '../live/js/data/npcs.js';
import { COMMERCE, TICKERS } from '../live/js/systems/commerce.js';

const fails = [];
const check = (ok, name, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail)}`);
  if (!ok) fails.push(name);
};

const a = buildCampaign(501622107);
const b = buildCampaign(501622107);
const c = buildCampaign(501622108);

check(a.length === CAMPAIGN_LENGTH, `deck is ${CAMPAIGN_LENGTH} sessions`, a.length);
check(a.length === STAGES.length * SESSIONS_PER_ERA, `${STAGES.length} eras x ${SESSIONS_PER_ERA} sessions`, { eras: STAGES.length, per: SESSIONS_PER_ERA });
check(new Set(a.map((s) => s.id)).size === a.length, 'every session id is unique');
check(a.every((s) => s.baseId && STAGES.some((x) => x.id === s.baseId)), 'every session names a real era baseId');
check(a.every((s, i) => s.n === i + 1), `deck positions are 1..${CAMPAIGN_LENGTH} in order`);

const counts = {};
for (const st of STAGES) counts[st.id] = a.filter((s) => s.baseId === st.id).length;
check(Object.values(counts).every((n) => n === SESSIONS_PER_ERA), `each era has exactly ${SESSIONS_PER_ERA} sessions`, counts);

// Every era draws every grammar exactly once: the mode matrix is complete.
const matrixOk = STAGES.every((st) => {
  const modes = a.filter((s) => s.baseId === st.id).map((s) => s.mode);
  return new Set(modes).size === MODES.length && MODES.every((m) => modes.includes(m));
});
check(matrixOk, 'every era draws all grammars');
check(a.every((s) => MODES.includes(s.mode)), 'every session has a legal grammar');
check(new Set(a.map((s) => s.mode)).size === MODES.length, 'the deck uses every grammar');
check(MODES.every((m) => a.filter((s) => s.mode === m).length === STAGES.length),
  'every grammar has one level in every era', MODES.map((m) => [m, a.filter((s) => s.mode === m).length]));

// Deck determinism and reshuffle.
check(JSON.stringify(a.map((s) => s.id)) === JSON.stringify(b.map((s) => s.id)), 'same seed replays the same deck');
check(JSON.stringify(a.map((s) => s.id)) !== JSON.stringify(c.map((s) => s.id)), 'a new seed reshuffles the era order');
const eraSeq = (deck) => {
  const out = [];
  for (const s of deck) if (!out.includes(s.baseId)) out.push(s.baseId);
  return out;
};
check(new Set(eraSeq(a)).size === STAGES.length, `all ${STAGES.length} eras appear in the order`);
check(JSON.stringify(eraSeq(a)) !== JSON.stringify(eraSeq(c)), 'era order is seed-dependent');

// Dates move forward inside an era block and sessions overlap sensibly.
for (const st of STAGES) {
  const block = a.filter((s) => s.baseId === st.id);
  const dates = block.map((s) => Date.parse(s.from));
  check(dates.every((d, i) => i === 0 || d >= dates[i - 1]), `dates ascend inside ${st.id}`);
  check(block.every((s) => s.anchors.length >= 2 && s.anchors.length <= 7), `windows are 2-7 anchors (${st.id})`);
}

// Lookups that must follow the era, not the session.
const lookupFail = [];
for (const s of a) {
  if (!CURRENCIES[s.currency]) lookupFail.push(`${s.id}: currency`);
  if (!UNITS[s.baseId]) lookupFail.push(`${s.id}: units`);
  if (!CLIENTS.some((cl) => cl.stage === s.baseId)) lookupFail.push(`${s.id}: client`);
  if (!COMMERCE[s.baseId]) lookupFail.push(`${s.id}: commerce`);
  if (!TICKERS[s.baseId]) lookupFail.push(`${s.id}: ticker`);
  if (s.mode === 'lander' && (!s.pads || !s.pads.length)) lookupFail.push(`${s.id}: lander without pads`);
}
check(lookupFail.length === 0, 'era-owned lookups resolve for every session', lookupFail.slice(0, 6));

// Every grammar can appear in every era, so every mode must be lander-safe
// where it needs pads and generic otherwise.
check(a.filter((s) => s.mode === 'lander').every((s) => s.pads.length >= 3), 'every lander session has pads');
const bosses = a.filter((s) => s.boss);
check(bosses.every((s) => s.session === SESSIONS_PER_ERA), 'bosses only close an era', bosses.map((s) => s.id));

// ── Warp ──────────────────────────────────────────────────────────────────
const run = { seed: 501622107, stages: a, stageIndex: 0, cleared: [], session: 1 };
const choices = warpChoices(run);
check(choices.length === a.length - 1, 'a fresh run can warp to every other session', choices.length);
const target = pickWarp(run, 0);
check(target >= 0 && target !== 0, 'warp picks a different session', target);
const tr = warpTransition(a[0], a[target]);
check(tr && tr.kinds.length >= 1, 'warp has a transition class', tr);
check(typeof tr.bonus === 'number' && tr.bonus > 0, 'warp pays a bonus', tr?.bonus);

// All four named transitions must be reachable from real deck pairs.
const kinds = new Set();
const sample = a.filter((_, i) => i % 37 === 0);
for (const from of sample) {
  for (const to of sample) {
    if (from === to) continue;
    const t = warpTransition(from, to);
    for (const k of t.kinds) kinds.add(k);
  }
}
check(['dive', 'climb', 'era', 'mode'].every((k) => kinds.has(k)), 'dive/climb/era/mode are all reachable', [...kinds]);

// A cleared session is never offered.
run.cleared = [a[5].id];
check(!warpChoices(run).includes(5), 'warp never offers a cleared session');

console.log(`FAILURES: ${fails.length ? fails.join(' · ') : 'none'}`);
process.exit(fails.length ? 1 : 0);
