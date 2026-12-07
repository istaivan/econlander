/**
 * subunits.js — the money axis, in the money of the year on screen.
 *
 * Major ticks carry the era's main unit; minor ticks carry the strangest real
 * subdivision of that unit, because a chart of 1720 Paris denominated in a
 * decimal fraction of a livre would be a lie about the period:
 *
 *   Paris     livre tournois, 20 sols, 240 deniers — minor ticks in
 *             **blancs guénar** (10 deniers each, 24 to the livre)
 *   Amsterdam gulden, 20 stuivers — minor ticks in **duiten**, 8 to a stuiver
 *   London    pounds, shillings, pence — minor ticks in **farthings** (960 to £1)
 *   New York  dollars — minor ticks in **bits** (8 to the dollar, pieces of eight)
 *   Mexico    pesos — minor ticks in **reales** (8 to the peso)
 *   Moscow    rubles — minor ticks in **grivenniks** (10 to the ruble)
 *   Tokyo     yen — minor ticks in **rin** (1 000 to the yen, abolished 1953)
 *   Bitcoin   bitcoin — minor ticks in **satoshi** (100 000 000 to the coin)
 *
 * A 1929 dollar axis in cents would be period-correct but dull; a 1929 dollar
 * axis in bits is the same money counted the way the floor counted it.
 */

import { UNITS_070 } from './eras070.js';

export const UNITS = {
  amsterdam1602: {
    kind: 'gulden', lo: 2.0, hi: 6.0, sym: 'ƒ', sub: 'st', per: 20, place: 'AMSTELREDAM',
    minor: { name: 'duit', per: 160 }, weird: 'duit (1/8 stuiver)',
    chain: '1ƒ = 20st = 160 duit',
    denoms: ['leeuwendaalder 1½ƒ', 'gulden 1ƒ', 'schelling 1/6ƒ', 'stuiver 1/20ƒ',
      'oortje 1/80ƒ', 'duit 1/160ƒ', 'penning 1/320ƒ'],
  },
  london1720: {
    kind: 'lsd', lo: 1.0, hi: 3.0, sym: '£', s: 's', d: 'd', place: 'LONDON',
    minor: { name: 'farthing', per: 960 }, weird: 'farthing (1/4 penny)',
    chain: '£1 = 20s = 240d · guinea = 21s',
    denoms: ['guinea £1 1s', 'crown 5s', 'half-crown 2s 6d', 'shilling 1s',
      'sixpence 6d', 'groat 4d', 'penny 1/240£', 'farthing 1/960£'],
  },
  paris1720: {
    kind: 'lsd', lo: 1.0, hi: 3.2, sym: 'L', s: 's', d: 'd', place: 'PARIS',
    minor: { name: 'blanc guénar', per: 24 }, weird: 'blanc guénar (10 deniers)',
    chain: '1L = 20s = 240d · blanc = 10d',
    denoms: ["louis d'or 20L", 'écu 3L', 'livre 1L', 'blanc guénar 10d',
      'sol 1/20L', 'liard 3d', 'denier 1/240L'],
  },
  vienna1873: {
    kind: 'decimal', lo: 2, hi: 6, sym: 'G', sub: 'kr', per: 100, place: 'WIEN',
    minor: { name: 'kreuzer', per: 100 }, weird: 'kreuzer (1/100 gulden)',
    chain: '1G = 100kr · Vereinsthaler',
    denoms: ['dukat 4½G', 'Vereinsthaler 1½G', 'gulden 1G', '20kr', '10kr',
      '5kr', 'kreuzer 1/100G', 'heller 1/200G'],
  },
  berlin1923: {
    kind: 'decimal', lo: 5_000, hi: 40_000, sym: 'M', sub: 'pf', per: 100, place: 'BERLIN',
    minor: { name: 'pfennig', per: 100 }, weird: 'pfennig (1/100 mark)',
    chain: '1M = 100pf · 1 Rentenmark = 1e12M',
    denoms: ['Rentenmark 1e12M', 'Papiermark 1M', 'Groschen 1/10M', '50pf',
      '10pf', '5pf', 'pfennig 1/100M'],
  },
  newyork1929: {
    kind: 'decimal', lo: 20, hi: 60, sym: '$', sub: '¢', per: 100, place: 'NEW YORK',
    minor: { name: 'bit', per: 8 }, weird: 'bit (12½ cents, pieces of eight)',
    chain: '$1 = 100¢ = 8 bits · eagle = $10',
    denoms: ['double eagle $20', 'eagle $10', 'half eagle $5', 'dollar $1',
      'half $0.50', 'quarter $0.25', 'dime $0.10', 'nickel $0.05', 'bit $0.125', 'cent $0.01'],
  },
  budapest1946: {
    kind: 'decimal', lo: 100_000, hi: 10_000_000, sym: 'P', sub: 'f', per: 100, place: 'BUDAPEST',
    minor: { name: 'fillér', per: 100 }, weird: 'fillér (1/100 pengő)',
    chain: '1P = 100f · b.-pengő = 1e9P',
    denoms: ['b.-pengő 1e12P', 'milpengő 1e6P', 'pengő 1P', '50f', '10f',
      '2f', 'fillér 1/100P'],
  },
  moon1969: {
    kind: 'billions', lo: 0.05, hi: 3.2, sym: '$', sub: 'B', per: 10, place: 'TRANQUILITY',
    minor: { name: 'B', per: 100 }, weird: 'Apollo appropriation, U.S. fiscal year',
    chain: 'Apollo program appropriations, $B by U.S. fiscal year',
    denoms: ['FY1966 peak $2.967B', 'FY1969 $2.025B', 'FY1973 $0.077B',
      'FY1962 first $0.160B', 'Apollo total $19.408B'],
  },
  tokyo1989: {
    kind: 'decimal', lo: 500, hi: 2_000, sym: '¥', sub: '', per: 1, place: 'TOKYO',
    minor: { name: 'rin', per: 1_000 }, weird: 'rin (1/1000 yen, abolished 1953)',
    chain: '¥1 = 100 sen = 1000 rin',
    denoms: ['10 000¥ note', '5 000¥', '1 000¥', '500¥', '100¥', '10¥', '1¥',
      'sen 1/100¥', 'rin 1/1000¥'],
  },
  mexico1994: {
    kind: 'decimal', lo: 6, hi: 20, sym: '$', sub: '¢', per: 100, place: 'MÉXICO',
    minor: { name: 'real', per: 8 }, weird: 'real (1/8 peso, pieces of eight)',
    chain: '1$ = 8 reales = 100¢',
    denoms: ['100$', '50$', '20$', '10$', '5$', '1$', 'tostón ½$',
      'real 1/8$', 'centavo 1/100$'],
  },
  moscow1998: {
    kind: 'decimal', lo: 10, hi: 40, sym: '₽', sub: 'k', per: 100, place: 'MOSKVA',
    minor: { name: 'grivennik', per: 10 }, weird: 'grivennik (10 kopecks)',
    chain: '1₽ = 100k · poltina = 50k',
    denoms: ['chervonets 10₽', '5₽', '2₽', '1₽', 'poltina 50k', 'grivennik 10k',
      'pyatak 5k', 'kopeck 1/100₽', 'denga ½k'],
  },
  newyork2008: {
    kind: 'decimal', lo: 20, hi: 80, sym: '$', sub: '¢', per: 100, place: 'NEW YORK',
    minor: { name: 'cent', per: 100 }, weird: 'cent (1/100 dollar)',
    chain: '$1 = 100¢ · eagle = $10',
    denoms: ['double eagle $20', 'eagle $10', 'dollar $1', 'half $0.50',
      'quarter $0.25', 'dime $0.10', 'nickel $0.05', 'cent $0.01', 'bit $0.125', 'mill $0.001'],
  },
  bitcoin2026: {
    kind: 'satoshi', lo: 0.0005, hi: 0.0025, sym: '₿', per: 100_000_000, place: 'THE NETWORK',
    minor: { name: 'satoshi', per: 100_000_000 }, weird: 'satoshi (1/100 000 000 bitcoin)',
    chain: '1₿ = 100 000 000 sat',
    denoms: ['1₿', 'mBTC 1e-3₿', 'μBTC 1e-6₿', 'bit 100 sat', 'satoshi 1e-8₿', 'msat 1e-11₿'],
  },
  genoa1622: {
    kind: 'lsd', lo: 1.0, hi: 3.4, sym: 'L', s: 's', d: 'd', place: 'GENOVA',
    minor: { name: 'denaro', per: 240 }, weird: 'denaro (1/240 lira)',
    chain: '1L = 20s = 240d · luogo = perpetual claim',
    denoms: ['doppia 8L', 'scudo 6L', 'lira 1L', 'soldo 1/20L', 'denaro 1/240L'],
  },
  boston1775: {
    kind: 'decimal', lo: 0.2, hi: 2.0, sym: '$', sub: '¢', per: 100, place: 'BOSTON',
    minor: { name: 'cent', per: 100 }, weird: 'cent (1/100 Continental dollar)',
    chain: '1$ = 100¢ · a promise, discounted daily',
    denoms: ['$20', '$8', '$4', '$1', '½$', '¼$', '1/90$', 'cent 1/100$'],
  },
  chicago1893: {
    kind: 'decimal', lo: 20, hi: 80, sym: '$', sub: '¢', per: 100, place: 'CHICAGO',
    minor: { name: 'bit', per: 8 }, weird: 'bit (12½ cents, pieces of eight)',
    chain: '$1 = 100¢ = 8 bits · wheat in cents per bushel',
    denoms: ['double eagle $20', 'eagle $10', 'half eagle $5', 'dollar $1',
      'half $0.50', 'quarter $0.25', 'dime $0.10', 'bit $0.125', 'cent $0.01'],
  },
};

/** Paper money, small bill first. When a note is shot it tears into two
 *  halves, and each half is the next denomination up — the same country's
 *  larger bill, which is the arcade logic of an Asteroids rock growing value
 *  as it breaks. */
export const BILLS = {
  // Six rungs every time, one per asteroid size. The top rung is deliberately
  // the obsolete extreme: notes that were withdrawn, never circulated, or
  // inflated out of existence. The last two French rungs are arcade
  // exaggeration — Law never printed a million-livre note — and are labelled
  // as such in docs/COINAGE.md.
  paris1720: ['10 L', '100 L', '1 000 L', '10 000 L', '100 000 L', '1 000 000 L'],
  vienna1873: ['1 G', '10 G', '100 G', '1 000 G', '10 000 G', '100 000 G'],
  berlin1923: ['100 M', '10 000 M', '1 Mio', '1 Mrd', '1 Bio', '100 Bio'],
  newyork1929: ['$1', '$5', '$20', '$100', '$1 000', '$100 000'],
  budapest1946: ['1 P', '100 P', '1 M P', '100 M P', '1 Mrd P', '100 Mrd P'],
  // Yen notes stop at ¥10 000; the smallest shards fall back to the abolished
  // sen and rin denominations instead of inventing a bigger yen note.
  tokyo1989: ['¥1 000', '¥5 000', '¥10 000', '100 sen', '1 000 sen', '1 rin'],
  mexico1994: ['10 $', '50 $', '100 $', '1 000 $', '10 000 $', '100 000 $'],
  moscow1998: ['50 ₽', '100 ₽', '500 ₽', '5 000 ₽', '500 000 ₽', '5 000 000 ₽'],
  newyork2008: ['$5', '$20', '$100', '$1 000', '$10 000', '$100 000'],
  boston1775: ['$1', '$2', '$3', '$5', '$8', '$20'],
  chicago1893: ['$1', '$5', '$10', '$20', '$50', '$100'],
};

export function billsFor(stageId) {
  return BILLS[stageId] || BILLS.newyork2008;
}

/** Every denomination the stage actually counted in, largest first — the
 *  full ladder, not just the one coin the minor ticks happen to use. */
export function denomLine(stageId) {
  return (UNITS[stageId]?.denoms || []).join('  ·  ');
}

const thin = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export function formatUnits(stageId, value) {
  const u = UNITS[stageId] || UNITS.newyork2008;
  const v = Math.max(0, value);
  if (u.kind === 'billions') return `${u.sym}${v.toFixed(1)}${u.sub}`;
  if (u.kind === 'gulden') {
    const whole = Math.floor(v);
    const st = Math.round((v - whole) * u.per);
    return st ? `${whole}${u.sym} ${st}${u.sub}` : `${whole}${u.sym}`;
  }
  if (u.kind === 'lsd') {
    const pounds = Math.floor(v);
    const shillingsTotal = (v - pounds) * 20;
    let sh = Math.floor(shillingsTotal);
    let d = Math.round((shillingsTotal - sh) * 12);
    if (d === 12) { d = 0; sh += 1; }
    if (sh === 20) { sh = 0; }
    return `${u.sym}${pounds} ${sh}${u.s} ${d}${u.d}`;
  }
  if (u.kind === 'satoshi') {
    const sat = Math.round(v * u.per);
    return `${u.sym}${v.toFixed(6)} (${thin(sat)} sat)`;
  }
  if (v >= 1000) return `${u.sym}${thin(Math.round(v))}`;
  const whole = Math.floor(v);
  const frac = Math.round((v - whole) * u.per);
  if (!u.sub || frac === 0) return `${u.sym}${whole}`;
  return `${whole}${u.sym} ${frac}${u.sub}`;
}

/** The minor tick: the strange, real coin this market actually counted in. */
export function formatMinor(stageId, value) {
  const u = UNITS[stageId] || UNITS.newyork2008;
  const per = u.minor?.per || 100;
  const n = Math.round(Math.max(0, value) * per);
  const name = u.minor?.name || 'cents';
  // Budapest's fillér count runs to nine digits; the axis has 60 px. Compact
  // only the magnitude, never the unit, so "420M fillér" still says fillér.
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B ${name}`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M ${name}`;
  return `${thin(n)} ${name}`;
}

Object.assign(UNITS, UNITS_070);

/** The axis header: "PRICE · GULDEN / STUIVER · 1602". */
export function unitLabel(stageId, year) {
  const u = UNITS[stageId] || UNITS.newyork2008;
  const pair = u.kind === 'lsd'
    ? 'POUNDS / SHILLINGS / PENCE'
    : u.sub ? `${u.sym} / ${u.sub}` : u.sym;
  return `PRICE · ${pair} · ${year}`;
}
