/**
 * live/js/core/state.js — run state, persistence, money formatting.
 *
 * The whole game is a deterministic function of (stage, seed, inputs). Journey
 * saves store the seed plus the decisions, never a serialised playfield, so a
 * save is a few hundred bytes and cannot rot when the balance changes.
 */
export const VERSION = '0.72';
export const BUILD = '2026-12-06';
export const SAVE_KEY = 'bitcoinLunarLander.v050';
export const AUTHOR = 'Douglas P. Stoothoff';
export const COPYLINE = '© 2026 Douglas P. Stoothoff';

export const DEFAULT_SETTINGS = {
  music: true,
  sfx: true,
  musicVol: 0.55,
  sfxVol: 0.7,
  touch: 'auto',        // auto | on | off
  crt: true,
  reduceMotion: false,
  flashIntensity: 1,    // 0..1 multiplier on event flashes; 0 leaves the tape still
  np: false,            // no-promo build: hide streaming-service buttons
};

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return null;
    return data;
  } catch { return null; }
}

export function writeSave(data) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); return true; }
  catch { return false; }
}

export const SAVE = {
  version: VERSION,
  settings: { ...DEFAULT_SETTINGS },
  highscores: [],      // { initials, score, stages, date }
  journey: null,       // see snapshotJourney()
  seen: {},            // tutorial/attract flags
  advisors: [],        // advisor ids already tried
  totalRuns: 0,
  best: 0,
};

export function mergeSave() {
  const disk = loadSave() || {};
  const out = { ...SAVE, ...disk };
  out.settings = { ...DEFAULT_SETTINGS, ...(disk.settings || {}) };
  out.highscores = Array.isArray(disk.highscores) ? disk.highscores.slice(0, SCORE_LIMIT) : [];
  out.seen = disk.seen && typeof disk.seen === 'object' ? disk.seen : {};
  out.advisors = Array.isArray(disk.advisors) ? disk.advisors : [];
  return out;
}

// ── Seeded RNG: mulberry32. Deterministic, fast, and good enough for a game
// whose seeds must replay identically across a Journey save. ────────────────
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// ── Money ──────────────────────────────────────────────────────────────────
const SHORT = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion',
  'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion', 'undecillion',
  'duodecillion', 'tredecillion', 'quattuordecillion', 'quindecillion', 'sexdecillion'];

/** Nominal local money, with the short scale spelled out. The hyperinflation
 *  stages rely on this: the numbers must look absurd, and they must be real. */
export function formatNominal(n) {
  if (!isFinite(n)) return '∞';
  if (n < 0) return '−' + formatNominal(-n);
  if (n < 1000) return n < 10 ? n.toFixed(2) : Math.round(n).toLocaleString('en-US');
  if (n < 1e18) {
    const tier = Math.min(SHORT.length - 1, Math.floor(Math.log10(n) / 3));
    const scaled = n / Math.pow(1000, tier);
    const digits = scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2;
    return `${scaled.toFixed(digits)} ${SHORT[tier]}`;
  }
  const exp = Math.floor(Math.log10(n));
  const mant = n / Math.pow(10, exp);
  return `${mant.toFixed(2)} × 10^${exp}`;
}

/** Banked score unit: "XDR", a claim on a basket. Two decimals is plenty. */
export function formatXDR(n) {
  if (!isFinite(n)) return '∞';
  if (n >= 1e6) return formatNominal(n) + ' XDR';
  if (n >= 100) return Math.round(n).toLocaleString('en-US') + ' XDR';
  return n.toFixed(n < 1 ? 4 : 2) + ' XDR';
}

export function pct(v) { return `${Math.round(v * 100)}%`; }

// ── High scores ────────────────────────────────────────────────────────────
// The board stores three pages of eight. The table shows one page at a time;
// retention is deliberately deeper than the old eight-row list so a long
// session does not erase the middle of its own history.
export const SCORE_LIMIT = 24;

export function qualifies(scores, score) {
  if (!scores || scores.length < SCORE_LIMIT) return true;
  return score > scores[scores.length - 1].score;
}

export function insertScore(scores, entry) {
  const list = [...scores, entry].sort((a, b) => b.score - a.score).slice(0, SCORE_LIMIT);
  return list;
}

// ── Journey ────────────────────────────────────────────────────────────────
/**
 * A Journey snapshot is deliberately small and semantic: the stage, the seed,
 * the banked score, the card ids and the hull/fuel at the moment of saving.
 * Loading rebuilds the stage from those facts. (J) saves; (K) loads.
 */
export function makeJourney(run) {
  if (!run) return null;
  return {
    v: VERSION,
    at: Date.now(),
    // The deck is rebuilt from `seed`, so a Journey stores the position and the
    // seed, never 104 stage objects.
    stageIndex: run.stageIndex,
    seed: run.seed,
    score: run.score,
    xdr: run.xdr,
    cards: run.cards.slice(),
    advisor: run.advisor,
    karmaSeed: run.karmaSeed ? { ...run.karmaSeed } : null,
    karmaMidDone: run.karmaMidDone ?? 0,
    karmaAsked: (run.karmaAsked || []).slice(),
    curios: (run.curios || []).slice(),
    karmaThesis: run.karmaThesis || null,
    llamaDone: !!run.llamaDone,
    hull: Math.max(1, Math.round(run.hull)),
    fuel: Math.max(10, Math.round(run.fuel)),
    npc: run.npc ? { ...run.npc } : null,
    cleared: run.cleared.slice(),
    sessionMinutes: run.sessionMinutes || 0,
    // Permanent card consequences travel with the decision that caused them.
    hullPenalty: run.hullPenalty || 0,
    hysteresisBonus: run.hysteresisBonus || 0,
    destroyBonus: run.destroyBonus || 0,
    rerollPending: run.rerollPending || 0,
    lives: run.lives ?? 3,
    nextLifeAt: run.nextLifeAt ?? 2000,
    lifeStep: run.lifeStep ?? 2000,
    // The ninth reserve ship is the last this run ever grants. This must
    // survive a Journey save or a resume re-arms the ladder and pays lives
    // back to nine in a single frame.
    lifeCapReached: !!run.lifeCapReached,
    weapons: { ...(run.weapons || { z: 1, x: 1, c: 1 }) },
    secrets: (run.secrets || []).slice(),
    // The metroidvania mosaic is a run-level fact, not a playfield one.
    hiveSeen: run.hiveSeen ? JSON.parse(JSON.stringify(run.hiveSeen)) : {},
  };
}

export function journeyAgeText(j) {
  if (!j || !j.at) return '';
  const mins = Math.max(0, Math.round((Date.now() - j.at) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  return `${Math.round(mins / 60)} h ago`;
}

// ── Settings helpers ───────────────────────────────────────────────────────
export function saveSettings(state) {
  state.save.settings = { ...state.save.settings };
  writeSave(state.save);
}

export function isTouchDevice() {
  return (typeof window !== 'undefined') &&
    (('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0);
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
