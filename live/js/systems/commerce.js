/**
 * commerce.js — the ticker tape and the tools of the trade.
 *
 * Two ideas, one module, because they are the same joke told twice: commerce
 * is made of objects, and every one of them can be shot at.
 *
 *   TICKER   A 2D ribbon of symbols that clicks over with the tape. Each era
 *            gets its own list, and the list is a period joke with a real
 *            instrument in it: TULIP next to VOC, MARGIN CALL next to DOW,
 *            BAILOUT next to CDO. No raster, no scrolling bitmap: a string,
 *            a rule, and the era's own words.
 *   OBJECTS  Ten archetypes of commerce hardware — abacus, umbrella, scale,
 *            strongbox, ledger, quill, telegraph, wheelbarrow, press, stamp,
 *            ticker machine, hourglass, slide rule, key, crate, bell — mapped
 *            per era to what that market actually used. They drift through the
 *            playfield as collectibles with mechanical effects: the umbrella
 *            is insurance (shield), the ledger is banked value (XDR), the
 *            wheelbarrow is hyperinflation (a huge nominal payout), the stamp
 *            is regulation (it voids what it touches).
 *
 * Everything is drawn with line segments, so the whole layer survives the
 * vector brief and the 2D jam rules.
 */

/** The tape. Symbols are period-plausible; the moves are the game's own. */
import { COMMERCE_070, TICKERS_070 } from '../data/eras070.js';

export const TICKERS = {
  amsterdam1602: ['VOC', 'TULIP', 'HERRING', 'SPICE', 'WINDMILL', 'DUIT'],
  london1720: ['SSC', 'SOUTHSEA', 'BUBBLE', 'TEA', 'WIG', 'GUINEA'],
  paris1720: ['MISS', 'LAW', 'LOUIS', 'SYSTEM', 'NOTE', 'SOL'],
  vienna1873: ['BÖRSE', 'RAIL', 'MARGIN', 'KREDIT', 'CAFE', 'GULDEN'],
  berlin1923: ['MARK', 'BROT', 'DOLLAR', 'PRESSE', 'RENTEN', 'NULL'],
  newyork1929: ['DOW', 'RCA', 'TICKER', 'MARGIN', 'TAXI', 'CAB'],
  budapest1946: ['PENGŐ', 'BREAD', 'COAL', 'FORINT', 'ZERO', 'KILO'],
  moon1969: ['NASA', 'APOLLO', 'SATURN', 'LEM', 'TANG', 'FY70'],
  tokyo1989: ['NIKKEI', 'LAND', 'GOLF', 'ZAITECH', 'PACHINKO', 'YEN'],
  mexico1994: ['PESO', 'TESOBONO', 'TACO', 'TEQUILA', 'BAND', 'DF'],
  moscow1998: ['RTS', 'GKO', 'ROUBLE', 'VODKA', 'DEFAULT', 'BENZ'],
  newyork2008: ['SPX', 'CDO', 'AAA', 'LEH', 'BAILOUT', 'REPO'],
  bitcoin2026: ['BTC', 'SAT', 'HODL', 'WHALE', 'GAS', 'NONCE'],
  genoa1622: ['LUOGO', 'SALE', 'SILVER', 'GALLEY', 'BANK', 'LIRA'],
  boston1775: ['CONT', 'CONGRESS', 'SALT', 'ARMY', 'PRESS', 'PAPER'],
  chicago1893: ['CBOT', 'WHEAT', 'SILVER', 'REPEAL', 'FAIR', 'PIT'],
};

/**
 * The era's hardware. `glyph` names a painter below; `effect` is the mechanic;
 * `verb` is what the toast says, in the object's own voice.
 */
export const COMMERCE = {
  amsterdam1602: [
    { id: 'abacus', name: 'ABACUS', glyph: 'abacus', effect: 'score', verb: 'the beads price the voyage' },
    { id: 'ledger', name: 'VOC LEDGER', glyph: 'ledger', effect: 'xdr', verb: 'the book balances' },
    { id: 'crate', name: 'SPICE CRATE', glyph: 'crate', effect: 'big', verb: 'cargo landed, duty unpaid' },
  ],
  london1720: [
    { id: 'umbrella', name: 'LLOYD’S UMBRELLA', glyph: 'umbrella', effect: 'shield', verb: 'the risk is underwritten' },
    { id: 'strongbox', name: 'SUBSCRIBER’S BOX', glyph: 'strongbox', effect: 'shield', verb: 'the subscription is secured' },
    { id: 'ledger', name: 'JOB BOOK', glyph: 'ledger', effect: 'xdr', verb: 'the printer’s account settles' },
  ],
  paris1720: [
    { id: 'quill', name: 'QUILL & INK', glyph: 'quill', effect: 'xdr', verb: 'the note is endorsed' },
    { id: 'card', name: 'PLAYING CARD', glyph: 'card', effect: 'score', verb: 'Law’s table pays' },
    { id: 'strongbox', name: 'CASH BOX', glyph: 'strongbox', effect: 'shield', verb: 'the coin is strongboxed' },
  ],
  vienna1873: [
    { id: 'scale', name: 'SILVER SCALE', glyph: 'scale', effect: 'xdr', verb: 'the gulden weighs true' },
    { id: 'telegraph', name: 'TELEGRAPH KEY', glyph: 'telegraph', effect: 'reveal', verb: 'the wire knows first' },
    { id: 'lantern', name: 'RAILWAY LANTERN', glyph: 'lantern', effect: 'shield', verb: 'the tunnel is lit' },
  ],
  berlin1923: [
    { id: 'wheelbarrow', name: 'WHEELBARROW', glyph: 'wheelbarrow', effect: 'big', verb: 'a barrow of marks, still legal' },
    { id: 'press', name: 'PRESS ROLLER', glyph: 'press', effect: 'score', verb: 'another zero is printed' },
    { id: 'stamp', name: 'REICHSBANK STAMP', glyph: 'stamp', effect: 'stamp', verb: 'the note is voided' },
  ],
  newyork1929: [
    { id: 'ticker', name: 'TICKER MACHINE', glyph: 'ticker', effect: 'score', verb: 'the tape prints money' },
    { id: 'telephone', name: 'BROKER’S PHONE', glyph: 'telegraph', effect: 'reveal', verb: 'the call comes early' },
    { id: 'adding', name: 'ADDING MACHINE', glyph: 'abacus', effect: 'xdr', verb: 'the total is correct' },
  ],
  budapest1946: [
    { id: 'wheelbarrow', name: 'WHEELBARROW', glyph: 'wheelbarrow', effect: 'big', verb: 'the pengő is counted by weight' },
    { id: 'hourglass', name: 'PRICE HOURGLASS', glyph: 'hourglass', effect: 'fuel', verb: 'fifteen hours to the next doubling' },
    { id: 'ledger', name: 'FORINT LEDGER', glyph: 'ledger', effect: 'xdr', verb: 'the new unit is booked' },
  ],
  moon1969: [
    { id: 'ruler', name: 'SLIDE RULE', glyph: 'ruler', effect: 'score', verb: 'the trajectory closes' },
    { id: 'clipboard', name: 'MISSION CLIPBOARD', glyph: 'ledger', effect: 'xdr', verb: 'the flight plan is signed' },
    { id: 'bell', name: 'MISSION BELL', glyph: 'bell', effect: 'score', verb: 'all stations, go' },
  ],
  tokyo1989: [
    { id: 'fax', name: 'FAX MACHINE', glyph: 'telegraph', effect: 'reveal', verb: 'the Ministry memo arrives' },
    { id: 'card', name: 'PACHINKO CARD', glyph: 'card', effect: 'score', verb: 'the parlour pays out' },
    { id: 'key', name: 'LAND DEED KEY', glyph: 'key', effect: 'shield', verb: 'the collateral holds' },
  ],
  mexico1994: [
    { id: 'handtruck', name: 'HAND TRUCK', glyph: 'wheelbarrow', effect: 'big', verb: 'the tesobonos roll' },
    { id: 'ledger', name: 'BOLSA LEDGER', glyph: 'ledger', effect: 'xdr', verb: 'the peso is booked' },
    { id: 'scale', name: 'MARKET SCALE', glyph: 'scale', effect: 'xdr', verb: 'the real weighs eight' },
  ],
  moscow1998: [
    { id: 'suitcase', name: 'CASH SUITCASE', glyph: 'crate', effect: 'big', verb: 'the rouble leaves by taxi' },
    { id: 'abacus', name: 'SOVIET ABACUS', glyph: 'abacus', effect: 'score', verb: 'the plan is recounted' },
    { id: 'telephone', name: 'KREMLIN LINE', glyph: 'telegraph', effect: 'reveal', verb: 'the corridor closes early' },
  ],
  newyork2008: [
    { id: 'stamp', name: 'AAA RUBBER STAMP', glyph: 'stamp', effect: 'stamp', verb: 'the tranche is voided' },
    { id: 'key', name: 'HOUSE KEY', glyph: 'key', effect: 'shield', verb: 'the deed is in the drawer' },
    { id: 'ledger', name: 'REPO LEDGER', glyph: 'ledger', effect: 'xdr', verb: 'the rollover clears' },
  ],
  bitcoin2026: [
    { id: 'key', name: 'COLD WALLET KEY', glyph: 'key', effect: 'shield', verb: 'custody is the argument' },
    { id: 'rig', name: 'MINING RIG', glyph: 'press', effect: 'score', verb: 'the nonce is found' },
    { id: 'usb', name: 'USB BACKUP', glyph: 'key', effect: 'big', verb: 'not your keys, not your coins' },
  ],
  genoa1622: [
    { id: 'scale', name: 'SILVER SCALE', glyph: 'scale', effect: 'xdr', verb: 'the luogo weighs true' },
    { id: 'ledger', name: 'BANK LEDGER', glyph: 'ledger', effect: 'xdr', verb: 'the perpetual claim is booked' },
    { id: 'crate', name: 'SALT CRATE', glyph: 'crate', effect: 'big', verb: 'the mountain pays the interest' },
  ],
  boston1775: [
    { id: 'press', name: 'CONTINENTAL PRESS', glyph: 'press', effect: 'score', verb: 'another emission is printed' },
    { id: 'lantern', name: 'LANTERN', glyph: 'lantern', effect: 'shield', verb: 'the road to Cambridge is lit' },
    { id: 'ledger', name: 'LOAN OFFICE BOOK', glyph: 'ledger', effect: 'xdr', verb: 'the promise is discounted' },
  ],
  chicago1893: [
    { id: 'telegraph', name: 'PIT TELEGRAPH', glyph: 'telegraph', effect: 'reveal', verb: 'the wire beats the bell' },
    { id: 'scale', name: 'GRAIN SCALE', glyph: 'scale', effect: 'xdr', verb: 'the crop is weighed once' },
    { id: 'ticker', name: 'PIT TICKER', glyph: 'ticker', effect: 'score', verb: 'the future prints twice' },
  ],
};

/** The era's object table, with a safe fallback. */
export function commerceFor(era) {
  return COMMERCE[era] || COMMERCE.newyork2008;
}

const TAU = Math.PI * 2;

/**
 * One frame of the ribbon. Deterministic in (era, progress, tick) so the same
 * tape always prints the same words: it is a readout of the market, not a
 * random label generator.
 */
export function tickerAt(era, progress, tick, drift = 0) {
  const syms = TICKERS[era] || TICKERS.newyork2008;
  const out = [];
  const n = 4;
  for (let i = 0; i < n; i++) {
    const k = Math.floor(tick * 0.7 + i * 1.7 + progress * 37);
    const sym = syms[((k % syms.length) + syms.length) % syms.length];
    // The move is the session's own window return plus a per-symbol wobble.
    // A window that fell 8% therefore prints red quotes for its whole flight,
    // and the ribbon agrees with the chart instead of inventing a mood.
    const wobble = Math.sin((k * 12.9898 + progress * 78.233) * 43758.5453 % TAU);
    const pct = (drift * 30 + tapeSentiment(progress, i, k) * 0.55 + wobble * 0.55).toFixed(1);
    const arrow = Number(pct) > 0 ? '▲' : Number(pct) < 0 ? '▼' : '·';
    out.push(`${sym} ${arrow}${Math.abs(pct)}%`);
  }
  return out.join('   ');
}

// The move is mostly the tape's slope, plus a per-symbol bias; a flat tape
// prints flat quotes, which is its own period joke about a closed exchange.
function tapeSentiment(progress, i, k) {
  return Math.sin(progress * 9 + i * 2.1 + k * 0.37) * 6.5 + (i % 2 ? -1.4 : 1.1);
}

/** Line art for one commerce object. 0 = right, y = down, r = half-height. */
export function commerceGlyph(g, glyph, x, y, r, color, t = 0) {
  const s = r / 16;
  g.lineStyle(1.6, color, 0.92);
  switch (glyph) {
    case 'abacus': {
      g.strokeRect(x - 13 * s, y - 11 * s, 26 * s, 22 * s);
      for (let row = 0; row < 3; row++) {
        const yy = y - 6 * s + row * 6 * s;
        g.lineBetween(x - 12 * s, yy, x + 12 * s, yy);
        for (let b = 0; b < 4; b++) {
          const bx = x - 9 * s + b * 5 * s + Math.sin(t + row + b) * s;
          g.strokeCircle(bx, yy - 2 * s, 1.6 * s);
        }
      }
      break;
    }
    case 'umbrella': {
      g.beginPath();
      g.arc(x, y - 3 * s, 13 * s, Math.PI, 0);
      g.strokePath();
      g.lineStyle(1.4, color, 0.8);
      for (let i = 0; i < 4; i++) {
        const a = Math.PI + (i / 3) * Math.PI;
        g.lineBetween(x, y - 3 * s, x + Math.cos(a) * 13 * s, y - 3 * s + Math.sin(a) * 13 * s);
      }
      g.lineStyle(1.6, color, 0.95);
      g.lineBetween(x, y - 3 * s, x, y + 10 * s);
      g.beginPath(); g.arc(x - 3 * s, y + 10 * s, 3 * s, 0, Math.PI); g.strokePath();
      break;
    }
    case 'scale': {
      g.lineBetween(x, y - 12 * s, x, y + 8 * s);
      g.lineBetween(x - 9 * s, y + 8 * s, x + 9 * s, y + 8 * s);
      g.lineBetween(x - 12 * s, y - 9 * s, x + 12 * s, y - 9 * s);
      g.lineStyle(1.3, color, 0.75);
      g.beginPath(); g.arc(x - 12 * s, y - 4 * s, 5 * s, 0, Math.PI); g.strokePath();
      g.beginPath(); g.arc(x + 12 * s, y - 4 * s, 5 * s, 0, Math.PI); g.strokePath();
      g.lineBetween(x - 12 * s, y - 9 * s, x - 12 * s, y - 4 * s);
      g.lineBetween(x + 12 * s, y - 9 * s, x + 12 * s, y - 4 * s);
      break;
    }
    case 'strongbox': {
      g.strokeRect(x - 12 * s, y - 8 * s, 24 * s, 17 * s);
      g.lineStyle(1.2, color, 0.7);
      g.strokeRect(x - 10 * s, y - 6 * s, 20 * s, 6 * s);
      g.lineStyle(1.6, color, 0.95);
      g.strokeCircle(x + 3 * s, y + 2 * s, 2.6 * s);
      g.lineBetween(x - 12 * s, y + 2 * s, x - 5 * s, y + 2 * s);
      break;
    }
    case 'ledger': {
      g.strokeRect(x - 11 * s, y - 12 * s, 22 * s, 24 * s);
      g.lineStyle(1.2, color, 0.75);
      g.lineBetween(x - 4 * s, y - 12 * s, x - 4 * s, y + 12 * s);
      for (let i = 0; i < 4; i++) g.lineBetween(x - 1 * s, y - 7 * s + i * 4 * s, x + 8 * s, y - 7 * s + i * 4 * s);
      break;
    }
    case 'quill': {
      g.beginPath();
      g.moveTo(x - 10 * s, y + 11 * s);
      g.lineTo(x + 8 * s, y - 12 * s);
      g.lineTo(x + 11 * s, y - 6 * s);
      g.lineTo(x - 5 * s, y + 8 * s);
      g.strokePath();
      g.lineStyle(1.2, color, 0.7);
      g.lineBetween(x - 5 * s, y + 8 * s, x - 1 * s, y + 2 * s);
      break;
    }
    case 'card': {
      g.strokeRect(x - 9 * s, y - 12 * s, 18 * s, 24 * s);
      g.lineStyle(1.4, color, 0.85);
      g.lineBetween(x - 5 * s, y - 8 * s, x + 5 * s, y + 8 * s);
      g.lineBetween(x + 5 * s, y - 8 * s, x - 5 * s, y + 8 * s);
      break;
    }
    case 'telegraph': {
      g.strokeRect(x - 12 * s, y - 4 * s, 24 * s, 13 * s);
      g.lineStyle(1.3, color, 0.8);
      g.strokeEllipse(x, y - 6 * s, 12 * s, 6 * s);
      g.lineBetween(x + 6 * s, y + 1 * s, x + 14 * s, y - 6 * s);
      g.fillStyle(color, 0.9); g.fillCircle(x + 14 * s, y - 6 * s, 2 * s);
      break;
    }
    case 'lantern': {
      g.strokeRect(x - 7 * s, y - 8 * s, 14 * s, 18 * s);
      g.lineStyle(1.2, color, 0.7);
      g.strokeCircle(x, y + 1 * s, 4 * s);
      g.lineBetween(x - 7 * s, y - 8 * s, x - 3 * s, y - 13 * s);
      g.lineBetween(x + 7 * s, y - 8 * s, x + 3 * s, y - 13 * s);
      g.lineBetween(x - 8 * s, y - 13 * s, x + 8 * s, y - 13 * s);
      break;
    }
    case 'wheelbarrow': {
      g.lineBetween(x - 12 * s, y - 6 * s, x + 6 * s, y - 6 * s);
      g.lineBetween(x - 12 * s, y - 6 * s, x - 8 * s, y + 5 * s);
      g.lineBetween(x + 6 * s, y - 6 * s, x + 2 * s, y + 5 * s);
      g.lineStyle(1.3, color, 0.75);
      g.lineBetween(x - 13 * s, y + 2 * s, x - 3 * s, y + 2 * s);
      g.strokeCircle(x + 4 * s, y + 8 * s, 4 * s);
      // The load is a pile of paper, drawn as three chevrons.
      g.lineStyle(1.2, color, 0.7);
      for (let i = 0; i < 3; i++) {
        const yy = y - 10 * s - i * 3 * s;
        g.lineBetween(x - 8 * s, yy, x, yy - 3 * s);
        g.lineBetween(x, yy - 3 * s, x + 5 * s, yy);
      }
      break;
    }
    case 'press': {
      g.strokeRect(x - 11 * s, y - 10 * s, 22 * s, 20 * s);
      g.lineStyle(1.3, color, 0.8);
      g.strokeCircle(x, y, 6 * s);
      g.strokeCircle(x, y, 2.5 * s);
      g.lineBetween(x - 11 * s, y - 10 * s, x - 16 * s, y - 14 * s);
      g.lineBetween(x + 11 * s, y + 10 * s, x + 16 * s, y + 14 * s);
      break;
    }
    case 'stamp': {
      g.lineBetween(x - 4 * s, y + 12 * s, x - 4 * s, y - 2 * s);
      g.lineStyle(1.3, color, 0.8);
      g.strokeRect(x - 9 * s, y - 8 * s, 18 * s, 8 * s);
      g.lineStyle(1.6, color, 0.95);
      g.strokeRect(x - 12 * s, y + 10 * s, 24 * s, 5 * s);
      g.lineStyle(1.1, color, 0.6);
      g.lineBetween(x - 10 * s, y + 15 * s, x + 10 * s, y + 15 * s);
      break;
    }
    case 'ticker': {
      g.strokeRect(x - 13 * s, y - 9 * s, 26 * s, 15 * s);
      g.lineStyle(1.3, color, 0.85);
      g.beginPath();
      g.moveTo(x - 12 * s, y + 10 * s);
      g.lineTo(x - 4 * s, y + 6 * s); g.lineTo(x + 2 * s, y + 11 * s); g.lineTo(x + 12 * s, y + 6 * s);
      g.strokePath();
      g.lineStyle(1, color, 0.6);
      g.lineBetween(x - 9 * s, y - 6 * s, x + 9 * s, y - 6 * s);
      g.lineBetween(x - 9 * s, y - 2 * s, x + 5 * s, y - 2 * s);
      break;
    }
    case 'hourglass': {
      g.lineBetween(x - 8 * s, y - 11 * s, x + 8 * s, y - 11 * s);
      g.lineBetween(x - 8 * s, y + 11 * s, x + 8 * s, y + 11 * s);
      g.lineBetween(x - 8 * s, y - 11 * s, x + 8 * s, y + 11 * s);
      g.lineBetween(x + 8 * s, y - 11 * s, x - 8 * s, y + 11 * s);
      g.lineStyle(1.2, color, 0.7);
      g.lineBetween(x - 5 * s, y + 6 * s, x + 5 * s, y + 6 * s);
      break;
    }
    case 'ruler': {
      g.strokeRect(x - 15 * s, y - 4 * s, 30 * s, 9 * s);
      g.lineStyle(1, color, 0.7);
      for (let i = 0; i < 7; i++) {
        const xx = x - 13 * s + i * 4.4 * s;
        g.lineBetween(xx, y - 4 * s, xx, y - (i % 2 ? 0 : 3) * s);
      }
      g.lineStyle(1.4, color, 0.85);
      g.lineBetween(x - 10 * s, y + 8 * s, x + 10 * s, y + 8 * s);
      break;
    }
    case 'crate': {
      g.strokeRect(x - 12 * s, y - 10 * s, 24 * s, 20 * s);
      g.lineStyle(1.2, color, 0.7);
      g.lineBetween(x - 12 * s, y - 10 * s, x + 12 * s, y + 10 * s);
      g.lineBetween(x + 12 * s, y - 10 * s, x - 12 * s, y + 10 * s);
      break;
    }
    case 'key': {
      g.strokeCircle(x - 7 * s, y, 6 * s);
      g.strokeCircle(x - 7 * s, y, 2.2 * s);
      g.lineBetween(x - 1 * s, y, x + 13 * s, y);
      g.lineBetween(x + 8 * s, y, x + 8 * s, y + 5 * s);
      g.lineBetween(x + 12 * s, y, x + 12 * s, y + 4 * s);
      break;
    }
    case 'bell': {
      g.beginPath();
      g.arc(x, y - 2 * s, 10 * s, Math.PI, 0);
      g.strokePath();
      g.lineBetween(x - 10 * s, y - 2 * s, x - 12 * s, y + 8 * s);
      g.lineBetween(x + 10 * s, y - 2 * s, x + 12 * s, y + 8 * s);
      g.lineBetween(x - 12 * s, y + 8 * s, x + 12 * s, y + 8 * s);
      g.lineBetween(x, y - 12 * s, x, y - 15 * s);
      g.fillStyle(color, 0.9); g.fillCircle(x, y + 11 * s, 2.2 * s);
      break;
    }
    default: {
      g.strokeCircle(x, y, 11 * s);
      g.lineBetween(x - 7 * s, y, x + 7 * s, y);
      break;
    }
  }
  g.lineStyle(1, color, 0.3);
  g.strokeCircle(x, y, r * 1.35);
}

// v0.70 append-only merge: five new era ticker and commerce rows.
Object.assign(TICKERS, TICKERS_070);
Object.assign(COMMERCE, COMMERCE_070);
