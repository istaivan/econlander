/**
 * live/js/data/conditions070.js — the eight level conditions.
 *
 * v0.70 deepens the deck by drawing three unique conditions per session from a
 * stage-seeded shuffle. A condition is a small row of multipliers and timers,
 * never prose the engine has to parse: the integrator reads `effect` and applies
 * it to the existing budget, hull, fuel, score and spawn systems.
 *
 * Effect semantics (all optional, default 1 unless noted):
 *   enemyCap     multiplier on the live-hazard cap
 *   enemySpeed   multiplier on hazard velocity
 *   hull         multiplier on starting hull
 *   score        multiplier on coins banked
 *   fuel         multiplier on starting fuel
 *   comboDecay   multiplier on combo decay rate (1 = normal, >1 = faster)
 *   pickup       multiplier on pickup radius / magnet strength
 *   auditEvery   absolute seconds between audit spawns; 0 = never
 *   elite        probability (0..1) that a spawned hazard is elite
 *   forecast     HUD word: 'clear' | 'storm' | 'tight' | 'blind' | 'hot'
 *
 * The three drawn conditions are unique per stage and sorted by id, so the same
 * deck position always shows the same weather. `calm` is a real row (all ones):
 * a stage can legitimately draw a clean tape, and the HUD should say so.
 */

export const CONDITIONS = [
  {
    id: 'calm',
    label: 'CLEAR TAPE',
    line: 'No modifier. The market is quiet; the pilot is the only variable.',
    effect: { enemyCap: 1, enemySpeed: 1, hull: 1, score: 1, fuel: 1, comboDecay: 1, pickup: 1, auditEvery: 0, elite: 0, forecast: 'clear' },
  },
  {
    id: 'squall',
    label: 'SQUALL',
    line: 'Weather on the rail: more bodies, faster, and a better price for nerve.',
    effect: { enemyCap: 1.2, enemySpeed: 1.12, hull: 0.95, score: 1.18, fuel: 0.96, comboDecay: 1.1, pickup: 1, auditEvery: 0, elite: 0.06, forecast: 'storm' },
  },
  {
    id: 'audit',
    label: 'AUDIT WEEK',
    line: 'An examiner arrives on a timer. The books stay open; the clock does not.',
    effect: { enemyCap: 1, enemySpeed: 1.02, hull: 1, score: 1.12, fuel: 1, comboDecay: 1, pickup: 1, auditEvery: 14, elite: 0.08, forecast: 'tight' },
  },
  {
    id: 'tight',
    label: 'TIGHT MONEY',
    line: 'Fuel costs more and the magnet is shorter. Skill is the only subsidy.',
    effect: { enemyCap: 0.92, enemySpeed: 1, hull: 1, score: 1.08, fuel: 0.86, comboDecay: 1.15, pickup: 0.82, auditEvery: 0, elite: 0, forecast: 'tight' },
  },
  {
    id: 'stag',
    label: 'STAG FLIGHT',
    line: 'A crowded bid: more hazards, more score, and no room to be careful.',
    effect: { enemyCap: 1.3, enemySpeed: 1.06, hull: 0.9, score: 1.28, fuel: 1, comboDecay: 1.05, pickup: 0.95, auditEvery: 0, elite: 0.1, forecast: 'hot' },
  },
  {
    id: 'blackout',
    label: 'BLACKOUT',
    line: 'The forecast goes dark and the tape speeds up. Fly the last print you saw.',
    effect: { enemyCap: 1.05, enemySpeed: 1.16, hull: 0.95, score: 1.22, fuel: 1, comboDecay: 1.2, pickup: 0.9, auditEvery: 0, elite: 0.04, forecast: 'blind' },
  },
  {
    id: 'margin',
    label: 'MARGIN CALL',
    line: 'Thin hull, rich score, and elite paper in the spawn pool. Leverage, priced.',
    effect: { enemyCap: 1.1, enemySpeed: 1.05, hull: 0.8, score: 1.35, fuel: 0.95, comboDecay: 1.25, pickup: 1, auditEvery: 0, elite: 0.32, forecast: 'hot' },
  },
  {
    id: 'halfday',
    label: 'HALF-DAY',
    line: 'A short session: fewer bodies, cheaper fuel, smaller score. Take the rest.',
    effect: { enemyCap: 0.72, enemySpeed: 0.94, hull: 1.08, score: 0.9, fuel: 1.16, comboDecay: 0.9, pickup: 1.2, auditEvery: 0, elite: 0, forecast: 'clear' },
  },
];

/** Deterministic draw: three unique rows for a stage, stable for its deck slot. */
export function conditionsFor(seed, count = 3) {
  const n = CONDITIONS.length;
  const start = Math.abs(Math.trunc(Number(seed) || 0)) % n;
  const step = 1 + (Math.abs(Math.trunc(Number(seed) || 0)) % (n - 1));
  const out = [];
  const used = new Set();
  for (let i = 0; out.length < Math.min(count, n) && i < n * 2; i++) {
    const idx = (start + i * step) % n;
    if (used.has(idx)) continue;
    used.add(idx);
    out.push(CONDITIONS[idx]);
  }
  // step shares a factor with n for some seeds; fill in id order, still stable.
  for (let i = 0; out.length < Math.min(count, n); i++) {
    if (!used.has(i)) { used.add(i); out.push(CONDITIONS[i]); }
  }
  return out.sort((a, b) => a.id.localeCompare(b.id));
}
