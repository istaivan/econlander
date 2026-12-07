/**
 * venues.js — the trading floor, as a 16-bit vignette in the margins.
 *
 * Two narrow panels flank the tape: the venue the player is flying through,
 * peopled by the era's own merchants. Late-90s console pixel art on purpose —
 * a 40x132 canvas scaled 2x with nearest-neighbour filtering, so every figure
 * is a handful of rectangles and the grain is real, not a filter.
 *
 * Each stage gets its architecture, headwear, palette and props:
 *
 *   1602 Amsterdam  wide-brim hats and ruffs at the Beurs
 *   1720 London     tricornes, wigs, coffee pots
 *   1720 Paris      the rue Quincampoix crowd, paper in hand
 *   1873 Vienna     top hats on the Ringstrasse
 *   1923 Berlin     bowlers, a wheelbarrow of banknotes
 *   1929 New York   shirtsleeves and ticker tape
 *   1946 Budapest   a ration queue under the pengő
 *   1989 Tokyo      suits and a wall of CRT quotes
 *   1994 Mexico     tellers behind a counter
 *   1998 Moscow     fur hats at a kiosk
 *   2008 New York   monitors, no jackets
 *   2026 Network    hoodies and glowing screens
 *
 * The date plate is live: it prints the exact day the tape is showing, so the
 * scene is dated to the chart, not to the leg.
 */
import { W } from '../core/theme.js';
import { figureFor } from '../data/figures.js';
import { UNITS } from '../data/subunits.js';
import { VENUES_070 } from '../data/eras070.js';

const P = {
  amsterdam1602: { wall: '#1b2730', floor: '#2a2018', accent: '#c8a24a', cloth: ['#3d4b57', '#6b3f2e', '#2f4a3a'], skin: '#c9a27a', sign: '#8a6a2a' },
  london1720: { wall: '#20282a', floor: '#2b2418', accent: '#b08a3a', cloth: ['#3a3a46', '#5a3a30', '#2e3f46'], skin: '#c9a27a', sign: '#7a5a24' },
  paris1720: { wall: '#241f2c', floor: '#2a2018', accent: '#b08ac0', cloth: ['#4a3a5a', '#6a4a3a', '#33455a'], skin: '#c9a27a', sign: '#6a4a7a' },
  vienna1873: { wall: '#1d2630', floor: '#2c2218', accent: '#b8a060', cloth: ['#2f3a46', '#4a3a2a', '#3a4a3a'], skin: '#c9a27a', sign: '#7a6428' },
  berlin1923: { wall: '#231d1a', floor: '#2c2018', accent: '#c09050', cloth: ['#3a3028', '#4a3a2e', '#2f3530'], skin: '#c9a27a', sign: '#6a4a24' },
  newyork1929: { wall: '#1c2622', floor: '#2a2418', accent: '#a8b070', cloth: ['#2f3a36', '#4a4232', '#33403e'], skin: '#c9a27a', sign: '#5a6430' },
  budapest1946: { wall: '#26201c', floor: '#2c2218', accent: '#c0705a', cloth: ['#3a3230', '#4a3a32', '#2f3a3a'], skin: '#c9a27a', sign: '#6a3a2a' },
  tokyo1989: { wall: '#18242a', floor: '#222a2c', accent: '#60b0c0', cloth: ['#2a3640', '#3a4a52', '#20282e'], skin: '#c9a27a', sign: '#2a5a66' },
  mexico1994: { wall: '#22261e', floor: '#2c2418', accent: '#b0a060', cloth: ['#3a4438', '#4a3a2a', '#2f3a30'], skin: '#b88a62', sign: '#5a5424' },
  moscow1998: { wall: '#1c2026', floor: '#262018', accent: '#8090b0', cloth: ['#2f3a44', '#3a3028', '#2a3430'], skin: '#c9a27a', sign: '#3a4a60' },
  newyork2008: { wall: '#1a2226', floor: '#22241e', accent: '#8090a0', cloth: ['#2a343a', '#3a3a34', '#26302e'], skin: '#c9a27a', sign: '#3a4a50' },
  bitcoin2026: { wall: '#1a1a24', floor: '#201c26', accent: '#c8a24a', cloth: ['#2a2a34', '#3a2a3a', '#242c30'], skin: '#c9a27a', sign: '#4a3a66' },
  genoa1622: { wall: '#1a2018', floor: '#2a2418', accent: '#c8b070', cloth: ['#3a4438', '#5a4a32', '#2f3a30'], skin: '#c9a27a', sign: '#5a5a24' },
  boston1775: { wall: '#201c16', floor: '#2c2418', accent: '#c8b888', cloth: ['#3a3a2e', '#4a3a2a', '#2f3a34'], skin: '#c9a27a', sign: '#6a5a2a' },
  chicago1893: { wall: '#1e1c18', floor: '#2a2218', accent: '#c8a060', cloth: ['#34302a', '#4a3a2c', '#2e3532'], skin: '#c9a27a', sign: '#6a4a24' },
  phrygia700bc: { wall: '#241a10', floor: '#2c2216', accent: '#c8a060', cloth: ['#4a3a28', '#5a4a32', '#3a2f24'], skin: '#b88a62', sign: '#7a5a24' },
  sardis550bc: { wall: '#241e10', floor: '#2c2416', accent: '#d8b84a', cloth: ['#4a4028', '#5a4a2a', '#3a3424'], skin: '#b88a62', sign: '#8a6a20' },
  newyork1869: { wall: '#1c1a14', floor: '#2a2418', accent: '#b8a060', cloth: ['#2f2a22', '#4a3a28', '#33402e'], skin: '#c9a27a', sign: '#6a5424' },
  newyork1986: { wall: '#16242a', floor: '#202a2c', accent: '#60a0c0', cloth: ['#263640', '#3a4a52', '#202a30'], skin: '#c9a27a', sign: '#2a5a66' },
  houston2001: { wall: '#1c2420', floor: '#2a2a1c', accent: '#60b090', cloth: ['#2a3a32', '#4a4a2a', '#303a30'], skin: '#c9a27a', sign: '#2a5a44' },
  moon1969: { wall: '#181c22', floor: '#22262a', accent: '#8fb8d8', cloth: ['#2a323c', '#3a424a', '#26303a'], skin: '#c9a27a', sign: '#3a5060' },
};

Object.assign(P, VENUES_070);

const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

/** A framed bust on the venue wall: the assemblage plaque. Headwear, collar
 *  and a typed 8-bit face carry the period; the face is a generic archetype,
 *  not a likeness. Legs without a named historical figure get a silhouetted
 *  bust. */
function plaque(g, f, c) {
  const x = 12, y = 5;
  px(g, x - 1, y - 1, 16, 20, c.accent);
  px(g, x, y, 14, 18, '#12161a');
  // A proper 8-bit head: hairline, ears, sclera/pupil, nose shade, mouth and
  // jaw. Generic features only; this stays a type, not a likeness.
  px(g, x + 3, y + 4, 8, 8, c.skin);
  px(g, x + 3, y + 4, 8, 1, '#2a2018');
  px(g, x + 2, y + 6, 1, 3, c.skin); px(g, x + 11, y + 6, 1, 3, c.skin);
  px(g, x + 4, y + 6, 2, 1, '#e8e0d0'); px(g, x + 8, y + 6, 2, 1, '#e8e0d0');
  px(g, x + 4, y + 6, 1, 1, '#1a1410'); px(g, x + 9, y + 6, 1, 1, '#1a1410');
  px(g, x + 6, y + 7, 1, 2, '#8a6248');
  px(g, x + 5, y + 10, 4, 1, '#6a3a34');
  px(g, x + 3, y + 11, 8, 1, '#a87858');
  px(g, x + 2, y + 12, 10, 5, f.depict ? '#3a3a44' : '#26262e');
  if (f.style === 'ruff') { px(g, x + 1, y + 11, 12, 2, '#d8d4c4'); px(g, x + 3, y + 2, 8, 3, '#3a3028'); }
  if (f.style === 'wig' || f.style === 'longwig') {
    px(g, x + 2, y + 2, 10, 4, '#d8d4c4');
    px(g, x + 1, y + 4, 2, 9, '#d8d4c4'); px(g, x + 11, y + 4, 2, 9, '#d8d4c4');
  }
  if (f.style === 'top') { px(g, x + 3, y - 1, 8, 5, '#14161a'); px(g, x + 1, y + 3, 12, 1, '#14161a'); }
  if (f.style === 'bowler') { px(g, x + 2, y + 2, 10, 3, '#14161a'); px(g, x + 1, y + 4, 12, 1, '#14161a'); }
  if (f.style === 'cap') { px(g, x + 2, y + 2, 10, 3, '#2a2e33'); px(g, x + 9, y + 4, 4, 1, '#2a2e33'); }
  if (f.style === 'fur') { px(g, x + 1, y + 1, 12, 4, '#4a4238'); }
  if (f.style === 'hood') { px(g, x + 1, y + 1, 12, 9, '#22222c'); px(g, x + 4, y + 5, 6, 6, '#12161a'); }
  // A nameplate, blank: the name is set in type under the panel, not baked
  // into the raster.
  px(g, x, y + 19, 14, 1, c.accent);
}

/** One merchant: boots, coat, head, era hat, and one prop. */
function figure(g, x, y, scale, c, hat, prop) {
  const s = scale;
  px(g, x + s, y + 10 * s, 2 * s, 4 * s, '#1a1a1a');        // legs
  px(g, x, y + 5 * s, 4 * s, 6 * s, c.cloth[0]);              // coat
  px(g, x + s, y + 5 * s, 2 * s, 2 * s, c.skin);              // face
  px(g, x + s, y + 5 * s, 2 * s, s, '#2a2018');                // hairline
  px(g, x + s, y + 6 * s, s, s, '#1a1410');                    // eye
  if (hat === 'wide') { px(g, x - s, y + 3 * s, 7 * s, s, '#20242a'); px(g, x + s, y + s, 3 * s, 2 * s, '#20242a'); }
  if (hat === 'tricorn') { px(g, x - s, y + 3 * s, 7 * s, s, '#1e2228'); px(g, x + s, y + 2 * s, 3 * s, 2 * s, '#1e2228'); }
  if (hat === 'top') { px(g, x + s, y - s, 3 * s, 4 * s, '#14161a'); px(g, x, y + 3 * s, 5 * s, s, '#14161a'); }
  if (hat === 'bowler') { px(g, x, y + 2 * s, 5 * s, 2 * s, '#14161a'); }
  if (hat === 'cap') { px(g, x, y + 2 * s, 5 * s, 2 * s, '#2a2e33'); px(g, x + 4 * s, y + 3 * s, s, s, '#2a2e33'); }
  if (hat === 'fur') { px(g, x - s, y + 2 * s, 7 * s, 2 * s, '#4a4238'); }
  if (hat === 'hood') { px(g, x - s, y + 2 * s, 6 * s, 3 * s, '#2a2a34'); }
  if (hat === 'wig') { px(g, x - s, y + 2 * s, 6 * s, 3 * s, '#c9c4b2'); px(g, x + s, y + 5 * s, s, 3 * s, '#c9c4b2'); }
  if (prop === 'note') px(g, x + 4 * s, y + 7 * s, 2 * s, s, '#e8e2c8');
  if (prop === 'pot') px(g, x + 4 * s, y + 8 * s, 2 * s, s, '#6a5a3a');
  if (prop === 'stack') px(g, x + 4 * s, y + 8 * s, 3 * s, 2 * s, '#d8d0b0');
  if (prop === 'screen') px(g, x + 4 * s, y + 7 * s, 2 * s, s, '#7fd8c8');
  if (prop === 'paper') px(g, x + 4 * s, y + 6 * s, 2 * s, s, '#d8d0b0');
}

/** The venue panel: architecture, counter, crowd, and era props. */
function paint(stage) {
  const era = stage.baseId || stage.id;
  const c = P[era] || P.newyork2008;
  const cv = document.createElement('canvas');
  cv.width = 40; cv.height = 132;
  const g = cv.getContext('2d');
  px(g, 0, 0, 40, 132, c.wall);
  // Panelled wall.
  px(g, 0, 0, 40, 4, c.sign);
  for (let y = 10; y < 96; y += 12) px(g, 2, y, 36, 1, 'rgba(255,255,255,0.05)');
  for (let x = 6; x < 40; x += 12) px(g, x, 8, 1, 88, 'rgba(0,0,0,0.25)');
  // Floor.
  px(g, 0, 96, 40, 36, c.floor);
  px(g, 0, 96, 40, 1, 'rgba(255,255,255,0.12)');
  for (let x = 0; x < 40; x += 8) px(g, x, 100, 1, 32, 'rgba(0,0,0,0.18)');
  // A counter or bench.
  px(g, 0, 86, 40, 3, c.accent);
  px(g, 2, 89, 36, 2, 'rgba(0,0,0,0.35)');
  plaque(g, figureFor(era), c);
  // Era props behind the crowd.
  if (era === 'amsterdam1602') { px(g, 4, 62, 10, 22, '#2f3a3a'); px(g, 6, 64, 6, 6, '#c8a24a'); }
  if (era === 'london1720') { px(g, 28, 58, 8, 26, '#3a3028'); px(g, 30, 60, 4, 4, '#c8a24a'); }
  if (era === 'paris1720') { px(g, 2, 60, 12, 24, '#3a2f44'); for (let i = 0; i < 4; i++) px(g, 4, 63 + i * 5, 8, 1, '#c9c4b2'); }
  if (era === 'vienna1873') { px(g, 26, 56, 12, 28, '#2f3a46'); for (let i = 0; i < 5; i++) px(g, 28, 59 + i * 5, 8, 1, '#b8a060'); }
  if (era === 'berlin1923') { px(g, 2, 70, 16, 14, '#4a3a2e'); px(g, 4, 72, 12, 10, '#d8d0b0'); px(g, 22, 78, 12, 6, '#d8d0b0'); }
  if (era === 'newyork1929') { px(g, 24, 50, 14, 34, '#2f3a36'); for (let i = 0; i < 6; i++) px(g, 26, 53 + i * 5, 10, 1, '#a8b070'); }
  if (era === 'budapest1946') { px(g, 2, 66, 14, 18, '#3a3230'); for (let i = 0; i < 3; i++) px(g, 4, 69 + i * 5, 10, 1, '#c0705a'); }
  if (era === 'tokyo1989') { px(g, 24, 52, 14, 32, '#20282e'); for (let i = 0; i < 5; i++) px(g, 26, 55 + i * 5, 10, 2, i % 2 ? '#60b0c0' : '#3a4a52'); }
  if (era === 'mexico1994') { px(g, 2, 64, 14, 20, '#3a4438'); px(g, 4, 66, 10, 8, '#b0a060'); }
  if (era === 'moscow1998') { px(g, 24, 58, 14, 26, '#2f3a44'); px(g, 26, 60, 10, 6, '#8090b0'); }
  if (era === 'newyork2008') { for (let i = 0; i < 3; i++) { px(g, 24, 54 + i * 12, 12, 8, '#20282a'); px(g, 26, 56 + i * 12, 8, 4, '#8090a0'); } }
  if (era === 'bitcoin2026') { for (let i = 0; i < 9; i++) px(g, 4 + (i * 4) % 30, 50 + i * 5, 2, 2, i % 2 ? '#c8a24a' : '#6a5aa0'); }
  // The crowd, back row then front row.
  const hats = {
    amsterdam1602: 'wide', london1720: 'tricorn', paris1720: 'wig', vienna1873: 'top',
    berlin1923: 'bowler', newyork1929: 'cap', budapest1946: 'fur', tokyo1989: 'cap',
    mexico1994: 'cap', moscow1998: 'fur', newyork2008: 'cap', bitcoin2026: 'hood',
  };
  const props = {
    amsterdam1602: ['note', 'paper', 'note'], london1720: ['pot', 'paper', 'pot'],
    paris1720: ['paper', 'note', 'note'], vienna1873: ['paper', 'note', 'paper'],
    berlin1923: ['stack', 'stack', 'paper'], newyork1929: ['paper', 'paper', 'screen'],
    budapest1946: ['paper', 'stack', 'paper'], tokyo1989: ['screen', 'paper', 'screen'],
    mexico1994: ['paper', 'note', 'paper'], moscow1998: ['stack', 'paper', 'stack'],
    newyork2008: ['screen', 'screen', 'paper'], bitcoin2026: ['screen', 'screen', 'screen'],
  };
  const hat = hats[era] || 'cap';
  const pr = props[era] || ['paper', 'paper', 'paper'];
  figure(g, 3, 62, 1, c, hat, pr[0]);
  figure(g, 16, 58, 1, c, hat, pr[1]);
  figure(g, 29, 63, 1, c, hat, pr[2]);
  figure(g, 9, 74, 1, c, hat, pr[1]);
  figure(g, 23, 76, 1, c, hat, pr[0]);
  // Foreground rail.
  px(g, 0, 128, 40, 4, c.accent);
  return cv;
}

/* ── The gallery ───────────────────────────────────────────────────────────
 * Two box seats above the venue panels, occupied by a pair of era-appropriate
 * CFOs who sip, snack, read folders and heckle the market. They are deliberately
 * tiny and low-alpha: the playfield stays the subject. The quips are short, the
 * gestures are slow, and every session reseeds the seating order, props, walk-ons
 * and line deck.
 *
 * Karma is not a badge here. The school decides the awning tint, the desk prop
 * (ticker tape, coin stack, stamp pad or shared bowl), the folder paper and the
 * line deck, and conviction sets how often the clerks arrive. The choice made in
 * the intake questions is visible in the margins all session.
 */
const SCHOOL_GALLERY = {
  market: { accent: '#60e0a0', paper: '#cfe4c8', drink: 'coffee', snack: 'ticker', prop: 'tape',
    label: 'MARKET', lines: [
      'THE BID IS A MOOD.', 'HE CALLS THAT LIQUIDITY.', 'THE SPREAD PAYS FOR THE SEAT.',
      'ANOTHER PERFECTLY PRICED LOSS.', 'THE TAPE JUST REPRICES.', 'HE BOUGHT THE TOP AGAIN.',
      'MARGIN IS A VERB, APPARENTLY.', 'THE CROWD IS THE COLLATERAL.', 'READ THE DEPTH, NOT THE HEADLINE.',
    ] },
  credit: { accent: '#ffd27a', paper: '#e6d5a8', drink: 'port', snack: 'biscuit', prop: 'coins',
    label: 'CREDIT', lines: [
      'THE COVENANT HAS A COVENANT.', 'THAT IS NOT A HAIRCUT, IT IS A SCALP.', 'THE COUPON WAS A PROMISE.',
      'READ THE INDENTURE.', 'THE COLLATERAL IS THE WEATHER.', 'A DEFAULT IS A NEGOTIATION.',
      'THE SYNDICATE WILL REMEMBER THIS.', 'THE SPREAD IS THE STORY.', 'SIGN HERE, AND HERE, AND HERE.',
    ] },
  state: { accent: '#8fb8ff', paper: '#d8e2f0', drink: 'tea', snack: 'ration', prop: 'stamp',
    label: 'STATE', lines: [
      'WHERE IS THE STAMP?', 'THAT FOLDER IS OUT OF ORDER.', 'THE AUDIT IS THE PRODUCT.',
      'FILE IT UNDER OPTIMISM.', 'THE TAX IS THE FLOOR.', 'NO RECEIPT, NO CLAIM.',
      'THE RULE OUTLIVES THE RULER.', 'THIS PAGE NEEDS A SECOND SEAL.', 'THE QUEUE IS THE POLICY.',
    ] },
  commons: { accent: '#c8a6ff', paper: '#e0d4ee', drink: 'cider', snack: 'bread', prop: 'bowl',
    label: 'COMMONS', lines: [
      'PASS THE PLATE.', 'THE POOL IS THE POINT.', 'WHO MAINTAINS THE DESK?',
      'SHARE THE LOSS, SHARE THE SEAT.', 'THE LEDGER IS A COMMONS.', 'CARE IS NOT FREE; IT IS SHARED.',
      'THE MUTUAL DOES NOT HECKLE.', 'SOMEONE SET THE CHAIRS OUT.', 'THE BOWL IS ALREADY EMPTY.',
    ] },
  none: { accent: '#c8a24a', paper: '#d8c8a0', drink: 'coffee', snack: 'pretzel', prop: 'folder',
    label: 'ECLECTIC', lines: [
      'HE CALLS THAT A MARKET.', 'THE CHAIR IS THE ONLY FIXED COST.', 'A FOLDER IS A PROMISE WITH SEQUINS.',
      'THE COFFEE IS MARKED TO MARKET.', 'ANOTHER CENTURY, SAME QUEUE.', 'THE DESK IS SHORT THE TRUTH.',
      'SOMEONE HAS TO SIGN FOR IT.', 'THE SEAT IS COLLATERAL.', 'THE CLERK IS THE REAL ASSET.',
      'THIS IS NOT INVESTMENT ADVICE.', 'THE TAPE IS THE ONLY WEATHER.', 'NOTE THE DATE, NOT THE MOOD.',
    ] },
};

function galleryHash(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function galleryRng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const GESTURE_DUR = { sip: 2.8, snack: 2.4, folder: 5.8, whisper: 3.0, laugh: 1.9, stamp: 2.4, read: 3.4, idle: 2.2 };

// The ticker is a nineteenth-century object. Before the telegraph, the market
// desk reads a subscription book or a price ledger; the prop is chosen by era
// so the gallery does not put a stock ticker in 1602 Amsterdam.
const EARLY_MODERN = new Set(['amsterdam1602', 'genoa1622', 'london1720', 'paris1720', 'boston1775']);

/** A laid-out pair of panels plus their live date plates and the box seats. */
export class VenueStrip {
  constructor(scene, stage) {
    this.scene = scene;
    this.stage = stage;
    this.era = stage.baseId || stage.id;
    this.leftKey = `venueL_${this.era}`;
    this.rightKey = `venueR_${this.era}`;
    const cv = paint(stage);
    if (!scene.textures.exists(this.leftKey)) scene.textures.addCanvas(this.leftKey, cv);
    // The right panel is the same scene mirrored, so the two margins frame the
    // tape instead of duplicating it.
    const cv2 = document.createElement('canvas');
    cv2.width = 40; cv2.height = 132;
    const g2 = cv2.getContext('2d');
    g2.translate(40, 0); g2.scale(-1, 1); g2.drawImage(cv, 0, 0);
    if (!scene.textures.exists(this.rightKey)) scene.textures.addCanvas(this.rightKey, cv2);
    const mk = (key, x, y, flip) => scene.add.image(x, y, key)
      .setOrigin(0, 0).setDepth(6).setScale(2).setFlipX(flip)
      .setAlpha(0.5);
    this.left = mk(this.leftKey, 48, 168, false);
    this.right = mk(this.rightKey, W - 48 - 80, 168, false);
    for (const img of [this.left, this.right]) {
      if (img.texture?.setFilter) img.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    const label = { fontFamily: '"Courier New", monospace', fontSize: '8px', color: '#8fa6a8', lineSpacing: 3 };
    this.dateLeft = scene.add.text(48, 440, '', label).setOrigin(0, 0).setDepth(6).setAlpha(0.75);
    this.dateRight = scene.add.text(W - 48, 440, '', label).setOrigin(1, 0).setDepth(6).setAlpha(0.75);
    this.t = 0;

    // The gallery is a live vector overlay. The baked venue panels stay cached
    // per era; the box seats change per session because their seed includes the
    // session id and the run seed.
    this.karma = scene.karma || null;
    this.school = this.karma?.school || 'none';
    this.tier = clampTier(this.karma?.tier || 0);
    this.style = SCHOOL_GALLERY[this.school] || SCHOOL_GALLERY.none;
    this.prop = this.style.prop === 'tape' && EARLY_MODERN.has(this.era) ? 'book' : this.style.prop;
    this.seed = galleryHash(`${stage.id}:${scene.run?.seed || 0}:${this.school}:${this.tier}`);
    this.lifeT = 0;
    this.lifePaintT = 0;
    this.lifeGfx = scene.add.graphics().setDepth(6.25).setAlpha(0.86);
    const bubbleStyle = {
      fontFamily: '"Courier New", monospace', fontSize: '7px', color: '#d6e6e8',
      backgroundColor: '#070c10', padding: { x: 3, y: 2 }, wordWrap: { width: 132 },
    };
    this.bubbles = [
      scene.add.text(36, 90, '', bubbleStyle).setOrigin(0, 0).setDepth(6.45).setAlpha(0),
      scene.add.text(W - 168, 90, '', bubbleStyle).setOrigin(0, 0).setDepth(6.45).setAlpha(0),
    ];
    this.sides = [0, 1].map((i) => this.makeSide(i));
    this.paintLife();
  }

  makeSide(i) {
    const rng = galleryRng(this.seed ^ Math.imul(i + 1, 0x9e3779b1));
    const deck = this.style.lines.slice();
    for (let k = deck.length - 1; k > 0; k--) {
      const j = Math.floor(rng() * (k + 1));
      [deck[k], deck[j]] = [deck[j], deck[k]];
    }
    return {
      rng, deck, deckAt: 0, lastLine: '',
      next: 1.2 + rng() * 3.5, started: -1, dur: 2, kind: 'idle', p: 0,
      line: '', bubbleAt: -1, bubbleUntil: -1,
      visitor: null, visitorKind: null,
      seats: [0, 1].map((s) => ({
        phase: rng() * Math.PI * 2,
        mood: rng() < 0.5 ? 'grump' : 'smile',
        gesture: 'idle', folder: false,
      })),
    };
  }

  say(i) {
    const s = this.sides[i];
    if (s.deckAt >= s.deck.length) {
      const rng = s.rng;
      for (let k = s.deck.length - 1; k > 0; k--) {
        const j = Math.floor(rng() * (k + 1));
        [s.deck[k], s.deck[j]] = [s.deck[j], s.deck[k]];
      }
      s.deckAt = 0;
    }
    let line = s.deck[s.deckAt++];
    if (line === s.lastLine && s.deck.length > 1) line = s.deck[s.deckAt++ % s.deck.length];
    s.lastLine = line;
    s.line = line;
    s.bubbleAt = this.lifeT;
    s.bubbleUntil = this.lifeT + 3.4;
  }

  newEvent(i) {
    const s = this.sides[i];
    const r = s.rng;
    const roll = r();
    let kind = 'idle';
    if (this.tier >= 1 && roll < 0.16 + this.tier * 0.05) kind = 'folder';
    else if (roll < 0.36) kind = 'sip';
    else if (roll < 0.52) kind = 'snack';
    else if (roll < 0.66) kind = 'whisper';
    else if (roll < 0.79) kind = 'laugh';
    else if (roll < 0.89) kind = 'stamp';
    else if (roll < 0.95) kind = 'read';
    s.kind = kind;
    s.started = this.lifeT;
    s.dur = GESTURE_DUR[kind] || 2.2;
    s.p = 0;
    for (const seat of s.seats) seat.gesture = kind;
    if (kind === 'folder') {
      s.visitor = { phase: 0, dur: 6.4, from: r() < 0.5 ? -1 : 1, who: ['CLERK', 'AUDITOR', 'COURIER', 'BROKER'][Math.floor(r() * 4)] };
      s.seats[0].folder = false;
    }
    if (kind === 'sip' || kind === 'snack' || kind === 'folder' || r() < 0.38) this.say(i);
    const heat = this.tier * 0.85;
    s.next = this.lifeT + s.dur + 2.4 + r() * 4.6 - heat;
  }

  /** The quip currently on the bubble, or ''. */
  deskLine() {
    let best = '';
    for (const s of this.sides) {
      if (s.line && this.lifeT >= s.bubbleAt && this.lifeT <= s.bubbleUntil + 1) best = s.line;
    }
    return best;
  }

  /** The exact day on the chart, printed under the venue. */
  setDate(text) {
    const f = figureFor(this.era);
    const chain = UNITS[this.era]?.chain || '';
    const tag = `${this.style.label} DESK${this.tier ? ` · TIER ${this.tier}` : ' · NO DOCTRINE'}`;
    const plate = `${f.short}\n${f.role}\n${chain}\n${text}\n${tag}`;
    if (this.dateLeft) this.dateLeft.setText(plate);
    if (this.dateRight) this.dateRight.setText(plate);
  }

  update(dt, lift) {
    this.t += dt;
    this.lifeT += dt;
    // A slow gas-lamp flicker keeps the panels from reading as stickers.
    const a = 0.46 + Math.sin(this.t * 0.9) * 0.045 + Math.sin(this.t * 2.3) * 0.018;
    if (this.left) this.left.setAlpha(a);
    if (this.right) this.right.setAlpha(a);
    for (let i = 0; i < this.sides.length; i++) {
      const s = this.sides[i];
      if (this.lifeT >= s.next) this.newEvent(i);
      s.p = s.started >= 0 ? Math.max(0, Math.min(1, (this.lifeT - s.started) / s.dur)) : 0;
      if (s.visitor) {
        s.visitor.phase = Math.min(1, (this.lifeT - s.started) / s.visitor.dur);
        // The folder only appears in the CFO's hands after the clerk reaches
        // the seat. Before that it is the visitor's folder, not a lap prop.
        if (s.visitor.phase >= 0.45) s.seats[0].folder = true;
        if (s.visitor.phase >= 1) { s.visitor = null; s.seats[0].folder = false; }
      }
      const b = this.bubbles[i];
      if (b) {
        const vis = s.line && this.lifeT >= s.bubbleAt && this.lifeT < s.bubbleUntil;
        const alpha = vis ? Math.min(1, (this.lifeT - s.bubbleAt) * 3, (s.bubbleUntil - this.lifeT) * 2) : 0;
        if (s.line !== b.text) b.setText(s.line);
        b.setAlpha(Math.max(0, alpha) * 0.9);
      }
    }
    // The box seats are ambient scenery, not a 60 Hz simulation. Repainting
    // the vector cells at 20 Hz keeps the sip/snack gestures legible and gives
    // the playfield back the frame budget the gallery would otherwise take.
    this.lifePaintT += dt;
    if (this.lifePaintT >= 0.05) {
      this.lifePaintT = 0;
      this.paintLife();
    }
  }

  paintLife() {
    const g = this.lifeGfx;
    if (!g) return;
    g.clear();
    this.drawBalcony(48, 0);
    this.drawBalcony(W - 128, 1);
  }

  /** One box seat. Coordinates are in 2 px hardware-pixel cells. */
  drawBalcony(x0, idx) {
    const g = this.lifeGfx;
    const s = this.sides[idx];
    const c = this.style.accent;
    const y0 = 112;
    const cell = (cx, cy, w, h, col, alpha = 1) => {
      g.fillStyle(col, alpha);
      g.fillRect(x0 + cx * 2, y0 + cy * 2, w * 2, h * 2);
    };
    // The box: dark back, awning, pillars, rail. It is the same 40-cell width
    // as the venue panel below, so the two read as one architectural stack.
    cell(0, 0, 40, 28, '#070c10', 0.9);
    cell(0, 0, 40, 1, c, 0.75);
    cell(0, 27, 40, 1, c, 0.6);
    for (let i = 0; i < 10; i++) cell(i * 4, 1, 4, 2, i % 2 ? c : '#1a2228', i % 2 ? 0.45 : 0.8);
    cell(0, 3, 1, 22, c, 0.45); cell(39, 3, 1, 22, c, 0.45);
    cell(2, 23, 36, 1, '#2a2018', 0.9);
    for (let i = 0; i < 9; i++) cell(4 + i * 4, 24, 1, 3, c, 0.28);
    // School pennant: three tiny strips in the school's colour on the outer
    // corner. It is the one place the alignment is named without a label.
    const px0 = idx === 0 ? 1 : 36;
    cell(px0, 4, 3, 1, c, 0.8); cell(px0, 5, 3, 1, c, 0.55); cell(px0, 6, 2, 1, c, 0.35);
    // Desk prop between the seats.
    this.drawDeskProp(cell, c);
    this.drawHeckler(x0, y0, 4, idx, 0);
    this.drawHeckler(x0, y0, 22, idx, 1);
    if (s.visitor) this.drawVisitor(x0, y0, idx, s.visitor);
  }

  drawDeskProp(cell, c) {
    if (this.prop === 'tape') {
      for (let i = 0; i < 6; i++) cell(14 + i * 2, 20, 1, 2, c, 0.32 + (i % 2) * 0.15);
    } else if (this.prop === 'book') {
      // An open subscription book: two leaves and a ruled gutter.
      cell(13, 20, 8, 2, this.style.paper, 0.4);
      cell(13, 19, 8, 1, this.style.paper, 0.25);
      cell(16, 19, 1, 2, c, 0.45);
      cell(14, 21, 2, 1, c, 0.3); cell(18, 21, 2, 1, c, 0.3);
    } else if (this.prop === 'coins') {
      for (let i = 0; i < 3; i++) cell(16, 21 - i, 3, 1, this.style.paper, 0.5 + i * 0.1);
    } else if (this.prop === 'stamp') {
      cell(15, 21, 4, 2, '#2a2018', 0.9); cell(16, 19, 2, 2, c, 0.6);
    } else if (this.prop === 'bowl') {
      cell(16, 21, 5, 1, this.style.paper, 0.5); cell(17, 20, 3, 1, this.style.paper, 0.35);
    } else {
      cell(15, 21, 5, 2, this.style.paper, 0.35); cell(15, 20, 5, 1, this.style.paper, 0.25);
    }
  }

  drawHeckler(x0, y0, cx, idx, seatIdx) {
    const g = this.lifeGfx;
    const s = this.sides[idx];
    const st = s.seats[seatIdx];
    const c = this.style.accent;
    const t = this.lifeT + st.phase;
    const laugh = st.gesture === 'laugh' ? Math.sin(t * 16) * 0.8 : 0;
    const lean = st.gesture === 'whisper' ? (seatIdx === 0 ? 1 : -1) * 2.2 : 0;
    const x = cx * 2 + lean;
    const y = y0 + laugh;
    const cell = (ox, oy, w, h, col, alpha = 1) => {
      g.fillStyle(col, alpha);
      g.fillRect(x0 + x + ox * 2, y + oy * 2, w * 2, h * 2);
    };
    // Chair back, coat, head, hat. A rounded shoulder is two cells; the point
    // is the silhouette, not a portrait.
    cell(1, 17, 11, 1, '#2a2018', 0.9);
    cell(2, 18, 9, 5, c, 0.22);
    cell(3, 16, 7, 2, '#1a2028', 0.9);
    cell(5, 9, 5, 6, '#c9a27a', 0.85);
    cell(5, 8, 5, 2, '#20242a', 0.95);
    if (this.era === 'tokyo1989' || this.era === 'newyork2008') cell(5, 8, 5, 1, c, 0.35);
    // Eyes and mouth; the mood is one pixel.
    cell(6, 11, 1, 1, '#1a1410', 0.9); cell(8, 11, 1, 1, '#1a1410', 0.9);
    if (st.mood === 'smile') cell(7, 13, 2, 1, '#6a3a34', 0.8);
    else cell(7, 13, 2, 1, '#1a1410', 0.6);
    // Arm and prop. The gesture is read as a held object near the head or lap.
    const p = s.p;
    const raise = st.gesture === 'sip' ? Math.sin(Math.min(1, p * 1.4) * Math.PI) * 5
      : st.gesture === 'snack' ? Math.sin(Math.min(1, p * 1.6) * Math.PI) * 4
        : st.gesture === 'stamp' ? Math.max(0, 1 - Math.abs(p - 0.55) * 4) * 4
          : 0;
    cell(9, 15 - raise, 2, 1, c, 0.35);
    cell(9, 14 - raise, 1, 2, '#c9a27a', 0.8);
    if (st.gesture === 'sip') cell(9, 12 - raise, 2, 2, this.style.drink === 'tea' ? '#d8e2f0' : '#8a5a2a', 0.9);
    else if (st.gesture === 'snack') cell(9, 12 - raise, 1, 1, this.style.paper, 0.9);
    else if (st.gesture === 'stamp') cell(8, 18, 3, 2, this.style.paper, 0.75);
    if (st.folder || st.gesture === 'read') {
      cell(2, 19, 8, 3, this.style.paper, 0.6);
      cell(2, 19, 8, 1, c, 0.5);
      if (st.gesture === 'read' && Math.sin(t * 2.2) > 0) cell(7, 19, 2, 2, this.style.paper, 0.9);
    }
    // A steam wisp from the cup on the desk when the CFO is not drinking.
    if (st.gesture === 'idle' && Math.sin(t * 1.5) > 0.75) {
      cell(10, 16 - (t * 3 % 4), 1, 1, c, 0.18);
    }
  }

  drawVisitor(x0, y0, idx, v) {
    const g = this.lifeGfx;
    const s = this.sides[idx];
    const c = this.style.accent;
    // Enter from the screen edge, stop at the first seat, hand over, leave.
    const p = v.phase;
    const inX = v.from < 0 ? -10 + Math.min(0.45, p) / 0.45 * 20 : 50 - Math.min(0.45, p) / 0.45 * 20;
    const outX = v.from < 0 ? 10 - Math.max(0, p - 0.6) / 0.4 * 22 : 30 + Math.max(0, p - 0.6) / 0.4 * 22;
    const cx = p < 0.6 ? inX : outX;
    const y = y0 + 21;
    const cell = (ox, oy, w, h, col, alpha = 1) => {
      g.fillStyle(col, alpha);
      g.fillRect(x0 + cx * 2 + ox * 2, y + oy * 2, w * 2, h * 2);
    };
    cell(0, 5, 5, 6, c, 0.22);
    cell(1, 0, 3, 4, '#c9a27a', 0.7);
    cell(1, -1, 3, 1, '#20242a', 0.8);
    if (p < 0.5) {
      cell(5, 3, 2, 4, this.style.paper, 0.75);
      cell(5, 3, 2, 1, c, 0.5);
    }
    if (p > 0.42 && p < 0.62) {
      // The handoff: the folder moves from the clerk's hand to the seat.
      cell(2, 4, 1, 1, '#c9a27a', 0.8);
    }
    // A one-cell walk cycle, so the visitor does not glide.
    const step = Math.sin(this.lifeT * 9 + idx) > 0 ? 1 : 0;
    cell(1, 10, 1, 2 + step, '#20242a', 0.7);
    cell(3, 10, 1, 3 - step, '#20242a', 0.7);
  }

  destroy() {
    for (const o of [this.left, this.right, this.dateLeft, this.dateRight, this.lifeGfx, ...(this.bubbles || [])]) if (o) o.destroy();
    this.left = this.right = this.dateLeft = this.dateRight = this.lifeGfx = null;
    this.bubbles = [];
  }
}

function clampTier(v) {
  return Math.max(0, Math.min(3, Math.round(v || 0)));
}
