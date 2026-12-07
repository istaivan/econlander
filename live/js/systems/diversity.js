/**
 * diversity.js — the sixteen-regime environment and enemy-mutation layer.
 *
 * The municipal tape is one engine, but it should not look like one corridor
 * repeated fifty-seven times. Every session draws one of sixteen environmental
 * regimes from its own id, and every hazard carries one of sixteen heraldic
 * mutations. These are overlays, not new collision rules: the existing grammars
 * keep their movement and objectives, while the field gains a second read.
 */
import { W, H, COL } from '../core/theme.js';
import { enemy as cubeEnemy, personFor as cubePerson, propForStreet, CUBE } from './cube.js';
import { STREETS_070 } from '../data/eras070.js';

const TAU = Math.PI * 2;
const TOP = 96;
const BOT = 604;

function hash(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Sixteen environmental readings. Each is a palette + a recurring motif. */
export const ENV_SETS = [
  { name: 'HARBOUR FOG', sky: 0x08141a, accent: '#8fb8c0', motif: 'fog' },
  { name: 'CANDLELIT ARCADE', sky: 0x1a1208, accent: '#ffd27a', motif: 'candles' },
  { name: 'NEON RAIN', sky: 0x100a1a, accent: '#ff7ab8', motif: 'neon' },
  { name: 'DUST STORM', sky: 0x1a1208, accent: '#d0a45a', motif: 'dust' },
  { name: 'PAPER SNOW', sky: 0x101418, accent: '#e8eef2', motif: 'paper' },
  { name: 'SIGNAL AURORA', sky: 0x081a16, accent: '#60e0a0', motif: 'aurora' },
  { name: 'CANAL MIST', sky: 0x0a1418, accent: '#8fe3d6', motif: 'mist' },
  { name: 'TICKER STORM', sky: 0x141008, accent: '#ffd27a', motif: 'ticker' },
  { name: 'COAL SMOKE', sky: 0x101010, accent: '#8d9aa0', motif: 'smoke' },
  { name: 'SALT FLATS', sky: 0x161a1c, accent: '#e8eef2', motif: 'heat' },
  { name: 'GLASS TOWER', sky: 0x08131a, accent: '#8fb8ff', motif: 'glass' },
  { name: 'MONSOON', sky: 0x081018, accent: '#8fb8ff', motif: 'monsoon' },
  { name: 'LOW ORBIT', sky: 0x050a14, accent: '#8fe3d6', motif: 'orbit' },
  { name: 'VAULT LIGHT', sky: 0x141008, accent: '#ffd27a', motif: 'vault' },
  { name: 'CARNIVAL', sky: 0x1a0810, accent: '#ff7ab8', motif: 'carnival' },
  { name: 'MAGNETIC FIELD', sky: 0x0a0a18, accent: '#c8a6ff', motif: 'magnetic' },
];

export function environmentFor(stage) {
  if (!stage) return ENV_SETS[0];
  // The deck position is the one integer guaranteed to walk all 912 sessions
  // once. Hashing the structured id folded onto only eight of the sixteen
  // regimes because the ids share a long prefix. Deck position gives every
  // regime exactly 44 appearances and still replays the same deck identically.
  const slot = Number.isFinite(stage.deck) ? stage.deck - 1
    : hash(`${stage.baseId}:${stage.session}:${stage.id}:env`);
  return ENV_SETS[slot % ENV_SETS.length];
}

/** Sixteen hazard mutations. The base enemy still owns its body and damage;
 *  this is the heraldry and the small movement tic that makes two encounters
 *  in the same grammar read as different counterparties. */
export const ENEMY_VARIANTS = [
  { key: 'accountant', color: '#ff5a4a', shape: 'ring' },
  { key: 'auditor', color: '#ffd27a', shape: 'square' },
  { key: 'courier', color: '#8fe3d6', shape: 'chevron' },
  { key: 'underwriter', color: '#c8a6ff', shape: 'hex' },
  { key: 'broker', color: '#ff7ab8', shape: 'diamond' },
  { key: 'bear', color: '#8fb8ff', shape: 'tri' },
  { key: 'bull', color: '#60e0a0', shape: 'cross' },
  { key: 'arb', color: '#ffd27a', shape: 'bars' },
  { key: 'hedge', color: '#c8a6ff', shape: 'orbit' },
  { key: 'trustee', color: '#e8eef2', shape: 'star' },
  { key: 'regulator', color: '#ff5a4a', shape: 'eye' },
  { key: 'speculator', color: '#ff7ab8', shape: 'spark' },
  { key: 'clerk', color: '#8fe3d6', shape: 'gear' },
  { key: 'notary', color: '#ffd27a', shape: 'scales' },
  { key: 'actuary', color: '#8fb8ff', shape: 'crescent' },
  { key: 'liquidator', color: '#ff5a4a', shape: 'ringed' },
];

export function assignVariant(e) {
  if (!e || e.variant != null) return e;
  // v0.70: the sixteen heraldic shapes remain the visible mutation, while the
  // cube adds one of 18 body rigs x 8 houses. Drawing still uses the existing
  // body, so this is additive identity, not a fourteenth draw switch.
  const cubeIndex = Math.floor(Math.random() * 144);
  const i = cubeIndex % ENEMY_VARIANTS.length;
  const kind = CUBE.enemyKinds[cubeIndex % CUBE.enemyKinds.length].kind;
  const house = CUBE.houseOrder[Math.floor(cubeIndex / CUBE.enemyKinds.length) % CUBE.houseOrder.length];
  e.variant = i;
  e.variantKey = ENEMY_VARIANTS[i].key;
  e.cube = cubeEnemy(kind, house);
  e.cubeKind = kind;
  e.cubeHouse = house;
  return e;
}

/** Small, non-owning movement tics. The mode still decides the base path. */
export function applyVariantMotion(e, dt, ship) {
  if (!e || e.variant == null) return;
  const s = ship || { x: W / 2, y: H / 2 };
  const dx = s.x - e.x, dy = s.y - e.y;
  const d = Math.max(1, Math.hypot(dx, dy));
  switch (e.variant % ENEMY_VARIANTS.length) {
    case 0: e.x += Math.sin(e.t * 3.1) * 20 * dt; break;
    case 1: e.x += Math.cos(e.t * 2.2) * 16 * dt; e.y += Math.sin(e.t * 2.8) * 12 * dt; break;
    case 2: e.y += Math.sin(e.t * 2.6) * 20 * dt; break;
    case 3: e.x += 13 * dt; break;
    case 4: e.x += Math.sin(e.t * 4.2) * 26 * dt; e.y += Math.cos(e.t * 3.7) * 18 * dt; break;
    case 5: e.x += (Math.random() - 0.5) * 18 * dt; e.y += (Math.random() - 0.5) * 18 * dt; break;
    case 6: e.x += (dx / d) * 16 * dt; e.y += (dy / d) * 16 * dt; break;
    case 7: e.x -= (dx / d) * 12 * dt; e.y -= (dy / d) * 12 * dt; break;
    case 8: e.y += Math.sin(e.t * 5) * 24 * dt; break;
    case 9: e.x += Math.cos(e.t * 1.7) * 10 * dt; break;
    case 10: if (Math.random() < 0.004) { e.x += (Math.random() - 0.5) * 48; e.y += (Math.random() - 0.5) * 36; } break;
    case 11: e.x += Math.sin(e.t * 1.9) * 18 * dt; break;
    case 12: e.y += Math.sin(e.t * 4.8) * 30 * dt; break;
    case 13: e.x += Math.cos(e.t * 2.4) * 12 * dt; break;
    case 14: e.x += Math.cos(e.t * 3.3) * 14 * dt; e.y += Math.sin(e.t * 3.3) * 14 * dt; break;
    default: break;
  }
}

/** A small heraldic mark outside the existing enemy body. This is deliberately
 *  additive: the banknote still reads as a banknote, the tranche as a tranche. */
export function drawVariantMark(g, e) {
  if (!e || e.variant == null) return;
  const v = ENEMY_VARIANTS[e.variant % ENEMY_VARIANTS.length];
  if (!v) return;
  const x = e.x, y = e.y, r = (e.r || 12) + 7;
  g.lineStyle(1, v.color, 0.42);
  switch (v.shape) {
    case 'ring': g.strokeCircle(x, y, r); break;
    case 'square': g.strokeRect(x - r, y - r, r * 2, r * 2); break;
    case 'chevron': g.beginPath(); g.moveTo(x - r, y + r); g.lineTo(x, y - r); g.lineTo(x + r, y + r); g.strokePath(); break;
    case 'hex': {
      g.beginPath();
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; i ? g.lineTo(px, py) : g.moveTo(px, py); }
      g.closePath(); g.strokePath(); break;
    }
    case 'diamond': g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); g.strokePath(); break;
    case 'tri': g.strokeTriangle(x, y - r, x + r, y + r, x - r, y + r); break;
    case 'cross': g.lineBetween(x - r, y, x + r, y); g.lineBetween(x, y - r, x, y + r); break;
    case 'bars': for (let i = -1; i <= 1; i++) g.lineBetween(x - r, y + i * 5, x + r, y + i * 5); break;
    case 'orbit': g.strokeEllipse(x, y, r * 2, r * 0.72); g.strokeCircle(x, y, 3); break;
    case 'star': for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.lineBetween(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, x + Math.cos(a) * r, y + Math.sin(a) * r); } break;
    case 'eye': g.strokeEllipse(x, y, r * 2.1, r * 1.1); g.strokeCircle(x, y, 2.5); break;
    case 'spark': for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4; g.lineBetween(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r); } break;
    case 'gear': g.strokeCircle(x, y, r * 0.72); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.lineBetween(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, x + Math.cos(a) * r, y + Math.sin(a) * r); } break;
    case 'scales': g.lineBetween(x - r, y - 4, x + r, y - 4); g.lineBetween(x, y - 8, x, y + 6); g.lineBetween(x - r * 0.65, y + 5, x - r * 0.65, y - 4); g.lineBetween(x + r * 0.65, y + 5, x + r * 0.65, y - 4); break;
    case 'crescent': g.strokeCircle(x, y, r); g.lineStyle(2, '#05070a', 1); g.strokeCircle(x + r * 0.45, y - r * 0.12, r * 0.82); break;
    default: g.strokeCircle(x, y, r); g.strokeCircle(x, y, r * 0.7); break;
  }
  // The house crest sits outside the old ring, at 0.7 alpha of the body mark.
  // Its job is to make a replay of the same grammar read as a different
  // counterparty without adding a second sprite or a second collision rule.
  if (e.cube?.crest) crestMark(g, x + r * 0.78, y - r * 0.78, r * 0.3, v.color, e.cube.crest);
}

function crestMark(g, x, y, r, color, crest) {
  g.lineStyle(1, color, 0.48);
  switch (crest) {
    case 'square': g.strokeRect(x - r, y - r, r * 2, r * 2); break;
    case 'hex': {
      g.beginPath();
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; i ? g.lineTo(px, py) : g.moveTo(px, py); }
      g.closePath(); g.strokePath(); break;
    }
    case 'ring': g.strokeCircle(x, y, r); break;
    case 'chevron': g.beginPath(); g.moveTo(x - r, y + r); g.lineTo(x, y - r); g.lineTo(x + r, y + r); g.strokePath(); break;
    case 'cross': g.lineBetween(x - r, y, x + r, y); g.lineBetween(x, y - r, x, y + r); break;
    case 'spark': for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4; g.lineBetween(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r); } break;
    case 'orbit': g.strokeEllipse(x, y, r * 2, r * 0.7); break;
    case 'star': for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.lineBetween(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r); } break;
    default: g.strokeCircle(x, y, r * 0.65); break;
  }
}

/** Sixteen period streets. Each era gets its own landmark, dress and vehicle,
 *  because a 1602 canal and a 2026 container yard should not share a skyline.
 *  These are scenery: low alpha, no collision, drawn behind the tape. */
export const STREETS = {
  amsterdam1602: { name: 'CANAL HOUSES', kind: 'canal', hat: 'wide', vehicle: 'barge', accent: '#c8b48a' },
  london1720: { name: 'COFFEE HOUSE', kind: 'coffee', hat: 'tricorn', vehicle: 'carriage', accent: '#c9a86a' },
  paris1720: { name: 'THE BOURSE', kind: 'bourse', hat: 'wig', vehicle: 'fiacre', accent: '#d8c08a' },
  vienna1873: { name: 'RINGSTRASSE', kind: 'ring', hat: 'top', vehicle: 'tram', accent: '#d8c8a0' },
  berlin1923: { name: 'TENEMENTS', kind: 'tenement', hat: 'flatcap', vehicle: 'tram', accent: '#b8b0a0' },
  newyork1929: { name: 'SKYSCRAPERS', kind: 'skyscraper', hat: 'fedora', vehicle: 'taxi', accent: '#d8c890' },
  budapest1946: { name: 'THE BATHS', kind: 'bath', hat: 'scarf', vehicle: 'tram', accent: '#c8b088' },
  moon1969: { name: 'TRANQUILITY BASE', kind: 'moon', hat: 'cap', vehicle: 'rover', accent: '#c8d8e0' },
  tokyo1989: { name: 'NEON STREET', kind: 'neon', hat: 'none', vehicle: 'keicar', accent: '#ff9ac8' },
  mexico1994: { name: 'THE ZÓCALO', kind: 'plaza', hat: 'wide', vehicle: 'beetle', accent: '#e0b070' },
  moscow1998: { name: 'KIOSK ROW', kind: 'kiosk', hat: 'ushanka', vehicle: 'lada', accent: '#a8b8c8' },
  newyork2008: { name: 'GLASS TOWERS', kind: 'glass', hat: 'hood', vehicle: 'taxi', accent: '#9fc0e0' },
  bitcoin2026: { name: 'CONTAINER YARD', kind: 'containers', hat: 'cap', vehicle: 'truck', accent: '#f0c060' },
  genoa1622: { name: 'THE HARBOUR', kind: 'harbour', hat: 'wide', vehicle: 'galleon', accent: '#c8b48a' },
  boston1775: { name: 'THE WHARVES', kind: 'wharf', hat: 'tricorn', vehicle: 'dray', accent: '#c8b090' },
  chicago1893: { name: "THE WORLD'S FAIR", kind: 'fair', hat: 'boater', vehicle: 'carriage', accent: '#e0d0a0' },
};

export function streetFor(stage) {
  return STREETS[stage?.baseId] || STREETS.amsterdam1602;
}

const BASE = BOT - 12;
const WATER_KINDS = new Set(['canal', 'harbour', 'wharf', 'fair', 'containers']);

/**
 * One thousand and twenty-four street plans per era: eight mutators over the
 * 128 block/post/depth plans. The four low bits pick the block rhythm, the
 * next two the landmark's posting, the high bit the far tier's depth, and the
 * mutator re-seeds the skyline motifs, crane posting and district fill. An era
 * walks fifty-seven of the logical plans across its session block, so a replay
 * is a different waterfront and a different skyline, not the same postcard
 * with another date.
 */
export function streetPlanForVariant(v, baseId = '', mutator = 0) {
  const variant = ((v % 128) + 128) % 128;
  const m = ((mutator % 8) + 8) % 8;
  const street = STREETS[baseId] || STREETS.amsterdam1602;
  return {
    variant,
    mutator: m,
    layout: variant % 16,
    place: (variant >> 4) % 4,
    depth: (variant >> 6) % 2,
    water: WATER_KINDS.has(street.kind),
    // A compact signature for the variety gate: two logical plans never share
    // it within an era (128 x 8 = 1,024).
    signature: `L${variant % 16}P${(variant >> 4) % 4}D${(variant >> 6) % 2}M${m}`,
    // A stable per-plan seed for the live far tier and the district fill. It
    // is arithmetic, not a new RNG: the same plan draws the same skyline in a
    // replay, and the drawing layer never has to allocate on the frame path.
    seed: hash(`${baseId || 'x'}:street:${variant}:m${m}`),
  };
}

export function streetPlan(stage) {
  const base = hash(`${stage?.baseId || 'x'}:street`) + (stage?.streetSalt || 0);
  const v = stage?.session
    ? (base + stage.session - 1) % 128
    : hash(`${stage?.id || stage?.baseId || 'x'}:street`) % 128;
  const m = (hash(`${stage?.baseId || 'x'}:mutator`) + (stage?.deck || 0) + (stage?.streetSalt || 0)) % 8;
  return streetPlanForVariant(v, stage?.baseId, m);
}

/** Fast integer draw from a plan seed. No allocation, no string hashing on the
 *  per-frame far tier. */
function planRand(plan, i, salt = 0) {
  let x = (plan.seed ^ Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b)) >>> 0;
  x ^= x >>> 16; x = Math.imul(x, 0x7feb352d);
  x ^= x >>> 15; x = Math.imul(x, 0x846ca68b);
  x ^= x >>> 16;
  return x >>> 0;
}

/** Four skyline idioms per era. The far tier cycles through them across the
 *  width, so one screen is a district rather than the same building stamped
 *  seven times. */
const FAR_MOTIFS = {
  canal: ['gable', 'spire', 'windmill', 'warehouse'],
  coffee: ['gable', 'chimney', 'countingshop', 'arcade'],
  bourse: ['palais', 'mansard', 'arcade', 'spire'],
  ring: ['palais', 'opera', 'mansard', 'tower'],
  tenement: ['block', 'chimney', 'factory', 'arcade'],
  skyscraper: ['setback', 'ziggurat', 'water', 'tower'],
  bath: ['dome', 'arcade', 'pavilion', 'block'],
  moon: ['lm', 'dish', 'ridge', 'tower'],
  neon: ['tower', 'sign', 'block', 'antenna'],
  plaza: ['dome', 'tower', 'arcade', 'block'],
  kiosk: ['block', 'silo', 'kioskrow', 'tower'],
  glass: ['glass', 'setback', 'tower', 'crane'],
  containers: ['crane', 'stack', 'silo', 'warehouse'],
  harbour: ['mast', 'lighthouse', 'warehouse', 'tower'],
  wharf: ['warehouse', 'mast', 'gable', 'crane'],
  fair: ['wheel', 'pavilion', 'dome', 'tower'],
};

/** One low-alpha vector silhouette. Shared by the far tier and the mid-tier
 *  district fill, so the two layers cannot tell different architectural
 *  stories about the same era. */
function skylineMotif(g, x, base, w, h, motif, c, alpha, t = 0) {
  const top = base - h;
  g.lineStyle(1, c, alpha);
  switch (motif) {
    case 'gable':
      g.strokeRect(x, top, w, h);
      g.beginPath(); g.moveTo(x - 4, top); g.lineTo(x + w / 2, top - 15); g.lineTo(x + w + 4, top); g.strokePath();
      g.lineBetween(x + w * 0.72, top - 8, x + w * 0.72, top - 24);
      for (let r = 0; r < Math.floor(h / 24); r++) for (let q = 0; q < 2; q++) g.strokeRect(x + 7 + q * (w * 0.48), top + 9 + r * 24, 6, 8);
      break;
    case 'spire':
      g.strokeRect(x + w * 0.3, top + 16, w * 0.4, h - 16);
      g.beginPath(); g.moveTo(x + w * 0.3, top + 16); g.lineTo(x + w / 2, top - 22); g.lineTo(x + w * 0.7, top + 16); g.strokePath();
      g.lineBetween(x + w / 2, top - 22, x + w / 2, top - 34);
      g.strokeRect(x + w * 0.42, top + 32, w * 0.16, 10);
      break;
    case 'windmill':
      g.beginPath(); g.moveTo(x + w * 0.32, base); g.lineTo(x + w * 0.4, top + 12); g.lineTo(x + w * 0.6, top + 12); g.lineTo(x + w * 0.68, base); g.strokePath();
      g.strokeCircle(x + w / 2, top + 10, 4);
      for (let i = 0; i < 4; i++) {
        const a = t * 0.16 + i * Math.PI / 2;
        g.lineBetween(x + w / 2, top + 10, x + w / 2 + Math.cos(a) * (w * 0.62), top + 10 + Math.sin(a) * (w * 0.62));
      }
      break;
    case 'warehouse':
      g.strokeRect(x, top + 10, w, h - 10);
      g.beginPath(); g.moveTo(x, top + 10);
      for (let i = 0; i < 4; i++) { g.lineTo(x + (w / 4) * (i + 0.5), top); g.lineTo(x + (w / 4) * (i + 1), top + 10); }
      g.strokePath();
      g.strokeRect(x + w * 0.38, base - 20, w * 0.24, 20);
      break;
    case 'palais':
      g.strokeRect(x, top + 12, w, h - 12);
      g.beginPath(); g.moveTo(x - 2, top + 12); g.lineTo(x + w * 0.2, top); g.lineTo(x + w * 0.8, top); g.lineTo(x + w + 2, top + 12); g.strokePath();
      for (let i = 0; i < 3; i++) g.strokeRect(x + 8 + i * (w / 3 - 5), top + 24, 7, h - 36);
      break;
    case 'mansard':
      g.strokeRect(x, top + 16, w, h - 16);
      g.beginPath(); g.moveTo(x, top + 16); g.lineTo(x + w * 0.18, top); g.lineTo(x + w * 0.82, top); g.lineTo(x + w, top + 16); g.strokePath();
      g.strokeRect(x + w * 0.4, top + 4, w * 0.2, 8);
      break;
    case 'arcade':
      g.strokeRect(x, top + 14, w, h - 14);
      for (let i = 0; i < 3; i++) {
        const ax = x + w * (0.16 + i * 0.28);
        g.beginPath(); g.arc(ax, base - 6, w * 0.09, Math.PI, 0); g.strokePath();
        g.lineBetween(ax - w * 0.09, base - 6, ax - w * 0.09, base);
        g.lineBetween(ax + w * 0.09, base - 6, ax + w * 0.09, base);
      }
      break;
    case 'opera':
      g.strokeRect(x, top + 24, w, h - 24);
      g.beginPath(); g.arc(x + w / 2, top + 24, w * 0.28, Math.PI, 0); g.strokePath();
      g.strokeRect(x + w * 0.42, top - 2, w * 0.16, 14);
      break;
    case 'tower':
      g.strokeRect(x + w * 0.32, top + 26, w * 0.36, h - 26);
      g.strokeRect(x + w * 0.4, top + 4, w * 0.2, 22);
      g.lineBetween(x + w / 2, top + 4, x + w / 2, top - 18);
      break;
    case 'block':
      g.strokeRect(x, top, w, h);
      for (let r = 0; r < Math.floor(h / 22); r++) for (let q = 0; q < 3; q++) g.strokeRect(x + 6 + q * (w / 3 - 3), top + 7 + r * 22, 5, 7);
      break;
    case 'chimney':
      g.strokeRect(x + w * 0.2, top, w * 0.22, h);
      g.strokeRect(x + w * 0.58, top + 18, w * 0.3, h - 18);
      for (let i = 0; i < 3; i++) g.strokeCircle(x + w * 0.31 + Math.sin(t * 0.3 + i) * 5, top - 8 - i * 9, 5 + i * 2);
      break;
    case 'factory':
      g.strokeRect(x, top + 14, w, h - 14);
      g.beginPath(); g.moveTo(x, top + 14);
      for (let i = 0; i < 3; i++) { g.lineTo(x + (w / 3) * (i + 0.5), top); g.lineTo(x + (w / 3) * (i + 1), top + 14); }
      g.strokePath();
      g.strokeRect(x + w * 0.7, top - 18, w * 0.08, 32);
      break;
    case 'countingshop':
      g.strokeRect(x, top + 10, w, h - 10);
      g.beginPath(); g.moveTo(x - 2, top + 10); g.lineTo(x + w / 2, top); g.lineTo(x + w + 2, top + 10); g.strokePath();
      g.lineBetween(x + w * 0.2, top + 18, x + w * 0.2, base);
      g.strokeRect(x + w * 0.06, top + 22, w * 0.22, 12);
      break;
    case 'setback':
      g.strokeRect(x, top + 34, w, h - 34);
      g.strokeRect(x + w * 0.12, top + 14, w * 0.76, 20);
      g.strokeRect(x + w * 0.26, top, w * 0.48, 14);
      g.lineBetween(x + w / 2, top, x + w / 2, top - 16);
      break;
    case 'ziggurat':
      for (let i = 0; i < 3; i++) g.strokeRect(x + w * (0.1 + i * 0.1), top + i * (h / 4), w * (0.8 - i * 0.2), h - i * (h / 4));
      break;
    case 'water':
      g.strokeRect(x + w * 0.34, top + 12, w * 0.32, h - 36);
      g.lineBetween(x + w * 0.25, base, x + w * 0.36, top + h - 24);
      g.lineBetween(x + w * 0.75, base, x + w * 0.64, top + h - 24);
      g.strokeEllipse(x + w / 2, top + 10, w * 0.42, 14);
      break;
    case 'lm':
      g.strokeRect(x + w * 0.28, base - 26, w * 0.44, 18);
      g.beginPath(); g.moveTo(x + w * 0.34, base - 26); g.lineTo(x + w * 0.42, base - 42); g.lineTo(x + w * 0.58, base - 42); g.lineTo(x + w * 0.66, base - 26); g.strokePath();
      g.lineBetween(x + w * 0.3, base - 8, x + w * 0.18, base);
      g.lineBetween(x + w * 0.7, base - 8, x + w * 0.82, base);
      break;
    case 'dish':
      g.lineBetween(x + w / 2, base, x + w / 2, top + 20);
      g.strokeEllipse(x + w / 2, top + 14, w * 0.5, 14);
      g.lineBetween(x + w * 0.75, top + 12, x + w * 0.92, top + 4);
      break;
    case 'ridge':
      g.beginPath(); g.moveTo(x, base);
      for (let i = 0; i <= 6; i++) g.lineTo(x + (w / 6) * i, base - 10 - ((i * 37) % 26));
      g.strokePath();
      break;
    case 'sign':
      g.strokeRect(x + w * 0.3, top + 8, w * 0.4, h - 8);
      for (let i = 0; i < 4; i++) g.lineBetween(x + w * 0.36, top + 20 + i * 12, x + w * 0.64, top + 20 + i * 12);
      g.lineBetween(x + w * 0.5, top + 8, x + w * 0.5, top - 6);
      break;
    case 'antenna':
      g.lineBetween(x + w / 2, base, x + w / 2, top - 8);
      for (let i = 0; i < 3; i++) g.strokeEllipse(x + w / 2, top + 12 + i * 14, w * (0.5 - i * 0.1), 8);
      break;
    case 'silo':
      for (let i = 0; i < 2; i++) { g.strokeRect(x + w * (0.18 + i * 0.36), top + 12, w * 0.28, h - 12); g.strokeEllipse(x + w * (0.32 + i * 0.36), top + 12, w * 0.28, 10); }
      break;
    case 'kioskrow':
      for (let i = 0; i < 3; i++) { g.strokeRect(x + i * (w / 3), base - 28, w * 0.26, 28); g.lineBetween(x + i * (w / 3) - 2, base - 28, x + i * (w / 3) + w * 0.13, base - 34); }
      break;
    case 'glass':
      g.strokeRect(x, top, w, h);
      for (let k = 12; k < w; k += 14) g.lineBetween(x + k, top, x + k, base);
      for (let k = 14; k < h; k += 16) g.lineBetween(x, top + k, x + w, top + k);
      break;
    case 'crane':
      g.lineBetween(x + w * 0.2, base, x + w * 0.2, top + 8);
      g.lineBetween(x + w * 0.8, base, x + w * 0.8, top + 8);
      g.lineBetween(x + w * 0.12, top + 8, x + w * 0.88, top + 8);
      g.lineBetween(x + w * 0.58, top + 8, x + w * 0.58, top + 34);
      g.strokeRect(x + w * 0.5, top + 34, w * 0.16, 12);
      break;
    case 'stack':
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.strokeRect(x + i * (w / 3), base - 10 - j * 10, w * 0.28, 8);
      break;
    case 'mast':
      g.lineBetween(x + w * 0.5, base, x + w * 0.5, top);
      g.lineBetween(x + w * 0.16, top + 26, x + w * 0.84, top + 26);
      g.lineBetween(x + w * 0.5, top, x + w * 0.18, top + 26);
      g.lineBetween(x + w * 0.5, top, x + w * 0.82, top + 26);
      g.lineBetween(x + w * 0.18, top + 26, x + w * 0.08, base);
      g.lineBetween(x + w * 0.82, top + 26, x + w * 0.92, base);
      break;
    case 'lighthouse':
      g.beginPath(); g.moveTo(x + w * 0.36, base); g.lineTo(x + w * 0.44, top + 14); g.lineTo(x + w * 0.56, top + 14); g.lineTo(x + w * 0.64, base); g.strokePath();
      g.strokeRect(x + w * 0.4, top, w * 0.2, 14);
      g.lineBetween(x + w * 0.42, top + 6, x + w * 0.12, top - 2);
      g.lineBetween(x + w * 0.58, top + 6, x + w * 0.88, top - 2);
      break;
    case 'wheel':
      g.strokeCircle(x + w / 2, top + w / 2, w * 0.3);
      for (let i = 0; i < 8; i++) g.lineBetween(x + w / 2, top + w / 2, x + w / 2 + Math.cos(i / 8 * TAU) * w * 0.3, top + w / 2 + Math.sin(i / 8 * TAU) * w * 0.3);
      g.lineBetween(x + w * 0.3, top + w * 0.55, x + w * 0.5, base);
      g.lineBetween(x + w * 0.7, top + w * 0.55, x + w * 0.5, base);
      break;
    case 'pavilion':
      g.strokeRect(x, top + 18, w, h - 18);
      g.strokeEllipse(x + w / 2, top + 18, w * 0.7, 30);
      for (let i = 0; i < 3; i++) g.lineBetween(x + w * (0.2 + i * 0.3), top + 18, x + w * (0.2 + i * 0.3), base);
      break;
    case 'dome':
      g.strokeRect(x, top + 24, w, h - 24);
      g.beginPath(); g.arc(x + w / 2, top + 24, w * 0.3, Math.PI, 0); g.strokePath();
      g.lineBetween(x + w / 2, top - 2, x + w / 2, top - 14);
      for (let i = 0; i < 4; i++) g.lineBetween(x + w * 0.15 + i * w * 0.24, top + 24, x + w * 0.15 + i * w * 0.24, base);
      break;
    default:
      g.strokeRect(x, top, w, h);
      break;
  }
}

/** The chart's own 96-step clock, not the ship's speed. A leg is 96 ticks;
 *  every tier moves on the same tick and only the pixels-per-tick differ. */
export function streetOffsets(progress) {
  const step = Math.floor(clamp(progress, 0, 1) * 96);
  return { step, far: step * 5, mid: step * 14, near: step * 26 };
}

const WATCHER_TOOLS = {
  canal: 'umbrella', coffee: 'newspaper', bourse: 'ledger', ring: 'cane',
  tenement: 'notebook', skyscraper: 'camera', bath: 'towel', moon: 'antenna',
  neon: 'phone', plaza: 'newspaper', kiosk: 'clipboard', glass: 'tablet',
  containers: 'manifest', harbour: 'spyglass', wharf: 'spyglass', fair: 'camera',
};

/**
 * The hidden lookouts. Three tiers are always represented; a hot book (karma,
 * buffs, points, pickups, weapon levels) adds up to three more and shortens
 * their cycles. They are still scenery: nothing in the mission depends on
 * them. Hit one and it ducks for the rest of the leg.
 */
export function watcherHeat(scene) {
  if (!scene) return 0;
  const r = scene.run || {};
  const karma = Math.min(0.28, (scene.karma?.tier || 0) * 0.08 + (scene.karma?.school ? 0.04 : 0));
  // Career score, not leg score: the next street reacts to the book the
  // player has actually built, not to a counter that resets at the gate.
  const score = Math.min(0.18, Math.max(0, r.score || 0) / 20000 * 0.18);
  const pickups = Math.min(0.20, (scene.legCoins || 0) / 50 * 0.20);
  const tallies = Math.min(0.10, (r.stats?.pickups || 0) / 500 * 0.10);
  const curios = Math.min(0.14, (r.curios?.length || 0) * 0.025);
  const weapons = r.weapons || {};
  const lv = Math.max(0, ((weapons.z || 1) + (weapons.x || 1) + (weapons.c || 1)) - 3);
  const weapon = Math.min(0.18, lv / 9 * 0.18);
  const flags = ['rear', 'lastResort', 'guidance', 'splitCoins', 'arbitrage', 'tobin',
    'capture', 'commit', 'overhang', 'covenant', 'moralHazard', 'forecast',
    'hysteresis', 'contrarian', 'reflexivity', 'incentive', 'efficient',
    'narrative', 'minsky', 'effectiveDemand', 'knowledge', 'commons', 'capability', 'momentum'];
  const buffs = Math.min(0.10, flags.filter((k) => scene.m?.[k]).length * 0.012);
  return clamp(0.06 + karma + score + pickups + tallies + curios + weapon + buffs, 0, 1);
}

export function streetWatchers(stage, street, variant, opts = {}) {
  const heat = clamp(opts.heat ?? 0.2, 0, 1);
  const school = opts.school || null;
  const seed = hash(`${stage?.id || stage?.baseId || 'x'}:${variant}:watch:${opts.salt || 0}`);
  const extra = (heat >= 0.25 ? 1 : 0) + (heat >= 0.55 ? 1 : 0) + (heat >= 0.80 ? 1 : 0);
  const n = 3 + extra;
  const tiers = ['far', 'mid', 'near'];
  if (school === 'market') tiers.push('far');
  else if (school === 'credit') tiers.push('near');
  else if (school === 'state') tiers.push('mid');
  else if (school === 'commons') tiers.push('near');
  const tool = WATCHER_TOOLS[street?.kind] || 'notebook';
  const out = [];
  for (let i = 0; i < n; i++) {
    const tier = tiers[i] || tiers[i % 3];
    const period = Math.max(9, 25 + ((seed >>> (i * 3)) % 13) - heat * 9);
    out.push({
      id: `${stage?.id || stage?.baseId || 'x'}-${variant}-${i}`,
      tier,
      x: 70 + ((seed >>> (i * 5 + 2)) % (W - 140)),
      y: tier === 'far' ? 466 : tier === 'mid' ? 522 : 600,
      period,
      phase: (((seed >>> (i * 4 + 7)) % 1000) / 1000) * period,
      show: 3.0 + ((seed >>> (i * 2 + 1)) % 17) / 10 + heat * 1.8,
      tool: i > 2 && school === 'state' ? 'notebook' : tool,
      school,
      done: false,
    });
  }
  return out;
}

/** A watcher's current screen position, or null when it is behind the scenery. */
export function watcherState(w, t, offsets) {
  if (!w || w.done) return null;
  const cycle = (t + w.phase) % w.period;
  if (cycle >= w.show) return null;
  const raw = w.x - (offsets?.[w.tier] || 0);
  const x = ((raw % W) + W) % W;
  return { x, y: w.y, tier: w.tier, scale: w.tier === 'far' ? 0.78 : w.tier === 'mid' ? 1 : 1.16 };
}
const ROAD_MODES = new Set(['circuit', 'interceptor', 'rally']);

/** One pedestrian: feet, two animated legs, coat, head and a period hat. The
 *  walk cycle is cheap because there are six of them in every street. */
function pedestrian(g, x, y, street, t, i, dir) {
  const c = street.accent;
  const step = Math.sin(t * 5.5 + i * 1.7) * 3.4;
  const hip = y - 8;
  g.lineStyle(1, c, 0.55);
  g.lineBetween(x, hip, x - step, y);
  g.lineBetween(x, hip, x + step, y);
  g.lineBetween(x, hip - 1, x, y - 15);
  g.lineBetween(x - 2.5, y - 14, x, y - 8);
  g.lineBetween(x + 2.5, y - 14, x, y - 8);
  g.fillStyle(c, 0.45); g.fillCircle(x, y - 18, 2.6);
  g.lineStyle(1, c, 0.53);
  if (street.hat === 'top') { g.lineBetween(x - 3, y - 21, x + 3, y - 21); g.strokeRect(x - 2, y - 26, 4, 5); }
  else if (street.hat === 'tricorn') { g.lineBetween(x - 4, y - 21, x, y - 24); g.lineBetween(x, y - 24, x + 4, y - 21); }
  else if (street.hat === 'wig') { g.lineBetween(x - 3, y - 20, x - 4, y - 16); g.lineBetween(x + 3, y - 20, x + 4, y - 16); }
  else if (street.hat === 'fedora' || street.hat === 'boater') { g.lineBetween(x - 4, y - 21, x + 4, y - 21); g.lineBetween(x - 2.5, y - 21, x - 2.5, y - 24); g.lineBetween(x + 2.5, y - 21, x + 2.5, y - 24); }
  else if (street.hat === 'flatcap' || street.hat === 'cap') { g.lineBetween(x - 3.5, y - 20, x + 3, y - 21); }
  else if (street.hat === 'scarf' || street.hat === 'ushanka') { g.strokeCircle(x, y - 20, 3.4); }
  else if (street.hat === 'wide') { g.lineBetween(x - 5, y - 21, x + 5, y - 21); }
  else if (street.hat === 'hood') { g.strokeCircle(x, y - 19, 3.6); }
  // The walking direction is carried by the leading arm, not a flipped sprite.
  g.lineBetween(x, y - 14, x + dir * 4, y - 9 + step * 0.4);
}

/** One of the 72 cast people. The body reuses the pedestrian rig; the palette,
 *  hat and carried prop are the cube's contribution. Roles rotate through the
 *  nine rigs and looks through the eight weather rows, so a street never shows
 *  the same cross twice unless the deck itself repeats. */
function castPedestrian(g, x, y, p, t, i, dir) {
  pedestrian(g, x, y, { accent: p.palette, hat: p.hat }, t, i, dir);
  const c = p.palette;
  g.lineStyle(1, c, 0.42);
  switch (p.prop) {
    case 'crate': g.strokeRect(x + dir * 5, y - 12, 7, 6); break;
    case 'ledger': g.strokeRect(x + dir * 4, y - 14, 6, 8); g.lineBetween(x + dir * 5, y - 12, x + dir * 9, y - 12); break;
    case 'tray': g.lineBetween(x + dir * 5, y - 12, x + dir * 10, y - 12); g.strokeEllipse(x + dir * 9, y - 14, 5, 3); break;
    case 'telegram': g.strokeRect(x + dir * 5, y - 13, 6, 4); break;
    case 'lantern': g.lineBetween(x + dir * 5, y - 12, x + dir * 5, y - 17); g.strokeCircle(x + dir * 5, y - 19, 2); break;
    case 'catalogue': g.strokeRect(x + dir * 4, y - 14, 7, 9); break;
    case 'ticket': g.strokeRect(x + dir * 5, y - 12, 7, 4); break;
    case 'parcel': g.strokeRect(x + dir * 4, y - 13, 6, 5); break;
    case 'signpost': g.lineBetween(x + dir * 5, y - 12, x + dir * 5, y - 20); g.strokeRect(x + dir * 5, y - 22, 7, 4); break;
    default: break;
  }
}

/** A near-street prop from the 8 x 4 cube. Geometry is shared; the theme's
 *  palette and accent are the period. These sit below the HUD and above the
 *  static landmark, and are deliberately not collidable. */
function propMark(g, p, x, y) {
  const c = p.accent || p.palette;
  g.lineStyle(1, c, 0.4);
  switch (p.draw) {
    case 'crate':
      g.strokeRect(x - 7, y - 7, 14, 9);
      g.lineBetween(x - 7, y - 7, x + 7, y + 2);
      g.lineBetween(x + 7, y - 7, x - 7, y + 2);
      break;
    case 'barrel':
      g.strokeEllipse(x, y - 12, 9, 4); g.lineBetween(x - 4, y - 12, x - 5, y - 2);
      g.lineBetween(x + 4, y - 12, x + 5, y - 2); g.lineBetween(x - 4, y - 8, x + 4, y - 8);
      break;
    case 'lamp':
      g.lineBetween(x, y - 1, x, y - 16); g.lineBetween(x, y - 16, x + 5, y - 16);
      g.strokeCircle(x + 7, y - 15, 3);
      break;
    case 'sign':
      g.strokeRect(x - 8, y - 20, 16, 9); g.lineBetween(x, y - 11, x, y - 2);
      g.lineBetween(x - 5, y - 17, x + 5, y - 17); g.lineBetween(x - 5, y - 14, x + 2, y - 14);
      break;
    default: break;
  }
}

/** One vehicle. It rides the same baseline as the crowd and is deliberately a
 *  silhouette: a tram and a Lada must be distinguishable at 0.3 alpha. */
function vehicle(g, x, y, street, t, dir) {
  const c = street.accent;
  g.lineStyle(1, c, 0.53);
  const wheel = (wx, r) => { g.strokeCircle(wx, y - r, r); };
  switch (street.vehicle) {
    case 'barge':
    case 'galleon':
      g.beginPath(); g.moveTo(x - 34, y - 6); g.lineTo(x + 34, y - 6); g.lineTo(x + 24, y + 2); g.lineTo(x - 26, y + 2); g.closePath(); g.strokePath();
      g.lineBetween(x, y - 6, x, y - 44);
      g.lineBetween(x - 16, y - 34, x + 16, y - 34);
      g.lineBetween(x - 12, y - 34, x - 12, y - 8); g.lineBetween(x + 12, y - 34, x + 12, y - 8);
      if (street.vehicle === 'galleon') { g.lineBetween(x, y - 44, x + 18, y - 38); g.lineBetween(x - 10, y - 20, x + 10, y - 20); }
      break;
    case 'carriage':
    case 'fiacre':
    case 'dray':
      g.strokeRect(x - 18, y - 26, 34, 18);
      g.lineBetween(x - 18, y - 22, x - 34, y - 22);
      g.lineBetween(x - 34, y - 22, x - 38, y - 14);
      wheel(x - 14, 7); wheel(x + 10, 9);
      g.lineBetween(x + 16, y - 26, x + 28, y - 30);
      break;
    case 'tram':
      g.strokeRect(x - 40, y - 30, 80, 26);
      for (let i = -3; i <= 3; i++) g.strokeRect(x + i * 10 - 3, y - 26, 6, 10);
      g.lineBetween(x, y - 30, x, y - 40); g.lineBetween(x - 10, y - 40, x + 10, y - 40);
      wheel(x - 24, 5); wheel(x + 24, 5);
      break;
    case 'taxi':
    case 'beetle':
    case 'lada':
    case 'keicar':
      g.strokeRect(x - 22, y - 20, 42, 12);
      g.beginPath(); g.moveTo(x - 12, y - 20); g.lineTo(x - 8, y - 28); g.lineTo(x + 10, y - 28); g.lineTo(x + 16, y - 20); g.strokePath();
      wheel(x - 12, 5); wheel(x + 12, 5);
      if (street.vehicle === 'taxi') { g.strokeRect(x - 3, y - 32, 7, 4); }
      if (street.vehicle === 'beetle') { g.strokeEllipse(x, y - 20, 42, 20); }
      break;
    case 'truck':
      g.strokeRect(x - 26, y - 30, 52, 20);
      g.strokeRect(x - 34, y - 22, 12, 12);
      wheel(x - 20, 5); wheel(x + 18, 5);
      g.lineBetween(x - 26, y - 30, x - 20, y - 38); g.lineBetween(x + 20, y - 30, x + 26, y - 38);
      break;
    case 'rover':
      g.strokeRect(x - 20, y - 18, 40, 9);
      g.lineBetween(x - 16, y - 9, x - 16, y - 4); g.lineBetween(x + 14, y - 9, x + 14, y - 4);
      wheel(x - 16, 5); wheel(x + 14, 5);
      g.lineBetween(x + 4, y - 18, x + 4, y - 28); g.strokeEllipse(x + 10, y - 30, 12, 5);
      break;
    default:
      g.strokeRect(x - 16, y - 16, 34, 10); wheel(x - 10, 4); wheel(x + 10, 4);
      break;
  }
  // Motion ticks behind the vehicle; direction is speed, not a mirror.
  g.lineStyle(1, c, 0.28);
  g.lineBetween(x - dir * 48, y - 14, x - dir * 38, y - 14);
  g.lineBetween(x - dir * 52, y - 8, x - dir * 40, y - 8);
  // The driver's silhouette, so a parked-looking box still reads as occupied.
  g.fillStyle(c, 0.39); g.fillCircle(x - dir * 4, y - 30, 2.4);
}

/** The distant tier: two depth rows of era-specific silhouettes on the slow
 *  chart clock. The rows cycle through four skyline idioms, and each cluster's
 *  width, height and posting comes from the plan seed, so the width is a
 *  district rather than one building stamped seven times. Drawn live at 20 Hz
 *  because its whole job is to move at a different rate from the landmark row
 *  and the rail. */
export function drawStreetFar(g, street, scene, plan) {
  if (!g || !street) return;
  const mode = scene?.stage?.mode;
  if (mode === 'hive' || mode === 'lander') return;
  const p = plan || streetPlan(scene?.stage);
  const c = street.accent;
  const motifs = FAR_MOTIFS[street.kind] || FAR_MOTIFS.wharf;
  const off = scene?.streetOffsets?.far || 0;
  const t = scene?.t || 0;
  const period = 196;
  const shift = off % (period * 4);
  g.lineStyle(1, c, 0.1);
  g.lineBetween(20, 566, W - 20, 566);
  // The back depth row: quieter, smaller, and offset by half a block so it
  // never lines up with the near row. This is the second skyline the old tier
  // did not have.
  for (let i = -1; i < 8; i++) {
    const r = planRand(p, i, 7);
    const x = i * period - shift + (r % 46) + 24;
    const w = 48 + ((r >>> 11) % 38);
    const h = 42 + ((r >>> 5) % 70);
    if (x > W + 20 || x + w < -20) continue;
    skylineMotif(g, x, 552, w, h, motifs[(p.layout + i + 2) % 4], c, 0.065 + (i % 2) * 0.012, t);
  }
  // The near far row: four idioms cycling across the whole screen.
  for (let i = -1; i < 8; i++) {
    const r = planRand(p, i, 3);
    const x = i * period - shift;
    const w = 62 + ((r >>> 12) % 44);
    const h = 56 + ((r >>> 4) % 112);
    if (x > W + 20 || x + w < -20) continue;
    skylineMotif(g, x, 556, w, h, motifs[(p.layout + i * 3 + p.place) % 4], c, 0.11 + (i % 3) * 0.014, t);
  }
  if (p.water) {
    g.lineStyle(1, c, 0.18);
    for (let i = 0; i < 12; i++) {
      const y = 570 + i * 3;
      g.lineBetween(40 + (i % 3) * 17, y, W - 40 - (i % 4) * 11, y);
    }
    // A far water tower and two cranes: the waterfront is visible from the
    // skyline tier even before the landmark row resolves. Their postings come
    // from the plan, so two sessions do not put the same crane at the same x.
    const wr = planRand(p, 2, 11);
    const wx = 120 + (wr % 760) - (off % 520);
    g.lineStyle(1, c, 0.17);
    g.strokeRect(wx, 492, 34, 26);
    g.lineBetween(wx + 4, 492, wx + 14, 480); g.lineBetween(wx + 30, 492, wx + 22, 480);
    for (const [k, cx] of [[0, 690], [1, 930]]) {
      const x = cx + ((planRand(p, k, 17) >>> 8) % 240) - (off % 440);
      g.lineBetween(x, 556, x, 468);
      g.lineBetween(x, 468, x + 58, 468);
      g.lineBetween(x + 58, 468, x + 58, 500);
    }
  }
  if (street.kind === 'fair') {
    const wr = planRand(p, 5, 23);
    const wx = 180 + (wr % 760) - (off % 900);
    const r = 34 + p.depth * 6;
    g.lineStyle(1, c, 0.2);
    g.strokeCircle(wx, 474, r);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      g.lineBetween(wx, 474, wx + Math.cos(a) * r, 474 + Math.sin(a) * r);
    }
    g.lineBetween(wx, 474 + r, wx - r * 0.55, 556);
    g.lineBetween(wx, 474 + r, wx + r * 0.55, 556);
  }
}

/** The near tier's prop vocabulary. Each era gets four period props, and the
 *  plan mixes them across the width instead of repeating one lamp. */
const NEAR_PROPS = {
  canal: ['bollard', 'crate', 'bike', 'planter'],
  coffee: ['lamp', 'bench', 'postbox', 'planter'],
  bourse: ['lamp', 'bollard', 'bench', 'sign'],
  ring: ['lamp', 'bench', 'planter', 'sign'],
  tenement: ['lamp', 'hydrant', 'bike', 'crate'],
  skyscraper: ['lamp', 'hydrant', 'postbox', 'bench'],
  bath: ['lamp', 'planter', 'bench', 'bollard'],
  moon: ['antenna', 'crate', 'flag', 'bollard'],
  neon: ['sign', 'lamp', 'bike', 'vending'],
  plaza: ['planter', 'bench', 'lamp', 'bollard'],
  kiosk: ['crate', 'sign', 'bench', 'lamp'],
  glass: ['lamp', 'bench', 'planter', 'sign'],
  containers: ['crate', 'barrel', 'bollard', 'cranehook'],
  harbour: ['bollard', 'barrel', 'crate', 'mast'],
  wharf: ['crate', 'barrel', 'bollard', 'rope'],
  fair: ['lamp', 'bench', 'planter', 'sign'],
};

function drawNearProp(g, x, y, prop, c, t) {
  g.lineStyle(1, c, 0.28);
  switch (prop) {
    case 'lamp':
      g.lineBetween(x, y - 8, x, y + 12);
      g.lineBetween(x, y - 8, x, y - 44);
      g.lineBetween(x, y - 44, x + 13, y - 44);
      g.fillStyle(COL.amber, 0.5).fillCircle(x + 14, y - 44, 2.2);
      break;
    case 'bollard':
      g.lineBetween(x, y - 8, x, y + 12);
      g.fillStyle(c, 0.2).fillRect(x - 2, y - 10, 5, 3);
      break;
    case 'crate':
      g.strokeRect(x - 8, y - 15, 16, 15);
      g.lineBetween(x - 8, y - 15, x + 8, y);
      g.lineBetween(x + 8, y - 15, x - 8, y);
      break;
    case 'planter':
      g.strokeRect(x - 7, y - 9, 15, 9);
      g.lineBetween(x, y - 9, x, y - 23);
      g.lineBetween(x, y - 18, x - 6, y - 24);
      g.lineBetween(x, y - 16, x + 6, y - 22);
      break;
    case 'sign':
      g.lineBetween(x, y - 8, x, y + 12);
      g.strokeRect(x - 8, y - 32, 17, 15);
      g.lineBetween(x - 4, y - 27, x + 5, y - 27);
      g.lineBetween(x - 4, y - 23, x + 3, y - 23);
      break;
    case 'barrel':
      g.strokeEllipse(x, y - 13, 12, 6);
      g.lineBetween(x - 6, y - 13, x - 6, y);
      g.lineBetween(x + 6, y - 13, x + 6, y);
      g.lineBetween(x - 6, y - 8, x + 6, y - 8);
      break;
    case 'bike':
      g.strokeCircle(x - 8, y - 4, 5);
      g.strokeCircle(x + 8, y - 4, 5);
      g.lineBetween(x - 8, y - 4, x, y - 14);
      g.lineBetween(x, y - 14, x + 8, y - 4);
      g.lineBetween(x - 8, y - 4, x + 2, y - 4);
      g.lineBetween(x + 2, y - 4, x, y - 14);
      break;
    case 'postbox':
      g.strokeRect(x - 7, y - 22, 14, 22);
      g.beginPath(); g.arc(x, y - 22, 7, Math.PI, 0); g.strokePath();
      g.lineBetween(x - 4, y - 15, x + 4, y - 15);
      break;
    case 'hydrant':
      g.strokeRect(x - 4, y - 13, 8, 13);
      g.lineBetween(x - 7, y - 9, x + 7, y - 9);
      g.fillStyle(c, 0.24).fillCircle(x, y - 14, 2.5);
      break;
    case 'bench':
      g.strokeRect(x - 14, y - 10, 28, 3);
      g.lineBetween(x - 14, y - 14, x - 14, y - 5);
      g.lineBetween(x + 14, y - 14, x + 14, y - 5);
      g.lineBetween(x - 11, y - 7, x - 11, y);
      g.lineBetween(x + 11, y - 7, x + 11, y);
      break;
    case 'antenna':
      g.lineBetween(x, y - 8, x, y - 34);
      g.strokeEllipse(x + 4, y - 34, 10, 5);
      g.lineBetween(x, y - 26, x + 8, y - 30);
      break;
    case 'vending':
      g.strokeRect(x - 9, y - 26, 18, 26);
      g.strokeRect(x - 5, y - 22, 9, 12);
      g.lineBetween(x - 5, y - 7, x + 3, y - 7);
      break;
    case 'mast':
      g.lineBetween(x, y - 8, x, y - 40);
      g.lineBetween(x - 9, y - 28, x + 9, y - 28);
      g.lineBetween(x, y - 40, x + 10, y - 30);
      break;
    case 'rope':
      for (let i = 0; i < 3; i++) g.strokeEllipse(x, y - 3 - i * 3, 12 - i * 2, 5);
      break;
    case 'cranehook':
      g.lineBetween(x, y - 40, x, y - 18);
      g.lineBetween(x, y - 18, x + 5, y - 13);
      g.lineBetween(x + 5, y - 13, x, y - 8);
      g.strokeRect(x - 9, y - 7, 18, 7);
      break;
    case 'flag':
      g.lineBetween(x, y - 8, x, y - 34);
      g.fillStyle(c, 0.18).fillTriangle(x, y - 34, x + 14, y - 29, x, y - 24);
      break;
    default:
      g.lineBetween(x, y - 8, x, y + 12);
      break;
  }
}

/** The near tier: rail, era props and the water edge. The plan chooses four
 *  props per era and the seed mixes them across the width, so the rail is a
 *  street rather than a repeated lamp. It moves on the same chart tick as the
 *  other tiers, at a larger pixels-per-tick. */
export function drawStreetNear(g, street, scene) {
  if (!g || !street) return;
  const mode = scene?.stage?.mode;
  if (mode === 'hive' || mode === 'lander') return;
  const p = streetPlan(scene?.stage);
  const c = street.accent;
  const off = (scene?.streetOffsets?.near || 0) * 1.18;
  const t = scene?.t || 0;
  const y = 626;
  g.lineStyle(1, c, 0.3);
  g.lineBetween(24, y, W - 24, y);
  g.lineStyle(1, c, 0.2);
  g.lineBetween(24, y + 11, W - 24, y + 11);
  const props = NEAR_PROPS[street.kind] || NEAR_PROPS.wharf;
  const period = 132;
  for (let i = -1; i < 11; i++) {
    const x = i * period - (off % period);
    if (x < 16 || x > W - 16) continue;
    const r = planRand(p, i, 29);
    const prop = props[(p.layout + i * 5 + p.place + (r % 3)) % props.length];
    // Every fourth slot is a lamp whatever the era, so the rail still reads as
    // a lit street even when the props are crates and bicycles.
    drawNearProp(g, x, y, (i + p.layout) % 4 === 0 ? 'lamp' : prop, c, t);
  }
  if (p.water) {
    g.lineStyle(1, c, 0.16);
    for (let i = 0; i < 10; i++) {
      const x = i * 146 - (off % 146);
      g.lineBetween(x, y + 18, x + 84, y + 18);
    }
    // The water's own glints, on their own offset so the edge is not a ruled
    // line. They are the cheapest possible proof that this is a waterfront.
    g.lineStyle(1, c, 0.11);
    for (let i = 0; i < 14; i++) {
      const x = (i * 97 - (off * 0.6)) % (W + 80) - 40;
      g.lineBetween(x, y + 24 + (i % 3) * 4, x + 16 + (i % 4) * 7, y + 24 + (i % 3) * 4);
    }
  }
}

const SCHOOL_TINT = { market: '#60e0a0', credit: '#ffd27a', state: '#8fb8ff', commons: '#c8a6ff' };

/** A lookout peeks over a sill or rail: head, hat, shoulders, one period tool.
 *  Deliberately low-alpha and small, so it reads as part of the scenery until
 *  the player learns to look for it. */
export function drawStreetWatchers(g, street, scene, watchers, offsets) {
  if (!g || !watchers) return;
  const t = scene?.t || 0;
  const c = street.accent;
  for (const w of watchers) {
    const st = watcherState(w, t, offsets);
    if (!st) continue;
    const tint = SCHOOL_TINT[w.school] || c;
    const x = st.x, y = st.y, s = st.scale;
    g.fillStyle(0x05070a, 0.55).fillRect(x - 12 * s, y - 16 * s, 24 * s, 18 * s);
    g.lineStyle(1.2 * s, tint, 0.52);
    // Shoulders and head, then the hat that belongs to the era.
    g.beginPath();
    g.moveTo(x - 10 * s, y); g.lineTo(x - 7 * s, y - 8 * s);
    g.lineTo(x + 7 * s, y - 8 * s); g.lineTo(x + 10 * s, y);
    g.strokePath();
    g.strokeCircle(x, y - 13 * s, 3.6 * s);
    if (street.hat === 'tricorn') { g.lineBetween(x - 6 * s, y - 16 * s, x, y - 20 * s); g.lineBetween(x, y - 20 * s, x + 6 * s, y - 16 * s); }
    else if (street.hat === 'top') { g.lineBetween(x - 4 * s, y - 16 * s, x + 4 * s, y - 16 * s); g.strokeRect(x - 2 * s, y - 21 * s, 4 * s, 5 * s); }
    else if (street.hat === 'fedora' || street.hat === 'boater') { g.lineBetween(x - 5 * s, y - 16 * s, x + 5 * s, y - 16 * s); g.lineBetween(x - 3 * s, y - 16 * s, x - 3 * s, y - 19 * s); g.lineBetween(x + 3 * s, y - 16 * s, x + 3 * s, y - 19 * s); }
    else if (street.hat === 'flatcap' || street.hat === 'cap') g.lineBetween(x - 4 * s, y - 16 * s, x + 4 * s, y - 17 * s);
    else if (street.hat === 'wide') g.lineBetween(x - 6 * s, y - 16 * s, x + 6 * s, y - 16 * s);
    // The tool is the period tell: a spyglass on the harbour, a ledger at the
    // bourse, a camera at the fair, a clipboard in the kiosk rows.
    g.lineStyle(1, tint, 0.4);
    if (w.tool === 'spyglass') { g.lineBetween(x + 6 * s, y - 12 * s, x + 18 * s, y - 16 * s); g.strokeCircle(x + 7 * s, y - 12 * s, 2 * s); }
    else if (w.tool === 'camera') { g.strokeRect(x + 6 * s, y - 15 * s, 8 * s, 6 * s); g.fillCircle(x + 9 * s, y - 12 * s, 1.5 * s); }
    else if (w.tool === 'newspaper' || w.tool === 'ledger' || w.tool === 'manifest' || w.tool === 'clipboard') g.strokeRect(x + 6 * s, y - 13 * s, 9 * s, 11 * s);
    else if (w.tool === 'phone' || w.tool === 'tablet') g.strokeRect(x + 7 * s, y - 14 * s, 5 * s, 9 * s);
    else if (w.tool === 'umbrella') { g.lineBetween(x + 7 * s, y - 10 * s, x + 7 * s, y - 24 * s); g.beginPath(); g.moveTo(x + 1 * s, y - 24 * s); g.lineTo(x + 7 * s, y - 28 * s); g.lineTo(x + 13 * s, y - 24 * s); g.strokePath(); }
    else if (w.tool === 'antenna') { g.lineBetween(x + 7 * s, y - 10 * s, x + 7 * s, y - 24 * s); g.strokeCircle(x + 7 * s, y - 26 * s, 3 * s); }
    else g.lineBetween(x + 6 * s, y - 8 * s, x + 12 * s, y - 14 * s);
    // A single amber glint is the only invitation; the silhouette stays quiet.
    g.fillStyle(COL.amber, 0.55).fillCircle(x + 1.6 * s, y - 13.4 * s, 0.9 * s);
  }
}

/** The mid-tier district fill. Secondary structures sit at the two edges and
 *  behind the central landmark, so one screen is a city block rather than one
 *  postcard. The motifs are the era's own skyline idioms, drawn at a higher
 *  alpha than the far tier and a lower one than the landmark. */
function drawDistrict(g, street, plan, c) {
  const motifs = FAR_MOTIFS[street.kind] || FAR_MOTIFS.wharf;
  for (let i = 0; i < 4; i++) {
    const r = planRand(plan, i, 41);
    const right = i % 2 === 1;
    const x = right ? W - 190 + (r % 150) : 24 + (r % 210);
    const w = 52 + ((r >>> 9) % 54);
    const h = 54 + ((r >>> 4) % 112);
    skylineMotif(g, x, BASE, w, h, motifs[(plan.layout + i * 2 + 1) % 4], c, 0.14 + (i % 2) * 0.03, 0);
  }
  // A low service row, a hand's width above the landmark line. It gives the
  // edges something to do without competing with the main silhouette.
  g.lineStyle(1, c, 0.1);
  for (let i = 0; i < 8; i++) {
    const x = 40 + i * 152 + (planRand(plan, i, 43) % 28);
    const h = 18 + (planRand(plan, i, 47) % 22);
    g.strokeRect(x, BASE - h - 18, 58, h);
    g.lineBetween(x + 6, BASE - h - 10, x + 52, BASE - h - 10);
  }
  if (WATER_KINDS.has(street.kind)) {
    // A bridge with two piers: the waterfront reads as connected, not a row
    // of unrelated facades.
    const bx = 190 + (planRand(plan, 9, 53) % 620);
    g.lineStyle(1, c, 0.18);
    g.lineBetween(bx, BASE - 20, bx + 120, BASE - 20);
    g.lineBetween(bx + 8, BASE - 20, bx + 8, BASE);
    g.lineBetween(bx + 112, BASE - 20, bx + 112, BASE);
    g.lineBetween(bx + 8, BASE - 20, bx + 30, BASE - 38);
    g.lineBetween(bx + 112, BASE - 20, bx + 90, BASE - 38);
    g.lineBetween(bx + 30, BASE - 38, bx + 90, BASE - 38);
  }
}

/** Static period scenery: one landmark per era, plus a street line. Landmarks
 *  are deliberately low (440–592) so they never compete with the tape. */
export function drawStreetStatic(g, street, scene, variant = null) {
  if (!g || !street) return;
  const mode = scene?.stage?.mode;
  if (mode === 'hive') return; // the hive is underground and empty
  const c = street.accent;
  const plan = streetPlanForVariant(
    variant == null ? streetPlan(scene?.stage).variant : variant,
    scene?.stage?.baseId,
  );
  if (mode === 'lander') {
    // Mission control: consoles, a dish, and the room the landing is called from.
    g.lineStyle(1, c, 0.35);
    g.lineBetween(60, BASE, W - 60, BASE);
    const consoles = 7 + (plan.layout % 3);
    for (let i = 0; i < consoles; i++) {
      const x = 90 + i * (1100 / Math.max(1, consoles - 1)), h = 22 + ((i + plan.layout) % 3) * 6;
      g.strokeRect(x, BASE - h - 10, 64, h);
      g.strokeRect(x + 10, BASE - h - 16, 20, 6);
      g.lineBetween(x + 36, BASE - h - 10, x + 56, BASE - h - 10);
    }
    const dishX = plan.place < 2 ? W - 130 - plan.place * 90 : 130 + plan.place * 60;
    g.strokeEllipse(dishX, BASE - 54, 46, 18);
    g.lineBetween(dishX, BASE - 54, dishX, BASE - 12);
    g.lineBetween(dishX - 21, BASE - 50, dishX - 40, BASE - 70);
    return;
  }
  g.save();
  // The landmark itself is posted differently by every plan: five horizontal
  // postings, four depths and sixteen internal rhythms. The old ±36 px nudge
  // kept the same postcard centred in every session.
  g.translateCanvas(((plan.layout % 5) - 2) * 54 + (plan.place - 1.5) * 18, 0);
  drawDistrict(g, street, plan, c);
  switch (street.kind) {
    case 'canal':
      for (let i = 0; i < 7; i++) {
        const w = 52, x = 82 + i * 76, h = 78 + ((i * 37) % 44), top = BASE - h;
        g.lineStyle(1, c, 0.35); g.strokeRect(x, top, w, h);
        g.beginPath(); g.moveTo(x, top); g.lineTo(x + w / 2, top - 15); g.lineTo(x + w, top); g.strokePath();
        g.lineStyle(1, c, 0.21);
        for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) g.strokeRect(x + 8 + j * 15, top + 13 + k * 25, 7, 11);
        g.lineBetween(x + w - 6, top + 5, x + w + 11, top + 5);
        g.lineBetween(x + w + 9, top + 5, x + w + 9, top + 16);
      }
      g.lineStyle(1, c, 0.28); g.lineBetween(60, BASE - 5, W - 60, BASE - 5);
      for (let i = 0; i < 10; i++) g.lineBetween(120 + i * 106, BASE - 2, 150 + i * 106, BASE - 2);
      break;
    case 'coffee':
      g.lineStyle(1, c, 0.39);
      g.strokeRect(380, BASE - 84, 300, 84);
      g.beginPath(); g.moveTo(372, BASE - 84); g.lineTo(530, BASE - 112); g.lineTo(688, BASE - 84); g.strokePath();
      for (let i = 0; i < 4; i++) g.strokeRect(398 + i * 68, BASE - 68, 40, 26);
      g.lineBetween(390, BASE - 36, 670, BASE - 36);
      for (let i = 0; i < 4; i++) g.strokeRect(406 + i * 68, BASE - 28, 24, 28);
      g.lineBetween(690, BASE - 74, 730, BASE - 74); g.lineBetween(704, BASE - 74, 704, BASE - 56);
      g.strokeRect(694, BASE - 54, 20, 12);
      // Coffee-house lanterns.
      g.strokeRect(370, BASE - 78, 8, 14); g.strokeRect(682, BASE - 78, 8, 14);
      break;
    case 'bourse':
      g.lineStyle(1, c, 0.39);
      g.strokeRect(300, BASE - 78, 680, 78);
      g.beginPath(); g.moveTo(280, BASE - 78); g.lineTo(640, BASE - 128); g.lineTo(1000, BASE - 78); g.strokePath();
      g.lineBetween(280, BASE - 78, 1000, BASE - 78);
      for (let i = 0; i < 9; i++) g.lineBetween(340 + i * 70, BASE - 78, 340 + i * 70, BASE - 18);
      g.lineBetween(240, BASE - 12, 1040, BASE - 12);
      g.lineBetween(240, BASE - 5, 1040, BASE - 5);
      // The courtyard railing.
      for (let i = 0; i < 26; i++) g.lineBetween(250 + i * 31, BASE - 18, 250 + i * 31, BASE - 12);
      break;
    case 'ring':
      g.lineStyle(1, c, 0.35);
      g.strokeRect(100, BASE - 92, 1080, 92);
      for (let i = 0; i < 14; i++) {
        for (let k = 0; k < 3; k++) {
          const x = 130 + i * 76, y = BASE - 84 + k * 26;
          g.strokeRect(x, y, 42, 17);
          g.strokeEllipse(x + 21, y + 8, 42, 17);
        }
      }
      g.lineBetween(100, BASE - 64, 1180, BASE - 64); g.lineBetween(100, BASE - 38, 1180, BASE - 38);
      g.strokeEllipse(640, BASE - 118, 88, 46);
      g.lineBetween(640, BASE - 140, 640, BASE - 120);
      g.lineBetween(560, BASE - 92, 720, BASE - 92);
      break;
    case 'tenement':
      g.lineStyle(1, c, 0.35);
      for (let i = 0; i < 4; i++) {
        const x = 84 + i * 288, h = 104 + (i % 2) * 26;
        g.strokeRect(x, BASE - h, 208, h);
        for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) g.strokeRect(x + 18 + q * 62, BASE - h + 12 + r * 23, 26, 13);
        // Fire escape: landings and a zigzag stair.
        g.lineBetween(x + 118, BASE - h + 8, x + 118, BASE - 10);
        for (let r = 0; r < 3; r++) {
          g.lineBetween(x + 100, BASE - h + 44 + r * 30, x + 166, BASE - h + 44 + r * 30);
          g.lineBetween(x + 100, BASE - h + 44 + r * 30, x + 166, BASE - h + 58 + r * 30);
        }
        g.lineBetween(x + 20, BASE - h, x + 20, BASE - h - 18);
        g.lineBetween(x + 28, BASE - h, x + 28, BASE - h - 26);
        // Laundry line between blocks.
        g.lineStyle(1, c, 0.18); g.lineBetween(x + 208, BASE - 64, x + 288, BASE - 60);
      }
      break;
    case 'skyscraper':
      g.lineStyle(1, c, 0.39);
      for (const [x, w, h] of [[160, 120, 150], [350, 150, 210], [600, 110, 168], [800, 180, 120]]) {
        g.strokeRect(x, BASE - h, w, h);
        g.strokeRect(x + w * 0.18, BASE - h - 24, w * 0.64, 24);
        g.strokeRect(x + w * 0.34, BASE - h - 52, w * 0.32, 28);
        for (let r = 0; r < Math.floor(h / 18); r++) g.lineBetween(x + 6, BASE - h + 12 + r * 18, x + w - 6, BASE - h + 12 + r * 18);
        for (let q = 1; q < 6; q++) g.lineBetween(x + (w / 6) * q, BASE - h, x + (w / 6) * q, BASE);
      }
      g.lineBetween(455, BASE - 262, 455, BASE - 286);
      break;
    case 'bath':
      g.lineStyle(1, c, 0.39);
      g.strokeRect(220, BASE - 66, 840, 66);
      for (let i = 0; i < 8; i++) { g.strokeEllipse(290 + i * 100, BASE - 66, 52, 34); g.lineBetween(290 + i * 100, BASE - 66, 290 + i * 100, BASE); }
      g.strokeEllipse(640, BASE - 118, 190, 88);
      g.strokeEllipse(640, BASE - 112, 250, 56);
      g.lineBetween(640, BASE - 158, 640, BASE - 174);
      // Steam.
      g.lineStyle(1, c, 0.21);
      for (let i = 0; i < 5; i++) g.strokeCircle(500 + i * 70, BASE - 150 - Math.sin((scene?.t || 0) * 0.4 + i) * 8, 16 + i * 3);
      break;
    case 'neon':
      g.lineStyle(1, c, 0.42);
      for (let i = 0; i < 10; i++) {
        const x = 80 + i * 112, h = 54 + ((i * 53) % 90);
        g.strokeRect(x, BASE - h, 66, h);
        for (let k = 0; k < Math.floor(h / 16); k++) g.strokeRect(x + 8, BASE - h + 8 + k * 16, 10, 7);
        g.lineBetween(x + 48, BASE - h + 6, x + 48, BASE - h + 40);
        g.strokeRect(x + 42, BASE - h + 8, 12, 32);
      }
      // A curved tower and antenna in the back.
      g.beginPath(); g.moveTo(520, BASE); g.lineTo(520, BASE - 150); g.lineTo(700, BASE - 190); g.lineTo(700, BASE); g.strokePath();
      g.lineBetween(700, BASE - 190, 700, BASE - 220);
      break;
    case 'plaza':
      g.lineStyle(1, c, 0.39);
      g.strokeRect(120, BASE - 96, 500, 96);
      for (let i = 0; i < 7; i++) { g.strokeEllipse(160 + i * 68, BASE - 50, 42, 62); g.lineBetween(160 + i * 68, BASE - 50, 160 + i * 68, BASE); }
      g.lineBetween(120, BASE - 96, 620, BASE - 96);
      // The cathedral towers.
      for (const x of [790, 940]) {
        g.strokeRect(x, BASE - 152, 82, 152);
        g.beginPath(); g.moveTo(x, BASE - 152); g.lineTo(x + 41, BASE - 196); g.lineTo(x + 82, BASE - 152); g.strokePath();
        g.strokeCircle(x + 41, BASE - 104, 18);
      }
      g.lineBetween(872, BASE - 120, 872, BASE - 160);
      g.strokeRect(850, BASE - 60, 44, 60);
      // The bandstand.
      g.strokeEllipse(660, BASE - 20, 90, 26); g.lineBetween(615, BASE - 20, 705, BASE - 20);
      break;
    case 'kiosk':
      g.lineStyle(1, c, 0.39);
      g.strokeRect(110, BASE - 108, 420, 108); g.strokeRect(750, BASE - 126, 420, 126);
      for (let i = 0; i < 4; i++) {
        g.strokeRect(140 + i * 94, BASE - 96, 62, 44);
        g.strokeRect(780 + i * 94, BASE - 112, 62, 44);
      }
      for (let i = 0; i < 3; i++) {
        g.strokeRect(190 + i * 310, BASE - 26, 44, 26);
        g.lineBetween(190 + i * 310, BASE - 34, 234 + i * 310, BASE - 34);
        g.strokeRect(196 + i * 310, BASE - 32, 32, 6);
      }
      g.lineBetween(80, BASE - 138, W - 80, BASE - 146);
      for (let i = 0; i < 7; i++) g.lineBetween(120 + i * 160, BASE - 140, 120 + i * 160, BASE - 126);
      break;
    case 'glass':
      g.lineStyle(1, c, 0.39);
      for (const [x, w, h] of [[140, 160, 186], [370, 130, 240], [560, 190, 150], [830, 140, 210]]) {
        g.strokeRect(x, BASE - h, w, h);
        for (let k = 0; k <= w; k += 26) g.lineBetween(x + k, BASE - h, x + k, BASE);
        for (let k = 0; k <= h; k += 24) g.lineBetween(x, BASE - h + k, x + w, BASE - h + k);
        g.lineBetween(x, BASE - h, x + w, BASE);
        g.lineBetween(x, BASE, x + w, BASE - h);
      }
      break;
    case 'containers':
      g.lineStyle(1, c, 0.42);
      for (const [x, w, h] of [[110, 190, 170], [780, 200, 140], [1010, 120, 190]]) g.strokeRect(x, BASE - h, w, h);
      // Gantry crane.
      g.lineBetween(300, BASE, 300, BASE - 170); g.lineBetween(650, BASE, 650, BASE - 170);
      g.lineBetween(280, BASE - 170, 670, BASE - 170); g.lineBetween(280, BASE - 170, 300, BASE - 150); g.lineBetween(670, BASE - 170, 650, BASE - 150);
      g.lineBetween(520, BASE - 170, 520, BASE - 126); g.strokeRect(500, BASE - 128, 44, 20);
      // Container stacks.
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
        g.strokeRect(350 + i * 62, BASE - 26 - j * 24, 56, 20);
        for (let q = 1; q < 6; q++) g.lineBetween(350 + i * 62 + q * 9, BASE - 26 - j * 24, 350 + i * 62 + q * 9, BASE - 6 - j * 24);
      }
      g.strokeRect(150, BASE - 60, 110, 60);
      break;
    case 'moon':
      g.lineStyle(1, c, 0.39);
      g.lineBetween(60, BASE, W - 60, BASE);
      // The lunar module: descent stage, legs, ascent stage, antenna.
      g.strokeRect(560, BASE - 74, 110, 46);
      g.beginPath(); g.moveTo(580, BASE - 74); g.lineTo(600, BASE - 104); g.lineTo(650, BASE - 104); g.lineTo(668, BASE - 74); g.strokePath();
      g.lineBetween(570, BASE - 28, 520, BASE); g.lineBetween(660, BASE - 28, 710, BASE);
      g.lineBetween(520, BASE, 470, BASE); g.lineBetween(710, BASE, 760, BASE);
      g.lineBetween(600, BASE - 104, 590, BASE - 124); g.lineBetween(590, BASE - 124, 620, BASE - 124);
      g.strokeEllipse(600, BASE - 130, 26, 10);
      g.lineBetween(470, BASE - 30, 470, BASE - 88); g.lineBetween(470, BASE - 88, 510, BASE - 88);
      for (let i = 0; i < 12; i++) g.fillStyle(c, 0.27), g.fillCircle(100 + i * 90, BASE + 3, 1.5);
      // The flag and the rover tracks.
      g.lineBetween(760, BASE, 760, BASE - 52); g.strokeRect(760, BASE - 52, 26, 16);
      g.lineStyle(1, c, 0.21); g.lineBetween(200, BASE + 4, 380, BASE + 4);
      break;
    case 'harbour':
      g.lineStyle(1, c, 0.39);
      g.lineBetween(60, BASE - 8, W - 60, BASE - 8);
      g.strokeRect(120, BASE - 118, 56, 110);
      g.beginPath(); g.moveTo(114, BASE - 118); g.lineTo(148, BASE - 138); g.lineTo(182, BASE - 118); g.strokePath();
      g.strokeRect(176, BASE - 76, 300, 68);
      for (let i = 0; i < 5; i++) g.strokeRect(190 + i * 56, BASE - 66, 36, 24);
      // Masts and rigging of two ships.
      for (const x of [700, 880]) {
        g.lineBetween(x, BASE - 8, x, BASE - 150);
        g.lineBetween(x - 44, BASE - 96, x + 44, BASE - 96);
        g.lineBetween(x, BASE - 150, x + 50, BASE - 112); g.lineBetween(x, BASE - 150, x - 50, BASE - 112);
        g.lineBetween(x - 44, BASE - 96, x - 60, BASE - 8); g.lineBetween(x + 44, BASE - 96, x + 60, BASE - 8);
      }
      for (let i = 0; i < 9; i++) g.lineBetween(100 + i * 120, BASE, 130 + i * 120, BASE);
      break;
    case 'wharf':
      g.lineStyle(1, c, 0.39);
      g.lineBetween(60, BASE - 6, W - 60, BASE - 6);
      for (let i = 0; i < 5; i++) {
        const x = 90 + i * 230, h = 76 + (i % 2) * 28;
        g.strokeRect(x, BASE - h, 180, h);
        g.beginPath(); g.moveTo(x, BASE - h); g.lineTo(x + 92, BASE - h - 26); g.lineTo(x + 180, BASE - h); g.strokePath();
        for (let k = 0; k < 3; k++) g.strokeRect(x + 18 + k * 54, BASE - h + 18, 30, 26);
        g.lineBetween(x + 20, BASE - h + 58, x + 160, BASE - h + 58);
      }
      // Wharf piles and the moored mast.
      for (let i = 0; i < 10; i++) g.lineBetween(80 + i * 116, BASE - 6, 80 + i * 116, BASE + 6);
      g.lineBetween(900, BASE - 6, 900, BASE - 130); g.lineBetween(860, BASE - 96, 980, BASE - 96);
      break;
    case 'fair': {
      // The White City, one hundred and twenty-eight ways: the wheel moves through four
      // postings and three radii, the pavilion takes the opposite bank, the
      // lagoon gains or loses its boats, and the warehouse row changes depth.
      g.lineStyle(1, c, 0.42);
      const wheelX = 190 + plan.place * 235;
      const wheelY = BASE - 92;
      const wheelR = 62 + plan.depth * 13 + (plan.layout % 3) * 5;
      g.strokeCircle(wheelX, wheelY, wheelR);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        g.lineBetween(wheelX, wheelY, wheelX + Math.cos(a) * wheelR, wheelY + Math.sin(a) * wheelR);
        g.strokeRect(wheelX + Math.cos(a) * (wheelR - 4) - 5, wheelY + Math.sin(a) * (wheelR - 4) - 4, 10, 8);
      }
      g.lineBetween(wheelX, wheelY + wheelR, wheelX - wheelR * 0.45, BASE);
      g.lineBetween(wheelX, wheelY + wheelR, wheelX + wheelR * 0.45, BASE);
      const pavX = wheelX < 640 ? 760 : 210;
      const pavW = 330 + plan.layout * 10;
      g.strokeRect(pavX, BASE - 58, pavW, 58);
      g.strokeEllipse(pavX + pavW / 2, BASE - 58, pavW * 0.62, 86);
      g.lineBetween(pavX + pavW / 2, BASE - 101, pavX + pavW / 2, BASE - 122);
      const cols = 4 + (plan.place % 2);
      for (let i = 0; i < cols; i++) {
        const cxp = pavX + 26 + i * ((pavW - 52) / Math.max(1, cols - 1));
        g.lineBetween(cxp, BASE - 58, cxp, BASE);
        g.strokeEllipse(cxp, BASE - 58, 34, 22);
      }
      // The lagoon and the gondolas that make the fair a waterfront, not a
      // pavilion on a lawn.
      g.lineStyle(1, c, 0.28);
      g.lineBetween(50, BASE - 5, W - 50, BASE - 5);
      const boats = 2 + (plan.depth ? 2 : 0);
      for (let i = 0; i < boats; i++) {
        const bx = 90 + i * 270 + (plan.layout % 3) * 16;
        g.beginPath(); g.moveTo(bx, BASE - 8); g.lineTo(bx + 42, BASE - 8); g.lineTo(bx + 34, BASE - 1); g.lineTo(bx + 8, BASE - 1); g.strokePath();
        g.lineBetween(bx + 18, BASE - 8, bx + 18, BASE - 28);
        g.lineBetween(bx + 18, BASE - 28, bx + 31, BASE - 19);
      }
      for (let i = 0; i < 5; i++) { g.lineBetween(620 + i * 90, BASE - 108, 620 + i * 90, BASE - 124); g.fillStyle(c, 0.45); g.fillTriangle(620 + i * 90, BASE - 124, 636 + i * 90, BASE - 120, 620 + i * 90, BASE - 116); }
      break;
    }
    default: break;
  }
  g.restore();
  g.lineStyle(1, c, 0.18);
  g.lineBetween(50, BASE + 2, W - 50, BASE + 2);
}

/** Moving life: pedestrians on a walk cycle and one period vehicle. The venue
 *  changes with the grammar, not only the era: a road crowd stands behind a
 *  barrier, Sea Patrol gets harbour traffic, the lander gets shirt-sleeve
 *  controllers, and the hive stays empty. */
export function drawStreetLife(g, street, scene) {
  if (!g || !street) return;
  const mode = scene?.stage?.mode;
  if (mode === 'hive') return;
  const t = scene?.t || 0;
  const c = street.accent;
  if (mode === 'lander') {
    // The room: console lights, a clock, two controllers walking the floor.
    for (let i = 0; i < 9; i++) {
      g.fillStyle(i % 3 ? c : COL.green, 0.34);
      g.fillCircle(132 + i * 118 + (i % 2) * 18, BASE - 26 - (i % 3) * 6, 1.4);
    }
    g.lineStyle(1, c, 0.53);
    g.strokeCircle(W - 210, BASE - 52, 15);
    g.lineBetween(W - 210, BASE - 52, W - 210 + Math.cos(t * 0.5) * 11, BASE - 52 + Math.sin(t * 0.5) * 11);
    pedestrian(g, 360 + Math.sin(t * 0.2) * 40, BASE - 12, street, t, 1, 1);
    pedestrian(g, 980 + Math.sin(t * 0.17 + 2) * 44, BASE - 12, street, t, 2, -1);
    return;
  }
  if (mode === 'seapatrol') {
    // Harbour traffic: two hulls working the water line, with wakes.
    g.lineStyle(1, c, 0.32);
    for (let i = 0; i < 22; i++) g.lineBetween(70 + i * 54, BASE + Math.sin(t + i) * 1.5, 104 + i * 54, BASE + Math.sin(t + i) * 1.5);
    for (let i = 0; i < 2; i++) {
      const x = ((t * (12 + i * 7) + i * 520) % (W + 200)) - 100;
      vehicle(g, x, BASE + 2, { ...street, vehicle: i ? 'barge' : 'galleon' }, t, 1);
    }
    return;
  }
  if (ROAD_MODES.has(mode)) {
    // Roadside: the crowd is behind a barrier, and no car competes with the
    // player's own. Six spectators, arms up on the beat.
    g.lineStyle(1, c, 0.42);
    g.lineBetween(60, BASE - 6, W - 60, BASE - 6);
    for (let i = 0; i < 18; i++) g.lineBetween(80 + i * 64, BASE - 6, 80 + i * 64, BASE - 16);
    for (let i = 0; i < 7; i++) {
      const x = 140 + i * 160;
      pedestrian(g, x, BASE - 12, street, t, i, i % 2 ? -1 : 1);
      if (Math.sin(t * 2 + i) > 0.5) { g.lineBetween(x - 3, BASE - 28, x - 6, BASE - 36); g.lineBetween(x + 3, BASE - 28, x + 6, BASE - 36); }
    }
    return;
  }
  // A working street: six walkers and one vehicle. Positions are functions of
  // time, so the film is deterministic and no ambient state has to be saved.
  for (let i = 0; i < 6; i++) {
    const speed = 10 + (i % 3) * 5;
    const dir = i % 2 ? -1 : 1;
    const span = W + 160;
    const raw = (i * 213 + t * speed * dir) % span;
    const x = ((raw + span) % span) - 80;
    if (x < -30 || x > W + 30) continue;
    pedestrian(g, x, BASE - 2, street, t, i, dir);
  }
  // v0.70's cast: eight named roles walking the same street. The deck slot is
  // the selection seed, so replaying a session brings the same people back.
  const slot = Math.abs(Number(scene?.stage?.deck) || 0);
  for (let i = 0; i < 8; i++) {
    const role = CUBE.castRoles[(slot + i) % CUBE.castRoles.length].role;
    const look = CUBE.castLooks[(slot * 3 + i) % CUBE.castLooks.length].look;
    const p = cubePerson(role, look);
    if (!p) continue;
    const speed = 7 + (i % 3) * 4;
    const dir = i % 2 ? -1 : 1;
    const span = W + 200;
    const raw = (i * 167 + slot * 29 + t * speed * dir) % span;
    const x = ((raw + span) % span) - 100;
    if (x < -30 || x > W + 30) continue;
    castPedestrian(g, x, BASE - 2, p, t, i + 6, dir);
  }
  // Four of the 32 props, placed by the street seed rather than at random.
  const propSeed = Math.abs(Number(scene?.stage?.deck) || slot) % 8;
  for (let i = 0; i < CUBE.propParts.length; i++) {
    const part = CUBE.propParts[(propSeed + i) % CUBE.propParts.length].draw;
    const p = propForStreet(street.kind, part);
    if (p) propMark(g, p, 86 + i * 318 + (propSeed % 3) * 17, BASE - 4);
  }
  const vx = ((t * 34) % (W + 260)) - 130;
  if (vx > -80 && vx < W + 80) vehicle(g, vx, BASE + 2, street, t, 1);
}

/** The environmental wash. Everything is a low-alpha vector motif, drawn above
 *  the mode's own tape and below the entities and HUD. */
export function drawEnvironment(g, env, scene) {
  if (!g || !env) return;
  const t = scene?.t || 0;
  const p = scene?.progress || 0;
  g.fillStyle(env.sky, 0.07);
  g.fillRect(0, TOP, W, BOT - TOP);
  g.lineStyle(1, env.accent, 0.16);
  switch (env.motif) {
    case 'fog':
      for (let i = 0; i < 5; i++) {
        const y = 150 + i * 92 + Math.sin(t * 0.22 + i) * 18;
        g.lineStyle(1, env.accent, 0.08 + i * 0.012);
        g.lineBetween(40 + Math.sin(t * 0.1 + i) * 50, y, W - 80 + Math.sin(t * 0.13 + i) * 40, y + 18);
      }
      break;
    case 'candles':
      for (let i = 0; i < 18; i++) {
        const x = 80 + ((i * 137 + t * 8) % (W - 160));
        const y = 500 + Math.sin(t * 1.4 + i) * 8;
        g.fillStyle(env.accent, 0.45);
        g.fillCircle(x, y, 1.5);
        g.lineStyle(1, env.accent, 0.22); g.lineBetween(x, y + 3, x, y + 11);
      }
      break;
    case 'neon':
      for (let i = 0; i < 34; i++) {
        const x = (i * 97 + t * 90) % (W + 80) - 40;
        const y = (i * 53 + t * 70) % (BOT - TOP) + TOP;
        g.lineStyle(1, i % 3 ? env.accent : COL.teal, 0.25);
        g.lineBetween(x, y, x - 5, y + 16);
      }
      break;
    case 'dust':
      for (let i = 0; i < 26; i++) {
        const x = (i * 113 + t * 44) % (W + 100) - 50;
        const y = TOP + 20 + ((i * 67 + t * 9) % (BOT - TOP - 40));
        g.lineStyle(1, env.accent, 0.18);
        g.lineBetween(x, y, x + 18 + (i % 4) * 8, y + 2);
      }
      break;
    case 'paper':
      for (let i = 0; i < 20; i++) {
        const x = (i * 151 + t * 16) % (W + 90) - 45;
        const y = TOP + ((i * 73 + t * 26) % (BOT - TOP - 30));
        g.lineStyle(1, env.accent, 0.22);
        g.strokeRect(x, y, 10, 5);
      }
      break;
    case 'aurora':
      for (let k = 0; k < 3; k++) {
        g.lineStyle(2, k === 1 ? COL.violet : env.accent, 0.12);
        g.beginPath();
        for (let i = 0; i <= 30; i++) {
          const x = (i / 30) * W;
          const y = 150 + k * 40 + Math.sin(i * 0.42 + t * 0.35 + k) * 24;
          i ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.strokePath();
      }
      break;
    case 'mist':
      for (let i = 0; i < 7; i++) {
        const y = 160 + i * 66 + Math.sin(t * 0.2 + i) * 10;
        g.lineStyle(1, env.accent, 0.08);
        g.strokeEllipse(W / 2 + Math.sin(t * 0.08 + i) * 120, y, W * 0.72, 22);
      }
      break;
    case 'ticker':
      for (let i = 0; i < 16; i++) {
        const x = (i * 83 + t * 55) % W;
        g.lineStyle(1, env.accent, 0.18);
        g.lineBetween(x, TOP + 10, x, TOP + 20);
        g.lineBetween(x, BOT - 16, x, BOT - 6);
      }
      break;
    case 'smoke':
      for (let i = 0; i < 9; i++) {
        const x = 120 + i * 130 + Math.sin(t * 0.12 + i) * 20;
        const y = BOT - ((t * 12 + i * 41) % 380);
        g.lineStyle(1, env.accent, 0.13);
        g.strokeCircle(x, y, 12 + (i % 3) * 7);
      }
      break;
    case 'heat':
      for (let i = 0; i < 10; i++) {
        const y = 160 + i * 42 + Math.sin(t * 0.9 + i) * 3;
        g.lineStyle(1, env.accent, 0.1);
        g.lineBetween(100, y, W - 100, y);
      }
      break;
    case 'glass':
      for (let i = 0; i < 12; i++) {
        const x = 70 + i * 104;
        const h = 60 + (i % 5) * 34;
        g.lineStyle(1, env.accent, 0.13);
        g.strokeRect(x, BOT - h, 58, h);
        for (let k = 1; k < 4; k++) g.lineBetween(x + k * 14, BOT - h + 8, x + k * 14, BOT - 8);
      }
      break;
    case 'monsoon':
      for (let i = 0; i < 46; i++) {
        const x = (i * 71 + t * 180) % (W + 120) - 60;
        const y = TOP + ((i * 47 + t * 260) % (BOT - TOP));
        g.lineStyle(1, env.accent, 0.2);
        g.lineBetween(x, y, x - 10, y + 24);
      }
      if (Math.sin(t * 0.7) > 0.996) {
        g.lineStyle(2, COL.paper, 0.35);
        g.beginPath(); g.moveTo(180, TOP); g.lineTo(240, 250); g.lineTo(210, 270); g.lineTo(280, 390); g.strokePath();
      }
      break;
    case 'orbit':
      for (let i = 0; i < 44; i++) {
        const x = (i * 137) % W;
        const y = TOP + ((i * 61) % (BOT - TOP));
        g.fillStyle(env.accent, i % 7 ? 0.25 : 0.6);
        g.fillCircle(x, y, i % 7 ? 0.8 : 1.4);
      }
      g.lineStyle(1, COL.teal, 0.16); g.strokeCircle(W - 120, TOP + 80, 58);
      break;
    case 'vault':
      for (let i = 0; i < 5; i++) {
        g.lineStyle(1, env.accent, 0.1);
        g.lineBetween(180 + i * 230, TOP + 30, 260 + i * 210, BOT - 40);
        g.lineBetween(180 + i * 230, BOT - 40, 260 + i * 210, TOP + 30);
      }
      break;
    case 'carnival':
      for (let i = 0; i < 12; i++) {
        const x = 60 + i * 100;
        const y = TOP + 22 + Math.sin(t * 0.4 + i) * 2;
        g.fillStyle(i % 2 ? COL.pink : COL.amber, 0.55);
        g.fillTriangle(x, y, x + 28, y + 10, x, y + 20);
      }
      break;
    case 'magnetic':
      for (let i = 0; i < 5; i++) {
        g.lineStyle(1, env.accent, 0.12);
        g.strokeCircle(640, 350, 180 + i * 42 + Math.sin(t * 0.5 + i) * 4);
      }
      break;
    default: break;
  }
  // A restrained horizon line gives every motif a floor.
  g.lineStyle(1, env.accent, 0.08);
  g.lineBetween(50, BOT - 24, W - 50, BOT - 24);
}

// v0.70 append-only merge: five period street kits.
Object.assign(STREETS, STREETS_070);
