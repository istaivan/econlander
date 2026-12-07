/**
 * cube.js — the v0.70 cross-product resolver.
 *
 * The five data tables are dimensions, not content: 18 enemy rigs x 8 houses,
 * 9 cast roles x 8 looks, 8 prop themes x 4 parts, 8 conditions. Everything is
 * resolved on demand from the table; no generated object graph is shipped.
 *
 * The contract is deliberately small and pure so the deck, the street and the
 * tests can share it without a scene:
 *   enemy(kind, house)       -> one of 144 identities
 *   person(role, look)       -> one of 72 people
 *   prop(streetKind, part)   -> one of 32 props, explicit theme lookup
 *   conditionsForStage(stage)-> three stable rows for a deck slot
 */
import { CONDITIONS, conditionsFor } from '../data/conditions070.js';
import { ENEMY_KINDS, ENEMY_HOUSES, HOUSE_ORDER, variant, variantName } from '../data/enemyvariants070.js';
import { CAST_ROLES, CAST_LOOKS, person } from '../data/cast070.js';
import { PROP_THEMES, PROP_PARTS, THEME_BY_STREET, prop } from '../data/props070.js';

const HASH_SEED = 2166136261;

function hashString(s) {
  let h = HASH_SEED >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** The stage is its own stable seed: no clock, no Math.random. */
export function conditionSeed(stage) {
  return hashString(`${stage?.id || stage?.baseId || 'stage'}:${stage?.deck || 0}:conditions`);
}

/** Three unique conditions, sorted by id, stable for the deck slot. */
export function conditionsForStage(stage) {
  return conditionsFor(conditionSeed(stage), 3);
}

const MULT_KEYS = ['enemyCap', 'enemySpeed', 'hull', 'score', 'fuel', 'comboDecay', 'pickup'];

/**
 * Fold three condition rows into one effect row. Multipliers compound; the
 * audit cadence takes the tightest positive value, and elite chance compounds
 * as independent opportunities (1 - (1-p)^n). A calm row contributes ones.
 */
export function conditionTotals(list = []) {
  const out = {
    enemyCap: 1, enemySpeed: 1, hull: 1, score: 1, fuel: 1,
    comboDecay: 1, pickup: 1, auditEvery: 0, elite: 0, forecast: 'clear',
  };
  for (const c of list) {
    const e = c?.effect || {};
    for (const k of MULT_KEYS) if (Number.isFinite(e[k])) out[k] *= e[k];
    if (Number.isFinite(e.auditEvery) && e.auditEvery > 0) {
      out.auditEvery = out.auditEvery ? Math.min(out.auditEvery, e.auditEvery) : e.auditEvery;
    }
    if (Number.isFinite(e.elite) && e.elite > 0) out.elite = 1 - (1 - out.elite) * (1 - e.elite);
  }
  for (const k of MULT_KEYS) out[k] = +out[k].toFixed(4);
  out.elite = +out.elite.toFixed(4);
  const forecasts = list.map((c) => c?.effect?.forecast).filter(Boolean);
  out.forecast = forecasts.includes('storm') ? 'storm' : forecasts.find((f) => f !== 'clear') || 'clear';
  return out;
}

/** A compact HUD label, e.g. `SQUALL · HIGH WIRE · HALF-DAY`. */
export function conditionLabel(list = []) {
  return list.map((c) => c.label).join(' · ');
}

export function enemy(kind, house) {
  return variant(kind, house);
}

export function enemyName(kind, house) {
  return variantName(kind, house);
}

export function personFor(role, look) {
  return person(role, look);
}

/** Explicit street-kind lookup; the wharf fallback is a data guard only. */
export function propForStreet(streetKind, part) {
  const theme = THEME_BY_STREET[streetKind];
  return prop(theme, part);
}

export const CUBE = {
  enemyKinds: ENEMY_KINDS,
  houses: ENEMY_HOUSES,
  houseOrder: HOUSE_ORDER,
  castRoles: CAST_ROLES,
  castLooks: CAST_LOOKS,
  propThemes: PROP_THEMES,
  propParts: PROP_PARTS,
  conditions: CONDITIONS,
  themeByStreet: THEME_BY_STREET,
};

export const CUBE_COUNTS = {
  enemies: ENEMY_KINDS.length * ENEMY_HOUSES.length,
  cast: CAST_ROLES.length * CAST_LOOKS.length,
  props: PROP_THEMES.length * PROP_PARTS.length,
  conditions: CONDITIONS.length,
};
