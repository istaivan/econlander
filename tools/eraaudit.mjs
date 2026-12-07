#!/usr/bin/env node
/**
 * tools/eraaudit.mjs — the era contract, checked as data, without a browser.
 *
 * An era is not one STAGES row. It is thirteen hooks that must all resolve, or
 * the deck silently runs a level with no client, no venue, no money, no music
 * or a dangling public-domain plate key. campaigntest proves the deck is 57
 * sessions per era; this audit proves the era behind them is complete.
 *
 * The thirteen hooks:
 *   currency · units · client · events · humdrum · commerce · ticker ·
 *   street · venue · curio · money cabinet · concept · music
 *
 * Modes:
 *   node tools/eraaudit.mjs                 baseline: every declared hook valid,
 *                                           missing hooks printed as GAPS
 *   node tools/eraaudit.mjs --full          every era must carry all thirteen
 *   node tools/eraaudit.mjs --full id,id    only the named eras must be complete
 *   node tools/eraaudit.mjs --json          machine-readable summary
 *
 * A baseline run is the gate while a cut is mid-build; the `--full` run is the
 * gate the release contract uses. Neither mode boots Chrome, writes a file or
 * needs a server, so it is safe in Lane 1 beside a running probe.
 */
import fs from 'node:fs';
import path from 'node:path';

import { STAGES, CURRENCIES } from '../live/js/data/markets.js';
import { UNITS, BILLS } from '../live/js/data/subunits.js';
import { CLIENTS } from '../live/js/data/npcs.js';
import { EVENTS, HUMDRUM } from '../live/js/data/events.js';
import { COMMERCE, TICKERS } from '../live/js/systems/commerce.js';
import { STREETS } from '../live/js/systems/diversity.js';
import { CURIOS } from '../live/js/data/curios.js';
import { MONEY_DESIGNS, CURRENCY_PLATES } from '../live/js/data/coinplates.js';
import { COIN_FACES } from '../live/js/data/coinfaces.js';
import { MUSIC_CONCEPTS, MUSIC_CATALOGUE } from '../live/js/data/music.js';
import { buildCampaign, SESSIONS_PER_ERA, CAMPAIGN_LENGTH, MODES } from '../live/js/data/campaign.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const argv = process.argv.slice(2);
const JSON_OUT = argv.includes('--json');
const RELEASE = argv.includes('--release');
const FULL_FLAG = argv.indexOf('--full');
const FULL_ARG = FULL_FLAG >= 0 ? (argv[FULL_FLAG + 1] || '') : null;
const FULL = FULL_FLAG < 0 ? null
  : (FULL_ARG && !FULL_ARG.startsWith('--'))
    ? new Set(FULL_ARG.split(',').map((s) => s.trim()).filter(Boolean))
    : new Set(STAGES.map((s) => s.id));

const fails = [];
const gaps = [];

/**
 * Named antecedent instruments. These are real laws dated before the market
 * window they explain; they are not window errors. Each row names the exact
 * artifact and why it is deliberately earlier, and the report prints the seam
 * instead of widening a tolerance. A new exception requires a reason here.
 */
const SEAM_EXCEPTIONS = {
  securitiesact1933: {
    era: 'newyork1929',
    reason: 'The Securities Act followed the 1929-32 crash; the stage ends at the 1932 trough, so the curio is an epilogue instrument.',
  },
  cabella1528: {
    era: 'genoa1622',
    reason: 'The salt pledge is the 1528 origin of the Casa di San Giorgio claim being traded in 1600-30; it is a provenance instrument.',
  },
};
const check = (ok, name, detail) => {
  if (!JSON_OUT) console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail)}`);
  if (!ok) fails.push(name);
};
const gap = (era, hook) => gaps.push(`${era}:${hook}`);

const venueSrc = fs.readFileSync(path.join(ROOT, 'live/js/systems/venues.js'), 'utf8');
const tracksByConcept = {};
for (const t of MUSIC_CATALOGUE) tracksByConcept[t.concept] = (tracksByConcept[t.concept] || 0) + 1;

// ── 1. The STAGES rows themselves ────────────────────────────────────────────
const REQUIRED = ['id', 'place', 'exchange', 'instrument', 'locale', 'country', 'currency',
  'modeName', 'from', 'to', 'terrainLabel', 'unitNote', 'objective', 'brief', 'hazard', 'concept'];
const fieldFails = [];
for (const s of STAGES) {
  for (const f of REQUIRED) if (typeof s[f] !== 'string' || !s[f].trim()) fieldFails.push(`${s.id}.${f}`);
  if (!Array.isArray(s.palette) || s.palette.length !== 4 || s.palette.some((c) => !/^#[0-9a-f]{6}$/i.test(c))) {
    fieldFails.push(`${s.id}.palette`);
  }
  if (!Array.isArray(s.anchors) || s.anchors.length < 2) fieldFails.push(`${s.id}.anchors`);
  if (!Array.isArray(s.pads)) fieldFails.push(`${s.id}.pads`);
}
check(fieldFails.length === 0, 'every era row carries its required fields', fieldFails.slice(0, 8));
check(new Set(STAGES.map((s) => s.id)).size === STAGES.length, 'era ids are unique');
check(STAGES.every((s, i) => s.n === i + 1), 'era ordinals are 1..N in order');

const dateFails = [];
for (const s of STAGES) {
  const from = Date.parse(s.from);
  const to = Date.parse(s.to);
  if (!(from < to)) dateFails.push(`${s.id}: window`);
  let prev = -Infinity;
  for (const [d] of s.anchors) {
    const t = Date.parse(d);
    if (!(t >= prev)) dateFails.push(`${s.id}: anchors out of order at ${d}`);
    prev = t;
  }
}
check(dateFails.length === 0, 'every era window and anchor series is ordered', dateFails.slice(0, 8));
check(STAGES.every((s) => CURRENCIES[s.currency]), 'every era currency resolves',
  STAGES.filter((s) => !CURRENCIES[s.currency]).map((s) => `${s.id}:${s.currency}`));

// ── 2. The deck math ─────────────────────────────────────────────────────────
check(SESSIONS_PER_ERA === MODES.length, 'SESSIONS_PER_ERA equals MODES.length',
  { per: SESSIONS_PER_ERA, modes: MODES.length });
check(CAMPAIGN_LENGTH === STAGES.length * SESSIONS_PER_ERA, 'CAMPAIGN_LENGTH is eras x sessions',
  { eras: STAGES.length, per: SESSIONS_PER_ERA, deck: CAMPAIGN_LENGTH });
const deck = buildCampaign(501622107);
check(deck.length === CAMPAIGN_LENGTH, 'buildCampaign returns the declared deck', deck.length);
check(new Set(deck.map((s) => s.id)).size === deck.length, 'every session id is unique');
const perEra = Object.fromEntries(STAGES.map((s) => [s.id, deck.filter((d) => d.baseId === s.id)]));
check(Object.values(perEra).every((rows) => rows.length === SESSIONS_PER_ERA),
  `every era has exactly ${SESSIONS_PER_ERA} sessions`,
  Object.fromEntries(Object.entries(perEra).map(([k, v]) => [k, v.length])));
check(STAGES.every((s) => new Set(perEra[s.id].map((d) => d.mode)).size === MODES.length),
  'every era draws every grammar');
check(MODES.every((m) => STAGES.every((s) => perEra[s.id].some((d) => d.mode === m))),
  'every grammar has one session in every era');
check(deck.filter((d) => d.boss).every((d) => d.session === SESSIONS_PER_ERA), 'bosses only close an era');

// The release shape: the eightfold cut is twenty-one eras at fifty-seven
// grammars. `--release` is the strict mode; the default baseline still runs on
// a mid-build tree so a data lane can audit its own hooks before the merge.
if (RELEASE) {
  check(STAGES.length === 21, 'release: twenty-one eras', STAGES.length);
  check(SESSIONS_PER_ERA === 57, 'release: fifty-seven grammars per era', SESSIONS_PER_ERA);
  check(CAMPAIGN_LENGTH === 1197, 'release: 1,197 sessions', CAMPAIGN_LENGTH);
}

// ── 3. The thirteen hooks ────────────────────────────────────────────────────
const HOOKS = ['currency', 'units', 'client', 'events', 'humdrum', 'commerce', 'ticker',
  'street', 'venue', 'curio', 'cabinet', 'concept', 'music'];
const matrix = [];
for (const s of STAGES) {
  const era = s.id;
  const designs = MONEY_DESIGNS[era] || [];
  const hooks = {
    currency: !!CURRENCIES[s.currency],
    units: !!UNITS[era] && Array.isArray(UNITS[era].denoms) && UNITS[era].denoms.length >= 5,
    client: CLIENTS.some((c) => c.stage === era),
    events: EVENTS.filter((e) => e.stage === era).length >= 2,
    humdrum: (HUMDRUM[era] || []).length >= 3,
    commerce: !!COMMERCE[era],
    ticker: !!TICKERS[era],
    street: !!STREETS[era],
    venue: new RegExp(`\\n  ${era}: \\{`).test(venueSrc),
    curio: !!CURIOS[era],
    cabinet: designs.length >= 12,
    concept: !!MUSIC_CONCEPTS[s.concept],
    music: !!MUSIC_CONCEPTS[s.concept] && (tracksByConcept[s.concept] || 0) > 0,
  };
  const missing = HOOKS.filter((h) => !hooks[h]);
  for (const h of missing) gap(era, h);
  const mustBeFull = FULL && FULL.has(era);
  matrix.push({ era, hooks, missing, designs: designs.length, plates: designs.filter((d) => d.plate).length, mustBeFull });
}

const fullRows = matrix.filter((r) => r.mustBeFull);
check(fullRows.every((r) => r.missing.length === 0),
  `full-contract eras carry all thirteen hooks (${fullRows.length} era(s) required)`,
  fullRows.filter((r) => r.missing.length).map((r) => `${r.era}: ${r.missing.join(',')}`));

// ── 4. The money cabinet ─────────────────────────────────────────────────────
const designFails = [];
const plateUse = new Set();
for (const [era, list] of Object.entries(MONEY_DESIGNS)) {
  if (!STAGES.some((s) => s.id === era)) designFails.push(`${era}: not a stage`);
  const seen = new Set();
  for (const d of list) {
    if (!d.key) designFails.push(`${era}: design without key`);
    if (seen.has(d.key)) designFails.push(`${era}: duplicate ${d.key}`);
    seen.add(d.key);
    if (!d.label || !d.denom || !d.year) designFails.push(`${era}:${d.key} label/denom/year`);
    if (d.plate) {
      plateUse.add(d.key);
      if (typeof CURRENCY_PLATES[d.key] !== 'string') designFails.push(`${era}:${d.key} dangling plate`);
      else if (!/^data:image\/(webp|png|jpeg);base64,/.test(CURRENCY_PLATES[d.key])) designFails.push(`${era}:${d.key} not a data URI`);
    } else if (!d.device) {
      designFails.push(`${era}:${d.key} reserve without device`);
    }
  }
  if (list.length && list.length < 12) designFails.push(`${era}: ${list.length} designs (need 12)`);
}
check(designFails.length === 0, 'every money cabinet is complete and every plate key resolves', designFails.slice(0, 8));
const orphanPlates = Object.keys(CURRENCY_PLATES).filter((k) => !plateUse.has(k));
check(orphanPlates.length === 0, 'no orphan plate is shipped unused', orphanPlates.slice(0, 8));
check(Object.keys(MONEY_DESIGNS).every((era) => STAGES.some((s) => s.id === era)),
  'the cabinet catalog names real eras');
const stacked = Object.entries(MONEY_DESIGNS).filter(([era, list]) => list.filter((d) => d.plate).length < 2);
check(stacked.length === 0, 'every cabinet has at least two real plates',
  stacked.map(([era, list]) => `${era}:${list.filter((d) => d.plate).length}`));

// ── 5. Events, humdrum and instruments sit inside their era ──────────────────
// Dates are compared as UTC day numbers, not strings: BC eras use negative
// expanded ISO years, whose lexicographic order is the reverse of their
// chronological order. A day number also lets an event dated at midnight sit
// inside a market that opens at 10:00 the same morning.
const dayFloor = (t) => Math.floor(Date.parse(t) / 86400000);
const eventIds = new Set();
const eventFails = [];
for (const e of EVENTS) {
  const s = STAGES.find((x) => x.id === e.stage);
  if (!s) { eventFails.push(`${e.id}: no stage ${e.stage}`); continue; }
  if (eventIds.has(e.id)) eventFails.push(`${e.id}: duplicate id`);
  eventIds.add(e.id);
  if (dayFloor(e.date) < dayFloor(s.from) || dayFloor(e.date) > dayFloor(s.to)) eventFails.push(`${e.id}: ${e.date} outside ${s.id}`);
  if (!e.headline || !e.body) eventFails.push(`${e.id}: missing copy`);
  if (!e.effect || typeof e.effect !== 'object') eventFails.push(`${e.id}: no effect`);
}
check(eventFails.length === 0, 'every dated event resolves and sits inside its era', eventFails.slice(0, 8));

const curioFails = [];
for (const [era, c] of Object.entries(CURIOS)) {
  const s = STAGES.find((x) => x.id === era);
  if (!s) { curioFails.push(`${era}: not a stage`); continue; }
  const d = c?.law?.date;
  const seam = SEAM_EXCEPTIONS[c?.id];
  if (!d || (!seam && (dayFloor(d) < dayFloor(s.from) || dayFloor(d) > dayFloor(s.to)))) curioFails.push(`${era}: ${d} outside window`);
  if (seam && (seam.era !== era || !seam.reason)) curioFails.push(`${era}:${c?.id} malformed seam exception`);
  if (!c.name || !c.law?.citation) curioFails.push(`${era}: missing name/citation`);
}
check(curioFails.length === 0, 'every rare instrument is dated inside its era, or named as an antecedent', curioFails.slice(0, 8));

// ── 6. Report ────────────────────────────────────────────────────────────────
if (!JSON_OUT) {
  console.log('');
  console.log('ERA CONTRACT MATRIX (13 hooks; * = optional extra)');
  for (const r of matrix) {
    const filled = HOOKS.length - r.missing.length;
    const flag = r.mustBeFull && r.missing.length ? ' FAIL' : r.missing.length ? '' : ' full';
    console.log(`  ${r.era.padEnd(14)} ${String(filled).padStart(2)}/13 designs=${String(r.designs).padStart(2)} plates=${String(r.plates).padStart(2)}` +
      `*faces=${COIN_FACES[r.era] ? 'y' : '-'}${flag}${r.missing.length ? ' · gaps: ' + r.missing.join(',') : ''}`);
  }
  console.log('');
  console.log(`ERAS ${STAGES.length} · MODES ${MODES.length} · SESSIONS_PER_ERA ${SESSIONS_PER_ERA} · DECK ${CAMPAIGN_LENGTH}`);
  console.log(`FULL CONTRACT ${matrix.filter((r) => r.missing.length === 0).length}/${STAGES.length} eras`);
  console.log(`GAPS ${gaps.length}${gaps.length ? ' (baseline allows declared hooks to be absent; --full does not)' : ''}`);
  console.log(`SEAMS ${Object.keys(SEAM_EXCEPTIONS).length} named antecedent(s)`);
  for (const [id, row] of Object.entries(SEAM_EXCEPTIONS)) console.log(`  ${id} · ${row.era} · ${row.reason}`);
  console.log(`FAILURES: ${fails.length ? fails.join(' · ') : 'none'}`);
}
if (JSON_OUT) {
  console.log(JSON.stringify({
    eras: STAGES.length, modes: MODES.length, sessionsPerEra: SESSIONS_PER_ERA, deck: CAMPAIGN_LENGTH,
    matrix: matrix.map((r) => ({ era: r.era, filled: HOOKS.length - r.missing.length, missing: r.missing, designs: r.designs, plates: r.plates })),
    gaps, fails,
  }, null, 2));
}
process.exit(fails.length ? 1 : 0);
