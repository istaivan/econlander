/**
 * PlayScene — the flight.
 *
 * ONE ENGINE, FORTY-EIGHT PROJECTIONS. Every mode shares the same market tape,
 * the same ship resources, the same hazards, coins, events and HUD. What
 * changes is how the tape is projected into the playfield and how the ship
 * moves. The original eight:
 *
 *   lander    fixed camera, gravity, the tape is the ground
 *   scramble  horizontal scroller, the tape is floor and ceiling
 *   sectionz  horizontal corridor, the tape is two collapsing walls
 *   gyruss    polar, the tape is a ring around the exchange
 *   vanguard  vertical tape, the tape is the left and right wall
 *   zaxxon/viewpoint  oblique ridge; altitude is leverage
 *   moonpatrol  rover on the tape contour
 *
 * The nineteen 0.58–0.59 readings of the same tape:
 *
 *   breach      station hull and three locks
 *   facility    floor plan, cases and a cloak
 *   loop        a drawn lasso that captures what it encloses
 *   containment a core line that must be defended by deflection
 *   dogfight    a wrapping arena around the horizon
 *   armor       a flat shelf, a tank, ricocheting shells
 *   seapatrol   a coastline and dive bombers
 *   circuit     the tape's slope is the road itself
 *   interceptor the same road with weapons and traffic
 *   gravitywell the tape's centre is a planet with three bunkers
 *
 * The ten 0.60 field readings (canalrun, crossing, tread, relief, clockwind,
 * century84, escort, dualfront, deckbattle, rotorwing) share a full-canvas
 * three-mark mission grammar; each has its own marks and in-universe tape.
 *
 * The scroll rate is the market's own tempo (see systems/terrain.marketRate),
 * so "how fast the minutes go" is not a HUD decoration: it is the speed at
 * which the level tries to kill you.
 */
import { G, SCENES } from '../core/game.js';
import { W, H, COL, textStyle, frame, dashed, ticks, clamp, lerp } from '../core/theme.js';
import { stageCurrency, stamp, tms } from '../data/markets.js';
import { stageFor, campaignLength, warpTransition, warpCharge, SESSIONS_PER_ERA, MODE_OBJECTIVE, MODE_CONTROL } from '../data/campaign.js';
import { commerceFor, commerceGlyph, tickerAt } from '../systems/commerce.js';
import { sessionBudget } from '../systems/budget.js';
import { eventsForStage, humdrumFor, modeEventsFor } from '../data/events.js';
import { CONCEPTS } from '../data/concepts.js';
import { MUSIC_CONCEPTS } from '../data/music.js';
import { MIDI_TRACKS } from '../data/midi.js';
import { Tape, marketRate, sessionClock } from '../systems/terrain.js';
import { modifiers, bankNominal, createRun, syncClient } from '../core/run.js';
import { makeJourney, writeSave, insertScore, qualifies, hashString } from '../core/state.js';
import { bindKeys, makeInput, clearHeld, lockInput } from '../core/input.js';
import { MusicTick } from '../systems/musicdisplay.js';
import { Tutorial } from '../systems/tutorial.js';
import { UNITS, formatUnits, formatMinor } from '../data/subunits.js';
import { CurrencyField, CoinRain, HOLO_BTC_KEY, HOLO_BTC_URL } from '../systems/currency.js';
import { VenueStrip } from '../systems/venues.js';
import { CURRENCY_PLATES } from '../data/coinplates.js';
import { COIN_FACES } from '../data/coinfaces.js';
import { curioFor } from '../data/curios.js';
import { drawCurio } from '../systems/curios.js';
import { cardById } from '../data/cards.js';
import { SCHOOLS, QUIRKS, karmaState, matchup, counterThesis } from '../data/doctrine.js';
import { drawMenagerie, drawLlamaPop } from '../systems/menagerie.js';
import { denomLine, billsFor } from '../data/subunits.js';
import { shipLander, shipDart, shipPennybags, enemyGlyph, coin as coinGlyph, pad as padGlyph, bossGlyph, exchangeGlyph, note, moonRover, MOON_ROVER_GROUND_CLEARANCE, earthCrescent, vectorNumber } from '../systems/vectors.js';
import { environmentFor, drawEnvironment, streetFor, drawStreetStatic, drawStreetLife, drawStreetFar, drawStreetNear, drawStreetWatchers, streetPlan, streetOffsets, streetWatchers, watcherHeat, watcherState, assignVariant, applyVariantMotion, drawVariantMark } from '../systems/diversity.js';
/** The era's own obverse or reverse for a pickup, if a free plate exists.
 *  A stage with only one photographed face uses that face; nothing is faked. */
const PLATE_ALIAS = { genoa1622: 'vienna1873', boston1775: 'london1720', chicago1893: 'newyork1929' };
function pickupPlate(stageId, face) {
  // Prefer the era's own cleaned faces. The alias is only for an era with no
  // plate of its own; Boston, Genoa and Chicago now have their own money.
  const own = COIN_FACES[stageId];
  if (own) return face === 'b' ? own.b : own.a;
  const id = PLATE_ALIAS[stageId] || stageId;
  const f = COIN_FACES[id];
  if (f) return face === 'b' ? f.b : f.a;
  return CURRENCY_PLATES[`coin_${id}_${face}`] || CURRENCY_PLATES[`coin_${id}`] || null;
}
// Data-URI decodes in flight, so a dozen coins don't each start their own.
const PLATE_PENDING = new Set();
function ensurePlate(scene, key, uri) {
  if (!uri || scene.textures.exists(key) || PLATE_PENDING.has(key)) return;
  PLATE_PENDING.add(key);
  const im = new Image();
  im.onload = () => {
    PLATE_PENDING.delete(key);
    if (!scene.textures.exists(key)) scene.textures.addImage(key, im);
  };
  im.onerror = () => PLATE_PENDING.delete(key);
  im.src = uri;
}
// Enemies that are drawn as a disc, so a struck face can sit inside the ring.
// Wedges (margin), arrows (short) and notes (printer) keep their plain glyph.
const DISC_ENEMY = new Set(['bubble', 'tranche', 'whale', 'zaitech', 'tesobono', 'gko']);

// Spawn hygiene. The budget decides how busy a session is, but two wall-of-
// hazards grammars (Rotor Wing, Breach) could stack a dozen bodies on their
// spawn rail in one beat, and a rotor wing with no gap is not harder, it is
// unreadable. These caps only bite above the budget's own enemy cap.
const MODE_ENEMY_CAP = {
  rotorwing: 6, breach: 5, dualfront: 8, deckbattle: 7, dogfight: 4,
  seapatrol: 5, containment: 10, hive: 6, tower: 6, keep: 6, island: 7,
  arkanoid: 0, icarus: 5, assault: 7, assaultplus: 9,
  vanguard: 14,
  rushn: 6, netrek: 5, blacktiger: 6, gauntlet: 7, gauntlet2: 8,
  gyromite: 6, vsgumshoe: 5, munchkin: 6, venture: 8,
};
const SPAWN_COOLDOWN = 0.42;

/** The rare layer's pressure valve.
 *
 * A build that has taken many cards and climbed the weapon ladders is a build
 * the deck has already rewarded; the curios are the back-balance, so their
 * spawn rate and payout rise with the same heat. This is deliberately kept out
 * of `modifiers`: it reads the shape of the build, it does not change it. */
function buildHeat(run) {
  const levels = Object.values(run.weapons || {}).reduce((a, b) => a + b, 0) - 3;
  return clamp(0.25 + (run.cards?.length || 0) * 0.035 + Math.max(0, levels) * 0.06 +
    (run.cleared?.length || 0) * 0.012, 0.25, 1.6);
}
/** The axis the drafted cards actually reward, so the right curio finds it. */
function buildBias(run) {
  const b = { fire: 0, shield: 0, speed: 0, greed: 0 };
  for (const id of run.cards || []) {
    const e = cardById(id)?.effect || {};
    b.fire += (e.spread || 0) * 2 + (e.damage ? e.damage - 1 : 0) + (e.fireRate ? (1 - e.fireRate) * 3 : 0) + (e.crit || 0) * 4 + (e.rear ? 1 : 0);
    b.shield += (e.armor || 0) * 4 + (e.shieldMax || 0) / 25 + (e.shieldRegen || 0) / 3 + (e.phase || 0) / 4 + (e.put || 0);
    b.speed += (e.thrust ? e.thrust - 1 : 0) * 4 + (e.bulletSpeed ? e.bulletSpeed - 1 : 0) * 3 + (e.magnet ? e.magnet / 80 : 0) + (e.slowMo ? (1 - e.slowMo) * 4 : 0);
    b.greed += (e.pickupMult ? e.pickupMult - 1 : 0) * 3 + (e.scoreMult || 0) * 2 + (e.interest || 0) / 4 + (e.volScore || 0) + (e.arbitrage ? 1 : 0);
  }
  return b;
}
function curioWeight(run) {
  const b = buildBias(run);
  const max = Math.max(1, b.fire, b.shield, b.speed, b.greed);
  return { bias: b, norm: { fire: b.fire / max, shield: b.shield / max, speed: b.speed / max, greed: b.greed / max } };
}

/** The one-line doctrinal weather report under the scanner. */
function karmaWeatherLine(k, wild = 1) {
  if (!k || k.tier === 0) return 'DOCTRINE WEATHER · ECLECTIC · NO SCHOOL HAS THE TAPE';
  const s = SCHOOLS[k.school];
  const w = wild > 1.12 ? ` · WILD ×${wild.toFixed(1)}` : '';
  return `DOCTRINE WEATHER · ${s.weather} · ${s.weatherNote.toUpperCase()}${w}`;
}

/** A spawn height that does not land on top of a hazard already on the rail.
 *  Tries six times, then takes the last draw; a cap is never a guarantee of an
 *  empty lane, only of a legible one. */
function separatedY(enemies, lo, hi, gap = 46) {
  let y = lo + Math.random() * (hi - lo);
  for (let i = 0; i < 6; i++) {
    if (!enemies.some((e) => Math.abs((e.y || 0) - y) < gap)) break;
    y = lo + Math.random() * (hi - lo);
  }
  return y;
}
// Legs whose money is paper get paper hazards, whatever their nominal type —
// a note is the era's own creature, not a rare special case.
const PAPER_LEGS = new Set(['vienna1873', 'berlin1923', 'newyork1929', 'budapest1946',
  'tokyo1989', 'mexico1994', 'moscow1998', 'newyork2008']);

const TAU = Math.PI * 2;
const TOP = 96;
const BOT = 604;

// Touchdown envelope, in pixels per second. 0.52 shipped 48 vertical / 34
// lateral; at the lander's 26 px/s² gravity that is a knife-edge, not a
// landing. 120 / 85 is the same profile at 2.5× the tolerance.
const LAND_VY = 120;
const LAND_VX = 85;

// Nominal face value and XDR worth per coin, per market. The nominal number is
// what the era would print; the XDR number is the purchasing-power weight the
// run banks. Budapest is deliberately near-worthless: that is the inflation
// tax, and the reason Indexation exists.
const COIN = {
  amsterdam1602: [1, 2.0], london1720: [1, 2.2], paris1720: [100, 2.4],
  vienna1873: [10, 2.0], berlin1923: [50000, 1.6], newyork1929: [1, 2.2],
  budapest1946: [1e10, 0.03], tokyo1989: [1000, 1.9], mexico1994: [10, 2.0],
  moscow1998: [100, 1.7],   newyork2008: [1, 2.2], bitcoin2026: [0.0001, 3.0],
  moon1969: [1, 2.6],
  genoa1622: [1, 2.0], boston1775: [1, 1.4], chicago1893: [1, 2.1],
};

// The ten grammars that use the generic 2D field and their own glyphs. They
// still read the same tape; they do not use the disc/note enemy art, which is
// why the drawing and collision paths branch once instead of pretending a
// racing car is a banknote.
const FIELD_MODES = new Set(['canalrun', 'crossing', 'tread', 'relief', 'clockwind', 'century84', 'escort', 'dualfront', 'deckbattle', 'rotorwing',
  'ford', 'grid', 'round']);
const NEW_MODES = new Set(['breach', 'facility', 'loop', 'containment', 'dogfight',
  'armor', 'seapatrol', 'circuit', 'interceptor', 'gravitywell', 'rally', 'labyrinth', 'orbitwatch',
  'intruder', 'aftermath', 'hive', 'vault', 'tower', 'island',
  'orchard', 'keep', 'minecart', 'turnstile',
  // v0.65: the ascent, the wall and the two armoured tranches.
  'icarus', 'arkanoid', 'assault', 'assaultplus',
  // v0.65 second wave: the beachhead, the clearing fleet, the black hoard
  // and the two guild vaults.
  'rushn', 'netrek', 'blacktiger', 'gauntlet', 'gauntlet2',
  // v0.65 third wave: the two-column pension lift and the light-gun ledger.
  'gyromite', 'vsgumshoe',
  // v0.65 fourth wave: the liquidity maze and the dungeon claim.
  'munchkin', 'venture', ...FIELD_MODES]);
const ROAD_MODES = new Set(['circuit', 'interceptor', 'rally']);

// v0.71: the ship grammars that had no guaranteed descending wave. Vanguard,
// Orbital Watch and Containment already own a top-fed clock; these are the
// ship-drawn projections where a player could fly for a session and only see
// side-spawned traffic. A descending wave is added on its own slow clock so
// the first thing on screen is still an enemy entering from the top.
const DESCENDING_MODES = new Set([
  'scramble', 'sectionz', 'zaxxon', 'viewpoint', 'breach', 'loop', 'dogfight',
  'gravitywell', 'netrek', ...FIELD_MODES,
]);

// Three instruments of the ledger, each with a four-step ladder. They fire on
// Z/X/C and are deliberately not mode-specific: every grammar shares the same
// upgraded systems, so a player never loses a build by entering a new reading.
const WEAPONS = {
  z: { key: 'Z', name: 'PULSE LADDER', color: '#58d6d0', cool: 0.30,
    levels: ['SINGLE', 'TWIN', 'FAN', 'FIVE-WAY PIERCE'] },
  x: { key: 'X', name: 'LANCE', color: '#f0b34a', cool: 0.48,
    levels: ['BEAM', 'TWIN BEAM', 'TRIPLE BEAM', 'SUSTAINED LANCE'] },
  c: { key: 'C', name: 'SEEKER', color: '#ff8ad8', cool: 0.72,
    levels: ['SEEKER', 'PAIR', 'CLUSTER', 'SWARM'] },
};
/**
 * The trophy cabinet. These are not the ordinary pickups: a trophy kill is a
 * target that is small, fast, armoured or otherwise awkward to hit, and its
 * destruction drops one instrument from this deck. The effects are deliberately
 * strange rather than another percentage: a gravity well, a repurchase of
 * hostile fire, a tape that runs backwards. One instrument at a time, and the
 * run cycles all fourteen before it repeats one, so a long run really does see
 * the cabinet.
 */
const ANOMALIES = [
  { id: 'event_horizon', tag: 'EVENT HORIZON', name: 'Gravity Well', color: '#7ad7ff', dur: 9,
    text: 'Every pickup in the field falls toward the ship. Distance stops being a price.' },
  { id: 'ticker_lag', tag: 'TICKER LAG', name: 'Time Dilation', color: '#a9b7ff', dur: 9,
    text: 'The chart and every hazard run at 55% speed. The session gets its minutes back.' },
  { id: 'margin_call', tag: 'MARGIN CALL', name: 'Forced Liquidation', color: '#ff6b8a', dur: 0,
    text: 'Every live hazard on the tape is liquidated at once. The account is flat.' },
  { id: 'short_squeeze', tag: 'SHORT SQUEEZE', name: 'Cornered Tape', color: '#ffb15e', dur: 10,
    text: 'Every round deals 2.5x damage and pierces two bodies. The borrow is gone.' },
  { id: 'ghost_ledger', tag: 'GHOST LEDGER', name: 'Back-to-Back Hedge', color: '#ff8ad8', dur: 10,
    text: 'Every volley also fires backwards. The hedge has a gun of its own.' },
  { id: 'reverse_repo', tag: 'REVERSE REPO', name: 'Repurchase Facility', color: '#7dffc8', dur: 9,
    text: 'Hostile fire is repurchased as coin and the enemy trigger is closed.' },
  { id: 'arbitrage', tag: 'ARBITRAGE', name: 'Two Venues', color: '#ffe27a', dur: 10,
    text: 'Every pickup banks twice. The same claim, priced in two places.' },
  { id: 'dividend', tag: 'DIVIDEND YIELD', name: 'Carry Stream', color: '#9dff8a', dur: 10,
    text: 'The position pays a continuous stream of score and XDR while it is held.' },
  { id: 'too_big', tag: 'TOO BIG TO FAIL', name: 'Overshield', color: '#8ad7ff', dur: 0,
    text: 'Shield and hull are written up beyond their stated limits. The downside is socialised.' },
  { id: 'negative_interest', tag: 'NEGATIVE INTEREST', name: 'Penalty Rate', color: '#b9ff9d', dur: 10,
    text: 'Hull regenerates and incoming damage is cut by 70%. Holding cash costs the attacker.' },
  { id: 'phantom_syndicate', tag: 'PHANTOM SYNDICATE', name: 'Two Ghost Options', color: '#c99dff', dur: 12,
    text: 'Two phantom darts flank the ship and fire with every volley. They cannot be shot down.' },
  { id: 'open_outcry', tag: 'OPEN OUTCRY', name: 'Bidding War', color: '#ffd36b', dur: 10,
    text: 'Every kill pays double and leaves an extra coin. The floor is loud and the book is long.' },
  { id: 'backdated_tape', tag: 'BACKDATED TAPE', name: 'Restatement', color: '#8fe0ff', dur: 0,
    text: 'The chart is rewritten 10% earlier. The landing window opens again.' },
  { id: 'free_lunch', tag: 'FREE LUNCH', name: 'Zero Cost Carry', color: '#ffa8f0', dur: 8,
    text: 'Firing costs nothing: no cooldown, no fuel, no tax. There is no such thing, briefly.' },
];

// Moon Patrol craters. The cycle is wider than the screen so a crater never
// pops into existence on top of the rover; the scroll is the same 2300 px per
// chart leg as the old decorative rings, which are now the real thing.
const MOON_CRATERS = [[500, 96], [860, 124], [1180, 88], [1420, 108]];
const MOON_CRATER_CYCLE = 1540;
/**
 * The closing plaque, in the market's own language. The line is not a
 * translation of an English UI string pasted over the era: it is the local
 * form a broker in that city would have used, down to the regional spelling
 * (Viennese "g'schafft", Berlin "jeschafft") and the county-sized address of
 * the exchange. The plaque's motif and type are drawn from the stage palette,
 * so no two eras close the same way.
 */
const STAGE_CLEAR = {
  amsterdam1602: { line: 'ETAPPE {n} KLAAR', sub: 'DE BEURS SLUIT · DE KLOK IS ROND',
    note: 'NOORD-HOLLAND · BEURS VAN HENDRICK DE KEYSER', motif: 'canal', color: '#8fe3d6' },
  london1720: { line: 'STAGE {n} CLEARED', sub: 'THREADNEEDLE STREET IS SHUT',
    note: 'CITY OF LONDON · THE ’CHANGE', motif: 'crown', color: '#d8e8a8' },
  paris1720: { line: 'ÉTAPE {n} TERMINÉE', sub: 'LA BOURSE FERME · RUE VIVIENNE',
    note: 'ÎLE-DE-FRANCE · PLACE VENDÔME', motif: 'fleur', color: '#e0c2ff' },
  vienna1873: { line: "ETAPPE {n} G'SCHAFFT", sub: 'DIE BÖRSE SCHLIESST · WIEN',
    note: 'WIEN · INNERE STADT', motif: 'crest', color: '#ffcf6b' },
  berlin1923: { line: 'ETAPPE {n} JESCHAFFT', sub: 'DIE BÖRSE SCHLIESST · BERLIN',
    note: 'BERLIN · MITTE', motif: 'eagle', color: '#f2d27a' },
  newyork1929: { line: 'STAGE {n} CLEAR', sub: 'THE CURB IS QUIET · WALL STREET',
    note: 'NEW YORK COUNTY · 11 WALL ST', motif: 'ticker', color: '#8ad7ff' },
  budapest1946: { line: '{n}. SZAKASZ KÉSZ', sub: 'A TŐZSDE ZÁRVA · BUDAPEST',
    note: 'PEST MEGYE · BELVÁROS', motif: 'bridge', color: '#f0b34a' },
  tokyo1989: { line: 'ステージ{n} クリア', sub: '取引終了 · 兜町',
    note: 'TOKYO · KABUTOCHŌ', motif: 'torii', color: '#ff8ad8' },
  mexico1994: { line: 'ETAPA {n} COMPLETA', sub: 'LA BOLSA CIERRA · CIUDAD DE MÉXICO',
    note: 'CIUDAD DE MÉXICO · CENTRO', motif: 'sun', color: '#ffb15e' },
  moscow1998: { line: 'ЭТАП {n} ПРОЙДЕН', sub: 'БИРЖА ЗАКРЫТА · МОСКВА',
    note: 'МОСКВА · КИТАЙ-ГОРОД', motif: 'onion', color: '#c99dff' },
  newyork2008: { line: 'STAGE {n} CLEAR', sub: 'THE FLOOR IS QUIET · LOWER MANHATTAN',
    note: 'NEW YORK COUNTY · 200 VESEY ST', motif: 'ticker', color: '#7dffc8' },
  bitcoin2026: { line: 'BLOCK {n} MINED', sub: 'THE LEDGER SETTLES · NODE NINE',
    note: 'THE LEDGER · BLOCK HEIGHT', motif: 'hash', color: '#ffe27a' },
  moon1969: { line: 'MISSION {n} COMPLETE', sub: 'TRANQUILITY BASE · THE MOON',
    note: 'MARE TRANQUILLITATIS · 0.67° N', motif: 'lm', color: '#c8d8e0' },
  genoa1622: { line: 'TAPPA {n} COMPIUTA', sub: 'LA LOGGIA CHIUDE · GENOVA',
    note: 'LIGURIA · PORTO ANTICO', motif: 'arch', color: '#9dff8a' },
  boston1775: { line: 'STAGE {n} CLEARED', sub: 'THE TAVERN IS QUIET · BOSTON',
    note: 'SUFFOLK COUNTY · KING STREET', motif: 'lantern', color: '#ffd36b' },
  chicago1893: { line: 'STAGE {n} CLEAR', sub: 'THE PIT IS QUIET · LA SALLE STREET',
    note: 'COOK COUNTY · LA SALLE STREET', motif: 'wheel', color: '#a9b7ff' },
};
const SECRET_TOTAL = 64;

// Star Castle geometry: three concentric rings of twelve segments, two hits
// per segment, with the middle ring revolving against the other two.
const CASTLE_SEGMENTS = 12;
const CASTLE_SEG = TAU / CASTLE_SEGMENTS;
const CASTLE_ARC = CASTLE_SEG * 0.72;
const CASTLE_RINGS = [
  { r: 92, dir: 1, speed: 0.044, color: COL.violet },
  { r: 120, dir: -1, speed: 0.032, color: COL.pink },
  { r: 148, dir: 1, speed: 0.022, color: COL.violet },
];

// On-foot grammars. These are people, not spacecraft; the ship-dart is wrong
// for a tower, a beach, a hive or a vault floor.
const ON_FOOT_MODES = new Set(['tower', 'keep', 'island', 'hive', 'labyrinth',
  'orchard', 'turnstile', 'vault', 'intruder', 'aftermath', 'facility', 'icarus',
  'rushn', 'blacktiger', 'gauntlet', 'gauntlet2', 'gyromite',
  'munchkin', 'venture']);

const wrap = (v, lo, hi) => {
  const span = hi - lo;
  return lo + ((((v - lo) % span) + span) % span);
};

/** Point-in-polygon for the capture loop. Even-odd rule, no dependencies. */
function inPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i].x, yi = pts[i].y, xj = pts[j].x, yj = pts[j].y;
    if (((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}

export class PlayScene extends Phaser.Scene {
  constructor() { super(SCENES.play); }

  init(data) {
    this.data_ = data || {};
  }

  preload() {
    // Currency plates are data URIs: the desktop build runs from file://, where
    // XHR image loads are blocked. Loading here keeps create() synchronous.
    for (const [key, uri] of Object.entries(CURRENCY_PLATES)) {
      if (!this.textures.exists(key)) this.load.image(key, uri);
    }
    // The trimmed obverse/reverse discs. Loading them here keeps create()
    // synchronous: a coin can never spawn with a missing texture.
    for (const [era, f] of Object.entries(COIN_FACES)) {
      for (const side of ['a', 'b']) {
        const key = `face_${era}_${side}`;
        if (f[side] && !this.textures.exists(key)) this.load.image(key, f[side]);
      }
    }
    // The CC0 photographed Bitcoin. Preloaded with the currency so the rain
    // constructor can never race the loader.
    if (!this.textures.exists(HOLO_BTC_KEY)) this.load.image(HOLO_BTC_KEY, HOLO_BTC_URL);
  }

  create() {
    this.resumed = false;
    if (this.data_.resume) this.rebuildFromJourney(this.data_.resume);
    // A tutorial leg is a fresh Amsterdam run, never the player's live Journey.
    if (this.data_.tutorial && this.data_.fresh) G.run = createRun('graham', Date.now());
    if (!G.run) G.run = createRun('graham', Date.now());
    this.run = G.run;
    // Flight school always begins on the Amsterdam lander, the grammar where
    // rotation, thrust and the pad envelope are the whole lesson. The seeded
    // campaign can open elsewhere; the tutorial should not.
    if (this.data_.tutorial) {
      const deck = this.run.stages || [];
      let ti = deck.findIndex((s) => s.baseId === 'amsterdam1602' && s.mode === 'lander');
      if (ti < 0) ti = deck.findIndex((s) => s.mode === 'lander');
      if (ti >= 0) this.run.stageIndex = ti;
    }
    this.stage = stageFor(this.run);
    this.tape = new Tape(this.stage);
    this.m = modifiers(this.run);
    // Theory Karma: the aggregate doctrinal shape of the cards already taken.
    // It never edits the draft pool; it edits the weather, the hazards, the
    // weapon matchups and the score dividend below.
    this.karma = karmaState(this.run);
    this.karmaCoin = 1; this.karmaCoinValue = 1; this.karmaSpawn = 1;
    this.karmaShield = 0; this.karmaClient = 1;
    if (this.karma.tier > 0) {
      if (this.karma.school === 'market') this.karmaCoin = 0.85;
      else if (this.karma.school === 'credit') { this.karmaCoinValue = 1.08; this.karmaSpawn = 1.06; }
      else if (this.karma.school === 'state') this.karmaSpawn = 0.92;
      else if (this.karma.school === 'commons') { this.karmaShield = 0.55; this.karmaClient = 1.5; }
    }
    this.thesisT = 26;
    this.thesisLive = false;
    // Wildness rises with the deck position. Early legs meet a doctrinally
    // tinged hazard now and then; late legs meet the school at full volume.
    const cleared = this.run.cleared?.length || 0;
    this.karmaWild = 1 + Math.min(1.25, cleared / 20);
    this.llamaRun = null;
    this.llamaDone = !!this.run.llamaDone;
    this.karmaQuoteT = 0;
    this.karmaQuoted = false;
    this.chainMilestone = 0;
    // The session's underwriting: par, fee, client floor, pressure. One source
    // for the HUD, the spawner, the clear payout and the client verdict.
    this.budget = sessionBudget(this.stage);
    this.conditions = this.budget.conditions;
    this.condition = this.budget.condition;
    this.shotsFired = 0;
    this.warned = new Set();
    this.lastResortUsed = false;
    this.capabilityUsed = false;
    // One client object: run.npc. A second copy here could drift from the one
    // the HUD, the damage decay and the verdict actually read.
    this.run.legScoreMult = this.condition?.score || 1;
    this.stageEvents = eventsForStage(this.stage.baseId).slice().sort((a, b) => tms(a.date) - tms(b.date));
    this.fired = new Set();
    this.modeEvents = modeEventsFor(this.stage.mode);
    this.concept = CONCEPTS.find((c) => c.key === this.stage.concept);

    // Per-leg resources: hull persists across legs; shield and fuel refill.
    // The three drawn conditions multiply the hull and fuel budgets. They are
    // applied once here, not sampled per frame, so a replayed slot is stable.
    this.maxHull = Math.max(1, Math.round(this.m.hullMax * (this.condition?.hull || 1)));
    this.hull = Math.min(this.run.hull || this.maxHull, this.maxHull);
    this.shield = this.m.shieldMax;
    this.fuel = Math.round(this.m.fuelMax * (this.condition?.fuel || 1));
    this.lives = (this.run.lives || 0) + this.m.lives;
    this.legStartScore = this.run.score;
    this.legStartXdr = this.run.xdr;
    this.legKills = 0;
    this.legCoins = 0;
    this.combo = 0;
    this.comboT = 0;

    // Cached explosion sheets. Building them here (rather than on the first
    // kill) keeps the mid-fight frame budget clean.
    this.prepareBursts();

    // The rare law layer: one dated instrument per era, its odds set by the
    // build rather than by the clock alone. Two at most in a leg, so meeting
    // one is an event and not a farm.
    this.curioSpec = curioFor(this.stage.baseId);
    this.curioT = 16 + Math.random() * 8;
    this.curioHeat = buildHeat(this.run);
    const cw = curioWeight(this.run);
    this.curioBias = cw.bias;
    this.curioNorm = cw.norm;
    this.curiosSpawned = 0;
    this.crouching = false;

    // Tape progress and the market's tempo.
    this.t = 0;
    this.lastFire = 0;
    this.muzzle = 0;
    this.bombCool = 0;
    this.flashColor = '#ffffff';
    this.scroll = 0;
    this.progress = 0;
    // Integrated crater scroll: the wheel changes the SPEED of the pit field,
    // never its position. Deriving scroll from progress*zoom teleported every
    // crater by ~400 px on one notch and could open a pit under the rover.
    this.moonScroll = 0;
    this.lastMoonProgress = 0;
    this.sessionMinutes = this.data_.resume?.sessionMinutes || 0;
    this.volMult = 1;
    this.rateLock = 1;
    this.eventTimer = 0;
    this.banner = null;
    this.flash = 0;
    this.clearTimer = 0;
    this.dead = false;
    this.cleared = false;
    this.padIndex = 0;
    this.landedPads = 0;
    // Ballast is the lunar lander's own answer to a full wallet: every coin
    // puts mass on the descent stage, and the chart runs slower for it. The
    // last pad gets the time the player paid for in pickups.
    this.landerBallast = 0;
    this.goArounds = 0;
    // A trophy kill drops one of the rare instruments. The run remembers the
    // cycle, so the cabinet is exhausted before any instrument repeats.
    this.anomaly = null;
    this.anomalyDrops = 0;
    this.trophyKills = 0;
    this.stageClear = null;

    // Mode-owned objectives. Each is built deterministically from the stage in
    // buildObjectives(); none of it is written by the harness.
    this.breachLocks = [];
    this.exitOpen = false;
    this.briefs = [];
    this.doorOpen = false;
    this.loopPts = [];
    this.looping = false;
    this.loopCharge = 3;
    this.loopCool = 0;
    this.coreHeat = 0;
    this.cloakT = 0;
    this.cloakCool = 0;
    this.tank = null;
    this.armorShells = [];
    this.armorCover = [];
    this.bunkers = [];
    this.checkpoints = [];
    this.offRoad = false;
    this.roadBoosting = false;
    this.roadBraking = false;
    // The gas pedal is a value, not a boolean. The car rolls at a walking
    // pace, builds speed while Up is held, and sheds it under Down.
    this.roadSpeed = 0.006;
    this.rallyFlags = [];
    this.mazeWalls = [];
    this.seals = [];
    this.waves = 0;
    this.waveKills = 0;
    this.waveTarget = 5;
    this.roomWalls = [];
    this.relics = [];
    this.vaults = [];
    this.hunters = [];
    this.relicCount = 0;
    this.hiveStage = 0;
    this.hiveFloors = [250, 380, 510];
    this.hiveHatches = [900, 300, 900];
    this.hiveOrgans = [];
    this.hiveOnGround = false;
    this.hiveRoom = -1;
    this.heirlooms = [];
    this.towerSeals = [];
    this.towerFloor = 0;
    this.climb = null;
    this.ladderCool = 0;
    this.stamina = 100;
    this.islandOnGround = false;
    this.fieldMarks = [];
    this.fieldDone = false;
    this.friend = null;
    this.specialFlag = null;
    this.weaponCool = { z: 0, x: 0, c: 0 };
    this.weaponT = 7;
    this.secretGlyph = null;
    this.rareKills = 0;
    // v0.65 grammars. The ascent is a platform state; the wall is a brick
    // state plus a ball; the armoured claim is a wave state.
    this.icarusPlatforms = [];
    this.icarusLaurels = [];
    this.icarusOnGround = false;
    this.icarusFloor = 0;
    this.bricks = [];
    this.ball = null;
    this.arkanoidWall = 0;
    this.arkanoidBalls = 3;
    // Syndicate options: the escorts are rebuilt from the run's underwriting
    // at the top of every leg. A leg-level loss is real; the next leg renews
    // the commitment rather than erasing a card the player paid for.
    this.escorts = [];
    this.escortT = 12;
    this.escortPickups = 0;
    this.escortLost = 0;
    // The walled vertical grammar gets a guaranteed descending formation, on
    // its own clock, so an early session cannot read as an empty corridor.
    this.vanguardWaveT = 0.9;
    this.assaultWave = 0;
    this.assaultTargets = [];
    // v0.65 second wave.
    this.rushTargets = [];
    this.rushOnGround = false;
    this.netPlanets = [];
    this.netBaseOpen = false;
    this.btPlatforms = [];
    this.btRelics = [];
    this.btOnGround = false;
    this.btFloor = 0;
    this.gauntletKeys = [];
    this.gauntletExit = false;
    // v0.65 third wave.
    this.gyroGates = [];
    this.gyroBombs = [];
    this.gyroLedge = null;
    this.gyroOnGround = false;
    this.gyroFloor = 0;
    this.gumBags = [];
    this.gumCollected = 0;
    // v0.65 fourth wave.
    this.munchDots = [];
    this.munchGhosts = [];
    this.munchPower = 0;
    this.munchExit = false;
    this.munchHurtCd = 0;
    this.venTreasures = [];
    this.venWarden = null;
    this.venExit = false;
    this.venShotCd = 0;
    this.venHurtCd = 0;

    this.enemies = [];
    this.bullets = [];
    this.eBullets = [];
    this.coins = [];
    this.particles = [];
    this.landFx = [];
    this.texts = [];
    this.spawnT = 0;
    this.spawnCool = 0;
    this.coinT = 0;
    this.booster = 0;
    this.aimAngle = 0;
    this.boss = null;
    this.bossSpawned = false;
    this.castle = null;
    this.castleWarned = false;
    this.castleBeams = [];
    this.castleSymbol = null;
    this.env = null;
    this.envGfx = null;
    this.street = null;
    this.streetGfx = null;
    this.streetLife = null;
    this.paused = false;
    this.journeyToast = 0;
    this.landHold = 0;
    this.warping = false;
    // Commerce objects are rarer than coins: one every six to nine seconds, so
    // they read as an event rather than a second currency stream.
    this.commerceT = this.budget.commerceEvery;
    this.arrivalHold = 0;
    // Middle-wheel chart window: 1 = the leg as before, 4 = four times the
    // historical span in the same screen. It changes the graph's timescale,
    // not the flight clock.
    this.timeZoom = 1;

    this.buildShip();
    this.buildStage();
    this.secretGlyph = this.makeSecretGlyph();
    this.buildObjectives();
    this.buildEscorts();
    this.escortT = this.escorts.length ? 8 : 17;
    this.buildStarCastle();
    this.env = environmentFor(this.stage);
    this.envGfx = this.add.graphics().setDepth(6);
    // The era's own street, drawn once behind the tape: a landmark silhouette
    // at depth 4, animated pedestrians and one period vehicle at 4.5. The
    // tape at depth 5 stays in front, so scenery can never hide a collision.
    this.street = streetFor(this.stage);
    // Sea Patrol fills the lower half with water in the world layer. Its
    // harbour traffic has to sit on that water, not behind it, so the street
    // rises above the tape only there; every other grammar keeps it behind.
    const streetDepth = this.stage.mode === 'seapatrol' ? 5.2 : 4;
    // Three tiers on one clock. The far skyline and the near rail are drawn
    // live; the landmark row is baked once per leg because its strokes are the
    // expensive part. All three read streetOffsets(chartProgress), so they tick
    // on the chart's 96-step clock rather than on the ship's speed.
    // The run seed salts the plan so two campaigns do not walk the same
    // hundred-and-twenty-eight postcards in the same order. An era walks
    // fifty-seven of them, and the A/B screens take opposite halves.
    this.stage.streetSalt = this.run.seed >>> 0;
    this.streetPlan = streetPlan(this.stage);
    this.streetOffsets = streetOffsets(0);
    this.streetFarGfx = this.add.graphics().setDepth(3.2);
    this.streetWatchers = streetWatchers(this.stage, this.street, this.streetPlan.variant,
      { heat: watcherHeat(this), school: this.karma?.school, salt: this.run.seed });
    const streetKeyA = `street-${this.stage.id}-${this.streetPlan.variant}`;
    const streetKeyB = `street-${this.stage.id}-${(this.streetPlan.variant + 64) % 128}`;
    if (!this.textures.exists(streetKeyA)) {
      const g = this.make.graphics({ add: false });
      drawStreetStatic(g, this.street, this, this.streetPlan.variant);
      g.generateTexture(streetKeyA, W, H);
      g.destroy();
    }
    if (!this.textures.exists(streetKeyB)) {
      const g = this.make.graphics({ add: false });
      drawStreetStatic(g, this.street, this, (this.streetPlan.variant + 64) % 128);
      g.generateTexture(streetKeyB, W, H);
      g.destroy();
    }
    // A / B / A: three images cover the wrap when the offset crosses one
    // screen, and the B screen means a replay does not repeat the postcard.
    this.streetMid = [streetKeyA, streetKeyB, streetKeyA].map((key, i) =>
      this.add.image(0, 0, key).setOrigin(0).setDepth(streetDepth).setName(`street-mid-${i}`));
    this.streetWatcherGfx = this.add.graphics().setDepth(streetDepth + 0.65);
    this.streetLife = this.add.graphics().setDepth(streetDepth + 0.5);
    this.streetLifeB = this.add.graphics().setDepth(streetDepth + 0.5);
    this.streetNearGfx = this.add.graphics().setDepth(Math.max(5.16, streetDepth + 0.3));
    this.streetNearGfxB = this.add.graphics().setDepth(Math.max(5.16, streetDepth + 0.3));
    this.events.once('shutdown', () => {
      for (const key of [streetKeyA, streetKeyB]) if (this.textures.exists(key)) this.textures.remove(key);
    });
    this.buildHud();
    // The Moon is the one special, non-economic level. Say so once, at the
    // start, so a player never mistakes the Apollo appropriation contour for a
    // market tape. It is a banner, not a modal: the run keeps moving.
    if (this.stage.special) {
      this.time.delayedCall(1200, () => this.showBanner(this.stage.specialLabel, this.stage.specialNote, COL.amber));
    }
    this.hudTexts.karma?.setColor(this.karma.color);

    this.input.on('pointerdown', (p) => { G.audio.unlock(); this.clickWatcher(p.x, p.y); });
    this.bindControls();
    // The demonstrative tutorial rides over live physics; the title starts it
    // and U toggles it in any leg.
    if (this.data_.tutorial) this.tutorial = new Tutorial(this);
    // The stick and thumb buttons belong to the flight. Shown here and hidden
    // on shutdown: on a phone they otherwise sat over the hangar's and the
    // draft's fly controls, leaving no way forward but the keyboard.
    if (G.touch) G.touch.setVisible(G.touch.wantsTouch(G.settings.touch));
    G.playRef = this;
    this.sceneRunning = true;

    // The leg's bed: a public-domain MIDI tied to this exchange or its year,
    // offered as a chance, otherwise the concept-keyed DPS cue. Either way the
    // music HUD prints the track that is actually playing.
    if (G.settings.music) {
      // Curated era cabinet: no loose year test. Each row carries the exact
      // market ids it belongs to, so a 1909 rag cannot surface in 1869 and a
      // Chopin étude cannot surface in 2008. The DPS cue remains the fallback.
      const pool = MIDI_TRACKS.filter((t) => (t.tie || []).includes(this.stage.baseId));
      const roll = (Math.abs(this.run.seed) + this.run.stageIndex * 37) % 100;
      const pick = (Math.abs(this.run.seed) + this.run.stageIndex * 53) % Math.max(1, pool.length);
      const track = pool.length && roll < 52
        ? pool[pick]
        : G.audio.pickForConcept(this.stage.concept, this.run.seed + this.run.stageIndex);
      G.audio.playTrack(track);
    }

    this.intro = this.add.text(W / 2, 360, `LEG ${this.stage.n} · S${this.stage.session}/${SESSIONS_PER_ERA} · ${this.stage.place}`, {
      ...textStyle(30, COL.paper, { mono: true, bold: true }), align: 'center',
    }).setOrigin(0.5).setDepth(30);
    this.introSub = this.add.text(W / 2, 400, `${this.stage.modeName} · ${this.stage.exchange} · ${String(this.stage.from).slice(0, 4)}`, {
      ...textStyle(12, COL.teal, { mono: true }), align: 'center',
    }).setOrigin(0.5).setDepth(30);
    this.tweens.add({ targets: [this.intro, this.introSub], alpha: 0, delay: 2200, duration: 900 });
    // Arriving through a warp is its own moment: the destination placard, then
    // the run continues. The warp scene already paid the vector bonus.
    if (this.data_.warped) {
      const w = this.data_.warped;
      this.showBanner(`WARP · ${w.crossLabel}`, `${w.depthLabel} · ${this.stage.place} · ${this.stage.modeName} · SESSION ${this.stage.session}/${SESSIONS_PER_ERA}`, COL.teal);
      this.chyronPush(`WARP ARRIVAL · ${this.stage.baseId.toUpperCase()} ${String(this.stage.from).slice(0, 4)} · ${this.stage.terrainLabel}`);
      // A dated shock can be sitting at the destination's opening date. Hold
      // the arrivals for three seconds so the warp card is readable first; the
      // events are date-gated, so nothing is lost, only sequenced.
      this.arrivalHold = 3;
    }

    this.onVis = () => { if (document.hidden) this.pauseGame(true); };
    document.addEventListener('visibilitychange', this.onVis);

    this.events.on('shutdown', () => {
      document.removeEventListener('visibilitychange', this.onVis);
      if (this.currency) this.currency.destroy();
      if (this.coinRain) this.coinRain.destroy();
      if (this.venue) this.venue.destroy();
      this.enemyFaces = new Map();
      this.enemyLabels = new Map();
      this.chyron = null;
      this.chyronQueue = [];
      this.chartTitle = null;
      this.chartAxes = null;
      this.railText = null;
      this.coinLadder = null;
      this.hudTexts = null;
      this.axis = null;
      this.axisMinor = null;
      if (G.touch) G.touch.setVisible(false);
      if (G.playRef === this) G.playRef = null;
      // MusicTick removes its own listener on shutdown; destroying it here as
      // well would double-destroy its Text children during renderer teardown.
    });

    this.cameras.main.fadeIn(300, 5, 7, 10);
  }

  rebuildFromJourney(j) {
    const fresh = createRun(j.advisor, j.seed);
    G.run = {
      ...fresh,
      stageIndex: j.stageIndex,
      score: j.score,
      xdr: j.xdr,
      cards: j.cards.slice(),
      karmaSeed: j.karmaSeed ? { ...j.karmaSeed } : null,
      karmaMidDone: j.karmaMidDone ?? 0,
      karmaAsked: (j.karmaAsked || []).slice(),
      curios: (j.curios || []).slice(),
      karmaThesis: j.karmaThesis || null,
      llamaDone: !!j.llamaDone,
      hull: j.hull,
      cleared: j.cleared.slice(),
      npc: j.npc,
      hullPenalty: j.hullPenalty || 0,
      hysteresisBonus: j.hysteresisBonus || 0,
      destroyBonus: j.destroyBonus || 0,
      rerollPending: j.rerollPending || 0,
      lives: j.lives ?? 3,
      nextLifeAt: j.nextLifeAt ?? 2000,
      lifeStep: j.lifeStep ?? 2000,
      lifeCapReached: !!j.lifeCapReached,
      weapons: { ...(j.weapons || { z: 1, x: 1, c: 1 }) },
      secrets: (j.secrets || []).slice(),
      hiveSeen: j.hiveSeen ? JSON.parse(JSON.stringify(j.hiveSeen)) : {},
    };
    syncClient(G.run);
    this.resumed = true;
  }

  // ── Setup ───────────────────────────────────────────────────────────────
  buildShip() {
    const mode = this.stage.mode;
    // Spawn inside the grammar's own playable band. A fixed y=360 could put
    // the ship outside a corridor whose ceiling happened to sit below the
    // screen centre, which is an instant terrain death before the first input.
    let spawnY = 360;
    if (mode === 'lander') spawnY = 150;
    else if (mode === 'moonpatrol' || mode === 'minecart') spawnY = this.moonGroundAt(300);
    else if (mode === 'scramble') spawnY = (this.scrambleFloor(0) + this.scrambleCeil(0)) / 2;
    else if (mode === 'sectionz') spawnY = (this.corridorFloor(0) + this.corridorCeil(0)) / 2;
    else if (mode === 'zaxxon' || mode === 'viewpoint') spawnY = this.ridgeAt(W / 2) - 70;
    else if (mode === 'breach') spawnY = (this.hullFloor(220) + this.hullCeil(220)) / 2;
    else if (mode === 'facility') spawnY = this.planY(300) - 20;
    else if (mode === 'containment') spawnY = 330;
    else if (mode === 'gravitywell') spawnY = 220;
    else if (mode === 'seapatrol') spawnY = 500;
    else if (mode === 'armor' || ROAD_MODES.has(mode)) spawnY = 520;
    else if (mode === 'orbitwatch') spawnY = 420;
    else if (mode === 'intruder' || mode === 'aftermath') spawnY = 420;
    else if (mode === 'hive') spawnY = 200;
    else if (mode === 'tower' || mode === 'keep') spawnY = 466;
    else if (mode === 'island') spawnY = 500;
    this.ship = {
      x: mode === 'lander' ? W / 2 : mode === 'moonpatrol' || mode === 'minecart' ? 300 : mode === 'gyruss' ? 640 : 330,
      y: spawnY,
      vx: 0, vy: 0, angle: 0, thrust: 0, shieldHit: 0, invuln: 1.2, respawnGrace: 1.2, facing: 1, walkPhase: 0,
      alt: 0.55, lane: 0, onGround: mode === 'moonpatrol' || mode === 'minecart', jumpCool: 0,
      radius: 312,
      chartPrev: null,
      chartPrevY: null,
    };
  }

  /** The syndicate's side-ships. The count is card-granted; the field pickup
   *  can add one more for the leg. Each is a real hull with its own HP, not a
   *  cosmetic follower: an enemy bolt or a ram removes it. */
  buildEscorts() {
    const count = Math.min(3, Math.max(0, Math.round(this.m.escort || 0)));
    const hp = 2 + Math.max(0, Math.round(this.m.escortHp || 0));
    this.escorts = Array.from({ length: count }, (_, i) => ({
      i, x: this.ship.x, y: this.ship.y, hp, max: hp, hit: 0, cd: 0,
      screen: (this.m.escortScreen || 0) > 0 ? 1 : 0,
    }));
  }

  escortOffsets(i) {
    const mode = this.stage.mode;
    if (mode === 'arkanoid') return [[-52, -34], [52, -34], [0, -56]][i % 3];
    if (ROAD_MODES.has(mode)) return [[-48, -38], [48, -38], [0, -60]][i % 3];
    return [[-44, 22], [44, 22], [0, 44]][i % 3];
  }

  updateEscorts(dt) {
    const s = this.ship;
    for (const e of this.escorts) {
      const [ox, oy] = this.escortOffsets(e.i);
      e.x = lerp(e.x, clamp(s.x + ox, 40, W - 40), Math.min(1, dt * 7));
      e.y = lerp(e.y, clamp(s.y + oy, TOP + 24, BOT - 24), Math.min(1, dt * 7));
      e.cd = Math.max(0, (e.cd || 0) - dt);
      e.hit = Math.max(0, (e.hit || 0) - dt);
    }
  }

  /** The aim the escort should inherit. Road options fire along the road, not
   *  across it; the Arkanoid option fires at the pledged wall. */
  aimFor(mode) {
    const s = this.ship;
    if (ROAD_MODES.has(mode)) return -Math.PI / 2 + this.roadHeading(s.y);
    if (mode === 'arkanoid') return -Math.PI / 2;
    if (mode === 'assault' || mode === 'assaultplus') {
      const t = this.enemies.find((e) => e.kind === 'tank');
      return t ? Math.atan2(t.y - s.y, t.x - s.x) : (s.angle ?? -Math.PI / 2);
    }
    return s.angle ?? -Math.PI / 2;
  }

  /** Every option fires a share of the player's volley. The shot is smaller and
   *  slower than the lead's, which is the correct economics: a syndicate member
   *  carries a share, not the whole commitment. */
  escortVolley(aim, dmg) {
    if (!this.escorts.length) return;
    for (const e of this.escorts) {
      if (e.cd > 0) continue;
      e.cd = 0.42;
      let a = aim;
      let near = null, best = 280;
      for (const en of this.enemies) {
        const d = Math.hypot(en.x - e.x, en.y - e.y);
        if (d < best) { best = d; near = en; }
      }
      if (near) a = Math.atan2(near.y - e.y, near.x - e.x);
      this.bullets.push({
        x: e.x, y: e.y, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560,
        r: 2.4, life: 1.4, dmg: dmg * 0.5 * (this.m.escortFire || 1),
        color: COL.green, escort: true,
      });
    }
  }

  hitEscort(e) {
    if (!this.escorts.includes(e)) return;
    e.hit = 0.35;
    if (e.screen > 0) {
      e.screen--;
      this.showToast('THE ESCROW ABSORBS THE SHOT · the collateral is released, the option survives');
      this.burst(e.x, e.y, COL.violet, 6);
      G.audio.play('hit');
      return;
    }
    e.hp -= 1;
    this.burst(e.x, e.y, COL.amber, 6);
    if (e.hp <= 0) this.destroyEscort(e);
    else { this.showToast(`AN OPTION IS MARKED DOWN · ${e.hp}/${e.max} HULL LEFT`); G.audio.play('hit'); }
  }

  destroyEscort(e) {
    const i = this.escorts.indexOf(e);
    if (i < 0) return;
    this.escorts.splice(i, 1);
    this.escortLost++;
    if ((this.m.escortScreen || 0) > 0) {
      this.run.score += 120;
      this.showToast('THE OPTION IS EXERCISED · +120 PTS · the loss was escrowed');
    } else {
      this.showToast('AN OPTION IS EXERCISED · the syndicate takes the loss');
    }
    this.burst(e.x, e.y, COL.amber, 18);
    G.audio.play('explode');
  }

  /** A visible field pickup. It is the on-ramp for a player who has not drafted
   *  a syndicate card, and the repair path for one who has. */
  grantEscort(c) {
    const hp = 2 + Math.max(0, Math.round(this.m.escortHp || 0));
    if (this.escorts.length < 3) {
      const i = [0, 1, 2].find((n) => !this.escorts.some((e) => e.i === n)) ?? this.escorts.length;
      this.escorts.push({ i, x: c.x, y: c.y, hp, max: hp, hit: 0, cd: 0,
        screen: (this.m.escortScreen || 0) > 0 ? 1 : 0 });
      this.escortPickups++;
      this.showToast('A SYNDICATE OPTION JOINS · it fires your volley and can be shot down');
      this.showBanner('THE SYNDICATE TRAVELS WITH THE CLAIM',
        'An option is a contingent claim on the same underlying. It carries a share of the fire and a share of the loss; when it is exercised, the lead is still flying.',
        COL.green);
    } else {
      for (const e of this.escorts) e.hp = e.max;
      this.showToast('THE OPTIONS ARE MADE WHOLE · every escort back to full hull');
    }
    this.run.score += 90;
    this.run.xdr += 2;
    this.burst(c.x, c.y, COL.green, 16);
    G.audio.play('card');
  }

  spawnEscortPickup() {
    const s = this.ship;
    const mode = this.stage.mode;
    let x = clamp(s.x + (Math.random() - 0.5) * 140, 90, W - 90);
    let y = clamp(s.y - 90, TOP + 48, BOT - 62);
    if (mode === 'moonpatrol' || mode === 'minecart') y = this.moonGroundAt(x) - 40;
    else if (mode === 'island') y = this.islandGround(x) - 40;
    else if (ROAD_MODES.has(mode)) y = 470;
    else if (mode === 'arkanoid') y = 500;
    else if (mode === 'lander') y = this.landerGround(x) - 60;
    this.coins.push({ kind: 'escort', x, y, t: 0, spin: 1 });
    this.showToast('A SYNDICATE OPTION IS IN THE FIELD · fly it down before the claim moves');
  }

  drawEscorts(g) {
    if (!this.escorts.length) return;
    const s = this.ship;
    for (const e of this.escorts) {
      g.lineStyle(1, COL.green, 0.18);
      g.lineBetween(s.x, s.y, e.x, e.y);
      const hot = e.hit > 0;
      g.fillStyle(hot ? COL.red : COL.green, 0.82);
      g.beginPath();
      g.moveTo(e.x, e.y - 9); g.lineTo(e.x + 8, e.y); g.lineTo(e.x, e.y + 9); g.lineTo(e.x - 8, e.y);
      g.closePath(); g.fillPath();
      g.lineStyle(1.6, COL.paper, 0.9);
      g.beginPath();
      g.moveTo(e.x, e.y - 9); g.lineTo(e.x + 8, e.y); g.lineTo(e.x, e.y + 9); g.lineTo(e.x - 8, e.y);
      g.closePath(); g.strokePath();
      g.fillStyle(COL.amber, 0.95).fillCircle(e.x, e.y, 2.2);
      for (let k = 0; k < e.max; k++) {
        g.fillStyle(k < e.hp ? COL.green : COL.dimmer, 0.95);
        g.fillRect(e.x - e.max * 2.5 + k * 5, e.y + 12, 3.4, 2.4);
      }
      if (e.screen > 0) { g.lineStyle(1, COL.violet, 0.7); g.strokeCircle(e.x, e.y, 12); }
    }
  }

  buildStage() {
    this.world = this.add.graphics().setDepth(5);
    this.fx = this.add.graphics().setDepth(8);
    this.hud = this.add.graphics().setDepth(20);
    // The objective cue sits above the field and below the banners. It is
    // redrawn with the HUD strings at 20 Hz, never per frame.
    this.beaconG = this.add.graphics().setDepth(19);
    this.beacon = null;
    this.terrainPts = [];
    for (let i = 0; i <= 160; i++) this.terrainPts.push(this.tape.at(i / 160));
    this.currency = new CurrencyField(this, this.stage);
    // Constant gentle coin fall behind every grammar. The currency field above
    // follows the tape and turns to paper after 1602; this stays metal and
    // always falls, at the alpha of a silhouette rather than a particle.
    this.coinRain = new CoinRain(this, this.stage);
    // The photographed Bitcoin lights the tape-driven field as well as the
    // rain: both layers sample one light source, so the reflection is coherent.
    this.currency.holo = this.coinRain.holo;
    this.venue = new VenueStrip(this, this.stage);
    this.enemyFaces = new Map();
    this.enemyLabels = new Map();
    // What the chart is, in the chart's own words: instrument, place, span,
    // then both axes and how many real dated prices the tape is drawn through.
    const yr = (s) => String(s).slice(0, 4);
    const anchors = this.stage.anchors?.length || 0;
    this.chartTitle = this.add.text(136, 104,
      `${this.stage.terrainLabel} · ${this.stage.place} ${yr(this.stage.from)}–${yr(this.stage.to)}`,
      textStyle(9, '#a9c2c4', { mono: true }))
      .setDepth(21).setAlpha(0.7);
    const moneyMark = (this.currency && this.currency.type && this.currency.type.mark) || '';
    this.chartAxes = this.add.text(136, 120,
      `Y: ${moneyMark} ${(this.stage.unitNote || 'price').toUpperCase()} · X: TIME, 15-MIN MARKS · ${anchors} REAL DATED PRICES`,
      textStyle(8, '#7f9a9c', { mono: true }))
      .setDepth(21).setAlpha(0.7);
    // Chyron: the dated events and the humdrum feed crawl along the foot of the
    // playfield as they happen, not in a post-mortem.
    this.chyron = this.add.text(W + 8, 611, '', {
      fontFamily: '"Courier New", monospace', fontSize: '9px', color: '#d6e6e8',
      backgroundColor: '#070c10', padding: { x: 4, y: 2 },
    }).setOrigin(0, 0.5).setDepth(25).setAlpha(0.92).setVisible(false);
    this.chyronQueue = [];
    this.chyronBusy = false;
    this.chyronT = 0;
    this.humdrumIdx = -1;
    // The leg's whole coin ladder, not just the unit the axis uses: six to ten
    // real denominations, largest first, set quiet under the tape.
    // The ticker: one 2D ribbon of era symbols, clicking over with the tape.
    // It is a readout, not a scrolling sprite, so it costs one Text and stays
    // legible at itch-embed scale.
    this.tickerText = this.add.text(136, 42, '', {
      fontFamily: '"Courier New", monospace', fontSize: '8px', color: '#8fb0a8',
    }).setDepth(21).setAlpha(0.8);
    this.coinLadder = this.add.text(W / 2, 584, denomLine(this.stage.baseId), {
      fontFamily: '"Courier New", monospace', fontSize: '8px', color: '#7ba0a2',
    }).setOrigin(0.5, 1).setDepth(21).setAlpha(0.7);
    // Local tick rail: the game's answer to Moon Patrol's letters under the
    // rover. Seven dated marks travel with the tape; the centre one is the
    // price under the player. Created once, only their strings move.
    this.localTicks = Array.from({ length: 7 }, () => this.add.text(0, 588, '', {
      fontFamily: '"Courier New", monospace', fontSize: '8px', color: '#c8dcde',
    }).setOrigin(0.5, 1).setDepth(22).setAlpha(0.92));
    // X-axis caption sits above the rail; the rail itself carries the actual
    // 15-minute time-of-day stamps, not abstract dates.
    this.tickAxis = this.add.text(42, 571, '', {
      fontFamily: '"Courier New", monospace', fontSize: '8px', color: '#9fb8ba',
    }).setOrigin(0, 0).setDepth(22).setAlpha(0.8);
    // The scanner: a whole-leg miniature above the top rail. It is deliberately
    // separate from the local chart so the player can read the large trend
    // without giving up the detail under the ship.
    this.weatherText = this.add.text(902, 148, '', textStyle(8, COL.dimmer, { mono: true })).setDepth(21).setAlpha(0.8);
    this.scannerText = this.add.text(902, 136, 'SCANNER · WHOLE LEG · TREND', textStyle(8, '#9fb8ba', { mono: true }))
      .setOrigin(0, 0).setDepth(21).setAlpha(0.8);
    // The rover gets a tighter five-mark scale directly beneath it, so the
    // Moon Patrol debt is explicit rather than decorative.
    this.roverTicks = Array.from({ length: 5 }, () => this.add.text(0, 0, '', {
      fontFamily: '"Courier New", monospace', fontSize: '8px', color: '#c8dcde',
    }).setOrigin(0.5, 0).setDepth(22).setAlpha(0.95).setVisible(false));
  }

  buildHud() {
    // Text objects live for the scene; only their strings change.
    this.hudTexts = {};
    const mk = (key, x, y, size, color, origin) => {
      this.hudTexts[key] = this.add.text(x, y, '', textStyle(size, color, { mono: true }))
        .setOrigin(origin || 0, 0).setDepth(21);
    };
    mk('place', 14, 4, 17, COL.paper);
    mk('exchange', 14, 28, 8, COL.dim);
    mk('date', W / 2, 4, 17, COL.amber, 0.5);
    mk('clock', W / 2, 28, 8, COL.dim, 0.5);
    mk('score', W - 14, 2, 20, COL.paper);
    this.hudTexts.score.setOrigin(1, 0);
    mk('xdr', W - 14, 30, 9, COL.teal);
    this.hudTexts.xdr.setOrigin(1, 0);
    // KARMA is a long sentence. It gets the quiet right-hand slot under the
    // bank, over the scanner, rather than fighting the place and date for the
    // first line. The scanner label moves below its own sparkline.
    mk('karma', W - 14, 52, 8, COL.paper);
    this.hudTexts.karma.setOrigin(1, 0);
    // The session's objective, in one line. It sits under the venue and the
    // exchange, not across the chart header: every grammar answers the same
    // question, and the thin projections (containment, aftermath, relief,
    // island, tower) were the legibility debt. The live counter is beside the
    // sentence, and neither competes with the date or the tape title.
    mk('objective', 14, 48, 8, COL.amber);
    mk('conditions', 14, 68, 7, COL.dimmer);
    mk('lives', 14, H - 108, 8, COL.green);
    mk('hull', 14, H - 90, 9, COL.red);
    mk('shield', 14, H - 74, 9, COL.teal);
    mk('fuel', 14, H - 58, 9, COL.amber);
    mk('client', 14, H - 38, 9, COL.paper);
    mk('progress', W - 14, H - 82, 9, COL.dim);
    this.hudTexts.progress.setOrigin(1, 0);
    mk('budget', W - 14, H - 108, 9, COL.amber);
    this.hudTexts.budget.setOrigin(1, 0);
    mk('concept', 420, H - 108, 9, COL.amber, 0.5);
    this.hudTexts.concept.setOrigin(0, 0);
    mk('controls', 420, H - 86, 8, COL.dim, 0.5);
    this.hudTexts.controls.setOrigin(0, 0).setWordWrapWidth(470, true);
    this.hudTexts.progress.setWordWrapWidth(360, true);
    this.hudTexts.budget.setWordWrapWidth(360, true);
    this.hudTexts.concept.setWordWrapWidth(430, true);
    mk('leg', 420, H - 54, 8, COL.dimmer, 0.5);
    this.hudTexts.leg.setOrigin(0, 0);
    mk('zoom', W - 14, H - 56, 8, COL.teal);
    this.hudTexts.zoom.setOrigin(1, 0);
    // Money axis: five major marks in the era's own units. Created with the
    // scene, never in draw (see the railText lifetime note).
    // Y-axis values use the market's own face, so 1720 guineas do not look
    // like 2008 dollars with a symbol pasted on. The symbol comes from
    // formatUnits(), not from a generic prefix.
    const eraFace = (this.currency && this.currency.type && this.currency.type.face) || 'Georgia, serif';
    this.axis = Array.from({ length: 5 }, () => this.add.text(142, 0, '', textStyle(8, COL.amber, { mono: true }))
      .setOrigin(0, 0.5).setDepth(21).setAlpha(0.55).setFontFamily(eraFace));
    // Minor ticks carry the period's odd subdivision (blancs guénar, bits,
    // duiten, rin), set smaller and just inboard so the two scales read as one
    // axis rather than two columns of text.
    this.axisMinor = Array.from({ length: 4 }, () => this.add.text(138, 0, '', textStyle(6, COL.dimmer, { mono: true }))
      .setOrigin(1, 0.5).setDepth(20).setAlpha(0.6).setFontFamily(eraFace));
    this.musicTick = new MusicTick(this, 640, H - 24, 520);
    this.bannerText = this.add.text(W / 2, 512, '', {
      ...textStyle(13, COL.amber, { mono: true, bold: true }), align: 'center',
    }).setOrigin(0.5).setDepth(24).setAlpha(0);
    this.bannerSub = this.add.text(W / 2, 532, '', {
      ...textStyle(9, COL.paper, { mono: true, wrap: 700, align: 'center' }),
    }).setOrigin(0.5, 0).setDepth(24).setAlpha(0);
    this.toast = this.add.text(W / 2, 570, '', textStyle(10, COL.green, { mono: true })).setOrigin(0.5).setDepth(24).setAlpha(0);
    // Created with the scene, never lazily in draw: Phaser reuses the scene
    // instance across restarts, so a Text cached from a previous run points at
    // a destroyed canvas and setText() then dies in updateUVs (drawImage of
    // null). Owning it here gives every create() a live object.
    this.railText = this.add.text(0, 0, '', textStyle(7, COL.dimmer, { mono: true }))
      .setOrigin(0, 0).setDepth(22).setAngle(-90).setAlpha(0);
    // Var Limit's warning label. Owned by the scene, like every other Text, so
    // a restart never leaves a pointer to a destroyed canvas.
    this.forecastText = this.add.text(0, 0, '', textStyle(8, COL.red, { mono: true }))
      .setOrigin(0.5, 1).setDepth(23).setVisible(false);
  }

  bindControls() {
    bindKeys(this, {
      KeyP: () => this.pauseGame(),
      KeyH: () => this.openHelp(),
      // W is thrust on the lander and the rover; the warp is R for rift.
      // Binding both to W made every thrust impulse on a lander also ask the
      // warp to open, which is a control conflict, not a shortcut.
      KeyR: () => this.beginWarp(),
      Escape: () => this.pauseGame(),
      KeyJ: () => this.saveJourney(),
      KeyK: () => this.loadJourney(),
      KeyM: () => { G.audio.unlock(); G.audio.toggle(); },
      KeyN: () => { G.audio.unlock(); G.audio.shuffle(); },
      KeyU: () => {
        if (!this.tutorial) this.tutorial = new Tutorial(this);
        this.tutorial.toggle();
      },
      KeyB: () => { /* bomb handled as held input in flight */ },
      KeyZ: () => this.fireSystem('z'),
      KeyX: () => this.fireSystem('x'),
      KeyC: () => this.fireSystem('c'),
    });
    this.flightInput = makeInput();
    // The wheel is a chart lens, not a weapon. Positive deltaY (wheel down)
    // lengthens the visible time window; negative narrows it. The old 1–4
    // clamp could not reach either the microstructure or the whole four-century
    // trend, so the lens now spans 0.1× (ten times closer) to 40× (ten times
    // farther out than the old maximum).
    this.input.on('wheel', (pointer, over, dx, dy) => {
      if (this.paused || this.dead) return;
      const before = this.timeZoom;
      this.timeZoom = clamp(this.timeZoom * (dy > 0 ? 1.35 : 1 / 1.35), 0.1, 40);
      if (this.timeZoom !== before) this.showToast(this.chartLensLabel());
    });
  }

  // ── Input ───────────────────────────────────────────────────────────────
  axes() {
    const k = this.flightInput;
    let x = k.x, y = k.y;
    if (G.touch && G.touch.enabled) {
      const t = G.touch.axes();
      if (Math.abs(t.x) > 0.05) x = t.x;
      if (Math.abs(t.y) > 0.05) y = t.y;
    }
    return { x, y };
  }
  fireHeld() {
    return this.flightInput.fire || (G.touch && G.touch.enabled && G.touch.held.fire);
  }
  bombHeld() {
    return this.flightInput.bomb || (G.touch && G.touch.enabled && G.touch.held.bomb);
  }

  // ── Terrain projections ─────────────────────────────────────────────────
  /** The wheel's chart window: at 1× this is exactly the old left-to-right
   *  mapping; above and below 1× the SAME screen point maps to a narrower or
   *  wider span of the tape, centred on the playfield. Physics and drawing both
   *  call this, so a zoom cannot move a surface away from its collision. */
  zoomP(x, span, base = this.progress) {
    return clamp(base + (0.5 + (x / W - 0.5) * this.timeZoom) * span, 0, 1);
  }

  pForX(x) {
    // Lander and the oblique modes share the screen-width tape.
    return this.zoomP(x, 1, 0);
  }

  landerGround(x) {
    const p = this.pForX(x);
    return BOT - 60 - this.tape.at(p) * 300;
  }

  // Moon Patrol is a side-scrolling rover, but its ground is still the tape:
  // the window under the rover is `timeZoom` legs wide, so the wheel really
  // does lengthen the economic timescale visible on the surface.
  moonP(x) {
    return clamp(this.progress + ((x - 280) / W) * 0.18 * this.timeZoom, 0, 1);
  }
  moonGroundAt(x) {
    return BOT - 64 - this.tape.at(this.moonP(x)) * 220;
  }

  // The drawn graph ticks in discrete 15-minute-style steps. Physics keeps the
  // continuous progress, so a landing never depends on a quantised visual.
  get chartProgress() {
    return Math.floor(clamp(this.progress, 0, 1) * 96) / 96;
  }
  moonGroundDraw(x) {
    const p = clamp(this.chartProgress + ((x - 280) / W) * 0.18 * this.timeZoom, 0, 1);
    return BOT - 64 - this.tape.at(p) * 220;
  }

  /** The real crater under `x`, in the same scroll as the ground. A shallow
   *  shoulder narrows to a deep centre: the rover can stand at the rim, but it
   *  cannot stand in the bowl. Jumping is the only way across. */
  /** A rover respawn point with clear ground ahead: no crater under the
   *  footprint and none within the next 120 px. */
  moonSafeX() {
    for (let x = 300; x < W - 160; x += 16) {
      let clear = true;
      for (let d = -24; d <= 120; d += 12) {
        if (this.moonCraterAt(x + d)) { clear = false; break; }
      }
      if (clear) return x;
    }
    return 300;
  }

  moonCraterAt(x) {
    if (this.stage.mode !== 'moonpatrol') return null;
    const scroll = this.moonScroll || 0;
    const u = ((x + scroll) % MOON_CRATER_CYCLE + MOON_CRATER_CYCLE) % MOON_CRATER_CYCLE;
    for (const [c, w] of MOON_CRATERS) {
      const d = Math.abs(u - c);
      if (d > w / 2) continue;
      const q = d / (w / 2);
      return { center: x - (u - c), width: w, strength: 1 - Math.pow(q, 6) };
    }
    return null;
  }

  /** One chart-speed multiplier. Ballast is the lander's own load; Ticker Lag
   *  is the trophy instrument. Both are read by the physics loop, the HUD and
   *  the test harness, so the label cannot claim a slowdown it did not get. */
  chartSlow() {
    let slow = 1;
    if (this.stage.mode === 'lander') slow *= 1 - clamp(this.landerBallast || 0, 0, 0.45);
    if (this.anomalyActive('ticker_lag')) slow *= 0.55;
    return slow;
  }

  scrambleFloor(p) { return BOT - 40 - this.tape.at(p) * 200; }
  scrambleCeil(p) { return TOP + 40 + (1 - this.tape.at(p)) * 130; }

  corridorFloor(p) { return BOT - 30 - this.tape.at(p) * 120; }
  corridorCeil(p) { return this.corridorFloor(p) - (250 - this.stage.volatility * 30); }

  wallL(p) { return 300 + (1 - this.tape.at(p)) * 210; }
  wallR(p) { return 980 - (1 - this.tape.at(p)) * 210; }

  ringR(p) { return 228 + this.tape.at(p) * 62; }

  // ── The ten newer projections ───────────────────────────────────────────
  // Every one of these is the same tape cut a different way. The helpers keep
  // the geometry in one place so gameplay and drawing cannot disagree.
  hullFloor(x) { return BOT - 90 - this.tape.at(this.zoomP(x, 0.16)) * 210; }
  hullCeil(x) { return TOP + 70 + (1 - this.tape.at(this.zoomP(x, 0.16))) * 130; }
  planY(x) { return TOP + 120 + this.tape.at(this.zoomP(x, 0.2)) * 340; }
  loopY(x) { return TOP + 150 + (1 - this.tape.at(this.zoomP(x, 0.2))) * 300; }
  coreY(x) { return BOT - 120 - this.tape.at(this.zoomP(x, 0.18)) * 260; }
  seaY(x) { return BOT - 150 - this.tape.at(this.zoomP(x, 0.16)) * 80; }
  islandGround(x) { return BOT - 90 - this.tape.at(this.zoomP(x, 0.16)) * 180; }
  roadP(y) { return clamp(this.progress + ((520 - y) / 240) * 0.22 * this.timeZoom, 0, 1); }
  roadX(y) { return 640 + (this.tape.at(this.roadP(y)) - 0.5) * 560; }
  roadHalf() { return 138; }
  armorY() { return 520; }

  /** Objectives are data: three locks, three cases, three checkpoints, one
   *  tank, one planet with three bunkers. Rebuilt with the scene, never saved. */
  buildObjectives() {
    const mode = this.stage.mode;
    if (mode === 'breach') {
      this.breachLocks = [0.3, 0.55, 0.8].map((f, i) => ({ x: W * f, hp: 4, max: 4, open: false, i }));
    } else if (mode === 'facility') {
      this.briefs = [0.28, 0.52, 0.76].map((f, i) => ({ x: W * f, taken: false, i }));
    } else if (mode === 'armor') {
      this.tank = { x: W - 220, hp: 6, max: 6, cool: 1.6, respawn: 0 };
      this.armorCover = [{ x: 430, y: 430, w: 60, h: 90 }, { x: 850, y: 410, w: 66, h: 110 }];
    } else if (mode === 'gravitywell') {
      this.bunkers = [0, 2.094, 4.189].map((a, i) => ({ a, hp: 3, max: 3, i }));
    } else if (mode === 'circuit') {
      this.checkpoints = [0.34, 0.67, 0.99].map((f, i) => ({ f, done: false, i }));
    } else if (mode === 'rally') {
      this.rallyFlags = [0.2, 0.35, 0.5, 0.65, 0.8].map((f, i) => ({ f, got: false, missed: false, i }));
      // The analogue of the triangular S flag: one per run of the road, worth
      // far more than a checkpoint and drawn as a hanging pennant. It is not a
      // required flag, which is exactly why a player can miss it.
      this.specialFlag = { f: 0.46, got: false, x: 0.5 };
    } else if (FIELD_MODES.has(mode)) {
      // The later field projections share one readable mission grammar: three
      // load-bearing marks in the open field, then the exit. Each mode gives
      // the marks its own in-universe names, but none of them shrinks the
      // playable field: this family uses the whole canvas.
      const names = {
        canalrun: ['LOCK', 'LOCK', 'LOCK'],
        crossing: ['PRISONER', 'PRISONER', 'PRISONER'],
        tread: ['BUNKER', 'BUNKER', 'BUNKER'],
        relief: ['DOG TAG', 'DOG TAG', 'DOG TAG'],
        clockwind: ['ANCHOR', 'ANCHOR', 'ANCHOR'],
        century84: ['ANCHOR', 'ANCHOR', 'ANCHOR', 'ANCHOR'],
        escort: ['CONVOY', 'CONVOY', 'CONVOY'],
        dualfront: ['GROUND', 'AIR', 'GROUND'],
        deckbattle: ['CHEST', 'CAPTAIN', 'CHEST'],
        rotorwing: ['RADAR', 'RADAR', 'RADAR'],
        ford: ['HOME', 'HOME', 'HOME', 'HOME', 'HOME'],
        grid: ['LINE', 'LINE', 'LINE', 'LINE'],
        round: ['POST', 'POST', 'POST'],
      }[mode];
      const slots = mode === 'century84'
        ? [[210, 210], [640, 180], [1050, 300], [640, 470]]
        : mode === 'ford'
          ? [[180, 150], [410, 150], [640, 150], [870, 150], [1100, 150]]
          : mode === 'grid'
            ? [[210, 200], [1070, 200], [210, 500], [1070, 500]]
            : mode === 'round'
              ? [[400, 250], [880, 250], [640, 470]]
              : [[210, 200], [640, 470], [1050, 240]];
      this.fieldMarks = slots.map(([x, y], i) => ({
        x, y, name: names[i], taken: false, i, kind: mode === 'dualfront' && i === 1 ? 'air' : 'ground',
      }));
    } else if (mode === 'intruder' || mode === 'aftermath') {
      // Four chambers, one per classical element, in the order the ledger
      // records them. The fourth is the Airworld-style chamber that never got
      // an official release; here it is the last prototype room.
      const gaps = [380, 900, 560];
      this.roomWalls = [0, 1, 2].map((i) => ({ y: 240 + i * 130, gapX: gaps[i], gapW: 130,
        hp: mode === 'aftermath' ? 8 : 0, max: 8 }));
      const ys = [180, 305, 435, 555];
      const xs = [220, 1060, 220, 1060];
      const names = ['EARTH', 'FIRE', 'WATER', 'AIR'];
      this.relics = xs.map((x, i) => ({ x, y: ys[i], name: names[i], taken: false, i }));
      this.vaults = mode === 'aftermath'
        ? xs.map((x, i) => ({ x, y: ys[i], name: names[i], hp: 4, max: 4, i }))
        : [];
      this.hunters = [{ x: W - 180, y: 420, vx: 0, vy: 0, t: 0 }];
      if (mode === 'aftermath') this.hunters.push({ x: W - 180, y: 160, vx: 0, vy: 0, t: 2 });
    } else if (mode === 'labyrinth' || mode === 'orchard' || mode === 'turnstile') {
      // The walls are price bands. Each gap is cut where the tape turns, so
      // the maze is the market's own shape and not a random grid.
      this.mazeWalls = [0, 1, 2].map((i) => {
        const h = this.tape.at(0.2 + i * 0.28);
        return { x: 120, y: 220 + i * 140, w: W - 240, h: 14, gapX: 300 + h * 620, gapW: 138 };
      });
      this.seals = [0.2, 0.5, 0.8].map((f, i) => ({ x: W - 190, y: 190 + i * 150, taken: false, i }));
    } else if (mode === 'hive') {
      // A four-chamber cross-section. The organs gate the descent; the fourth
      // chamber is the core, and it only answers once all three are taken.
      this.hiveOrgans = [
        { x: 300, y: 200, name: 'MOSS', taken: false, i: 0 },
        { x: 660, y: 330, name: 'SPORE', taken: false, i: 1 },
        { x: 980, y: 460, name: 'ROOT', taken: false, i: 2 },
      ];
    } else if (mode === 'vault') {
      this.heirlooms = [
        { x: 230, y: 210, name: 'CROWN', taken: false },
        { x: 470, y: 330, name: 'BLADE', taken: false },
        { x: 790, y: 230, name: 'SEAL', taken: false },
        { x: 1040, y: 420, name: 'KEY', taken: false },
      ];
    } else if (mode === 'tower' || mode === 'keep') {
      this.towerFloors = [480, 340, 200];
      this.towerLadders = [980, 620, 300];
      this.towerSeals = [
        { x: 240, y: 450, taken: false },
        { x: 720, y: 310, taken: false },
        { x: 1040, y: 170, taken: false },
      ];
    } else if (mode === 'icarus') {
      // THE ASCENT. Five ledges, three laurels, one altar. The ledges are the
      // collateral ladder: every rung is marked higher than the last, and the
      // air above the third is where the haircut lands.
      this.icarusPlatforms = [
        { x: 90, y: 540, w: 350 },
        { x: 520, y: 440, w: 300 },
        { x: 130, y: 340, w: 320 },
        { x: 600, y: 240, w: 280 },
        { x: 300, y: 150, w: 400 },
      ];
      this.icarusLaurels = [1, 2, 3].map((i) => ({
        x: this.icarusPlatforms[i].x + this.icarusPlatforms[i].w / 2,
        y: this.icarusPlatforms[i].y - 28, taken: false, i,
      }));
    } else if (mode === 'rushn') {
      // THE BEACHHEAD. Three landing commitments on one flat beach, then the
      // extraction. The cages are the assets; the beach is the clearing line.
      this.rushTargets = [260, 640, 980].map((x, i) => ({ x, y: BOT - 34, i, taken: false }));
    } else if (mode === 'netrek') {
      // THE CLEARING FLEET. Three planetary clearing members and one central
      // starbase; claim all three, then return to the counterparty.
      this.netPlanets = [
        { x: 250, y: 230, r: 38, name: 'CLEARING I', claimed: false },
        { x: 700, y: 440, r: 38, name: 'CLEARING II', claimed: false },
        { x: 1040, y: 235, r: 38, name: 'CLEARING III', claimed: false },
      ];
    } else if (mode === 'blacktiger') {
      // THE BLACK HOARD. Three relics in a cave, one gate. The ledges climb to
      // the hoard; the gate is the redemption window.
      this.btPlatforms = [
        { x: 80, y: 500, w: 330 },
        { x: 470, y: 420, w: 330 },
        { x: 840, y: 340, w: 300 },
      ];
      this.btRelics = [0, 1, 2].map((i) => ({
        x: this.btPlatforms[i].x + this.btPlatforms[i].w / 2,
        y: this.btPlatforms[i].y - 28, taken: false, i,
      }));
    } else if (mode === 'gauntlet' || mode === 'gauntlet2') {
      // THE FOUR-WAY SPLIT / THE SECOND LIEN. A top-down guild vault: three
      // keys in the first cut, four in the second, then the right-hand exit.
      const n = mode === 'gauntlet2' ? 4 : 3;
      this.gauntletKeys = Array.from({ length: n }, (_, i) => ({
        x: 230 + (i % 2) * 610,
        y: 190 + Math.floor(i / 2) * 250,
        taken: false, i,
      }));
    } else if (mode === 'gyromite') {
      // THE TWO-COLUMN LIFT. No robot: two pension columns block a corridor,
      // and the player raises them by hand. Three charges sit beyond them.
      this.gyroGates = [
        { x: 490, up: false, label: 'RED' },
        { x: 910, up: false, label: 'BLUE' },
      ];
      this.gyroLedge = { x: 570, y: 500, w: 310 };
      this.gyroBombs = [
        { x: 250, y: BOT - 42, taken: false },
        { x: 710, y: 470, taken: false },
        { x: 1080, y: BOT - 42, taken: false },
      ];
    } else if (mode === 'vsgumshoe') {
      // THE LIGHT-GUN COLLECTION. Three drifting collection bags; shoot all
      // three before the enforcers close the room.
      this.gumBags = [
        { x: 300, y: 300, vx: 52, vy: 34, r: 26, taken: false },
        { x: 700, y: 250, vx: -44, vy: 40, r: 26, taken: false },
        { x: 1030, y: 400, vx: 38, vy: -36, r: 26, taken: false },
      ];
    } else if (mode === 'munchkin') {
      // THE LIQUIDITY MAZE. Twelve dots, three of them power pellets; four
      // ghosts patrol the corridors. Every dot is a claim; the pellets are
      // the only window in which the ghosts can be answered.
      this.munchDots = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) {
          this.munchDots.push({ x: 280 + c * 210, y: 230 + r * 120, taken: false,
            power: (r === 0 && c === 0) || (r === 1 && c === 2) || (r === 2 && c === 3) });
        }
      }
      this.munchGhosts = [
        { x: 210, y: 180, vx: 70, vy: 40, color: COL.red },
        { x: 1050, y: 180, vx: -60, vy: 52, color: COL.pink },
        { x: 640, y: 500, vx: 54, vy: -48, color: COL.violet },
      ];
    } else if (mode === 'venture') {
      // THE DUNGEON CLAIM. Three treasure rooms and a warden; the exit only
      // opens when the claim is complete and the guardian is answered.
      this.venTreasures = [
        { x: 260, y: 250, name: 'CROWN', taken: false },
        { x: 640, y: 300, name: 'CHALICE', taken: false },
        { x: 1000, y: 250, name: 'RING', taken: false },
      ];
      this.venWarden = { x: 1060, y: 470, r: 34, hp: 14, max: 14, dead: false };
    } else if (mode === 'arkanoid') {
      // THE COLLATERAL WALL. Three tranches of forty-five bricks; the paddle
      // is the clearing line and the ball is the claim.
      this.arkanoidWall = 1;
      this.arkanoidBalls = 3;
      this.buildBrickWall();
      this.ball = { x: 640, y: 500, vx: 0, vy: 0, r: 9, stuck: true, trail: [] };
    } else if (mode === 'assault' || mode === 'assaultplus') {
      // THE ARMOURED CLAIM. Three waves in the base tranche, five in Plus.
      this.assaultWave = 0;
      this.assaultTargets = mode === 'assaultplus' ? [4, 9, 15, 22, 30] : [4, 9, 15];
    }
    // A friendly guide in each first-wave grammar: one green vector creature
    // that refills a little shield. Passive scenery, hostile traffic and a
    // friendly hand are three different environmental reads.
    const friends = {
      ford: [640, 330], orchard: [640, 360], keep: [640, 326],
      round: [640, 350], turnstile: [640, 360], grid: [640, 350],
    };
    if (friends[mode]) this.friend = { x: friends[mode][0], y: friends[mode][1], taken: false, t: 0 };
    if (mode === 'minecart') this.friend = { x: 640, y: this.moonGroundAt(640) - 34, taken: false, t: 0 };
  }

  /** The collateral wall: three tranches of forty-five bricks, each row a
   *  rating band. Rebuilt only on a new wall or on the dated collateral call. */
  buildBrickWall() {
    const colors = [COL.amber, COL.teal, COL.violet, COL.pink, COL.green];
    this.bricks = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 9; c++) {
        this.bricks.push({
          x: 190 + c * 100, y: 132 + r * 28, w: 88, h: 18,
          alive: true, hp: 1, color: colors[r % colors.length], band: 5 - r,
        });
      }
    }
  }

  /** The dated collateral call returns a row of pledged bricks to the wall. */
  rebuildBrickRow() {
    const dead = this.bricks.filter((b) => !b.alive).slice(0, 9);
    if (dead.length) { for (const b of dead) b.alive = true; return; }
    for (let c = 0; c < 9; c++) {
      this.bricks.push({ x: 190 + c * 100, y: 272, w: 88, h: 18, alive: true, hp: 1, color: COL.amber, band: 1 });
    }
  }

  launchBall() {
    if (!this.ball || !this.ball.stuck) return;
    this.ball.stuck = false;
    this.ball.vx = (Math.random() < 0.5 ? -1 : 1) * 135;
    this.ball.vy = -455;
    this.ball.trail = [];
    G.audio.play('shoot');
  }

  /** Ball, paddle, bricks. The tape is not collided with here: the wall is the
   *  claim and the paddle is the clearing line. */
  /** One pledged brick is off the book. Both the ball and every gun call
   *  this, so a shot and a bounce pay the same and neither can leave a wall
   *  silently un-clearable. */
  hitBrick(k, x, y) {
    if (!k || !k.alive) return false;
    k.alive = false;
    this.run.score += 34 * (1 + (k.band || 1) * 0.08);
    this.run.xdr += 0.6;
    this.burst(x ?? k.x + k.w / 2, y ?? k.y + k.h / 2, k.color, 7);
    this.muzzle = 0.07;
    G.audio.play('hit');
    return true;
  }

  /** Advance a tranche or close the wall. Called from the ball and from any
   *  instrument round that took the last brick. */
  arkanoidWallCleared(b = this.ball) {
    if (this.arkanoidWall < 3) {
      this.arkanoidWall++;
      this.buildBrickWall();
      if (b) { b.stuck = true; b.vx = 0; b.vy = 0; b.trail = []; }
      this.run.score += 260; this.run.xdr += 6;
      this.showBanner(`TRANCHE ${this.arkanoidWall}/3 CLEARED`, 'The wall is re-cut one rating band lower. The claim is still outstanding.', COL.green);
    } else {
      this.run.score += 620; this.run.xdr += 14;
      this.showBanner('THE WALL IS CLEARED', 'Every pledged brick is off the book. The collateral no longer answers the call.', COL.green);
      this.finishLeg();
    }
  }

  updateArkanoid(dt) {
    const b = this.ball;
    const s = this.ship;
    if (!b || !s) return;
    if (b.stuck) { b.x = s.x; b.y = 577; b.trail = []; return; }
    b.trail = b.trail || [];
    b.trail.push({ x: b.x, y: b.y });
    if (b.trail.length > 12) b.trail.shift();
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < 50) { b.x = 50; b.vx = Math.abs(b.vx); }
    if (b.x > W - 50) { b.x = W - 50; b.vx = -Math.abs(b.vx); }
    if (b.y < TOP + 6) { b.y = TOP + 6; b.vy = Math.abs(b.vy); }
    const half = 58;
    if (b.vy > 0 && b.y + b.r >= 591 && b.y - b.r <= 609 && Math.abs(b.x - s.x) <= half + b.r) {
      b.y = 589;
      const off = clamp((b.x - s.x) / half, -1, 1);
      b.vx = off * 430;
      b.vy = -Math.max(300, Math.abs(b.vy));
      G.audio.play('ui');
    }
    for (const k of this.bricks) {
      if (!k.alive) continue;
      if (b.x + b.r < k.x || b.x - b.r > k.x + k.w || b.y + b.r < k.y || b.y - b.r > k.y + k.h) continue;
      this.hitBrick(k);
      // The bounce side is the side the ball came from, not the centre.
      if (Math.abs(b.x - (k.x + k.w / 2)) > Math.abs(b.y - (k.y + k.h / 2))) b.vx = -b.vx;
      else b.vy = -b.vy;
      break;
    }
    if (this.bricks.length && this.bricks.every((k) => !k.alive)) {
      this.arkanoidWallCleared(b);
      return;
    }
    // A syndicate option in the wall's field is collected by the claim itself:
    // the paddle cannot reach the middle, and the ball is the player's hand.
    for (let ci = this.coins.length - 1; ci >= 0; ci--) {
      const c = this.coins[ci];
      if (c.kind !== 'escort') continue;
      if (Math.hypot(c.x - b.x, c.y - b.y) < b.r + 17) {
        this.collect(c);
        this.coins.splice(ci, 1);
      }
    }
    if (b.y > BOT + 24) {
      this.arkanoidBalls--;
      if (this.arkanoidBalls <= 0) {
        this.arkanoidBalls = 3;
        this.damage(28, 'margin');
        this.showBanner('MARGIN CALL', 'The ball left the clearing line three times. The wall marks the loss against the hull.', COL.red);
      } else this.showToast(`BALL LOST · ${this.arkanoidBalls} LEFT · SERVE WITH SPACE`);
      b.stuck = true; b.vx = 0; b.vy = 0; b.trail = [];
    }
  }

  /** A live background lookout at screen coordinates, if any. */
  watcherAt(x, y) {
    for (const w of this.streetWatchers || []) {
      const st = watcherState(w, this.t, this.streetOffsets);
      if (!st) continue;
      if (Math.hypot(st.x - x, st.y - 14 * st.scale - y) < 24 * st.scale) return w;
    }
    return null;
  }

  hitStreetWatcher(x, y, how = 'shot') {
    const w = this.watcherAt(x, y);
    if (!w || w.done) return false;
    w.done = true;
    this.run.stats.secrets = (this.run.stats.secrets || 0) + 1;
    this.run.score += 45;
    this.run.xdr += 1;
    const where = w.tier === 'far' ? 'DISTANT ROOF' : w.tier === 'mid' ? 'MIDDLE WINDOW' : 'NEAR RAIL';
    this.showToast(`A LOOKOUT DUCKED · ${where} · +45 PTS · +1 XDR`);
    this.burst(Math.max(20, Math.min(W - 20, x)), Math.max(TOP + 10, Math.min(BOT - 10, y)), COL.amber, 5);
    G.audio.play(how === 'click' ? 'ui' : 'hit');
    return true;
  }

  clickWatcher(x, y) {
    if (Number.isFinite(x) && Number.isFinite(y)) this.hitStreetWatcher(x, y, 'click');
  }

  /** Assault waves are cumulative kills: 4, 9, 15 (Plus adds 22 and 30). */
  updateAssaultWaves() {
    if (this.assaultWave >= this.assaultTargets.length || this.dead) return;
    if (this.legKills < this.assaultTargets[this.assaultWave]) return;
    this.assaultWave++;
    if (this.assaultWave >= this.assaultTargets.length) {
      this.run.score += 540; this.run.xdr += 12;
      this.showBanner('THE CLAIM IS CLEARED', 'Every armoured tranche is off the field. The turret can stop tracking.', COL.green);
      this.finishLeg();
    } else {
      this.run.score += 140; this.run.xdr += 4;
      this.showBanner(`ARMOUR WAVE ${this.assaultWave + 1}/${this.assaultTargets.length}`, 'The next tranche rolls out fully collateralised. The turret tracks the nearest claim.', COL.amber);
      for (let i = 0; i < 2; i++) this.spawnEnemy(this.stage.hazard);
    }
  }

  /** Race cursor: the player's own lane, the road's edge and the checkpoint
   *  the session still owes. Used by the HUD, the rider and the draw. */
  roadEdge(y = this.ship?.y ?? 520) {
    return this.roadX(y) + (this.ship?.x >= this.roadX(y) ? this.roadHalf() : -this.roadHalf());
  }

  /** The car's heading is the road's tangent at its own y. This is one function
   *  so the hull, the bullets and the instrument shots cannot disagree. */
  roadHeading(y = this.ship?.y ?? 520) {
    const dx = this.roadX(y - 30) - this.roadX(y);
    return Math.atan2(dx, 30);
  }

  // ── Main loop ───────────────────────────────────────────────────────────
  update(time, delta) {
    if (this.paused || this.dead) return;
    const dt = Math.min(0.05, delta / 1000);
    this.t += dt;
    // HUD strings rasterise on change. Several of them (the ticker, the leg
    // strip, the clock) are long and would otherwise rebuild their canvas
    // every frame. Twenty updates a second is still faster than the eye reads
    // and leaves the frame to the tape.
    this.hudTick = (this.hudTick || 0) + dt;
    this.muzzle = Math.max(0, this.muzzle - dt);
    this.tutorial?.update(dt);

    // The closing plaque is a held beat, not a banner over a moving game. The
    // world stops, the local line is read, and queued keys are ignored long
    // enough for the next screen to arrive without being skipped by them.
    if (this.stageClear) {
      this.stageClear.t += dt;
      this.draw(dt);
      if (this.hudTick >= 0.05) { this.hudTick = 0; this.updateHudText(); }
      return;
    }

    // A correct touchdown gets a beat of rumination: the tape, hazards and
    // ship freeze for just over a second while the rings and vector +N rise.
    // This is the difference between a success state and a silent continuation.
    if (this.landHold > 0) {
      this.landHold -= dt;
      for (let i = this.landFx.length - 1; i >= 0; i--) {
        this.landFx[i].t += dt;
        if (this.landFx[i].t > 1.9) this.landFx.splice(i, 1);
      }
      this.draw(dt);
      if (this.hudTick >= 0.05) { this.hudTick = 0; this.updateHudText(); }
      return;
    }

    // The humdrum feed: small consequences on their own slow clock, so the
    // world keeps talking between the dated shocks.
    this.chyronT += dt;
    if (this.chyronT > 15 + (Math.max(0, this.humdrumIdx) % 3) * 4) {
      this.chyronT = 0;
      const hs = humdrumFor(this.stage.baseId);
      if (hs.length) {
        this.humdrumIdx = (this.humdrumIdx + 1) % hs.length;
        const h = hs[this.humdrumIdx];
        this.chyronPush(`${h.headline} — ${h.body}`);
      }
    }

    // Gold Peg caps the tape's own volatility; the cap is applied to the rate
    // itself, not only to the HUD readout.
    const rate = marketRate(this.tape, this.progress, this.stage, {
      volMult: Math.min(this.volMult * this.rateLock, this.m.volCap || 99),
    });
    const base = 1 / 88; // a calm leg lasts ~88 seconds of tape
    // Road legs are driven by the pedal, not by a base crawl underneath it.
    // The old double advance made Down look broken: the world kept moving at
    // the idle rate no matter how hard the driver braked.
    if (!ROAD_MODES.has(this.stage.mode)) this.progress = Math.min(1.001, this.progress + base * rate * this.chartSlow() * dt);
    if (this.stage.mode === 'moonpatrol') {
      const dp = this.progress - (this.lastMoonProgress ?? this.progress);
      if (dp > 0) this.moonScroll += dp * 2300 * this.timeZoom;
    }
    this.lastMoonProgress = this.progress;
    this.rateNow = rate;
    this.scroll = this.progress;
    // One drawn chart step is one 15-minute mark. The top clock is derived
    // from the same step, so it cannot race ahead of the slow graph: 96 steps
    // x 15 min = one 24-hour session per leg. `rate` changes how fast those
    // steps arrive, never how fast the clock runs between them.
    this.sessionMinutes = this.chartProgress * 96 * 15;
    this.streetOffsets = streetOffsets(this.chartProgress);
    // Decay toward the leg's own tempo. No floor at 1: a calm event has to be
    // able to slow the tape, or the market can only ever ratchet faster.
    this.volMult = lerp(this.volMult, 1, dt * 0.22);
    // rateLock is "for the rest of the leg" as documented; a new leg resets it
    // in create(), so it must not decay to 1 after three seconds.

    // The money drifts off the tape's own slope at the player's coordinate:
    // rising prices lift coin and paper, falling ones let them settle.
    const moneyP = this.pForX(this.ship.x);
    const slope = this.tape.at(Math.min(1, moneyP + 0.012)) - this.tape.at(Math.max(0, moneyP - 0.012));
    if (this.currency) this.currency.update(dt, slope);
    if (this.coinRain) this.coinRain.update(dt);
    if (this.venue) {
      this.venue.update(dt, slope > 0);
      this.venue.setDate(this.dateLabel(this.tape.dateAt(this.progress)));
    }

    const tapeEnded = this.progress >= 1 && !this.cleared;

    if (this.arrivalHold > 0) this.arrivalHold -= dt;
    else this.updateEvents();
    this.updateShip(dt, rate);
    this.updateEscorts(dt);

    if (tapeEnded && !this.cleared && !this.dead) {
      // A lander session is a touchdown, not a commute. In 0.58 the tape's
      // right edge cleared the leg even if every pad had been missed, which
      // made the whole landing grammar optional. Hold the tape at the last
      // pad and fly one more approach instead. This runs after the ship so a
      // touchdown on the final frame is a landing, not a teleport away.
      if (this.stage.mode === 'lander' && this.padIndex < (this.stage.pads || []).length) this.goAround();
      else if (this.castle && !this.castle.defeated) {
        // The Star Exchange is the session boss, not scenery. A full tape is
        // not a close while the three rings still have a bid. The player can
        // keep flying; defeating the core calls finishLeg itself.
        this.progress = 1;
        if (!this.castleWarned) {
          this.castleWarned = true;
          this.showBanner('THE TAPE IS CLOSED',
            `The ${this.castle.symbol} is still open. Cut all three rings and break the core before the session can settle.`,
            COL.pink);
        }
      } else this.finishLeg();
    }
    this.checkSecrets();
    for (const k of Object.keys(this.weaponCool)) this.weaponCool[k] = Math.max(0, this.weaponCool[k] - dt);
    // Ticker Lag slows the world's own clock, not the player's gun. Player
    // rounds stay at full speed; hazards, spawns and the chart lose 45%.
    const worldScale = this.anomalyActive('ticker_lag') ? 0.55 : 1;
    this.updateSpawns(dt * worldScale, rate);
    this.updateBullets(dt);
    this.updateEnemies(dt * worldScale);
    this.updateModeSystems(dt);
    this.updateCastle(dt);
    this.updateCoins(dt);
    this.updateAnomaly(dt);
    this.updateLlama(dt);
    this.checkExtraLives();
    this.updateParticles(dt);
    for (let i = this.landFx.length - 1; i >= 0; i--) {
      this.landFx[i].t += dt;
      if (this.landFx[i].t > 1.9) this.landFx.splice(i, 1);
    }
    if (this.boss) this.updateBoss(dt);
    this.spawnBossIfNeeded();
    this.draw(dt);
    if (this.hudTick >= 0.05) { this.hudTick = 0; this.updateHudText(); }
    this.journeyToast = Math.max(0, this.journeyToast - dt);
  }

  // ── Ship ────────────────────────────────────────────────────────────────
  updateShip(dt, rate) {
    const mode = this.stage.mode;
    const s = this.ship;
    const a = this.axes();
    // Platformers must answer a real jump key. Up/W has always been `thrust`,
    // but the conventional key is Space; in a gravity grammar both are edge
    // triggers so holding fire does not turn into an accidental trampoline.
    const jumpPressed = this.takeJumpPress();
    // Reverse-facing audit: the free-aim grammars already point where they
    // shoot. The fixed-forward ones now keep a facing instead of always
    // pointing right, which was an accident of the first projection.
    if (a.x < -0.08) s.facing = -1; else if (a.x > 0.08) s.facing = 1;
    s.walkPhase = (s.walkPhase || 0) + dt * (Math.abs(a.x) * 10 + Math.abs(a.y) * 4);
    s.invuln = Math.max(0, s.invuln - dt);
    s.respawnGrace = Math.max(0, (s.respawnGrace || 0) - dt);
    s.shieldHit = Math.max(0, s.shieldHit - dt);
    s.jumpCool = Math.max(0, (s.jumpCool || 0) - dt);

    if (mode === 'arkanoid') {
      // The paddle is the clearing line. It only moves sideways; the ball does
      // the arguing. Space serves, and serves again after a lost claim; once
      // the ball is live, Space becomes the clearing gun so the pledged wall
      // is a target for the player's own instruments as well as for the ball.
      s.x = clamp(s.x + a.x * 560 * dt, 90, W - 90);
      s.y = 600; s.vx = 0; s.vy = 0; s.angle = 0;
      if (this.fireHeld()) {
        if (this.ball?.stuck) this.launchBall();
        else this.fire(mode);
      }
    } else if (mode === 'icarus') {
      // THE ASCENT: a person on five ledges, gravity, one jump, three laurels.
      // The altar only answers once every laurel is in hand.
      s.vx = lerp(s.vx, a.x * 260, dt * 8);
      s.vy += 900 * dt;
      // 460 px/s clears a 100 px ledge with gravity 900: the ascent must be
      // climbable, not merely pretty.
      if (jumpPressed && this.icarusOnGround) { s.vy = -460; this.icarusOnGround = false; }
      s.x = clamp(s.x + s.vx * dt, 70, W - 70);
      s.y += s.vy * dt;
      this.icarusOnGround = false;
      for (let i = 0; i < this.icarusPlatforms.length; i++) {
        const p = this.icarusPlatforms[i];
        if (s.x < p.x - 6 || s.x > p.x + p.w + 6) continue;
        if (s.vy >= 0 && s.y + 20 >= p.y && s.y + 20 <= p.y + 22) {
          s.y = p.y - 20; s.vy = 0; this.icarusOnGround = true; this.icarusFloor = i + 1;
        }
      }
      if (s.y > BOT - 20) { s.y = BOT - 20; s.vy = 0; this.icarusOnGround = true; this.icarusFloor = 0; }
      s.angle = 0;
      s.pose = this.icarusOnGround ? (Math.abs(a.x) > 0.08 ? 'run' : 'idle') : (s.vy < 0 ? 'jump' : 'fall');
      if (this.fireHeld()) this.fire(mode);
      for (const l of this.icarusLaurels) {
        if (l.taken) continue;
        if (Math.hypot(l.x - s.x, l.y - s.y) < 32) {
          l.taken = true;
          this.run.score += 110; this.run.xdr += 5;
          this.shield = Math.min(this.m.shieldMax, this.shield + 10);
          this.showToast(`LAUREL ${this.icarusLaurels.filter((x) => x.taken).length}/3 · +110 PTS · +5 XDR`);
          this.burst(l.x, l.y, COL.green, 9);
        }
      }
      if (this.icarusLaurels.every((l) => l.taken) && Math.hypot(760 - s.x, 150 - s.y) < 44) {
        this.showBanner('THE ALTAR ANSWERS', 'Three laurels: collateral, charter and coin. The ascent was never the asset; the climb was the audit.', COL.green);
        this.finishLeg();
      }
    } else if (mode === 'rushn') {
      // Run-and-gun on a flat beach. Gravity, one jump, three cages to touch,
      // then the extraction at the right-hand edge.
      // Down-arrow (or S, or the touch stick's down) folds the runner into a
      // crouch: half speed, a lower profile and a low shot. Jumping is still
      // available from the crouch, which cancels it for the hop.
      const crouch = a.y > 0.2 && this.rushOnGround;
      this.crouching = crouch;
      s.vx = lerp(s.vx, a.x * (crouch ? 150 : 300), dt * 9);
      s.vy += 950 * dt;
      if (jumpPressed && this.rushOnGround) { s.vy = -380; this.rushOnGround = false; this.crouching = false; }
      s.x = clamp(s.x + s.vx * dt, 70, W - 70);
      s.y += s.vy * dt;
      if (s.y > BOT - 40) { s.y = BOT - 40; s.vy = 0; this.rushOnGround = true; }
      s.angle = 0;
      s.pose = crouch ? 'crouch' : this.rushOnGround ? (Math.abs(a.x) > 0.08 ? 'run' : 'idle') : (s.vy < 0 ? 'jump' : 'fall');
      if (this.fireHeld()) this.fire(mode);
      for (const t of this.rushTargets) {
        if (t.taken) continue;
        if (Math.hypot(t.x - s.x, t.y - s.y) < 36) {
          t.taken = true;
          this.run.score += 120; this.run.xdr += 5;
          this.showToast(`LANDING ${this.rushTargets.filter((x) => x.taken).length}/3 · +120 PTS · +5 XDR`);
          this.burst(t.x, t.y, COL.green, 10);
        }
      }
      if (this.rushTargets.every((t) => t.taken) && s.x > W - 110) {
        this.showBanner('THE EXTRACTION HOLDS', 'Three landings secured. The beach was never the asset; the withdrawal was the close.', COL.green);
        this.finishLeg();
      }
    } else if (mode === 'netrek') {
      // Free flight around three clearing planets, then the starbase.
      s.vx = lerp(s.vx, a.x * 250, dt * 7);
      s.vy = lerp(s.vy, a.y * 250, dt * 7);
      s.x = clamp(s.x + s.vx * dt, 80, W - 80);
      s.y = clamp(s.y + s.vy * dt, TOP + 40, BOT - 40);
      s.angle = Math.atan2(s.vy, s.vx);
      if (this.fireHeld()) this.fire(mode);
      for (const p of this.netPlanets) {
        if (p.claimed) continue;
        if (Math.hypot(p.x - s.x, p.y - s.y) < p.r + 16) {
          p.claimed = true;
          this.run.score += 130; this.run.xdr += 5;
          this.showToast(`${p.name} CLEARED · ${this.netPlanets.filter((x) => x.claimed).length}/3 · +130 PTS · +5 XDR`);
          this.burst(p.x, p.y, COL.violet, 14);
        }
      }
      if (!this.netBaseOpen && this.netPlanets.every((p) => p.claimed)) {
        this.netBaseOpen = true;
        this.showBanner('THE STARBASE OPENS', 'Three clearing members agree. The central counterparty will now net the fleet.', COL.green);
      }
      if (this.netBaseOpen && Math.hypot(640 - s.x, 360 - s.y) < 54) {
        this.showBanner('THE FLEET NETS OUT', 'Every planet clears through the starbase. The fleet was never the collateral; the clearing was.', COL.green);
        this.finishLeg();
      }
    } else if (mode === 'blacktiger') {
      // A cave platformer: three relics, one gate at the right edge.
      s.vx = lerp(s.vx, a.x * 260, dt * 8);
      s.vy += 900 * dt;
      if (jumpPressed && this.btOnGround) { s.vy = -460; this.btOnGround = false; }
      s.x = clamp(s.x + s.vx * dt, 70, W - 70);
      s.y += s.vy * dt;
      this.btOnGround = false;
      for (let i = 0; i < this.btPlatforms.length; i++) {
        const p = this.btPlatforms[i];
        if (s.x < p.x - 6 || s.x > p.x + p.w + 6) continue;
        if (s.vy >= 0 && s.y + 20 >= p.y && s.y + 20 <= p.y + 22) {
          s.y = p.y - 20; s.vy = 0; this.btOnGround = true; this.btFloor = i + 1;
        }
      }
      if (s.y > BOT - 20) { s.y = BOT - 20; s.vy = 0; this.btOnGround = true; this.btFloor = 0; }
      s.angle = 0;
      s.pose = this.btOnGround ? (Math.abs(a.x) > 0.08 ? 'run' : 'idle') : (s.vy < 0 ? 'jump' : 'fall');
      if (this.fireHeld()) this.fire(mode);
      for (const r of this.btRelics) {
        if (r.taken) continue;
        if (Math.hypot(r.x - s.x, r.y - s.y) < 32) {
          r.taken = true;
          this.run.score += 125; this.run.xdr += 5;
          this.showToast(`RELIC ${this.btRelics.filter((x) => x.taken).length}/3 · +125 PTS · +5 XDR`);
          this.burst(r.x, r.y, COL.amber, 10);
        }
      }
      if (this.btRelics.every((r) => r.taken) && s.x > W - 110 && s.y > BOT - 110) {
        this.showBanner('THE GATE REDEEMS', 'Three bearer relics in hand. The cave was the vault; the gate is the redemption window.', COL.green);
        this.finishLeg();
      }
    } else if (mode === 'gyromite') {
      // A side-view pension corridor. The two columns are solid while down;
      // Z raises the red lift and X the blue one. The charges are beyond them.
      s.vx = lerp(s.vx, a.x * 260, dt * 8);
      s.vy += 900 * dt;
      if (jumpPressed && (this.gyroOnGround || this.gyroFloor > 0)) { s.vy = -460; this.gyroOnGround = false; this.gyroFloor = 0; }
      const nx = clamp(s.x + s.vx * dt, 70, W - 70);
      let blocked = false;
      for (const gate of this.gyroGates) {
        if (gate.up) continue;
        if ((s.x - gate.x) * (nx - gate.x) <= 0 && Math.abs(gate.x - s.x) < 70) blocked = true;
      }
      if (!blocked) s.x = nx;
      s.y += s.vy * dt;
      this.gyroOnGround = false;
      this.gyroFloor = 0;
      if (this.gyroLedge && s.x > this.gyroLedge.x && s.x < this.gyroLedge.x + this.gyroLedge.w) {
        if (s.vy >= 0 && s.y + 20 >= this.gyroLedge.y && s.y + 20 <= this.gyroLedge.y + 22) {
          s.y = this.gyroLedge.y - 20; s.vy = 0; this.gyroOnGround = true; this.gyroFloor = 1;
        }
      }
      if (s.y > BOT - 20) { s.y = BOT - 20; s.vy = 0; this.gyroOnGround = true; this.gyroFloor = 0; }
      s.angle = 0;
      s.pose = this.gyroOnGround ? (Math.abs(a.x) > 0.08 ? 'run' : 'idle') : (s.vy < 0 ? 'jump' : 'fall');
      if (this.fireHeld()) this.fire(mode);
      for (const b of this.gyroBombs) {
        if (b.taken) continue;
        if (Math.hypot(b.x - s.x, b.y - s.y) < 34) {
          b.taken = true;
          this.run.score += 115; this.run.xdr += 4;
          this.showToast(`CHARGE ${this.gyroBombs.filter((x) => x.taken).length}/3 · +115 PTS · +4 XDR`);
          this.burst(b.x, b.y, COL.amber, 10);
        }
      }
      if (this.gyroBombs.every((b) => b.taken) && s.x > W - 110) {
        this.showBanner('THE CORRIDOR CLEARS', 'Three charges out through two lifted columns. The pension was never unfunded; the path was.', COL.green);
        this.finishLeg();
      }
    } else if (mode === 'vsgumshoe') {
      // A free-moving light-gun room. The bags drift; the shots are real
      // bullets, so a miss costs a round and the bag keeps its value.
      s.vx = lerp(s.vx, a.x * 255, dt * 7);
      s.vy = lerp(s.vy, a.y * 255, dt * 7);
      s.x = clamp(s.x + s.vx * dt, 80, W - 80);
      s.y = clamp(s.y + s.vy * dt, TOP + 40, BOT - 40);
      s.angle = Math.atan2(s.vy, s.vx);
      if (this.fireHeld()) this.fire(mode);
      for (const bag of this.gumBags) {
        if (bag.taken) continue;
        bag.x += bag.vx * dt; bag.y += bag.vy * dt;
        if (bag.x < 170 || bag.x > W - 170) bag.vx *= -1;
        if (bag.y < TOP + 80 || bag.y > BOT - 90) bag.vy *= -1;
        for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
          const b = this.bullets[bi];
          if (Math.hypot(b.x - bag.x, b.y - bag.y) < bag.r + b.r) {
            this.bullets.splice(bi, 1);
            bag.taken = true; this.gumCollected++;
            this.run.score += 140; this.run.xdr += 5;
            this.showToast(`COLLECTION ${this.gumCollected}/3 · +140 PTS · +5 XDR`);
            this.burst(bag.x, bag.y, COL.green, 14);
            break;
          }
        }
      }
      if (this.gumCollected >= this.gumBags.length) {
        this.showBanner('THE COLLECTION BALANCES', 'Three bags, three receipts. The light gun did not collect the money; it collected the proof.', COL.green);
        this.finishLeg();
      }
    } else if (mode === 'munchkin') {
      // The maze is a liquidity grid: eat every dot, and the power pellets are
      // the only window in which a ghost can be answered rather than avoided.
      s.vx = lerp(s.vx, a.x * 285, dt * 7);
      s.vy = lerp(s.vy, a.y * 285, dt * 7);
      s.x = clamp(s.x + s.vx * dt, 70, W - 70);
      s.y = clamp(s.y + s.vy * dt, TOP + 40, BOT - 40);
      s.angle = 0;
      s.pose = Math.abs(s.vx) > 8 ? 'run' : 'idle';
      if (this.fireHeld()) this.fire(mode);
      this.munchPower = Math.max(0, this.munchPower - dt);
      this.munchHurtCd = Math.max(0, this.munchHurtCd - dt);
      for (const d of this.munchDots) {
        if (d.taken) continue;
        if (Math.hypot(d.x - s.x, d.y - s.y) < 19) {
          d.taken = true;
          const all = this.munchDots.filter((x) => x.taken).length;
          this.run.score += d.power ? 55 : 12;
          if (d.power) { this.munchPower = 6.5; this.showToast(`POWER PELLET · ${all}/${this.munchDots.length} · GHOSTS ANSWER FOR 6.5s`); }
          if (all === this.munchDots.length) {
            this.munchExit = true;
            this.showBanner('THE MAZE IS EATEN', 'Every dot is claimed. The right-hand lane is the only open exit; the ghosts still hold the floor.', COL.green);
          }
        }
      }
      for (const ghost of this.munchGhosts) {
        if (ghost.dead) continue;
        const dx = s.x - ghost.x, dy = s.y - ghost.y;
        const len = Math.hypot(dx, dy) || 1;
        const speed = this.munchPower > 0 ? -58 : 72;
        ghost.x += (dx / len) * speed * dt + Math.sin(this.t * 2 + ghost.y) * 10 * dt;
        ghost.y += (dy / len) * speed * dt + Math.cos(this.t * 2.2 + ghost.x) * 10 * dt;
        ghost.x = clamp(ghost.x, 80, W - 80); ghost.y = clamp(ghost.y, TOP + 60, BOT - 60);
        if (Math.hypot(ghost.x - s.x, ghost.y - s.y) < 30) {
          if (this.munchPower > 0) {
            ghost.dead = true; this.run.score += 160; this.run.xdr += 4;
            this.showToast('GHOST ANSWERED · +160 PTS · +4 XDR');
            this.burst(ghost.x, ghost.y, COL.violet, 14);
          } else if (this.munchHurtCd <= 0) {
            this.munchHurtCd = 1.25; this.damage(8, 'ghost');
            this.showToast('THE GHOST COLLECTS · −8 HULL');
          }
        }
      }
      if (this.munchExit && s.x > W - 110) {
        this.showBanner('THE MAZE BALANCES', 'Every dot eaten and the lane taken. The liquidity was the maze; the exit was the only claim left.', COL.green);
        this.finishLeg();
      }
    } else if (mode === 'venture') {
      // Three treasure rooms, one warden, one exit. The guardian is a real
      // target with its own rounds; the claim is not complete until it falls.
      s.vx = lerp(s.vx, a.x * 280, dt * 7);
      s.vy = lerp(s.vy, a.y * 280, dt * 7);
      s.x = clamp(s.x + s.vx * dt, 70, W - 70);
      s.y = clamp(s.y + s.vy * dt, TOP + 40, BOT - 40);
      s.angle = 0;
      s.pose = Math.abs(s.vx) > 8 ? 'run' : 'idle';
      if (this.fireHeld()) this.fire(mode);
      for (const tr of this.venTreasures) {
        if (tr.taken) continue;
        if (Math.hypot(tr.x - s.x, tr.y - s.y) < 32) {
          tr.taken = true;
          this.run.score += 135; this.run.xdr += 5;
          this.showToast(`${tr.name} TAKEN · ${this.venTreasures.filter((x) => x.taken).length}/3 · +135 PTS · +5 XDR`);
          this.burst(tr.x, tr.y, COL.amber, 12);
        }
      }
      const w = this.venWarden;
      if (w && !w.dead) {
        const dx = s.x - w.x, dy = s.y - w.y;
        const len = Math.hypot(dx, dy) || 1;
        w.x = clamp(w.x + (dx / len) * 34 * dt, 760, W - 80);
        w.y = clamp(w.y + (dy / len) * 34 * dt, TOP + 60, BOT - 60);
        this.venShotCd = Math.max(0, this.venShotCd - dt);
        if (this.venShotCd <= 0) {
          this.venShotCd = 1.5;
          this.eBullets.push({ x: w.x, y: w.y, vx: (dx / len) * 180, vy: (dy / len) * 180, r: 5, life: 3, dmg: 9, color: COL.amber });
        }
        for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
          const b = this.bullets[bi];
          if (Math.hypot(b.x - w.x, b.y - w.y) < w.r + b.r) {
            this.bullets.splice(bi, 1);
            w.hp -= b.dmg;
            this.burst(b.x, b.y, COL.amber, 6);
            if (w.hp <= 0) {
              w.dead = true;
              this.run.score += 260; this.run.xdr += 8;
              this.showBanner('THE WARDEN FALLS', 'The dungeon is claimed. Three treasures and the guardian are the whole receipt; the exit opens now.', COL.green);
              this.burst(w.x, w.y, COL.amber, 30);
            }
            break;
          }
        }
        this.venHurtCd = Math.max(0, this.venHurtCd - dt);
        if (Math.hypot(w.x - s.x, w.y - s.y) < w.r + 18 && this.venHurtCd <= 0) {
          this.venHurtCd = 1.1; this.damage(10, 'warden');
          this.showToast('THE WARDEN COLLECTS · −10 HULL');
        }
      }
      if (!this.venExit && this.venTreasures.every((x) => x.taken) && w?.dead) {
        this.venExit = true;
        this.showToast('THE DUNGEON EXIT OPENS · RIGHT-HAND DOOR');
      }
      if (this.venExit && s.x > W - 110) {
        this.showBanner('THE CLAIM CLOSES', 'The warden is answered and the three treasures are booked. The dungeon was never the collateral; the exit was.', COL.green);
        this.finishLeg();
      }
    } else if (mode === 'gauntlet' || mode === 'gauntlet2') {
      // A top-down guild vault. The keys are the claim, the exit is the close.
      s.vx = lerp(s.vx, a.x * 285, dt * 7);
      s.vy = lerp(s.vy, a.y * 285, dt * 7);
      s.x = clamp(s.x + s.vx * dt, 70, W - 70);
      s.y = clamp(s.y + s.vy * dt, TOP + 40, BOT - 40);
      s.angle = 0;
      s.pose = Math.abs(s.vx) > 8 ? 'run' : 'idle';
      if (this.fireHeld()) this.fire(mode);
      for (const k of this.gauntletKeys) {
        if (k.taken) continue;
        if (Math.hypot(k.x - s.x, k.y - s.y) < 32) {
          k.taken = true;
          this.run.score += 115; this.run.xdr += 4;
          this.showToast(`KEY ${this.gauntletKeys.filter((x) => x.taken).length}/${this.gauntletKeys.length} · +115 PTS · +4 XDR`);
          this.burst(k.x, k.y, COL.violet, 9);
        }
      }
      if (!this.gauntletExit && this.gauntletKeys.every((k) => k.taken)) {
        this.gauntletExit = true;
        this.showBanner('THE VAULT OPENS', 'Every key is in hand. The right-hand door is the only exit; the guards are still on the floor.', COL.green);
      }
      if (this.gauntletExit && s.x > W - 110) this.finishLeg();
    } else if (mode === 'assault' || mode === 'assaultplus') {
      // The tank drives the whole field and the turret tracks the nearest hull.
      // Plus is the same claim in a higher tranche: two more waves and a faster
      // reload, not a different machine.
      s.vx = lerp(s.vx, a.x * 300, dt * 7);
      s.vy = lerp(s.vy, a.y * 300, dt * 7);
      s.x = clamp(s.x + s.vx * dt, 60, W - 60);
      s.y = clamp(s.y + s.vy * dt, TOP + 90, BOT - 40);
      const claim = this.enemies.find((e) => e.kind === 'tank');
      s.angle = claim ? Math.atan2(claim.y - s.y, claim.x - s.x) : -Math.PI / 2;
      if (this.fireHeld()) this.fire(mode);
    } else if (mode === 'breach') {
      // A station is a hull around the tape. Fly it, shoot the three locks,
      // then leave through the hatch on the right; the hull is real.
      s.vx = lerp(s.vx, a.x * 300, dt * 6);
      s.vy = lerp(s.vy, a.y * 300, dt * 6);
      s.x = clamp(s.x + s.vx * dt, 60, W - 70);
      s.y = clamp(s.y + s.vy * dt, TOP + 40, BOT - 40);
      const floor = this.hullFloor(s.x), ceil = this.hullCeil(s.x);
      // The station is built on the tape. Its floor and ceiling are solid,
      // not a damage-over-time field.
      if (s.y > floor - 12) {
        s.y = floor - 12;
        if (this.ship.respawnGrace <= 0) this.terrainKill('station hull');
      }
      if (s.y < ceil + 12) {
        s.y = ceil + 12;
        if (this.ship.respawnGrace <= 0) this.terrainKill('station hull');
      }
      s.angle = 0;
      if (this.fireHeld()) this.fire(mode);
      if (this.exitOpen && s.x > W - 100) this.finishLeg();
    } else if (mode === 'facility') {
      // A floor plan seen from above. Three cases, one door, and a cloak that
      // buys two seconds of silence for a cooldown that costs more.
      s.vx = lerp(s.vx, a.x * 260, dt * 6);
      s.vy = lerp(s.vy, a.y * 260, dt * 6);
      s.x = clamp(s.x + s.vx * dt, 50, W - 50);
      s.y = clamp(s.y + s.vy * dt, TOP + 40, BOT - 40);
      this.tapeBarrier(s, this.planY(s.x), 'floor plan');
      s.angle = 0;
      if (this.bombHeld() && this.cloakCool <= 0 && this.cloakT <= 0) {
        this.cloakT = 2.4; this.cloakCool = 8;
        this.showToast('CLOAK · 2.4 S · THE GUARDS LOSE THE LINE');
      }
      for (const b of this.briefs) {
        if (b.taken) continue;
        if (Math.hypot(b.x - s.x, this.planY(b.x) - s.y) < 34) {
          b.taken = true;
          this.run.score += 90; this.run.xdr += 6;
          this.showToast(`CASE ${this.briefs.filter((x) => x.taken).length}/3 · +90 PTS · +6 XDR`);
          this.burst(b.x, this.planY(b.x), COL.amber, 8);
        }
      }
      if (!this.doorOpen && this.briefs.every((b) => b.taken)) {
        this.doorOpen = true;
        this.showBanner('THE HANDOFF IS OPEN', 'All three cases are in hand. The exit is the right-hand door; guards are still live.', COL.green);
      }
      if (this.doorOpen && s.x > W - 90) this.finishLeg();
      if (this.fireHeld()) this.fire(mode);
    } else if (mode === 'loop') {
      // The only weapon is a drawn lasso. Hold fire, trace a closed loop, and
      // everything inside it is captured; a loop costs one of three charges.
      s.vx = lerp(s.vx, a.x * 300, dt * 7);
      s.vy = lerp(s.vy, a.y * 300, dt * 7);
      s.x = clamp(s.x + s.vx * dt, 60, W - 60);
      s.y = clamp(s.y + s.vy * dt, TOP + 40, BOT - 40);
      this.tapeBarrier(s, this.loopY(s.x), 'loop field');
      s.angle = Math.atan2(s.vy, s.vx);
      const want = this.fireHeld();
      if (want && !this.looping && this.loopCharge > 0 && this.loopCool <= 0) {
        this.looping = true; this.loopPts = [{ x: s.x, y: s.y }];
      }
      if (this.looping) {
        const last = this.loopPts[this.loopPts.length - 1];
        if (Math.hypot(s.x - last.x, s.y - last.y) > 10) this.loopPts.push({ x: s.x, y: s.y });
        if (this.loopPts.length > 110) this.closeLoop();
      }
      if (!want && this.looping) this.closeLoop();
    } else if (mode === 'containment') {
      // The core is the tape. Particles fall toward it; bullets do not kill
      // them, they deflect them. Every core hit is hull.
      s.vx = lerp(s.vx, a.x * 280, dt * 6);
      s.vy = lerp(s.vy, a.y * 280, dt * 6);
      s.x = clamp(s.x + s.vx * dt, 60, W - 60);
      s.y = clamp(s.y + s.vy * dt, TOP + 40, BOT - 40);
      this.tapeBarrier(s, this.coreY(s.x), 'core line');
      s.angle = Math.atan2(350 - s.y, 640 - s.x);
      if (this.fireHeld()) this.fire(mode);
    } else if (mode === 'dogfight') {
      // One field, no edges: the arena wraps. The tape is the horizon.
      s.vx = lerp(s.vx, a.x * 340, dt * 7);
      s.vy = lerp(s.vy, a.y * 340, dt * 7);
      s.x = wrap(s.x + s.vx * dt, 60, W - 60);
      s.y = wrap(s.y + s.vy * dt, TOP + 40, BOT - 40);
      {
        this.tapeBarrier(s, 300 + (1 - this.tape.at(this.zoomP(s.x, 0.2))) * 180, 'dogfight horizon');
      }
      s.angle = Math.atan2(s.vy, s.vx);
      if (this.fireHeld()) this.fire(mode);
    } else if (mode === 'armor') {
      // A tank duel on the whole shelf, not a rail. Combat's tanks could move
      // in two axes; a hull that can only slide left and right reads as half a
      // game. The shells still ricochet off the outer walls.
      s.vx = lerp(s.vx, a.x * 260, dt * 8);
      s.vy = lerp(s.vy, a.y * 220, dt * 8);
      s.x = clamp(s.x + s.vx * dt, 90, W - 90);
      s.y = clamp(s.y + s.vy * dt, TOP + 70, BOT - 80);
      {
        this.tapeBarrier(s, 300 + (1 - this.tape.at(this.zoomP(s.x, 0.2))) * 150, 'tank ridge');
      }
      s.angle = 0;
      if (this.fireHeld()) this.fire(mode);
    } else if (mode === 'seapatrol') {
      // A patrol plane, not a train: both axes, the whole sky above the tape.
      // The coastline is the ground line, not a magnetic rail.
      s.vx = lerp(s.vx, a.x * 280, dt * 6);
      s.vy = lerp(s.vy, a.y * 240, dt * 6);
      s.x = clamp(s.x + s.vx * dt, 80, W - 80);
      s.y = clamp(s.y + s.vy * dt, TOP + 50, BOT - 46);
      // The coastline is the tape. A patrol plane that flies into it is lost.
      const coast = this.seaY(s.x);
      if (s.y > coast - 10) {
        s.y = coast - 10;
        if (this.ship.respawnGrace <= 0) this.terrainKill('coastline');
      }
      s.angle = 0;
      if (this.fireHeld()) this.fire(mode);
    } else if (ROAD_MODES.has(mode)) {
      // The road is the tape's slope, projected ahead of the car. Steering is
      // the whole game; up is throttle, down is brake, and the shoulder costs.
      s.vx = lerp(s.vx, a.x * 320, dt * 7);
      s.x = clamp(s.x + s.vx * dt, 80, W - 80);
      s.y = 520;
      const centre = this.roadX(s.y);
      const off = Math.abs(s.x - centre) > this.roadHalf() - 14;
      this.offRoad = off;
      this.roadBoosting = a.y < -0.3;
      this.roadBraking = a.y > 0.3;
      // A progressive pedal with the whole speed range: Up builds toward 0.075
      // progress/s over about two seconds, Down brakes nearly to a stop, and
      // releasing coasts back to the idle roll. The generic tape crawl is not
      // added on road legs, so the pedal is the only thing moving the world.
      const target = this.roadBraking ? 0.0018 : this.roadBoosting ? 0.075 : 0.012;
      const rate = target > this.roadSpeed ? 0.022 : 0.045;
      this.roadSpeed += clamp(target - this.roadSpeed, -rate * dt, rate * dt);
      this.progress = clamp(this.progress + this.roadSpeed * dt, 0, 1.001);
      if (off) {
        this.offRoadT = (this.offRoadT || 0) + dt;
        if (this.offRoadT > 1.0) { this.offRoadT = 0; this.damage(5, 'gravel'); }
      } else this.offRoadT = 0;
      // The hull points where the road goes, with a small steering lean on
      // top. The old code used only the lean, so the car looked side-on to its
      // own bullets and the shots read as perpendicular to travel.
      s.angle = this.roadHeading(s.y) + clamp((s.x - centre) * 0.0012, -0.13, 0.13);
      if (mode === 'interceptor' && this.fireHeld()) this.fire(mode);
    } else if (mode === 'labyrinth' || mode === 'orchard' || mode === 'turnstile') {
      // A top-down maze of price bands. The gaps are the only through-lines;
      // touching a wall costs hull, and the three seals are the way out.
      s.vx = lerp(s.vx, a.x * 270, dt * 7);
      s.vy = lerp(s.vy, a.y * 270, dt * 7);
      s.x = clamp(s.x + s.vx * dt, 70, W - 70);
      s.y = clamp(s.y + s.vy * dt, TOP + 40, BOT - 40);
      for (const wall of this.mazeWalls) {
        if (s.x < wall.x || s.x > wall.x + wall.w) continue;
        if (Math.abs(s.x - wall.gapX) < wall.gapW / 2) continue;
        if (Math.abs(s.y - wall.y) < wall.h / 2 + 12) {
          s.y = wall.y + (s.y < wall.y ? -1 : 1) * (wall.h / 2 + 13);
          this.damage(6, 'wall');
        }
      }
      s.angle = 0;
      if (this.fireHeld()) this.fire(mode);
      for (const seal of this.seals) {
        if (seal.taken) continue;
        if (Math.hypot(seal.x - s.x, seal.y - s.y) < 30) {
          seal.taken = true;
          this.run.score += 110; this.run.xdr += 5;
          this.showToast(`SEAL ${this.seals.filter((x) => x.taken).length}/3 · +110 PTS · +5 XDR`);
          this.burst(seal.x, seal.y, COL.violet, 8);
        }
      }
      if (!this.exitOpen && this.seals.every((x) => x.taken)) {
        this.exitOpen = true;
        this.showBanner('THE LEDGER OPENS', 'Three seals in hand. The right-hand door is the only exit; the auditors are still on the floor.', COL.green);
      }
      if (this.exitOpen && s.x > W - 100) this.finishLeg();
    } else if (mode === 'intruder' || mode === 'aftermath') {
      // Room-to-room movement on the vault floor. The four elements are the
      // objective; in the aftermath the walls themselves can be shot away.
      s.vx = lerp(s.vx, a.x * 280, dt * 7);
      s.vy = lerp(s.vy, a.y * 280, dt * 7);
      s.x = clamp(s.x + s.vx * dt, 70, W - 70);
      s.y = clamp(s.y + s.vy * dt, TOP + 40, BOT - 40);
      for (const wall of this.roomWalls) {
        if (wall.hp === 0 && wall.max > 0) continue;
        const gapL = wall.gapX - wall.gapW / 2, gapR = wall.gapX + wall.gapW / 2;
        if (s.x > gapL && s.x < gapR) continue;
        if (Math.abs(s.y - wall.y) < 14) {
          s.y = wall.y + (s.y < wall.y ? -1 : 1) * 16;
          this.damage(5, 'wall');
        }
      }
      s.angle = 0;
      if (this.fireHeld()) this.fire(mode);
      if (mode === 'intruder') {
        for (const r of this.relics) {
          if (r.taken) continue;
          if (Math.hypot(r.x - s.x, r.y - s.y) < 32) {
            r.taken = true; this.relicCount++;
            this.run.score += 100; this.run.xdr += 4;
            this.showToast(`${r.name} RELIC ${this.relicCount}/4 · +100 PTS · +4 XDR`);
            this.burst(r.x, r.y, COL.violet, 8);
          }
        }
        if (!this.exitOpen && this.relics.every((r) => r.taken)) {
          this.exitOpen = true;
          this.showBanner('THE FOURTH RELIC', 'Earth, fire, water and the air chamber that was never shipped. The right-hand vault is open.', COL.green);
        }
      }
      if (this.exitOpen && s.x > W - 100) this.finishLeg();
    } else if (mode === 'hive') {
      // A platformer in a four-room hive. Gravity, one jump, and the floors
      // only open where an organ has already been taken.
      s.vx = lerp(s.vx, a.x * 240, dt * 8);
      s.vy += 900 * dt;
      if (jumpPressed && this.hiveOnGround) { s.vy = -360; this.hiveOnGround = false; }
      s.x = clamp(s.x + s.vx * dt, 70, W - 70);
      s.y += s.vy * dt;
      this.hiveOnGround = false;
      for (let i = 0; i < this.hiveFloors.length; i++) {
        const fy = this.hiveFloors[i];
        const inHatch = this.hiveStage > i && Math.abs(s.x - this.hiveHatches[i]) < 52;
        if (inHatch) continue;
        if (s.y + 14 >= fy && s.y + 14 <= fy + 22 && s.vy >= 0) {
          s.y = fy - 14; s.vy = 0; this.hiveOnGround = true;
        }
      }
      if (s.y > BOT - 20) { s.y = BOT - 20; s.vy = 0; this.hiveOnGround = true; }
      s.angle = 0;
      const room = s.y < this.hiveFloors[0] ? 0 : s.y < this.hiveFloors[1] ? 1 : s.y < this.hiveFloors[2] ? 2 : 3;
      if (room !== this.hiveRoom) {
        this.hiveRoom = room;
        const seen = (this.run.hiveSeen ||= {});
        const row = (seen[this.stage.baseId] ||= [0, 0, 0, 0]);
        if (!row[room]) {
          row[room] = 1;
          const totalSeen = Object.values(seen).reduce((a, r) => a + r.filter(Boolean).length, 0);
          this.showToast(`CHAMBER ${room + 1}/4 · MOSAIC ${totalSeen}/64`);
        }
      }
      if (this.fireHeld()) this.fire(mode);
      for (const o of this.hiveOrgans) {
        if (o.taken) continue;
        if (Math.hypot(o.x - s.x, o.y - s.y) < 30) {
          o.taken = true;
          this.hiveStage++;
          this.run.score += 120; this.run.xdr += 5;
          this.showToast(`${o.name} ORGAN · ${this.hiveStage}/3 · A FLOOR OPENS`);
          this.burst(o.x, o.y, COL.violet, 10);
        }
      }
      if (this.hiveStage >= 3 && Math.hypot(640 - s.x, (BOT - 40) - s.y) < 36) {
        this.showBanner('THE CORE IS REACHED', 'Moss, spore and root. The hive opens; the tape runs out above you.', COL.green);
        this.finishLeg();
      }
    } else if (mode === 'orbitwatch') {
      // A fixed sector watch. Waves arrive on the dated anchors; the tape is
      // the sector map behind the fight.
      s.vx = lerp(s.vx, a.x * 320, dt * 7);
      s.vy = lerp(s.vy, a.y * 320, dt * 7);
      s.x = clamp(s.x + s.vx * dt, 60, W - 60);
      s.y = clamp(s.y + s.vy * dt, TOP + 80, BOT - 40);
      {
        this.tapeBarrier(s, 240 + (1 - this.tape.at(this.zoomP(s.x, 0.2))) * 240, 'sector line');
      }
      s.angle = Math.atan2(s.vy, s.vx);
      if (this.fireHeld()) this.fire(mode);
    } else if (mode === 'vault') {
      // The inheritance: four heirlooms in one chamber, then the door.
      s.vx = lerp(s.vx, a.x * 270, dt * 7);
      s.vy = lerp(s.vy, a.y * 270, dt * 7);
      s.x = clamp(s.x + s.vx * dt, 70, W - 70);
      s.y = clamp(s.y + s.vy * dt, TOP + 60, BOT - 50);
      s.angle = 0;
      if (this.fireHeld()) this.fire(mode);
      for (const h of this.heirlooms) {
        if (h.taken) continue;
        if (Math.hypot(h.x - s.x, h.y - s.y) < 32) {
          h.taken = true;
          this.run.score += 90; this.run.xdr += 4;
          this.shield = Math.min(this.m.shieldMax, this.shield + 12);
          this.showToast(`${h.name} INHERITED · ${this.heirlooms.filter((x) => x.taken).length}/4 · +90 PTS · SHIELD +12`);
        }
      }
      if (!this.exitOpen && this.heirlooms.every((h) => h.taken)) {
        this.exitOpen = true;
        this.showBanner('THE INHERITANCE IS WHOLE', 'Crown, blade, seal and key. The chamber door is the only way out.', COL.green);
      }
      if (this.exitOpen && s.x > W - 100) this.finishLeg();
    } else if (mode === 'tower' || mode === 'keep') {
      // Three floors, three seals, one ladder between each pair. A ladder is a
      // state, not a teleport: the player enters within 18 px of the rail,
      // climbs at 220 px/s while the direction is held, can reverse anywhere
      // on the rail, and can leave at either end. Descending is required,
      // because a missed seal on a lower floor is still collectable.
      this.ladderCool = Math.max(0, this.ladderCool - dt);
      const gear = this.climb;
      const wantUp = this.thrustHeld();
      const wantDown = a.y > 0.5;
      if (gear) {
        const railX = this.towerLadders[gear.i];
        s.x = lerp(s.x, railX, Math.min(1, dt * 14));
        s.vx = 0;
        // Reversing swaps the destination without changing the floor until a
        // landings is reached. A half-climbed rail returns where it started.
        if (wantDown && !wantUp && gear.dir > 0) gear.dir = -1;
        else if (wantUp && !wantDown && gear.dir < 0) gear.dir = 1;
        if ((gear.dir > 0 && wantUp) || (gear.dir < 0 && wantDown)) {
          s.y -= gear.dir * 220 * dt;
          s.walkPhase = (s.walkPhase || 0) + dt * 9;
        }
        const targetFloor = gear.dir > 0 ? gear.i + 1 : gear.i;
        const targetY = this.towerFloors[targetFloor] - 14;
        const done = gear.dir > 0 ? s.y <= targetY : s.y >= targetY;
        if (done) {
          s.y = targetY;
          this.towerFloor = targetFloor;
          this.climb = null;
          this.ladderCool = 0.32;
          this.showToast(`${gear.dir > 0 ? 'CLIMB' : 'DESCEND'} · FLOOR ${this.towerFloor + 1}/3`);
          this.burst(s.x, s.y + 10, COL.amber, 5);
        }
      } else {
        s.vx = lerp(s.vx, a.x * 200, dt * 8);
        s.x = clamp(s.x + s.vx * dt, 90, W - 90);
        s.y = this.towerFloors[this.towerFloor] - 14;
        if (this.ladderCool <= 0) {
          if (wantUp && this.towerFloor < 2 && Math.abs(s.x - this.towerLadders[this.towerFloor]) < 18) {
            this.climb = { i: this.towerFloor, dir: 1 };
            this.showToast(`LADDER ${this.towerFloor + 1} · HOLD UP TO CLIMB`);
          } else if (wantDown && this.towerFloor > 0 && Math.abs(s.x - this.towerLadders[this.towerFloor - 1]) < 18) {
            this.climb = { i: this.towerFloor - 1, dir: -1 };
            this.showToast(`LADDER ${this.towerFloor} · HOLD DOWN TO DESCEND`);
          }
        }
      }
      s.angle = 0;
      if (this.fireHeld()) this.fire(mode);
      for (const seal of this.towerSeals) {
        const floorIdx = this.towerSeals.indexOf(seal);
        if (seal.taken || floorIdx !== this.towerFloor) continue;
        if (Math.abs(seal.x - s.x) < 44) {
          seal.taken = true;
          this.run.score += 125; this.run.xdr += 5;
          this.showToast(`SEAL ${this.towerSeals.filter((x) => x.taken).length}/3 · +125 PTS · +5 XDR`);
        }
      }
      if (!this.exitOpen && this.towerSeals.every((x) => x.taken)) {
        this.exitOpen = true;
        this.showBanner('THE TOWER IS OPEN', 'Three seals. The top-floor stair is clear; the tape ends above it.', COL.green);
      }
      if (this.exitOpen && this.towerFloor === 2 && s.x > W - 110) this.finishLeg();
    } else if (mode === 'island') {
      // A beach market with a heat clock. The ground is the tape; the fruit is
      // working capital; when the clock hits zero the market takes it out of
      // the hull instead.
      s.vx = lerp(s.vx, a.x * 260, dt * 7);
      if (jumpPressed && this.islandOnGround) { s.vy = -360; this.islandOnGround = false; }
      s.vy += 900 * dt;
      s.x = clamp(s.x + s.vx * dt, 70, W - 70);
      s.y += s.vy * dt;
      const ground = this.islandGround(s.x);
      if (s.y >= ground) { s.y = ground; s.vy = 0; this.islandOnGround = true; }
      else this.islandOnGround = false;
      s.angle = 0;
      if (this.fireHeld()) this.fire(mode);
      this.stamina = Math.max(0, this.stamina - dt * 5.5);
      if (this.stamina <= 0) {
        this.starveT = (this.starveT || 0) + dt;
        if (this.starveT > 1.2) { this.starveT = 0; this.damage(10, 'heat'); }
      }
    } else if (mode === 'gravitywell') {
      // A planet at the centre of the tape pulls everything down. Thrust is
      // the only way out; the three bunkers on the orbit are the job.
      s.vx += a.x * 260 * dt;
      s.vy += a.y * 260 * dt;
      const dx = 640 - s.x, dy = 360 - s.y;
      const d = Math.max(60, Math.hypot(dx, dy));
      const pull = 210 * clamp(180 / d, 0.35, 2.2);
      s.vx += (dx / d) * pull * dt;
      s.vy += (dy / d) * pull * dt;
      s.vx *= Math.pow(0.58, dt); s.vy *= Math.pow(0.58, dt);
      s.x = clamp(s.x + s.vx * dt, 60, W - 60);
      s.y = clamp(s.y + s.vy * dt, TOP + 40, BOT - 40);
      {
        this.tapeBarrier(s, 240 + (1 - this.tape.at(this.zoomP(s.x, 0.2))) * 240, 'gravity contour');
      }
      s.angle = Math.atan2(s.vy, s.vx);
      if (this.fireHeld()) this.fire(mode);
    } else if (mode === 'lander') {
      const rot = (a.x !== 0 ? a.x : (a.y < -0.4 ? 0 : 0)) * 2.4;
      s.angle += rot * dt;
      s.thrust = 0;
      const thrusting = this.thrustHeld() || (a.y < -0.35);
      if (thrusting && this.fuel > 0) {
        s.vx += Math.sin(s.angle) * 62 * this.m.thrust * dt;
        s.vy += -Math.cos(s.angle) * 62 * this.m.thrust * dt;
        this.fuel -= 7 * dt;
        s.thrust = 1;
        if (Math.random() < 0.35) this.spark(s.x + Math.sin(s.angle) * 16, s.y + 18, COL.amber, 2);
      }
      // Flight school is a sandbox: the lander still answers the real controls,
      // but a student reading the card is not dropped into the ground while
      // doing it. The live run keeps full gravity.
      s.vy += 26 * this.m.gravity * (this.data_.tutorial ? 0.08 : 1) * dt;
      s.vx *= 0.995; s.vy *= 0.998;
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < 18) { s.x = 18; s.vx = Math.abs(s.vx) * 0.4; }
      if (s.x > W - 18) { s.x = W - 18; s.vx = -Math.abs(s.vx) * 0.4; }
      if (s.y < TOP + 10) { s.y = TOP + 10; s.vy = Math.abs(s.vy) * 0.3; }
      const ground = this.landerGround(s.x);
      const pad = this.padAt(s.x);
      if (s.y + 16 >= ground) {
        // Landing envelope. The old 48/34 V-speed asked for a precision the
        // tape never gives anyone; the profile is 2.5× that tolerance, so the
        // pads are reachable without turning the descent into a pinball table.
        const soft = Math.abs(s.vy) < LAND_VY && Math.abs(s.vx) < LAND_VX && Math.abs(s.angle) < 0.32;
        if (pad && soft) this.land(pad);
        else this.crash(s.x, ground);
      }
      // Space is the attitude jet the HUD promises. The lander branch was the
      // one grammar that never forwarded the held fire input, so the key did
      // nothing while the footer said SPACE FIRE.
      if (this.fireHeld()) this.fire(mode);
      // Fuel bottom.
      this.fuel -= 0.12 * dt;
      if (this.fuel <= 0) { this.fuel = 0; }
      if (s.y > BOT + 40) this.crash(s.x, BOT);
    } else if (mode === 'moonpatrol' || mode === 'minecart') {
      // A rover, not a ship: it drives, jumps, and fires forward. The terrain
      // scrolls left with the tape; left/right changes the rover's own speed.
      s.vx = lerp(s.vx, a.x * 190, dt * 5);
      // The rover owns the whole road, not a 280 px paddock in the middle.
      // Moon Patrol's terrain scrolls under a rover that can use the width.
      s.x = clamp(s.x + s.vx * dt, 120, W - 120);
      if (this.thrustHeld() && s.onGround && s.jumpCool <= 0) {
        s.vy = -390; s.onGround = false; s.jumpCool = 0.24;
      }
      s.vy += 820 * dt;
      s.y += s.vy * dt;
      // A boulder is solid from above as well as from the side. Landing on one
      // is a suspension failure, not a free step: the rock breaks, the rover
      // takes the hit and is thrown back into the air.
      if (this.stage.mode === 'moonpatrol') this.moonRockLanding(s);
      const ground = this.moonGroundAt(s.x);
      if (s.y >= ground) { s.y = ground; s.vy = 0; s.onGround = true; }
      else s.onGround = false;
      // Craters are real pits. Any part of the bowl is a hole: a rover that is
      // on the ground inside the footprint falls in and loses a ship. The old
      // 0.62-strength gate let the buggy walk the whole rim and most of the
      // bowl, which read as driving across the hole with impunity.
      const crater = this.moonCraterAt(s.x);
      // A pit is terrain, not an enemy. Hit i-frames do not make the bowl
      // solid; only the respawn grace does, and the rover respawns clear of it.
      if (crater && s.onGround && s.respawnGrace <= 0 && !this.dead) {
        this.craterFall(crater);
        return;
      }
      s.angle = 0;
      if (this.fireHeld()) this.fire(mode);
    } else if (mode === 'scramble') {
      const accel = 900;
      s.vx = lerp(s.vx, a.x * 260, dt * 6);
      s.vy = lerp(s.vy, a.y * 260, dt * 6);
      // Gradius range: the whole field, not a small box in the middle. The
      // right margin is kept for the spawn rail so a hazard never appears on
      // top of the ship, but the floor and ceiling are real surfaces.
      s.x = clamp(s.x + s.vx * dt, 70, W - 120);
      s.y = clamp(s.y + s.vy * dt, TOP + 6, BOT - 6);
      s.angle = s.vx >= 0 ? 0 : Math.PI;
      const floor = this.scrambleFloor(this.progress);
      const ceil = this.scrambleCeil(this.progress);
      if (s.y > floor - 8) this.terrainKill('floor');
      else if (s.y < ceil + 8) this.terrainKill('ceiling');
      if (this.fireHeld()) this.fire(mode);
      if (this.bombHeld() && this.bombCool <= 0) this.dropBomb();
    } else if (mode === 'sectionz') {
      s.vx = lerp(s.vx, a.x * 300, dt * 7);
      s.vy = lerp(s.vy, a.y * 300, dt * 7);
      // The corridor is the whole approach, and its walls are printed paper:
      // touching either one closes the position.
      s.x = clamp(s.x + s.vx * dt, 70, W - 120);
      s.y = clamp(s.y + s.vy * dt, TOP + 6, BOT - 6);
      const floor = this.corridorFloor(this.progress);
      const ceil = this.corridorCeil(this.progress);
      if (s.y > floor - 8) this.terrainKill('floor');
      else if (s.y < ceil + 8) this.terrainKill('ceiling');
      this.aimAngle = Math.atan2(a.y, a.x);
      if (Math.abs(a.x) + Math.abs(a.y) > 0.2) this.aimAngle = Math.atan2(a.y, a.x);
      else this.aimAngle = 0;
      s.angle = this.aimAngle;
      if (this.fireHeld()) this.fire(mode);
    } else if (mode === 'vanguard' || mode === 'viewpoint' || mode === 'zaxxon') {
      if (mode === 'vanguard') {
        s.vx = lerp(s.vx, a.x * 280, dt * 8);
        s.vy = lerp(s.vy, a.y * 280, dt * 8);
        s.x = clamp(s.x + s.vx * dt, TOP + 20, W - TOP - 20);
        s.y = clamp(s.y + s.vy * dt, TOP + 30, BOT - 30);
        const pl = this.progress + 0.03;
        // The wall is the graph. A scrape is not a warning: it costs a ship.
        if (s.x < this.wallL(pl) + 10 || s.x > this.wallR(pl) - 10) {
          s.x = clamp(s.x, this.wallL(pl) + 10, this.wallR(pl) - 10);
          if (this.ship.respawnGrace <= 0) this.terrainKill('wall');
        }
        s.angle = -Math.PI / 2;
        if (this.fireHeld()) this.fire(mode);
      } else {
        // Oblique: altitude is leverage. Left/right changes lane, up/down
        // changes altitude; the shadow tells the truth.
        // Full-width oblique field. The old ±220 lane put the craft in the
        // middle 240 px of a 1280 px screen; the cabinet let you use the width.
        s.lane = clamp(s.lane + a.x * 420 * dt, -560, 560);
        s.alt = clamp(s.alt - a.y * 0.8 * dt, 0.05, 1);
        s.x = W / 2 + s.lane;
        s.y = 420 - s.alt * 190;
        const ridge = this.ridgeAt(s.x);
        // The ridge is the graph seen in oblique projection. Fly into it and
        // the position closes; the hull is not a cushion for the tape.
        if (s.y > ridge - 14) {
          s.alt = Math.min(1, s.alt + 0.12);
          if (this.ship.respawnGrace <= 0) this.terrainKill('ridge');
        }
        if (this.fireHeld()) this.fire(mode);
      }
    } else if (mode === 'gyruss') {
      s.angle += a.x * 2.2 * dt;
      const cx = 640, cy = 350;
      // The inner clamp has to be derived from the ring at this angle. A fixed
      // 270 was below the ring's 290 peak, so the old guard dealt 12 damage
      // every frame on a high tape: an unwinnable grammar, not a hard one.
      const ring = this.ringR(this.ringP(s.angle));
      s.radius = clamp((s.radius || 312) - a.y * 120 * dt, ring + 10, 340);
      s.x = cx + Math.cos(s.angle - Math.PI / 2) * s.radius;
      s.y = cy + Math.sin(s.angle - Math.PI / 2) * s.radius;
      s.angleVis = s.angle - Math.PI / 2;
      if (this.fireHeld()) this.fire(mode);
    } else if (FIELD_MODES.has(mode)) {
      // The full canvas, both axes, no rail. These eight readings share one
      // mission grammar but none of them inherits a smaller field: a player
      // who comes from the cabinet expects to reach every corner.
      s.vx = lerp(s.vx, a.x * 300, dt * 7);
      s.vy = lerp(s.vy, a.y * 300, dt * 7);
      s.x = clamp(s.x + s.vx * dt, 46, W - 46);
      s.y = clamp(s.y + s.vy * dt, TOP + 26, BOT - 26);
      // The horizon in drawField is the same tape the rest of the game flies.
      // It is a hard floor now, not scenery under the field.
      const hp = clamp(this.chartProgress + (s.x / W) * 0.18 * this.timeZoom, 0, 1);
      const horizon = BOT - 24 - this.tape.at(hp) * 52;
      if (s.y > horizon - 8) {
        s.y = horizon - 8;
        if (this.ship.respawnGrace <= 0) this.terrainKill('tape horizon');
      }
      s.angle = (Math.abs(a.x) + Math.abs(a.y) > 0.2) ? Math.atan2(a.y, a.x) : -Math.PI / 2;
      if (this.fireHeld()) this.fire(mode);
      for (const m of this.fieldMarks) {
        if (m.taken) continue;
        if (Math.hypot(m.x - s.x, m.y - s.y) < 34) {
          m.taken = true;
          this.run.score += 140; this.run.xdr += 5;
          this.showToast(`${m.name} ${this.fieldMarks.filter((x) => x.taken).length}/${this.fieldMarks.length} · +140 PTS · +5 XDR`);
          this.burst(m.x, m.y, COL.amber, 9);
        }
      }
      if (!this.fieldDone && this.fieldMarks.every((m) => m.taken)) {
        this.fieldDone = true; this.exitOpen = true;
        this.showBanner('THE FIELD IS CLEAR', 'Every load-bearing mark is in hand. The tape closes the session.', COL.green);
        G.audio.play('clear');
        this.finishLeg();
      }
    }
    if (this.fireHeld() && (mode === 'scramble' || mode === 'sectionz')) this.fire(mode);
    if (this.friend && !this.friend.taken) {
      this.friend.t += dt;
      if (Math.hypot(this.friend.x - s.x, this.friend.y - s.y) < 32) {
        this.friend.taken = true;
        this.shield = Math.min(this.m.shieldMax, this.shield + 18);
        this.run.score += 60;
        this.showToast('A FRIENDLY HAND · +18 SHIELD · the market is not only sharks');
        this.burst(this.friend.x, this.friend.y, COL.green, 10);
      }
    }
    // Frame state for the on-foot player, chosen from what the body is doing.
    // A climb cycle cannot be mistaken for a run, and a fall is not an idle.
    if (ON_FOOT_MODES.has(mode)) {
      const airborne = (mode === 'island' && !this.islandOnGround) || (mode === 'hive' && !this.hiveOnGround)
        || (mode === 'tower' || mode === 'keep' ? !!this.climb : false);
      if (this.climb) s.pose = 'climb';
      else if (airborne) s.pose = s.vy < 0 ? 'jump' : 'fall';
      else if (mode === 'rushn' && this.crouching) s.pose = 'crouch';
      else s.pose = Math.abs(a.x) > 0.08 ? 'run' : 'idle';
    }
    this.regen(dt);
    if (this.shield < 0) { this.hull += this.shield; this.shield = 0; }
    if (this.hull <= 0) this.die();
    this.bombCool = Math.max(0, (this.bombCool || 0) - dt);
  }

  thrustHeld() {
    return this.flightInput.thrust || (G.touch && G.touch.enabled && G.touch.held.thrust);
  }

  /** A jump is an edge, not a held state. Up/W is the flight's thrust and Space
   *  is its fire, so a platformer accepts either on the press, then asks the
   *  player to release before the next hop. This is what makes Space a jump key
   *  without turning a held trigger into a pogo stick. */
  takeJumpPress() {
    const thrust = this.thrustHeld();
    const fire = this.fireHeld();
    const pressed = (thrust && !this.jumpThrustPrev) || (fire && !this.jumpFirePrev);
    this.jumpThrustPrev = thrust;
    this.jumpFirePrev = fire;
    return pressed;
  }

  regen(dt) {
    if (this.anomalyActive('negative_interest')) this.hull = Math.min(this.maxHull, this.hull + 3 * dt);
    if (this.m.shieldRegen && !this.fireHeld()) {
      this.shield = Math.min(this.m.shieldMax, this.shield + this.m.shieldRegen * dt);
    }
    // The commons is a slow mutual: shield recovers even when no card says so,
    // as long as the run has settled on that school.
    if (this.karmaShield && this.shield < this.m.shieldMax) {
      this.shield = Math.min(this.m.shieldMax, this.shield + this.karmaShield * dt);
    }
    // The school gets a voice at the top of the leg, and every forty seconds
    // after, as a wire dispatch. It is flavour with a mechanical referent: the
    // line printed is the premise behind the weather already in force.
    this.karmaQuoteT += dt;
    if (this.karma?.tier > 0 && (!this.karmaQuoted || this.karmaQuoteT > 40)) {
      const first = !this.karmaQuoted;
      this.karmaQuoted = true;
      this.karmaQuoteT = 0;
      const s = SCHOOLS[this.karma.school];
      this.chyronPush(`${s.name} · ${first ? s.premise : s.quote}`);
    }
    // The chain is the run's pulse, and the school sets its half-life: the
    // market lets a quote stand, credit is convex in both directions, the
    // state is patient, the commons is slow to claim a streak.
    this.comboT = Math.max(0, this.comboT - dt);
    if (this.comboT <= 0 && this.combo > 0) {
      const decay = this.karma?.school === 'market' ? 0.5 : this.karma?.school === 'credit' ? 1.5 : this.karma?.school === 'state' ? 0.7 : 1;
      this.combo = Math.max(0, this.combo - dt * decay);
    }
    if (this.m.qe) {
      this.qeT = (this.qeT || 0) + dt;
      if (this.qeT > 10) { this.qeT = 0; this.hull = Math.min(this.maxHull, this.hull + 10); }
    }
    if (this.m.interest) {
      this.run.xdr += this.m.interest * dt;
      this.run.score += this.m.interest * dt;
    }
  }

  ringP(angle) {
    return ((angle / TAU) + this.progress) % 1;
  }

  ridgeAt(screenX) {
    // The oblique ridge: 40 steps across the visible band.
    const i = clamp(Math.round((screenX - 200) / 22), 0, 40);
    const p = clamp(this.chartProgress + i * 0.0025 * this.timeZoom, 0, 1);
    return 560 - this.tape.at(p) * 180;
  }

  // ── Weapons ─────────────────────────────────────────────────────────────
  fire(mode) {
    const now = this.t;
    const lunch = this.anomalyActive('free_lunch');
    // Gamma Squeeze, Soros' reflexivity and Livermore's momentum all promise a
    // hot hand. They now actually shorten the cooldown instead of accumulating
    // a number no branch read.
    const rampage = this.m.rampage ? Math.min(0.35, this.legKills * this.m.rampage) : 0;
    const hot = (this.fireBoost || 0) * 0.6 + (this.momentumMult || 0) * 0.25;
    const cooldown = lunch ? 0 : 0.16 * this.m.fireRate * (1 - rampage - hot);
    if (!lunch && this.lastFire && now - this.lastFire < Math.max(0.055, cooldown)) return;
    this.lastFire = now;
    this.muzzle = 0.1;
    const s = this.ship;
    const shotStart = this.bullets.length;
    this.shotsFired = (this.shotsFired || 0) + 1;
    let dmg = (mode === 'lander' ? 1 : 1.2) * this.m.damage;
    if (this.m.tobin && !lunch) {
      // The tax is real and small; every fifth round is the stabiliser.
      const tax = 0.05 * ((COIN[this.stage.baseId] || [1, 2])[1]);
      if (this.run.xdr > tax) this.run.xdr -= tax;
      if (this.shotsFired % 5 === 0) dmg *= 2;
    }
    if (mode === 'gyruss') {
      const cx = 640, cy = 350;
      const dx = cx - s.x, dy = cy - s.y;
      const len = Math.hypot(dx, dy) || 1;
      this.bullets.push({ x: s.x, y: s.y, vx: dx / len * 520, vy: dy / len * 520, r: 3, life: 1.6, dmg, color: COL.teal });
    } else if (mode === 'vanguard') {
      this.bullets.push({ x: s.x, y: s.y - 14, vx: 0, vy: -560, r: 3, life: 1.6, dmg, color: COL.teal });
      if (this.m.rear) this.bullets.push({ x: s.x, y: s.y + 14, vx: 0, vy: 520, r: 3, life: 1.2, dmg, color: COL.teal });
    } else if (mode === 'sectionz') {
      const a = s.angle;
      this.bullets.push({ x: s.x + Math.cos(a) * 14, y: s.y + Math.sin(a) * 14, vx: Math.cos(a) * 540, vy: Math.sin(a) * 540, r: 3, life: 1.5, dmg, color: COL.teal });
    } else if (mode === 'zaxxon' || mode === 'viewpoint') {
      this.bullets.push({ x: s.x + 18, y: s.y, vx: 620, vy: 0, r: 3, life: 1.4, dmg, color: COL.teal });
    } else if (mode === 'containment') {
      // Deflection rounds: aim at the nearest particle, not where it is going.
      const target = this.enemies.find((e) => e.kind === 'particle');
      const aim = target ? Math.atan2(target.y - s.y, target.x - s.x) : -Math.PI / 2;
      this.bullets.push({ x: s.x + Math.cos(aim) * 16, y: s.y + Math.sin(aim) * 16, vx: Math.cos(aim) * 620, vy: Math.sin(aim) * 620, r: 3, life: 1.4, dmg, color: COL.amber });
    } else if (mode === 'dogfight' || mode === 'gravitywell') {
      const aim = s.angle || 0;
      this.bullets.push({ x: s.x + Math.cos(aim) * 16, y: s.y + Math.sin(aim) * 16, vx: Math.cos(aim) * 640, vy: Math.sin(aim) * 640, r: 3, life: 1.4, dmg, color: COL.teal });
    } else if (mode === 'armor') {
      // A shell, not a bullet: slow, heavy, and it ricochets off the walls.
      this.bullets.push({ x: s.x, y: s.y - 28, vx: 0, vy: -420, r: 3, life: 4, bounce: 2, dmg: dmg * 1.6, color: COL.amber });
    } else if (ROAD_MODES.has(mode)) {
      // The gun points where the car points. The road's own tangent at the
      // nose is the aim, so a bend does not make the shot fire at the verge;
      // the old shared side-scroller branch fired perpendicular to travel.
      const aheadX = this.roadX(s.y - 30);
      const dx = aheadX - this.roadX(s.y);
      const len = Math.hypot(dx, 30) || 1;
      const vx = (dx / len) * 560, vy = (-30 / len) * 560;
      this.bullets.push({ x: s.x + dx * 0.12, y: s.y - 24, vx, vy, r: 3, life: 1.8, dmg, color: COL.amber });
      if (this.m.rear) this.bullets.push({ x: s.x - dx * 0.12, y: s.y + 20, vx: -vx * 0.7, vy: -vy * 0.7, r: 2, life: 1.1, dmg, color: COL.amber });
    } else if (mode === 'seapatrol' || mode === 'interceptor') {
      this.bullets.push({ x: s.x, y: s.y - 20, vx: 0, vy: -560, r: 3, life: 2, dmg, color: COL.amber });
    } else if (mode === 'assault' || mode === 'assaultplus') {
      // The turret tracks the nearest hull; with the field empty it holds the
      // road ahead. The shot is the coupon, the hull is the leveraged claim.
      const target = this.enemies.find((e) => e.kind === 'tank');
      const aim = target ? Math.atan2(target.y - s.y, target.x - s.x) : -Math.PI / 2;
      this.bullets.push({ x: s.x + Math.cos(aim) * 22, y: s.y + Math.sin(aim) * 22, vx: Math.cos(aim) * 640, vy: Math.sin(aim) * 640, r: 3, life: 1.6, dmg, color: COL.amber });
      if (this.m.spread > 0) this.bullets.push({ x: s.x, y: s.y, vx: Math.cos(aim + 0.18) * 600, vy: Math.sin(aim + 0.18) * 600, r: 2, life: 1.2, dmg: dmg * 0.7, color: COL.amber });
    } else if (mode === 'vsgumshoe') {
      // The light gun aims at the nearest uncollected bag: the shot is the
      // receipt, and the bag is the account it closes.
      const bag = this.gumBags.find((b) => !b.taken);
      const aim = bag ? Math.atan2(bag.y - s.y, bag.x - s.x) : (s.angle || 0);
      this.bullets.push({ x: s.x + Math.cos(aim) * 18, y: s.y + Math.sin(aim) * 18,
        vx: Math.cos(aim) * 680, vy: Math.sin(aim) * 680, r: 3, life: 1.6, dmg, color: COL.green });
    } else if (mode === 'breach' || mode === 'facility' || mode === 'labyrinth' || mode === 'orchard' || mode === 'turnstile' || mode === 'hive' || mode === 'vault' || mode === 'tower' || mode === 'keep' || mode === 'island' || mode === 'icarus' || mode === 'rushn' || mode === 'blacktiger' || mode === 'gauntlet' || mode === 'gauntlet2' || mode === 'netrek' || mode === 'gyromite' || mode === 'munchkin' || mode === 'venture' || mode === 'loop' || mode === 'intruder' || mode === 'aftermath') {
      const dir = s.facing || 1;
      const low = this.crouching ? 10 : 0;
      this.bullets.push({ x: s.x + 16 * dir, y: s.y + low, vx: 620 * dir, vy: 0, r: 3, life: 1.5, dmg, color: COL.teal });
      if (this.m.rear) this.bullets.push({ x: s.x - 16 * dir, y: s.y, vx: -420 * dir, vy: 0, r: 2, life: 1, dmg, color: COL.teal });
    } else if (mode === 'orbitwatch') {
      const aim = s.angle || 0;
      this.bullets.push({ x: s.x + Math.cos(aim) * 16, y: s.y + Math.sin(aim) * 16, vx: Math.cos(aim) * 620, vy: Math.sin(aim) * 620, r: 3, life: 1.4, dmg, color: COL.teal });
    } else if (FIELD_MODES.has(mode)) {
      const aim = s.angle ?? -Math.PI / 2;
      this.bullets.push({ x: s.x + Math.cos(aim) * 16, y: s.y + Math.sin(aim) * 16, vx: Math.cos(aim) * 640, vy: Math.sin(aim) * 640, r: 3, life: 1.4, dmg, color: COL.teal });
    } else if (mode === 'lander') {
      // Retro bolts: the descent stage's own thrusters, aimed along the hull.
      // Every shot is fuel, and every shot pushes the lander — the weapon and
      // the landing problem are the same system, as they were in 1979.
      const cost = lunch ? 0 : 1.6;
      if (this.fuel < cost + 1 && !lunch) { G.audio.play('ui'); return; }
      if (!lunch) this.fuel = Math.max(0, this.fuel - cost);
      const base = s.angle - Math.PI / 2;
      const fan = this.m.spread > 0 ? [-0.14, 0, 0.14] : [0];
      for (const off of fan) {
        const a = base + off;
        this.bullets.push({
          x: s.x + Math.cos(a) * 18, y: s.y + Math.sin(a) * 18,
          vx: Math.cos(a) * 520, vy: Math.sin(a) * 520,
          r: 2.3, life: 1.1, dmg, color: COL.amber,
        });
      }
      s.vx -= Math.cos(base) * 13;
      s.vy -= Math.sin(base) * 13;
      this.landerShots = (this.landerShots || 0) + 1;
    } else if (mode === 'arkanoid') {
      // The clearing line has a gun of its own. The ball is the main claim; the
      // shots are the audit that lets the wall be worked from below.
      this.bullets.push({ x: s.x, y: 586, vx: 0, vy: -640, r: 2.6, life: 1.7, dmg: dmg * 0.8, color: COL.amber, brick: true });
      if (this.m.spread > 0) {
        this.bullets.push({ x: s.x - 10, y: 586, vx: -90, vy: -620, r: 2, life: 1.3, dmg: dmg * 0.55, color: COL.amber, brick: true });
        this.bullets.push({ x: s.x + 10, y: 586, vx: 90, vy: -620, r: 2, life: 1.3, dmg: dmg * 0.55, color: COL.amber, brick: true });
      }
    } else {
      this.bullets.push({ x: s.x + 14, y: s.y, vx: 640, vy: 0, r: 3, life: 1.4, dmg, color: COL.teal });
      if (this.m.rear) this.bullets.push({ x: s.x - 14, y: s.y, vx: -420, vy: 0, r: 2, life: 1, dmg, color: COL.teal });
      if (this.m.spread > 0) {
        this.bullets.push({ x: s.x + 10, y: s.y - 8, vx: 600, vy: -90, r: 2, life: 1.2, dmg: dmg * 0.7, color: COL.teal });
      }
    }
    // Space is the state's own instrument in the doctrinal matchup: the
    // default gun, the public option.
    for (let i = shotStart; i < this.bullets.length; i++) this.bullets[i].school = 'state';
    this.anomalyAfterVolley(shotStart, mode, dmg);
    this.escortVolley(this.aimFor(mode), dmg * 0.75);
    G.audio.play('shoot');
  }

  /** Z/X/C: three shared ladders, each with four named levels. The bullets
   *  carry their own behaviour, so every grammar can use the same systems. */
  fireSystem(kind) {
    const spec = WEAPONS[kind];
    if (!spec || this.paused || this.dead || !this.ship) return;
    const lunch = this.anomalyActive('free_lunch');
    // Gyromite's two columns are raised by hand, not by a robot. Z is the red
    // pension column and X the blue one; once raised they stay raised.
    if (this.stage.mode === 'gyromite' && (kind === 'z' || kind === 'x')) {
      const gate = this.gyroGates[kind === 'z' ? 0 : 1];
      if (gate && !gate.up) {
        gate.up = true;
        this.showToast(`${gate.label} COLUMN RAISED · THE CORRIDOR IS OPEN`);
        this.burst(gate.x, BOT - 90, COL.green, 10);
      }
      return;
    }
    if (!this.run.weapons) this.run.weapons = { z: 1, x: 1, c: 1 };
    const lv = clamp(this.run.weapons[kind] || 1, 1, 4);
    if (!lunch && (this.weaponCool[kind] || 0) > 0) return;
    this.weaponCool[kind] = lunch ? 0 : spec.cool * (1 - (lv - 1) * 0.05);
    this.muzzle = 0.1;
    const s = this.ship;
    // The shared instruments use the grammar's own aim, not the raw hull
    // angle. On a road, that is the tape's tangent; on the collateral wall it
    // is straight up the pledged column. The old shared aim fired sideways in
    // both, which made the Z/X/C ladders look decorative.
    const aim = this.aimFor(this.stage.mode);
    const dmg = (1.5 + lv * 0.4) * this.m.damage;
    const shots = [];
    const shotStart = this.bullets.length;
    if (kind === 'z') {
      const spreads = [[0], [-0.035, 0.035], [-0.16, 0, 0.16], [-0.26, -0.13, 0, 0.13, 0.26]][lv - 1];
      for (const off of spreads) shots.push({ a: aim + off, speed: 680, r: 2.6, dmg, pierce: lv === 4 ? 1 : 0, color: COL.teal });
    } else if (kind === 'x') {
      const offsets = lv === 1 ? [0] : lv === 2 ? [-8, 8] : lv === 3 ? [-12, 0, 12] : [-16, -6, 6, 16];
      for (const off of offsets) shots.push({ a: aim, speed: 880, r: 2, dmg: dmg * 1.3, pierce: 2 + lv, color: COL.amber, life: 1.9, side: off });
    } else {
      for (let i = 0; i < lv; i++) {
        shots.push({ a: aim + (i - (lv - 1) / 2) * 0.34, speed: 400, r: 3.2, dmg: dmg * 1.15,
          homing: 2.8, splash: lv >= 3, color: COL.pink, life: 3.4 });
      }
    }
    for (const q of shots) {
      const side = q.side || 0;
      const px = Math.cos(q.a + Math.PI / 2) * side, py = Math.sin(q.a + Math.PI / 2) * side;
      this.bullets.push({ x: s.x + Math.cos(q.a) * 16 + px, y: s.y + Math.sin(q.a) * 16 + py,
        vx: Math.cos(q.a) * q.speed, vy: Math.sin(q.a) * q.speed, r: q.r, life: q.life || 1.5,
        dmg: q.dmg, color: q.color, pierce: q.pierce || 0, homing: q.homing || 0, splash: !!q.splash });
    }
    // The instrument carries its school into the hit table.
    for (let i = shotStart; i < this.bullets.length; i++) this.bullets[i].school = kind;
    this.anomalyAfterVolley(shotStart, this.stage.mode, dmg);
    this.escortVolley(aim, dmg * 0.6);
    this.burst(s.x, s.y, spec.color, 3);
    G.audio.play('shootHeavy');
  }

  spawnWeaponCore() {
    const kinds = Object.keys(WEAPONS);
    const weapon = kinds[Math.floor(Math.random() * kinds.length)];
    this.coins.push({ kind: 'core', weapon, x: 180 + Math.random() * (W - 360),
      y: TOP + 120 + Math.random() * (BOT - TOP - 220), t: 0, spin: 1 });
  }

  makeSecretGlyph() {
    let h = 2166136261 >>> 0;
    const id = this.stage?.id || 'x';
    for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
    const x = 120 + (h % (W - 240));
    const y = TOP + 70 + ((h >>> 9) % (BOT - TOP - 140));
    return { x, y, found: false, label: 'THE COW IN THE CLOUDS' };
  }

  recordSecret(id) {
    if (!this.run.secrets) this.run.secrets = [];
    if (this.run.secrets.includes(id)) return this.run.secrets.length;
    if (this.run.secrets.length >= SECRET_TOTAL) return this.run.secrets.length;
    this.run.secrets.push(id);
    const n = this.run.secrets.length;
    this.showToast(`SECRET ${n}/${SECRET_TOTAL} · THE LEDGER REMEMBERS`);
    return n;
  }

  checkSecrets() {
    const q = this.secretGlyph;
    if (!q || q.found) return;
    if (Math.hypot(q.x - this.ship.x, q.y - this.ship.y) < 28) {
      q.found = true;
      this.recordSecret(`glyph:${this.stage.id}`);
      this.run.score += 600; this.run.xdr += 3;
      this.showBanner(q.label, 'A cow in the clouds: not a target, not a coin, and not in the manual. +600 PTS.', COL.amber);
      this.burst(q.x, q.y, COL.amber, 16);
      G.audio.play('clear');
    }
  }

  /** A real boulder is solid. The descending rover hits the crown, the rock is
   *  consumed, and the hit is real hull damage: jumping over is the safe verb,
   *  landing on it is not. */
  moonRockLanding(s) {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.type !== 'moonrock') continue;
      const top = e.y - e.r * 0.82;
      const feet = s.y + 12;
      if (Math.abs(e.x - s.x) < e.r + 12 && s.vy > 20 && feet >= top - 4 && feet <= e.y + e.r * 0.35) {
        this.enemies.splice(i, 1);
        this.damage(16, 'rock');
        this.burst(e.x, top, COL.amber, 16);
        this.showToast('THE ROCK TAKES THE LANDING · the suspension is not the hull');
        s.y = top - 12; s.vy = -170; s.onGround = false;
        return true;
      }
    }
    return false;
  }

  craterFall(crater) {
    this.hull = 0;
    this.shield = 0;
    this.burst(crater.center, this.moonGroundAt(crater.center), COL.amber, 26);
    G.audio.play('crash');
    this.die();
    // die() prints BAILOUT for a spare life; the crater is the cause and it
    // must be the line the player reads.
    if (!this.dead) this.showBanner('CRATER', 'The rover went into the bowl. Moon Patrol craters are not scenery; jump them.', COL.red);
  }

  dropBomb() {
    this.bombCool = 0.8;
    this.bullets.push({ x: this.ship.x, y: this.ship.y + 14, vx: 0, vy: 420, r: 4, life: 2, dmg: 2.4 * this.m.damage, color: COL.amber, bomb: true });
    G.audio.play('shootHeavy');
  }

  updateBullets(dt) {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      // Seeker rounds bend toward the nearest live hazard. This is read from
      // the playfield the player sees, not from a target chosen at spawn time.
      if (b.homing) {
        let near = null, best = 1e9;
        for (const e of this.enemies) {
          const d = Math.hypot(e.x - b.x, e.y - b.y);
          if (d < best) { best = d; near = e; }
        }
        if (near) {
          const a = Math.atan2(near.y - b.y, near.x - b.x);
          const sp = Math.hypot(b.vx, b.vy) || 400;
          b.vx = lerp(b.vx, Math.cos(a) * sp, Math.min(1, dt * b.homing));
          b.vy = lerp(b.vy, Math.sin(a) * sp, Math.min(1, dt * b.homing));
        }
      }
      const px = b.x, py = b.y;
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      // The castle sections are real interceptors: a live segment eats the
      // round, a destroyed segment or a physical gap lets it through.
      if (this.castleShieldHit(b, px, py)) { this.bullets.splice(i, 1); continue; }
      // Hidden lookouts are not enemies: a round that reaches one ducks it for
      // the rest of the leg and pays a small, once-per-figure easter egg.
      if (this.hitStreetWatcher(b.x, b.y, 'shot')) { this.bullets.splice(i, 1); continue; }
      // Armor's shells ricochet off the side walls before they expire.
      if (b.bounce && (b.x < 70 || b.x > W - 70)) {
        b.x = clamp(b.x, 70, W - 70);
        b.vx *= -1;
        b.bounce -= 1;
        this.burst(b.x, b.y, COL.amber, 3);
      }
      if (b.bounce && (b.y < TOP + 30 || b.y > BOT - 10)) b.life = 0;
      let hit = false;
      for (const e of this.enemies) {
        if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + b.r) {
          let dmg = b.dmg;
          if (Math.random() < (this.m.crit || 0)) { dmg *= 2; this.burst(b.x, b.y, COL.pink, 6); }
          // Containment: a round is a push, not a kill. The particle is sent
          // away from the core line and keeps its life.
          if (e.kind === 'particle') {
            const cy = this.coreY(e.x);
            e.deflect = 1.7;
            e.vy = Math.sign(e.y - cy || 1) * Math.max(120, Math.abs(e.vy) * 1.2);
            e.vx += clamp((e.x - b.x) * 1.2, -90, 90);
            this.burst(b.x, b.y, COL.amber, 6);
            G.audio.play('hit');
            hit = true;
            break;
          }
          // Doctrine matchup: the right instrument against the right school.
          if (e.quirk && b.school) dmg *= matchup(b.school, e.quirk);
          // A mutual shields its neighbours while it lives.
          if (e.quirk === 'commons' && this.enemies.some((o) => o !== e && o.quirk === 'commons' &&
              Math.hypot(o.x - e.x, o.y - e.y) < 90)) dmg *= 0.75;
          e.hp -= dmg; hit = true;
          this.burst(b.x, b.y, e.color, 4);
          G.audio.play('hit');
          if (b.splash) this.splashDamage(b, e);
          if (e.hp <= 0) this.killEnemy(e, b.school);
          if (b.pierce > 0) {
            b.pierce--;
            b._hit ||= new Set();
            b._hit.add(e);
            hit = false;
            continue;
          }
          break;
        }
      }
      if (!hit && this.boss && Math.hypot(this.boss.x - b.x, this.boss.y - b.y) < this.boss.r + b.r) {
        const dmg = b.dmg * (Math.random() < (this.m.crit || 0) ? 2 : 1);
        this.hitBoss(dmg);
        this.burst(b.x, b.y, COL.pink, 4);
        hit = true;
      }
      if (!hit && this.castle && !this.castle.defeated
        && Math.hypot(this.castle.x - b.x, this.castle.y - b.y) < this.castle.coreR + b.r) {
        const dmg = b.dmg * (Math.random() < (this.m.crit || 0) ? 2 : 1);
        this.hitCastleCore(dmg);
        this.burst(b.x, b.y, COL.pink, 4);
        hit = true;
      }
      // The newer grammars keep their load-bearing objects outside `enemies`:
      // a station lock, a tank, a bunker. One collision path still owns them.
      const mode = this.stage.mode;
      if (!hit && mode === 'breach') {
        for (const lock of this.breachLocks) {
          if (lock.open) continue;
          const ly = this.hullFloor(lock.x) - 18;
          if (Math.hypot(lock.x - b.x, ly - b.y) < 34) {
            lock.hp -= b.dmg; hit = true;
            this.burst(b.x, b.y, COL.amber, 5);
            if (lock.hp <= 0) {
              lock.open = true;
              this.run.score += 150; this.run.xdr += 5;
              this.showToast(`LOCK ${this.breachLocks.filter((l) => l.open).length}/3 OPEN · +150 PTS · +5 XDR`);
              if (this.breachLocks.every((l) => l.open)) {
                this.exitOpen = true;
                this.showBanner('THE HATCH IS OPEN', 'Three locks down. Fly out through the right-hand hatch before the tape closes.', COL.green);
                G.audio.play('clear');
              }
            }
            break;
          }
        }
      }
      if (!hit && mode === 'armor' && this.tank && this.tank.respawn <= 0) {
        if (Math.hypot(this.tank.x - b.x, this.armorY() - 30 - b.y) < 34) {
          this.tank.hp -= b.dmg; hit = true;
          this.burst(b.x, b.y, COL.orange || COL.amber, 6);
          if (this.tank.hp <= 0) {
            this.tank.hp = 0; this.tank.respawn = 2.4;
            this.run.score += 220;
            this.showToast('TANK BREAK · +220 PTS · THE NEXT ONE IS ROLLING OUT');
            this.burst(this.tank.x, this.armorY() - 20, COL.amber, 18);
          }
        }
      }
      if (!hit && this.stage.mode === 'arkanoid') {
        // The pledged wall is a target for every gun, not only for the ball.
        for (const k of this.bricks) {
          if (!k.alive) continue;
          if (b.x + b.r < k.x || b.x - b.r > k.x + k.w || b.y + b.r < k.y || b.y - b.r > k.y + k.h) continue;
          this.hitBrick(k, b.x, b.y);
          hit = true;
          break;
        }
        if (this.bricks.length && this.bricks.every((k) => !k.alive)) this.arkanoidWallCleared(this.ball);
      }
      if (!hit && mode === 'aftermath') {
        // The walls are paper in the aftermath: enough rounds and a lane opens.
        for (const wall of this.roomWalls) {
          if (wall.hp <= 0 || wall.max <= 0) continue;
          const gapL = wall.gapX - wall.gapW / 2, gapR = wall.gapX + wall.gapW / 2;
          if (Math.abs(b.y - wall.y) < 14 && (b.x < gapL || b.x > gapR)) {
            wall.hp -= b.dmg; hit = true;
            this.burst(b.x, b.y, COL.amber, 4);
            if (wall.hp <= 0) {
              wall.hp = 0;
              this.run.score += 100;
              this.showToast('WALL BREACHED · +100 PTS · THE ROOM IS ONE ROOM NOW');
            }
            break;
          }
        }
      }
      if (!hit && mode === 'aftermath') {
        for (const v of this.vaults) {
          if (v.hp <= 0) continue;
          if (Math.hypot(v.x - b.x, v.y - b.y) < 26) {
            v.hp -= b.dmg; hit = true;
            this.burst(b.x, b.y, COL.violet, 5);
            if (v.hp <= 0) {
              this.run.score += 140;
              this.showToast(`${v.name} VAULT PURGED · ${this.vaults.filter((x) => x.hp <= 0).length}/4 · +140 PTS`);
              if (this.vaults.every((x) => x.hp <= 0)) {
                this.exitOpen = true;
                this.showBanner('THE FOURTH VAULT', 'Earth, fire, water and the air chamber. The right-hand vault is open.', COL.green);
              }
            }
            break;
          }
        }
      }
      if (!hit && mode === 'gravitywell') {
        for (const bunker of this.bunkers) {
          if (bunker.hp <= 0) continue;
          const p = this.bunkerPos(bunker);
          if (Math.hypot(p.x - b.x, p.y - b.y) < 26) {
            bunker.hp -= b.dmg; hit = true;
            this.burst(b.x, b.y, COL.pink, 5);
            if (bunker.hp <= 0) {
              this.run.score += 180;
              this.showToast(`BUNKER DARK · ${this.bunkers.filter((x) => x.hp <= 0).length}/3 · +180 PTS`);
            }
            break;
          }
        }
      }
      // Gyruss orbits can put the ship above TOP; its inward rounds are legal
      // outside the chart frame until they reach the ring. The old TOP guard
      // deleted every shot fired from the top of the orbit before it travelled.
      const bulletTop = this.stage.mode === 'gyruss' ? -20 : TOP;
      if (hit || b.life <= 0 || b.x < 0 || b.x > W || b.y < bulletTop || b.y > BOT + 20) this.bullets.splice(i, 1);
    }
    for (let i = this.eBullets.length - 1; i >= 0; i--) {
      const b = this.eBullets[i];
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      // A syndicate option is a real body in the shot line. It takes the hit
      // in its own name; the lead is not damaged by a shot the option ate.
      const escort = this.escorts.find((e) => Math.hypot(e.x - b.x, e.y - b.y) < 15 + (b.r || 3));
      if (escort) {
        this.hitEscort(escort);
        this.burst(b.x, b.y, COL.green, 4);
        this.eBullets.splice(i, 1);
        continue;
      }
      if (Math.hypot(b.x - this.ship.x, b.y - this.ship.y) < 16) {
        this.damage(b.dmg || 8, 'shot');
        if (b.tax && this.run.xdr > 0) {
          const take = Math.min(this.run.xdr, b.tax);
          this.run.xdr -= take;
          this.showToast(`AUDIT · −${take.toFixed(1)} XDR · the shot taxed the book, not the hull`);
        }
        this.eBullets.splice(i, 1); continue;
      }
      if (b.life <= 0) this.eBullets.splice(i, 1);
    }
  }

  // ── Enemies ─────────────────────────────────────────────────────────────
  spawnEnemy(type) {
    if (PAPER_LEGS.has(this.stage.baseId) && Math.random() < 0.3) type = 'note';
    const mode = this.stage.mode;
    if (NEW_MODES.has(mode)) return this.stampDoctrine(this.spawnModeEnemy(type));
    const p = this.progress;
    const e = { type, hp: 1, r: 14, x: 0, y: 0, vx: 0, vy: 0, t: Math.random() * TAU, color: COL.red, dmg: 8, value: 1 };
    assignVariant(e);
    if (mode === 'moonpatrol' || mode === 'minecart') {
      const ufo = Math.random() < 0.32;
      e.type = ufo ? 'ufo' : 'moonrock';
      e.x = W + 40;
      if (ufo) {
        e.r = 16; e.hp = 1; e.dmg = 8; e.color = COL.teal;
        e.baseY = 205 + Math.random() * 130;
        e.y = e.baseY; e.vx = -(70 + Math.random() * 50);
      } else {
        e.r = 13 + Math.random() * 11; e.hp = 2; e.dmg = 12; e.color = COL.amber;
        e.y = this.moonGroundAt(e.x) - e.r * 0.35;
        e.vx = -(105 + Math.random() * 65);
      }
      this.stampDoctrine(e);
      this.enemies.push(e);
      return e;
    }
    // A disc hazard carries a struck coin plate inside its ring. It has to be
    // big enough that the design is legible at arm's length, so the disc types
    // get a wider vector circumference than the wedge hazards.
    if (DISC_ENEMY.has(type)) e.r = 24;
    // Paper starts big: six sizes only fit if the largest bill is 2r = 48 px.
    if (type === 'note') { e.r = 24; e.sizeIdx = 0; e.label = billsFor(this.stage.baseId)[0]; }
    if (mode === 'scramble' || mode === 'sectionz') {
      e.x = W + 30; e.y = lerp(this.scrambleCeil(p) + 30, this.scrambleFloor(p) - 30, Math.random());
      e.vx = -(120 + Math.random() * 90);
      e.vy = (Math.random() - 0.5) * 40;
      e.angle = Math.PI;
    } else if (mode === 'vanguard') {
      // Spawn inside the corridor, not behind the top HUD: the player should
      // see the formation enter, then watch it descend.
      e.x = lerp(this.wallL(p) + 30, this.wallR(p) - 30, Math.random()); e.y = TOP + 16;
      e.vy = 95 + Math.random() * 70; e.vx = (Math.random() - 0.5) * 40;
      e.angle = Math.PI / 2;
    } else if (mode === 'gyruss') {
      const a = Math.random() * TAU;
      e.cx = 640; e.cy = 350; e.a = a; e.rad = this.castle ? 158 : 8; e.spiral = 0.4 + Math.random() * 0.3;
      e.x = e.cx; e.y = e.cy; e.angle = a;
    } else if (mode === 'zaxxon' || mode === 'viewpoint') {
      e.x = 200 + Math.random() * 900;
      e.y = this.ridgeAt(e.x) - 40 - Math.random() * 120;
      e.vx = -20; e.vy = 10;
    } else {
      e.x = 200 + Math.random() * (W - 400);
      e.y = this.landerGround(e.x) - 60 - Math.random() * 160;
      e.vx = (Math.random() - 0.5) * 40; e.vy = (Math.random() - 0.5) * 20;
    }
    e.t = Math.random() * TAU;
    this.stampDoctrine(e);
    this.enemies.push(e);
    return e;
  }

  /**
   * Theory Karma attached to a hazard.
   *
   * The school that owns the run's alignment sends its own kind of trouble:
   * the market sends a faster quoter that pays more, credit sends a leveraged
   * position that detonates when it breaks, the state sends an auditor whose
   * shot taxes the bank rather than the hull, and the commons sends a mutual
   * that shields its neighbours and returns shield when broken. The odds rise
   * with conviction and with how deep the run is.
   */
  stampDoctrine(e) {
    if (!e || !this.karma || this.karma.tier < 1) return e;
    const chance = Math.min(0.46, (0.05 + this.karma.conviction * 0.3) * (0.8 + this.karmaWild * 0.2));
    if (Math.random() > chance) return e;
    const school = this.karma.school;
    e.quirk = school;
    if (school === 'market') {
      e.hp = (e.hp || 1) * 1.15;
      e.value = (e.value || 1) * 1.6;
      e.vx *= 1.1 + (this.karmaWild - 1) * 0.12;
    } else if (school === 'credit') {
      e.hp += 1 + Math.floor(this.karmaWild - 1);
      e.volatile = true;
    } else if (school === 'state') {
      e.hp += 0.5;
      e.taxing = true;
    } else if (school === 'commons') {
      e.hp += 0.5;
      e.aura = true;
    }
    // The farther into the deck, the stranger the school's trouble: a second
    // doctrinal orbit, a little more force, and a larger quote.
    if (this.karmaWild >= 1.5) {
      e.wild = true;
      e.dmg *= 1.1;
      e.value = (e.value || 1) * 1.15;
    }
    return e;
  }

  drawThesis(g, c) {
    const th = c.thesis;
    if (!th) return;
    const t = c.t || 0;
    g.save();
    g.translateCanvas(c.x, c.y + Math.sin(t * 1.5) * 3);
    g.rotateCanvas(Math.sin(t * 1.1) * 0.16);
    g.lineStyle(1.4, th.color, 0.95);
    g.strokeRect(-10, -13, 20, 26);
    g.lineBetween(-10, -13, 0, -5); g.lineBetween(0, -5, 10, -13);
    g.lineStyle(1, th.color, 0.7);
    for (let i = 0; i < 4; i++) g.lineBetween(-6, -2 + i * 5, 6, -2 + i * 5);
    g.lineStyle(2, th.color, 0.9);
    g.strokeCircle(0, 0, 20 + Math.sin(t * 2.2) * 2);
    g.restore();
  }

  drawDoctrineMark(g, e) {
    const school = SCHOOLS[e.quirk];
    if (!school) return;
    const r = (e.r || 13) + 5;
    g.lineStyle(1.3, school.color, 0.8);
    g.strokeCircle(e.x, e.y, r);
    for (let i = 0; i < 4; i++) {
      const a = this.t * 1.4 + (i / 4) * TAU;
      g.lineBetween(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r,
        e.x + Math.cos(a) * (r + 4), e.y + Math.sin(a) * (r + 4));
    }
    if (e.wild) {
      g.lineStyle(1, school.color, 0.45);
      g.strokeCircle(e.x, e.y, r + 6 + Math.sin(this.t * 2.4) * 2);
    }
    g.lineStyle(1.6, school.color, 0.95);
    if (e.quirk === 'market') g.strokeTriangle(e.x, e.y - 7, e.x + 6, e.y + 4, e.x - 6, e.y + 4);
    else if (e.quirk === 'credit') g.strokeTriangle(e.x, e.y + 7, e.x + 7, e.y - 5, e.x - 7, e.y - 5);
    else if (e.quirk === 'state') {
      g.strokeRect(e.x - 5, e.y - 5, 10, 10);
      g.lineBetween(e.x - 7, e.y, e.x + 7, e.y); g.lineBetween(e.x, e.y - 7, e.x, e.y + 7);
    } else {
      g.strokeCircle(e.x, e.y, 6);
      g.lineBetween(e.x - 6, e.y, e.x + 6, e.y);
    }
  }

  /** One hazard for a newer grammar. Each carries a `kind` the draw and the
   *  collision path can read without knowing which commercial cabinet the
   *  projection was inspired by. */
  spawnModeEnemy(type) {
    const mode = this.stage.mode;
    // The grammar caps are a legibility rule, not a suggestion. A wave event
    // can ask for more guards than a room can hold; the room keeps the line.
    if (this.enemies.length >= (MODE_ENEMY_CAP[mode] || 99)) return null;
    const e = { type, hp: 1, r: 13, x: 0, y: 0, vx: 0, vy: 0, t: Math.random() * TAU, color: COL.red, dmg: 8, value: 1, kind: 'drone', angle: Math.PI };
    assignVariant(e);
    if (mode === 'containment') {
      e.kind = 'particle'; e.r = 7; e.dmg = 9; e.color = COL.amber;
      e.x = 200 + Math.random() * 880;
      const top = Math.random() < 0.5;
      e.y = top ? TOP - 10 : BOT + 10; e.vy = top ? 40 : -40;
      this.enemies.push(e); return e;
    }
    if (mode === 'arkanoid') return null;
    if (mode === 'rushn') {
      // Raiders come in low across the beach, from the right.
      e.kind = 'raider'; e.hp = 1; e.r = 12; e.dmg = 8; e.color = COL.red;
      e.x = W + 20; e.y = BOT - 56 - Math.random() * 70; e.vx = -(70 + Math.random() * 60); e.vy = 0;
      this.enemies.push(e); return e;
    }
    if (mode === 'netrek') {
      e.kind = 'fighter'; e.hp = 2; e.r = 12; e.dmg = 9; e.color = COL.violet;
      e.x = 120 + Math.random() * (W - 240); e.y = TOP + 50 + Math.random() * (BOT - TOP - 100);
      e.vx = (Math.random() - 0.5) * 80; e.vy = (Math.random() - 0.5) * 60;
      this.enemies.push(e); return e;
    }
    if (mode === 'blacktiger') {
      e.kind = 'guard'; e.hp = 2; e.r = 12; e.dmg = 9; e.color = COL.amber;
      e.x = W + 20; e.y = 260 + Math.random() * 240; e.vx = -(55 + Math.random() * 40); e.vy = 0;
      this.enemies.push(e); return e;
    }
    if (mode === 'gyromite') {
      e.kind = 'guard'; e.hp = 2; e.r = 12; e.dmg = 8; e.color = COL.amber;
      e.x = W + 20; e.y = BOT - 40; e.vx = -(60 + Math.random() * 35); e.vy = 0;
      this.enemies.push(e); return e;
    }
    if (mode === 'vsgumshoe') {
      e.kind = 'enforcer'; e.hp = 2; e.r = 12; e.dmg = 8; e.color = COL.red;
      e.x = 120 + Math.random() * (W - 240); e.y = TOP + 60 + Math.random() * (BOT - TOP - 120);
      e.vx = 0; e.vy = 0;
      this.enemies.push(e); return e;
    }
    if (mode === 'munchkin') return null;
    if (mode === 'venture') {
      e.kind = 'guard'; e.hp = 3; e.r = 13; e.dmg = 9; e.color = COL.amber;
      e.x = 140 + Math.random() * (W - 280); e.y = TOP + 80 + Math.random() * (BOT - TOP - 160);
      e.vx = 0; e.vy = 0;
      this.enemies.push(e); return e;
    }
    if (mode === 'gauntlet' || mode === 'gauntlet2') {
      e.kind = 'guard'; e.hp = 2; e.r = 13; e.dmg = 9; e.color = COL.violet;
      const side = Math.floor(Math.random() * 4);
      e.x = side === 0 ? 60 : side === 1 ? W - 60 : 110 + Math.random() * (W - 220);
      e.y = side === 2 ? TOP + 50 : side === 3 ? BOT - 50 : TOP + 70 + Math.random() * (BOT - TOP - 140);
      e.vx = (Math.random() - 0.5) * 70; e.vy = (Math.random() - 0.5) * 70;
      this.enemies.push(e); return e;
    }
    if (mode === 'icarus') {
      // Harpies are unpriced liabilities: they cross the ascent and are shot
      // for the shield, not for the climb.
      e.kind = 'harpy'; e.hp = 1; e.r = 12; e.dmg = 8; e.color = COL.red;
      e.x = 160 + Math.random() * (W - 320); e.y = TOP + 18;
      e.vx = (Math.random() < 0.5 ? -1 : 1) * (35 + Math.random() * 30);
      e.vy = 48 + Math.random() * 26;
      this.enemies.push(e); return e;
    }
    if (mode === 'assault' || mode === 'assaultplus') {
      e.kind = 'tank'; e.hp = mode === 'assaultplus' ? 4 : 3; e.r = 16; e.dmg = 11;
      e.x = 120 + Math.random() * (W - 240); e.y = TOP + 34;
      e.vx = (Math.random() < 0.5 ? -1 : 1) * (24 + Math.random() * 22);
      e.vy = mode === 'assaultplus' ? 46 : 38;
      e.cool = mode === 'assaultplus' ? 1.25 : 1.75;
      this.enemies.push(e); return e;
    }
    if (mode === 'armor' || mode === 'gravitywell') return null;
    if (mode === 'breach') {
      e.x = W + 30;
      e.y = separatedY(this.enemies, this.hullCeil(W) + 40, this.hullFloor(W) - 30, 52);
      e.vx = -140;
    } else if (mode === 'facility') {
      e.kind = 'guard'; e.hp = 2; e.dmg = 9;
      e.x = 180 + Math.random() * (W - 360);
      e.off = Math.random() < 0.5 ? -72 : 72;
      e.y = this.planY(e.x) + e.off;
      e.vx = (Math.random() < 0.5 ? -1 : 1) * 60;
    } else if (mode === 'loop') {
      e.kind = 'quanta'; e.r = 9; e.dmg = 10;
      e.x = W + 20; e.y = TOP + 80 + Math.random() * (BOT - TOP - 160);
      e.vx = -90;
    } else if (mode === 'dogfight') {
      e.kind = 'fighter'; e.hp = 16; e.r = 14; e.dmg = 9;
      e.x = Math.random() < 0.5 ? 100 : W - 100;
      e.y = TOP + 80 + Math.random() * (BOT - TOP - 160);
      e.cool = 1.4;
    } else if (mode === 'seapatrol') {
      e.kind = 'plane'; e.hp = 2; e.r = 13; e.dmg = 10;
      e.x = 120 + Math.random() * (W - 240); e.y = TOP - 20;
      e.vx = (Math.random() < 0.5 ? -1 : 1) * 50; e.vy = 70 + Math.random() * 50;
    } else if (mode === 'circuit') {
      e.kind = 'traffic'; e.hp = 999; e.r = 16; e.dmg = 14; e.off = Math.random() < 0.5 ? -70 : 70;
      e.y = TOP - 40; e.x = this.roadX(e.y) + e.off; e.vy = 140;
    } else if (mode === 'interceptor') {
      e.kind = 'car'; e.hp = 2; e.r = 16; e.dmg = 12; e.off = Math.random() < 0.5 ? -70 : 70;
      e.y = TOP - 40; e.x = this.roadX(e.y) + e.off; e.vy = 110; e.cool = 1.8;
    } else if (mode === 'rally') {
      e.kind = 'pursuer'; e.hp = 4; e.r = 15; e.dmg = 13;
      e.off = (Math.random() < 0.5 ? -1 : 1) * (40 + Math.random() * 60);
      e.y = BOT + 30; e.x = this.roadX(BOT) + e.off; e.vy = -155;
    } else if (mode === 'labyrinth' || mode === 'orchard' || mode === 'turnstile') {
      e.kind = 'auditor'; e.hp = 3; e.r = 13; e.dmg = 10;
      e.x = 180 + Math.random() * (W - 360);
      e.y = TOP + 80 + Math.random() * (BOT - TOP - 160);
      e.vx = (Math.random() < 0.5 ? -1 : 1) * 70; e.vy = 0;
      e.cool = 2.5;
    } else if (mode === 'orbitwatch') {
      e.kind = 'raider'; e.hp = 2; e.r = 12; e.dmg = 9;
      e.x = 160 + Math.random() * (W - 320); e.y = TOP - 20;
      e.vx = (Math.random() - 0.5) * 70; e.vy = 46 + Math.random() * 30; e.cool = 2.6;
    } else if (mode === 'vault') {
      e.kind = 'guard'; e.hp = 2; e.r = 13; e.dmg = 10;
      e.x = 180 + Math.random() * (W - 360);
      e.y = TOP + 100 + Math.random() * (BOT - TOP - 200);
      e.vx = (Math.random() < 0.5 ? -1 : 1) * 75; e.cool = 2.6;
    } else if (mode === 'tower' || mode === 'keep') {
      e.kind = 'guard'; e.hp = 2; e.r = 13; e.dmg = 10;
      e.floor = Math.floor(Math.random() * 3);
      e.y = this.towerFloors[e.floor] - 14;
      e.x = 150 + Math.random() * (W - 300);
      e.vx = (Math.random() < 0.5 ? -1 : 1) * 70; e.cool = 3.0;
    } else if (mode === 'island') {
      e.kind = 'crab'; e.hp = 1; e.r = 12; e.dmg = 8;
      e.x = W + 20; e.y = this.islandGround(W + 20) - 10; e.vx = -95;
    } else if (FIELD_MODES.has(mode)) {
      e.kind = mode === 'dualfront' && Math.random() < 0.4 ? 'air' : 'drone';
      e.hp = mode === 'tread' || mode === 'deckbattle' ? 3 : 2;
      e.r = 13; e.dmg = 9; e.cool = 2.2 + Math.random() * 1.5;
      const edge = Math.floor(Math.random() * 4);
      if (edge === 0) { e.x = 80 + Math.random() * (W - 160); e.y = TOP + 20; }
      else if (edge === 1) { e.x = W - 60; e.y = TOP + 80 + Math.random() * (BOT - TOP - 160); }
      else if (edge === 2) { e.x = 80 + Math.random() * (W - 160); e.y = BOT - 20; }
      else { e.x = 60; e.y = TOP + 80 + Math.random() * (BOT - TOP - 160); }
      if (mode === 'rotorwing') {
        e.kind = 'chopper'; e.x = W + 20; e.vx = -90;
        // Rotor Wing is one long incoming line: two choppers at the same
        // height read as one doubled sprite, so the rail finds a gap.
        e.y = separatedY(this.enemies, TOP + 80, BOT - 80, 48);
      }
    } else if (mode === 'hive') {
      e.kind = 'crawler'; e.hp = 2; e.r = 11; e.dmg = 9;
      const room = Math.floor(Math.random() * 3);
      e.y = this.hiveFloors[room] - 12;
      e.x = 140 + Math.random() * (W - 280);
      e.vx = (Math.random() < 0.5 ? -1 : 1) * 70;
      e.room = room;
    } else if (mode === 'intruder' || mode === 'aftermath') {
      e.kind = 'guard'; e.hp = 2; e.r = 13; e.dmg = 10;
      e.x = 170 + Math.random() * (W - 340);
      e.y = TOP + 70 + Math.random() * (BOT - TOP - 140);
      e.vx = (Math.random() < 0.5 ? -1 : 1) * 75; e.cool = 2.4;
    }
    this.markRare(e);
    this.enemies.push(e);
    return e;
  }

  /** Per-frame movement for a newer grammar. Returns true when the hazard was
   *  removed, so the shared contact check is skipped. */
  updateModeEnemy(e, i, dt) {
    const mode = this.stage.mode;
    const s = this.ship;
    // A descending wave owns its own vector. Without this branch a station
    // breach or a capture loop would keep the hazard on its side rail and the
    // formation would never actually arrive.
    if (e.descending) {
      e.x += e.vx * dt; e.y += e.vy * dt;
      e.angle = Math.PI / 2;
      if (e.y > BOT + 30 || e.x < -50 || e.x > W + 50) { this.enemies.splice(i, 1); return true; }
      return false;
    }
    if (mode === 'breach') {
      e.x += e.vx * dt;
      if (e.x < -40) { this.enemies.splice(i, 1); return true; }
      return false;
    }
    if (mode === 'facility') {
      e.x += e.vx * dt;
      if (e.x < 150 || e.x > W - 150) { e.vx *= -1; e.x = clamp(e.x, 150, W - 150); }
      e.y = this.planY(e.x) + e.off;
      if (Math.random() < 0.004 && this.cloakT <= 0) this.enemyShot(e);
      return false;
    }
    if (mode === 'loop') {
      e.x += e.vx * dt;
      if (e.x < -40) { this.enemies.splice(i, 1); return true; }
      return false;
    }
    if (mode === 'containment') {
      const cy = this.coreY(e.x);
      if (e.deflect > 0) {
        e.deflect -= dt;
        e.x += e.vx * dt; e.y += e.vy * dt;
        e.vy += Math.sign(e.y - cy || 1) * 50 * dt;
      } else {
        const dy = cy - e.y;
        e.vy = lerp(e.vy, Math.sign(dy || 1) * Math.min(150, Math.abs(dy) * 1.5 + 30), dt * 2);
        e.y += e.vy * dt;
        e.x += Math.sin(e.t * 1.7) * 14 * dt;
        if (Math.abs(e.y - cy) < 10) {
          this.coreHeat++;
          this.damage(7, 'core');
          this.showBanner('CORE BREACH', `A particle reached the tape. Heat ${this.coreHeat}; the core is the hull.`, COL.red);
          this.enemies.splice(i, 1); return true;
        }
      }
      if (e.y < TOP - 40 || e.y > BOT + 40) { this.enemies.splice(i, 1); return true; }
      return false;
    }
    if (mode === 'icarus') {
      e.x += e.vx * dt; e.y += e.vy * dt;
      e.x += Math.sin(e.t * 2.2) * 8 * dt;
      if (e.y > BOT + 40) { this.enemies.splice(i, 1); return true; }
      return false;
    }
    if (mode === 'rushn') {
      e.x += e.vx * dt; e.y += Math.sin(e.t * 2.1) * 16 * dt;
      if (e.x < -40) { this.enemies.splice(i, 1); return true; }
      return false;
    }
    if (mode === 'netrek') {
      e.x += e.vx * dt; e.y += e.vy * dt;
      if (e.x < 60 || e.x > W - 60) e.vx *= -1;
      if (e.y < TOP + 40 || e.y > BOT - 40) e.vy *= -1;
      return false;
    }
    if (mode === 'blacktiger') {
      e.x += e.vx * dt; e.y += Math.sin(e.t * 2.4) * 22 * dt;
      if (e.x < -40) { this.enemies.splice(i, 1); return true; }
      return false;
    }
    if (mode === 'gyromite') {
      e.x += e.vx * dt;
      if (e.x < -40) { this.enemies.splice(i, 1); return true; }
      return false;
    }
    if (mode === 'vsgumshoe') {
      const s = this.ship;
      const dx = s.x - e.x, dy = s.y - e.y;
      const len = Math.hypot(dx, dy) || 1;
      e.x += (dx / len) * 52 * dt; e.y += (dy / len) * 52 * dt;
      return false;
    }
    if (mode === 'venture') {
      const s = this.ship;
      const dx = s.x - e.x, dy = s.y - e.y;
      const len = Math.hypot(dx, dy) || 1;
      e.x += (dx / len) * 40 * dt; e.y += (dy / len) * 40 * dt;
      return false;
    }
    if (mode === 'gauntlet' || mode === 'gauntlet2') {
      e.x += e.vx * dt; e.y += e.vy * dt;
      if (e.x < 60 || e.x > W - 60) e.vx *= -1;
      if (e.y < TOP + 40 || e.y > BOT - 40) e.vy *= -1;
      return false;
    }
    if (mode === 'assault' || mode === 'assaultplus') {
      e.x += e.vx * dt; e.y += e.vy * dt;
      if (e.x < 60 || e.x > W - 60) e.vx = -e.vx;
      if (e.y > BOT - 50) e.vy = 0;
      e.cool -= dt;
      if (e.cool <= 0) { e.cool = mode === 'assaultplus' ? 1.4 : 1.9; this.enemyShot(e); }
      if (e.y > BOT + 30) { this.enemies.splice(i, 1); return true; }
      return false;
    }
    if (mode === 'dogfight') {
      const dx = s.x - e.x, dy = s.y - e.y;
      const d = Math.max(1, Math.hypot(dx, dy));
      e.vx = lerp(e.vx || 0, (dx / d) * 120, dt * 1.6);
      e.vy = lerp(e.vy || 0, (dy / d) * 120, dt * 1.6);
      e.x = wrap(e.x + e.vx * dt, 70, W - 70);
      e.y = wrap(e.y + e.vy * dt, TOP + 40, BOT - 40);
      e.angle = Math.atan2(e.vy, e.vx);
      e.cool -= dt;
      if (e.cool <= 0 && this.cloakT <= 0) { e.cool = 2.1; this.enemyShot(e); }
      return false;
    }
    if (mode === 'seapatrol') {
      e.x += e.vx * dt; e.y += e.vy * dt;
      e.angle = Math.atan2(e.vy, e.vx);
      if (e.x < 80 || e.x > W - 80) e.vx *= -1;
      if (e.y > this.seaY(e.x) - 8) {
        this.damage(9, 'shore');
        this.showBanner('THE SHORE IS HIT', 'A bomber crossed the sea line. The tape is the coast; keep it clear.', COL.red);
        this.enemies.splice(i, 1); return true;
      }
      return false;
    }
    if (mode === 'circuit' || mode === 'interceptor' || mode === 'rally') {
      e.y += e.vy * dt;
      if (mode === 'rally') e.x += clamp((s.x - e.x) * 0.35, -90, 90) * dt;
      else e.x = this.roadX(e.y) + e.off;
      e.angle = Math.PI / 2;
      if (mode === 'interceptor') {
        e.cool -= dt;
        if (e.cool <= 0) { e.cool = 2.3; this.eBullets.push({ x: e.x, y: e.y + 18, vx: 0, vy: 260, r: 3, life: 3, dmg: 8 }); }
      }
      if (mode === 'rally' ? e.y < TOP - 50 : e.y > BOT + 50) { this.enemies.splice(i, 1); return true; }
      return false;
    }
    if (mode === 'labyrinth' || mode === 'orchard' || mode === 'turnstile') {
      e.x += e.vx * dt;
      if (e.x < 150 || e.x > W - 150) { e.vx *= -1; e.x = clamp(e.x, 150, W - 150); }
      e.cool -= dt;
      if (e.cool <= 0) { e.cool = 3.2; this.enemyShot(e); }
      return false;
    }
    if (mode === 'orbitwatch') {
      e.x += e.vx * dt; e.y += e.vy * dt;
      e.x = clamp(e.x, 90, W - 90);
      e.angle = Math.atan2(e.vy, e.vx);
      e.cool -= dt;
      if (e.cool <= 0) { e.cool = 3.0; this.enemyShot(e); }
      if (e.y > BOT + 30) { this.enemies.splice(i, 1); return true; }
      return false;
    }
    if (mode === 'intruder' || mode === 'aftermath') {
      e.x += e.vx * dt;
      if (e.x < 150 || e.x > W - 150) { e.vx *= -1; e.x = clamp(e.x, 150, W - 150); }
      e.cool -= dt;
      if (e.cool <= 0) { e.cool = 3.4; this.enemyShot(e); }
      return false;
    }
    if (mode === 'hive') {
      e.x += e.vx * dt;
      if (e.x < 120 || e.x > W - 120) { e.vx *= -1; e.x = clamp(e.x, 120, W - 120); }
      e.y = this.hiveFloors[e.room] - 12;
      return false;
    }
    if (mode === 'vault') {
      e.x += e.vx * dt;
      if (e.x < 150 || e.x > W - 150) { e.vx *= -1; e.x = clamp(e.x, 150, W - 150); }
      e.cool -= dt;
      if (e.cool <= 0) { e.cool = 3.0; this.enemyShot(e); }
      return false;
    }
    if (mode === 'tower' || mode === 'keep') {
      e.x += e.vx * dt;
      if (e.x < 140 || e.x > W - 140) { e.vx *= -1; e.x = clamp(e.x, 140, W - 140); }
      e.y = this.towerFloors[e.floor] - 14;
      e.cool -= dt;
      if (e.cool <= 0) { e.cool = 3.2; this.enemyShot(e); }
      return false;
    }
    if (mode === 'island') {
      e.x += e.vx * dt;
      e.y = this.islandGround(e.x) - 10;
      if (e.x < -40) { this.enemies.splice(i, 1); return true; }
      return false;
    }
    if (FIELD_MODES.has(mode)) {
      const dx = s.x - e.x, dy = s.y - e.y;
      const d = Math.max(1, Math.hypot(dx, dy));
      const speed = mode === 'century84' ? 150 : mode === 'rotorwing' ? 110 : 90;
      e.vx = lerp(e.vx || 0, (dx / d) * speed, dt * 1.5);
      e.vy = lerp(e.vy || 0, (dy / d) * speed, dt * 1.5);
      e.x = clamp(e.x + e.vx * dt, 40, W - 40);
      e.y = clamp(e.y + e.vy * dt, TOP + 20, BOT - 20);
      e.angle = Math.atan2(e.vy, e.vx);
      e.cool = (e.cool ?? 2.5) - dt;
      if (e.cool <= 0) { e.cool = 2.1 + Math.random() * 1.4; this.enemyShot(e); }
      return false;
    }
    return false;
  }

  /** A closed loop is a claim: coins inside are banked, hazards inside are
   *  destroyed, and the area itself pays. Charges are the only limit. */
  closeLoop() {
    if (!this.looping) return;
    this.looping = false;
    const pts = this.loopPts;
    this.loopPts = [];
    if (pts.length < 8) return;
    let twice = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      twice += a.x * b.y - b.x * a.y;
    }
    const area = Math.abs(twice) / 2;
    if (area < 1400) { this.loopCool = 0.4; this.showToast('LOOP TOO SMALL · TRACE A WIDER CLAIM'); return; }
    let caught = 0;
    for (const c of [...this.coins]) {
      if (!inPoly(c.x, c.y, pts)) continue;
      this.collect(c);
      if (c.img) c.img.destroy();
      const k = this.coins.indexOf(c);
      if (k >= 0) this.coins.splice(k, 1);
      caught++;
    }
    for (const e of [...this.enemies]) {
      if (inPoly(e.x, e.y, pts)) { this.killEnemy(e); caught++; }
    }
    const bonus = Math.round(area * 0.03);
    this.run.score += bonus;
    this.loopCharge = Math.max(0, this.loopCharge - 1);
    this.loopCool = 0.8;
    this.showToast(`LOOP CLOSED · ${caught} CAPTURED · +${bonus} PTS · ${this.loopCharge} CHARGES LEFT`);
    this.burst(pts[0].x, pts[0].y, COL.violet, 12);
    G.audio.play('clear');
  }

  bunkerPos(b) {
    const a = b.a + this.t * 0.28;
    return { x: 640 + Math.cos(a) * 150, y: 360 + Math.sin(a) * 120, a: a + Math.PI / 2 };
  }

  /** The clocks and objectives that are not enemy movement. One method so the
   *  new grammars cannot quietly lose their cooldown or their checkpoint. */
  updateModeSystems(dt) {
    const mode = this.stage.mode;
    const s = this.ship;
    if (DESCENDING_MODES.has(mode)) this.updateDescendingWave(dt);
    if (mode === 'vanguard') {
      // A guaranteed descending formation. The spawner already feeds the
      // corridor; this clock makes the invader read explicit at the top of a
      // session and refills a thinned field instead of waiting on the budget.
      this.vanguardWaveT = (this.vanguardWaveT ?? 0.9) - dt;
      if (this.vanguardWaveT <= 0) {
        this.vanguardWaveT = this.enemies.length < 2 ? 2.6 : 7.4;
        const p = clamp(this.progress + 0.015, 0, 1);
        const n = 3 + Math.floor(Math.random() * 2);
        for (let i = 0; i < n; i++) {
          if (this.enemies.length >= (MODE_ENEMY_CAP[mode] || 99)) break;
          const e = this.spawnEnemy(this.stage.hazard);
          if (!e) continue;
          e.x = lerp(this.wallL(p) + 40, this.wallR(p) - 40, (i + 0.5) / n);
          e.y = TOP + 10 + (i % 2) * 13;
          e.vx = (Math.random() - 0.5) * 34;
          e.vy = 92 + i * 8 + Math.random() * 18;
        }
      }
    }
    if (mode === 'arkanoid') this.updateArkanoid(dt);
    if (mode === 'assault' || mode === 'assaultplus') this.updateAssaultWaves();
    if (mode === 'facility' || mode === 'dogfight') {
      this.cloakT = Math.max(0, this.cloakT - dt);
      this.cloakCool = Math.max(0, this.cloakCool - dt);
    }
    if (mode === 'loop') {
      this.loopCool = Math.max(0, this.loopCool - dt);
      if (!this.looping) this.loopCharge = Math.min(3, this.loopCharge + dt * 0.11);
    }
    if (mode === 'armor' && this.tank) {
      const tk = this.tank;
      if (tk.respawn > 0) {
        tk.respawn -= dt;
        if (tk.respawn <= 0) tk.hp = tk.max;
      } else {
        tk.x = clamp(tk.x + Math.sin(this.t * 0.9) * 32 * dt, 140, W - 140);
        tk.cool -= dt;
        if (tk.cool <= 0) {
          tk.cool = 1.7;
          this.eBullets.push({ x: tk.x, y: this.armorY() - 34, vx: clamp((s.x - tk.x) * 0.22, -90, 90), vy: 330, r: 3, life: 4, dmg: 9 });
        }
      }
    }
    if (mode === 'gravitywell') {
      let alive = 0;
      for (const b of this.bunkers) {
        if (b.hp <= 0) continue;
        alive++;
        b.cool = (b.cool ?? 2.2) - dt;
        if (b.cool <= 0) {
          b.cool = 2.4;
          const pos = this.bunkerPos(b);
          const aim = Math.atan2(s.y - pos.y, s.x - pos.x);
          this.eBullets.push({ x: pos.x, y: pos.y, vx: Math.cos(aim) * 230, vy: Math.sin(aim) * 230, r: 3, life: 4, dmg: 9 });
        }
      }
      if (!alive && !this.exitOpen) {
        this.exitOpen = true;
        this.run.score += 420;
        this.showBanner('ORBIT CLEAR', 'All three bunkers are dark. The planet lets go; fly the rest of the tape.', COL.green);
        G.audio.play('clear');
      }
    }
    if (mode === 'circuit') {
      for (const c of this.checkpoints) {
        if (!c.done && this.progress >= c.f) {
          c.done = true;
          this.run.score += 130; this.run.xdr += 4;
          this.showToast(`CHECKPOINT ${this.checkpoints.filter((x) => x.done).length}/3 · +130 PTS · +4 XDR`);
          G.audio.play('landSuccess');
        }
      }
    }
    if (mode === 'rally') {
      for (const f of this.rallyFlags) {
        if (f.got || f.missed || this.progress < f.f) continue;
        if (Math.abs(s.x - this.roadX(520)) < this.roadHalf() - 16) {
          f.got = true;
          this.run.score += 120; this.run.xdr += 4;
          this.showToast(`FLAG ${this.rallyFlags.filter((x) => x.got).length}/5 · +120 PTS · +4 XDR`);
          G.audio.play('landSuccess');
        } else {
          f.missed = true;
          this.showToast('FLAG MISSED · THE COURIER DOES NOT STOP');
        }
      }
      // The triangular S pennant: optional, worth eight checkpoint flags, and
      // easy to drive past because it hangs above the road, not on it.
      const sf = this.specialFlag;
      if (sf && !sf.got && this.progress >= sf.f && Math.abs(s.x - this.roadX(520)) < this.roadHalf() - 30) {
        sf.got = true;
        this.recordSecret(`flag:${this.stage.id}`);
        this.run.score += 800; this.run.xdr += 12;
        this.showBanner('THE PENNANT', 'A triangular S on a wire above the road. Eight flags of value, and nobody asked you to take it.', COL.amber);
        G.audio.play('clear');
      }
    }
    if (mode === 'intruder' || mode === 'aftermath') {
      for (const hunter of this.hunters) {
        hunter.t += dt;
        const dx = s.x - hunter.x, dy = s.y - hunter.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        const speed = mode === 'aftermath' ? 132 : 112;
        hunter.vx = lerp(hunter.vx, (dx / d) * speed, dt * 2.2);
        hunter.vy = lerp(hunter.vy, (dy / d) * speed, dt * 2.2);
        hunter.x += hunter.vx * dt; hunter.y += hunter.vy * dt;
        if (Math.hypot(hunter.x - s.x, hunter.y - s.y) < 30) {
          this.damage(13, 'hunter');
          const k = 70 / d;
          s.vx += dx * k * 2; s.vy += dy * k * 2;
          hunter.vx -= dx * k; hunter.vy -= dy * k;
        }
      }
    }
    if (mode === 'orbitwatch') {
      if (this.waves < 3 && this.waveKills >= this.waveTarget) {
        this.waveKills = 0;
        this.waves++;
        if (this.waves >= 3) {
          this.exitOpen = true;
          this.run.score += 500;
          this.showBanner('SECTOR CLEAR', 'Three waves down. The exchange stays open and the tape runs to its close.', COL.green);
          G.audio.play('clear');
        } else {
          const anchor = this.stageEvents[Math.min(this.stageEvents.length - 1, this.waves)];
          this.showBanner(`WAVE ${this.waves + 1}/3`, anchor ? `${stamp(anchor.date).slice(0, 10)} · ${anchor.headline}` : 'Another formation is on the scope.', COL.amber);
          G.audio.play('alarm');
        }
      }
    }
  }

  /** A guaranteed top entry for the ship grammars that otherwise spawn on a
   *  side rail. These are deliberately simple two-hit drones: the point is a
   *  readable descending formation, not another bespoke boss. They carry the
   *  `descending` flag so their own grammar cannot overwrite the fall with a
   *  side-scroll or homing path. */
  updateDescendingWave(dt) {
    this.descendT = (this.descendT ?? 1.1) - dt;
    if (this.descendT > 0) return;
    const mode = this.stage.mode;
    const cap = Math.min(this.budget?.enemyCap ?? 8, MODE_ENEMY_CAP[mode] ?? 10);
    const falling = this.enemies.filter((e) => e.descending).length;
    // Breach and Scramble can fill their normal hazard cap from their own side
    // rail before the first wave clock fires. Reserve a small over-cap window
    // for the descending formation so the player still sees it enter; the
    // ordinary spawner keeps respecting the cap.
    const reserve = falling < 3 ? 3 : 0;
    if (this.progress >= 0.96 || this.enemies.length >= cap + reserve || falling >= 5) {
      this.descendT = 1.4;
      return;
    }
    this.descendT = 6.2 + Math.random() * 2.6;
    const n = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i++) {
      if (this.enemies.length >= cap + reserve) break;
      const e = {
        type: this.stage.hazard, hp: 2, r: 13,
        x: 180 + Math.random() * (W - 360), y: TOP - 14 - i * 15,
        vx: (Math.random() - 0.5) * 46, vy: 78 + i * 9 + Math.random() * 34,
        t: Math.random() * TAU, color: COL.red, dmg: 8, value: 1,
        kind: 'drone', angle: Math.PI / 2, descending: true, cool: 99,
      };
      assignVariant(e);
      this.stampDoctrine(e);
      this.enemies.push(e);
    }
  }

  updateSpawns(dt, rate) {
    const stage = this.stage;
    const m = this.m;
    // The session budget owns the pressure. A late deck session is genuinely
    // busier; an early one gives the player time to read the tape. Overhang
    // adds its promised 1% enemy speed as a slightly tighter spawn clock.
    this.spawnT += dt * (0.65 + rate * 0.35) * (m.spawnSlow || 1) * (m.overhang ? 1.01 : 1);
    this.spawnCool = Math.max(0, this.spawnCool - dt);
    const interval = (this.budget.hazardEvery / this.budget.pressure) * this.karmaSpawn;
    const cap = Math.min(this.budget.enemyCap, MODE_ENEMY_CAP[stage.mode] ?? this.budget.enemyCap);
    if (this.spawnT > interval && this.spawnCool <= 0 && this.enemies.length < cap && this.progress < 0.96) {
      this.spawnT = 0;
      this.spawnCool = SPAWN_COOLDOWN;
      const n = 1 + (Math.random() < 0.3 + this.budget.ramp * 0.15 ? 1 : 0) + (stage.volatility > 1.8 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        if (this.enemies.length >= cap) break;
        this.spawnEnemy(stage.hazard);
      }
      if (m.minsky) {
        // Stability breeds fragility: an untouched wave adds one more.
        if (this.hull === this.maxHull && this.enemies.length < cap) this.spawnEnemy(stage.hazard);
      }
    }
    // Syndicate options are a scheduled field event, not a random coin. One
    // token at a time, and never on the closing approach.
    this.escortT -= dt;
    if (this.escortT <= 0 && this.escorts.length < 3 && this.progress < 0.9 &&
        !this.coins.some((c) => c.kind === 'escort')) {
      this.escortT = 26 + Math.random() * 12;
      this.spawnEscortPickup();
    }
    // Coins: one every second or so, placed on or near the tape. The budget's
    // cadence tightens over the deck so a late session is a busier book.
    this.coinT += dt;
    // The two thin planes get a denser money flow, not a bigger magnet. Gyruss
    // pays in three-coin arcs along the orbit; the rover gets a ground-hugging
    // line plus a jump arc. Both were rider findings, not guesses.
    const coinEvery = this.budget.coinEvery * (stage.mode === 'gyruss' ? 0.55 : stage.mode === 'moonpatrol' || stage.mode === 'minecart' ? 0.8 : 1) * this.karmaCoin;
    if (this.coinT > coinEvery && this.coins.length < 14) {
      this.coinT = 0;
      this.spawnCoin();
    }
    // Commerce objects: the era's actual hardware, drifting and collectable.
    this.commerceT -= dt;
    if (this.commerceT <= 0 && this.coins.length < 13) {
      this.commerceT = this.budget.commerceEvery + Math.random() * 1.4;
      this.spawnCommerce();
    }
    // A weapon core every few seconds. It is the only way up the three
    // ladders; collecting it levels whichever instrument the core names.
    this.weaponT -= dt;
    if (this.weaponT <= 0 && !this.coins.some((c) => c.kind === 'core')) {
      this.weaponT = 13 + Math.random() * 7;
      this.spawnWeaponCore();
    }
    // Rare curios. The roll is biased toward the build the player already has,
    // but the bias is a thumb on the scale, not a guarantee: the player who
    // never sees one is not owed it.
    // The hidden counter-thesis. Once per run, when a doctrine has settled,
    // the opposing school leaves a pamphlet in the field. Collecting it does
    // not change a single card offer; it records the argument.
    this.thesisT -= dt;
    if (!this.thesisLive && this.karma.tier >= 2 && this.progress > 0.3 && this.thesisT <= 0) {
      this.thesisT = 1e9;
      if (Math.random() < 0.55) this.spawnThesis();
    }
    this.curioT -= dt;
    const curioLive = this.coins.some((c) => c.kind === 'curio');
    const curioMax = 1 + Math.floor(this.curioHeat);
    if (this.curioSpec && !curioLive && this.curioT <= 0 && this.curiosSpawned < curioMax &&
        this.progress > 0.1 && this.progress < 0.9) {
      this.curioT = 22 + Math.random() * 8;
      if (Math.random() < 0.3 + this.curioHeat * 0.28) this.spawnCurio();
    }
  }

  spawnThesis() {
    const th = counterThesis(this.karma);
    if (!th) return null;
    const mode = this.stage.mode;
    let x = 300 + Math.random() * (W - 600);
    let y = TOP + 140 + Math.random() * (BOT - TOP - 260);
    if (mode === 'lander') y = this.landerGround(x) - 110;
    else if (mode === 'moonpatrol' || mode === 'minecart') y = this.moonGroundAt(x) - 96;
    else if (mode === 'seapatrol') y = this.seaY(x) - 80;
    else if (mode === 'armor') y = this.armorY() - 90;
    else if (ROAD_MODES.has(mode)) { x = this.roadX(430); y = 430; }
    this.thesisLive = true;
    const drop = { kind: 'thesis', thesis: th, x, y, t: 0, spin: 1 };
    this.coins.push(drop);
    this.burst(x, y, th.color, 12);
    this.showToast(`THE OTHER HAND · A ${SCHOOLS[th.school].short} PAMPHLET · ${th.name}`);
    return drop;
  }

  /** Place the era's curio where this grammar's ship can actually reach it. */
  spawnCurio() {
    const spec = this.curioSpec;
    if (!spec) return null;
    const mode = this.stage.mode;
    const p = clamp(this.progress + 0.18, 0, 1);
    let x = 240 + Math.random() * (W - 480);
    let y = TOP + 130 + Math.random() * (BOT - TOP - 240);
    if (FIELD_MODES.has(mode)) {
      // already a free field
    } else if (mode === 'lander') {
      y = this.landerGround(x) - 96;
    } else if (mode === 'scramble') {
      x = W + 30; y = this.scrambleFloor(p) - 150 - Math.random() * 130;
    } else if (mode === 'sectionz') {
      x = W + 30; y = lerp(this.corridorCeil(p) + 70, this.corridorFloor(p) - 70, Math.random());
    } else if (mode === 'vanguard') {
      x = lerp(this.wallL(p) + 50, this.wallR(p) - 50, Math.random()); y = TOP - 10;
    } else if (mode === 'moonpatrol' || mode === 'minecart') {
      x = W + 30; y = this.moonGroundAt(x) - 88;
    } else if (mode === 'gyruss') {
      const a = Math.random() * TAU;
      x = 640 + Math.cos(a) * 255; y = 350 + Math.sin(a) * 255;
    } else if (mode === 'breach') {
      y = this.hullFloor(x) - 70;
    } else if (mode === 'facility') {
      y = this.planY(x) - 58;
    } else if (mode === 'loop') {
      y = this.loopY(x) - 58;
    } else if (mode === 'containment') {
      y = this.coreY(x) - 70;
    } else if (mode === 'armor') {
      y = this.armorY() - 68;
    } else if (mode === 'seapatrol') {
      y = this.seaY(x) - 58;
    } else if (ROAD_MODES.has(mode)) {
      x = this.roadX(470); y = 470;
    }
    // Weight the spawn toward the axis the deck has rewarded. The chosen curio
    // for an era is fixed; the *chance of spawning at all* is what the build
    // moves, plus the payout below. A bias match adds one extra roll.
    const match = this.curioNorm?.[spec.bias] || 0;
    if (Math.random() > 0.55 + match * 0.4) {
      // A miss is still a scheduled attempt; it does not consume the cap.
      return null;
    }
    const drop = { kind: 'curio', spec, x, y, t: 0, spin: 1 };
    this.coins.push(drop);
    this.curiosSpawned++;
    this.burst(x, y, COL.amber, 14);
    G.audio.play('law');
    this.showToast(`A DATED INSTRUMENT · ${spec.name} · ${spec.law.date}`);
    return drop;
  }

  /** One era-appropriate object, placed where its own mode can reach it. */
  spawnCommerce() {
    const table = commerceFor(this.stage.baseId);
    const spec = table[Math.floor(Math.random() * table.length)];
    const mode = this.stage.mode;
    const p = clamp(this.progress + Math.random() * 0.25, 0, 1);
    const c = { t: 0, spin: 1, kind: 'item', item: spec };
    if (FIELD_MODES.has(mode)) {
      // The field grammars do not draw the ridge; their money belongs in the
      // open canvas, not on an invisible contour.
      c.x = 160 + Math.random() * (W - 320); c.y = TOP + 90 + Math.random() * (BOT - TOP - 150);
    } else if (mode === 'arkanoid') {
      c.x = 160 + Math.random() * (W - 320); c.y = 560 + Math.random() * 12; c.value = 1.2;
    } else if (mode === 'icarus') {
      const p = this.icarusPlatforms[1 + Math.floor(Math.random() * 3)];
      c.x = p.x + 30 + Math.random() * (p.w - 60); c.y = p.y - 42;
    } else if (mode === 'rushn') {
      c.x = 160 + Math.random() * (W - 320); c.y = BOT - 78;
    } else if (mode === 'netrek' || mode === 'gauntlet' || mode === 'gauntlet2') {
      c.x = 160 + Math.random() * (W - 320); c.y = TOP + 90 + Math.random() * (BOT - TOP - 150);
    } else if (mode === 'blacktiger') {
      const p = this.btPlatforms[Math.floor(Math.random() * this.btPlatforms.length)];
      c.x = p.x + 30 + Math.random() * (p.w - 60); c.y = p.y - 42;
    } else if (mode === 'gyromite') {
      c.x = 160 + Math.random() * (W - 320); c.y = BOT - 76;
    } else if (mode === 'vsgumshoe') {
      c.x = 160 + Math.random() * (W - 320); c.y = TOP + 90 + Math.random() * (BOT - TOP - 150);
    } else if (mode === 'munchkin' || mode === 'venture') {
      c.x = 160 + Math.random() * (W - 320); c.y = TOP + 90 + Math.random() * (BOT - TOP - 150);
    } else if (mode === 'assault' || mode === 'assaultplus') {
      c.x = 160 + Math.random() * (W - 320); c.y = TOP + 110 + Math.random() * (BOT - TOP - 210);
    } else if (mode === 'lander') {
      c.x = 90 + Math.random() * (W - 180); c.y = this.landerGround(c.x) - 34;
    } else if (mode === 'scramble') {
      c.x = W + 20; c.y = this.scrambleFloor(p) - 44 - Math.random() * 100;
    } else if (mode === 'sectionz') {
      c.x = W + 20; c.y = lerp(this.corridorCeil(p) + 50, this.corridorFloor(p) - 50, Math.random());
    } else if (mode === 'vanguard') {
      c.x = lerp(this.wallL(p) + 40, this.wallR(p) - 40, Math.random()); c.y = TOP - 10;
    } else if (mode === 'moonpatrol' || mode === 'minecart') {
      // The rover cannot hover: an object floating 80 px over the contour is
      // scenery, not a pickup. Commerce objects sit in the rover's jump arc.
      c.x = W + 20; c.hover = 30; c.y = this.moonGroundAt(c.x) - c.hover;
    } else if (mode === 'gyruss') {
      // The money must be on the ship's own orbit. The old radius of 170 was
      // inside the ring while the ship is clamped outside 270, so a Gyruss
      // session could not collect a single coin. 300 sits in the orbit band.
      const a = Math.random() * TAU; c.x = 640 + Math.cos(a) * 300; c.y = 350 + Math.sin(a) * 300; c.a = a;
    } else if (mode === 'breach') {
      c.x = 120 + Math.random() * (W - 240); c.y = this.hullFloor(c.x) - 36;
    } else if (mode === 'facility') {
      c.x = 160 + Math.random() * (W - 320); c.y = this.planY(c.x);
    } else if (mode === 'loop') {
      c.x = 160 + Math.random() * (W - 320); c.y = this.loopY(c.x);
    } else if (mode === 'containment') {
      c.x = 160 + Math.random() * (W - 320); c.y = this.coreY(c.x) - 24;
    } else if (mode === 'armor') {
      c.x = 160 + Math.random() * (W - 320); c.y = this.armorY() - 26;
    } else if (mode === 'seapatrol') {
      c.x = 160 + Math.random() * (W - 320); c.y = this.seaY(c.x) - 22;
    } else if (ROAD_MODES.has(mode)) {
      // The car's line is y=520. A coin at y=400 was 120 px above it and
      // outside the 60 px magnet, so the road grammars could not bank money.
      c.x = this.roadX(520) + (Math.random() - 0.5) * 150; c.y = 520;
    } else if (mode === 'gravitywell') {
      const a = Math.random() * TAU; c.x = 640 + Math.cos(a) * 132; c.y = 360 + Math.sin(a) * 110;
    } else if (mode === 'intruder' || mode === 'aftermath') {
      // Commerce in the room grammars is placed in the open plan, not on a
      // ridge those grammars never draw.
      c.x = 180 + Math.random() * (W - 360); c.y = TOP + 100 + Math.random() * (BOT - TOP - 200);
    } else if (mode === 'vault') {
      c.x = 160 + Math.random() * (W - 320); c.y = TOP + 100 + Math.random() * (BOT - TOP - 200);
    } else if (mode === 'tower' || mode === 'keep') {
      c.x = 150 + Math.random() * (W - 300); c.y = this.towerFloors[Math.floor(Math.random() * 3)] - 40;
    } else if (mode === 'island') {
      // The beach moves with the tape, so fruit is placed relative to the sand
      // that will be under it. A fixed 260..380 band is above the jump arc on
      // a low tide and behind the shoreline on a high one: scenery, not money.
      const gx = 160 + Math.random() * (W - 320);
      c.x = gx; c.hover = 20 + Math.random() * 8; c.y = this.islandGround(gx) - c.hover;
    } else if (mode === 'hive') {
      // The hive has four chamber floors, not a ridge. Commerce sits on the
      // chamber the pilot is in: a glyph two hatches below a sealed floor is
      // visible but unpayable until the organs open the way down.
      const room = Math.max(0, Math.min(3, this.hiveRoom));
      const fy = room < 3 ? this.hiveFloors[room] : BOT - 20;
      c.x = 160 + Math.random() * (W - 320); c.y = fy - 24;
    } else if (mode === 'zaxxon' || mode === 'viewpoint') {
      // The oblique ship flies y=230..420. A ridge coin below 480 is under the
      // floor of its own altitude band; clamp the contour pickup into the band
      // so the ridge still reads but the money can be claimed.
      c.x = 220 + Math.random() * 840;
      c.y = clamp(this.ridgeAt(c.x) - 40, 250, 400);
    } else {
      c.x = 220 + Math.random() * 840; c.y = this.ridgeAt(c.x) - 40;
    }
    this.coins.push(c);
  }

  spawnCoin() {
    const mode = this.stage.mode;
    const p = clamp(this.progress + Math.random() * 0.25, 0, 1);
    const c = { t: 0, spin: 1, side: Math.random() < 0.5 ? 'b' : 'a' };
    if (FIELD_MODES.has(mode)) {
      c.x = 120 + Math.random() * (W - 240); c.y = TOP + 70 + Math.random() * (BOT - TOP - 120);
    } else if (mode === 'arkanoid') {
      c.x = 160 + Math.random() * (W - 320); c.y = 558 + Math.random() * 14; c.value = 1.2;
    } else if (mode === 'icarus') {
      const p = this.icarusPlatforms[1 + Math.floor(Math.random() * 3)];
      c.x = p.x + 30 + Math.random() * (p.w - 60); c.y = p.y - 40;
    } else if (mode === 'rushn') {
      c.x = 160 + Math.random() * (W - 320); c.y = BOT - 76;
    } else if (mode === 'netrek' || mode === 'gauntlet' || mode === 'gauntlet2') {
      c.x = 160 + Math.random() * (W - 320); c.y = TOP + 90 + Math.random() * (BOT - TOP - 150);
    } else if (mode === 'blacktiger') {
      const p = this.btPlatforms[Math.floor(Math.random() * this.btPlatforms.length)];
      c.x = p.x + 30 + Math.random() * (p.w - 60); c.y = p.y - 40;
    } else if (mode === 'gyromite') {
      c.x = 160 + Math.random() * (W - 320); c.y = BOT - 74;
    } else if (mode === 'vsgumshoe') {
      c.x = 160 + Math.random() * (W - 320); c.y = TOP + 90 + Math.random() * (BOT - TOP - 150);
    } else if (mode === 'munchkin' || mode === 'venture') {
      c.x = 160 + Math.random() * (W - 320); c.y = TOP + 90 + Math.random() * (BOT - TOP - 150);
    } else if (mode === 'assault' || mode === 'assaultplus') {
      c.x = 160 + Math.random() * (W - 320); c.y = TOP + 110 + Math.random() * (BOT - TOP - 210);
    } else if (mode === 'lander') {
      c.x = 80 + Math.random() * (W - 160); c.y = this.landerGround(c.x) - 22;
    } else if (mode === 'scramble') {
      c.x = W + 20; c.y = this.scrambleFloor(p) - 30 - Math.random() * 120;
    } else if (mode === 'sectionz') {
      c.x = W + 20; c.y = lerp(this.corridorCeil(p) + 40, this.corridorFloor(p) - 40, Math.random());
    } else if (mode === 'vanguard') {
      c.x = lerp(this.wallL(p) + 30, this.wallR(p) - 30, Math.random()); c.y = TOP - 10;
    } else if (mode === 'moonpatrol' || mode === 'minecart') {
      // Two readable beats: a line that hugs the contour (collectable while
      // driving) and an arc over the rocks that asks for a jump.
      c.value = 1.25;
      if (Math.random() < 0.38) {
        const bx = W + 20;
        const hovers = [62, 94, 62];
        for (let i = 0; i < 3; i++) {
          this.coins.push({ t: 0, spin: 1, side: i % 2 ? 'b' : 'a', x: bx + i * 36, y: this.moonGroundAt(bx) - hovers[i], hover: hovers[i], value: 1.25 });
        }
        return;
      }
      c.x = W + 20; c.hover = 14 + Math.random() * 8; c.y = this.moonGroundAt(c.x) - c.hover;
      this.coins.push(c);
      return;
    } else if (mode === 'gyruss') {
      // A short arc on the player's own orbit, ahead in the direction of
      // travel. A six-second pass can now sweep three claims instead of one.
      const base = (this.ship?.angle ?? 0) - Math.PI / 2 + 0.48;
      for (let i = 0; i < 3; i++) {
        const a = base + i * 0.23;
        this.coins.push({ t: 0, spin: 1, side: i % 2 ? 'b' : 'a', x: 640 + Math.cos(a) * 305, y: 350 + Math.sin(a) * 305, a, value: 1.5 });
      }
      return;
    } else if (mode === 'breach') {
      c.x = 120 + Math.random() * (W - 240); c.y = this.hullFloor(c.x) - 36;
    } else if (mode === 'facility') {
      c.x = 160 + Math.random() * (W - 320); c.y = this.planY(c.x);
    } else if (mode === 'loop') {
      c.x = 160 + Math.random() * (W - 320); c.y = this.loopY(c.x);
    } else if (mode === 'containment') {
      c.x = 160 + Math.random() * (W - 320); c.y = this.coreY(c.x) - 24;
    } else if (mode === 'dogfight' || mode === 'gravitywell') {
      c.x = 200 + Math.random() * 880; c.y = TOP + 90 + Math.random() * (BOT - TOP - 180);
    } else if (mode === 'armor') {
      c.x = 160 + Math.random() * (W - 320); c.y = this.armorY() - 26;
    } else if (mode === 'seapatrol') {
      c.x = 160 + Math.random() * (W - 320); c.y = this.seaY(c.x) - 22;
    } else if (ROAD_MODES.has(mode)) {
      // On the car's own line, not on the reflected road coordinate.
      c.x = this.roadX(520) + (Math.random() - 0.5) * 150; c.y = 520; c.value = 1.3;
    } else if (mode === 'intruder' || mode === 'aftermath') {
      // The room grammars do not have a ridge. Their money sits in the open
      // floor plan, clear of the wall bands.
      c.x = 170 + Math.random() * (W - 340); c.y = TOP + 100 + Math.random() * (BOT - TOP - 200);
    } else if (mode === 'vault') {
      c.x = 160 + Math.random() * (W - 320); c.y = TOP + 100 + Math.random() * (BOT - TOP - 200);
    } else if (mode === 'tower' || mode === 'keep') {
      c.x = 150 + Math.random() * (W - 300); c.y = this.towerFloors[Math.floor(Math.random() * 3)] - 40;
    } else if (mode === 'island') {
      // Two readable beats: fruit on the sand that a run collects, and fruit
      // in the jump arc that asks for the one vertical move the beach allows.
      const gx = 160 + Math.random() * (W - 320);
      c.hover = Math.random() < 0.55 ? 20 + Math.random() * 8 : 88 + Math.random() * 10;
      c.x = gx; c.y = this.islandGround(gx) - c.hover;
      if (c.hover > 50) c.value = 1.4;
    } else if (mode === 'hive') {
      // Two beats in the chamber the pilot is in: money on the plate, and money
      // in the jump arc above it. Both are reachable from that floor.
      const room = Math.max(0, Math.min(3, this.hiveRoom));
      const fy = room < 3 ? this.hiveFloors[room] : BOT - 20;
      c.x = 160 + Math.random() * (W - 320);
      c.y = Math.random() < 0.35 ? fy - 82 : fy - 24;
    } else if (mode === 'zaxxon' || mode === 'viewpoint') {
      c.x = 200 + Math.random() * 880;
      c.y = clamp(this.ridgeAt(c.x) - 30, 250, 400);
    } else {
      c.x = 200 + Math.random() * 880; c.y = this.ridgeAt(c.x) - 30;
    }
    this.coins.push(c);
  }

  updateEnemies(dt) {
    const s = this.ship;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.t += dt;
      if (NEW_MODES.has(this.stage.mode) && this.updateModeEnemy(e, i, dt)) continue;
      if (this.stage.mode === 'moonpatrol' || this.stage.mode === 'minecart') {
        e.x += e.vx * dt;
        if (e.type === 'moonrock') e.y = this.moonGroundAt(e.x) - e.r * 0.35;
        else e.y = (e.baseY || 260) + Math.sin(e.t * 2) * 10;
        if (e.x < -50) { this.enemies.splice(i, 1); continue; }
        if (e.type === 'ufo' && Math.random() < 0.006) this.enemyShot(e);
      } else if (this.stage.mode === 'gyruss') {
        e.rad += (60 + e.spiral * 40) * dt;
        e.a += 0.9 * dt;
        e.x = e.cx + Math.cos(e.a) * e.rad;
        e.y = e.cy + Math.sin(e.a) * e.rad;
        if (e.rad >= this.ringR(this.ringP(e.a)) - 4) {
          this.revalue();
          this.enemies.splice(i, 1);
          continue;
        }
      } else {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        // Hazards drift with the tape.
        if (this.stage.mode === 'scramble' || this.stage.mode === 'sectionz') {
          e.y += Math.sin(e.t * 2) * 18 * dt;
          if (e.x < -40) { this.enemies.splice(i, 1); continue; }
          if (Math.random() < 0.004) this.enemyShot(e);
        } else if (this.stage.mode === 'vanguard') {
          if (e.y > BOT + 30) { this.enemies.splice(i, 1); continue; }
          if (Math.random() < 0.009) this.enemyShot(e);
        } else if (this.stage.mode === 'zaxxon' || this.stage.mode === 'viewpoint') {
          e.x += e.vx * dt * 0.4;
          if (e.x < 120) { this.enemies.splice(i, 1); continue; }
        } else {
          e.y += Math.sin(e.t) * 12 * dt;
          // A lander leg is a physics exam already. Hazards throw bolts about a
          // third as often, so the pad stays the problem and not the crossfire.
          if (Math.random() < 0.0008) this.enemyShot(e);
        }
      }
      applyVariantMotion(e, dt, s);
      // Options screen the lead. A ram breaks the option and the hazard, not
      // the player's hull; that is the whole point of paying the premium.
      const screen = this.escorts.find((x) => Math.hypot(x.x - e.x, x.y - e.y) < e.r + 13);
      if (screen) {
        this.destroyEscort(screen);
        this.enemies.splice(i, 1);
        this.run.stats.kills++;
        continue;
      }
      if (Math.hypot(e.x - s.x, e.y - s.y) < e.r + 14) {
        this.damage(e.dmg, 'ram');
        this.enemies.splice(i, 1); this.run.stats.kills++;
        continue;
      }
    }
  }

  enemyShot(e) {
    if (this.anomalyActive('reverse_repo')) return;
    const s = this.ship;
    const dx = s.x - e.x, dy = s.y - e.y;
    let aim = Math.atan2(dy, dx);
    // Forward Guidance: the projection is believed for the first ten seconds
    // of the session, and the first ten seconds are a genuinely easier fight.
    if (this.m.guidance && this.t < 10) aim += (Math.random() - 0.5) * 0.45;
    // Half lethality on the lander legs: the ship is fighting gravity, not a
    // bullet-hell. Everywhere else the bolt keeps its 7.
    const dmg = this.stage.mode === 'lander' ? 3.5 : this.stage.mode === 'moonpatrol' ? 5 : 7;
    const tax = e.quirk === 'state' ? 0.35 * this.karmaWild : 0;
    this.eBullets.push({ x: e.x, y: e.y, vx: Math.cos(aim) * 160, vy: Math.sin(aim) * 160, r: 3, life: 4, dmg, tax });
  }

  markRare(e) {
    // A rare variant: one in forty-five spawns. Gold, tougher, and worth a
    // secret as well as points. The player who never sees one is not owed it.
    if (!e.rare && Math.random() < 0.022) {
      e.rare = true;
      e.color = '#ffd27a';
      e.hp = (e.hp || 1) * 2;
      e.r = (e.r || 13) + 3;
      e.value = 8;
    }
    return e;
  }

  splashDamage(b, source) {
    for (const other of [...this.enemies]) {
      if (other === source) continue;
      if (Math.hypot(other.x - b.x, other.y - b.y) < 68) {
        other.hp -= b.dmg * 0.5;
        this.burst(other.x, other.y, COL.pink, 4);
        if (other.hp <= 0) this.killEnemy(other, b.school);
      }
    }
  }

  killEnemy(e, source) {
    const idx = this.enemies.indexOf(e);
    const trophy = this.isTrophyTarget(e);
    if (e.rare) {
      this.recordSecret(`rare:${this.stage.id}`);
      this.rareKills = (this.rareKills || 0) + 1;
      const rarePts = Math.round(500 * (1 + (this.karma?.bonus || 0)));
      this.run.score += rarePts;
      this.grantWarpPortal('RARE COUNTERPART');
    }
    if (idx > -1) this.enemies.splice(idx, 1);
    // Asteroids rule: a shot note does not vanish, it tears in two. The halves
    // keep flying, smaller and faster, and pay half as much when broken.
    if (e.type === 'note' && (e.sizeIdx ?? 0) < 5 && e.r > 6 && this.enemies.length < 40) this.tearNote(e);
    this.burst(e.x, e.y, e.color, 10);
    G.audio.play('explode');
    this.run.stats.kills++;
    this.legKills++;
    if (this.stage.mode === 'orbitwatch') this.waveKills++;
    this.comboT = 4;
    this.combo += this.karma?.school === 'credit' ? 1.5 : this.karma?.school === 'commons' ? 0.8 : 1;
    const [face, xdr] = COIN[this.stage.baseId] || [1, 2];
    const drop = { x: e.x, y: e.y, t: 0, spin: 1, xdr: xdr * 0.5, face: face * 0.5 };
    this.coins.push(drop);
    if (this.m.splitCoins) this.coins.push({ ...drop, x: e.x + 10 });
    // A rare target is the trophy case. Its destruction is where the strange
    // instruments enter the run; the source is passed so the Moon Patrol sky
    // can tell a tertiary hit from an ordinary one.
    if (trophy) this.trophyKill(e, source);
    if (this.anomalyActive('open_outcry')) {
      this.run.score += Math.round(50 * (1 + this.m.scoreMult));
      this.coins.push({ ...drop, x: e.x - 14, y: e.y + 8, xdr: drop.xdr * 1.5, face: drop.face * 1.5 });
    }
    // A doctrinal kill pays in the school's own currency.
    if (e.quirk === 'market') {
      this.coins.push({ ...drop, x: e.x + 16, y: e.y - 10, xdr: drop.xdr * 1.8 });
    } else if (e.quirk === 'credit') {
      this.burst(e.x, e.y, COL.pink, 18);
      this.run.score += Math.round(35 * (1 + (this.karma?.bonus || 0)));
    } else if (e.quirk === 'state') {
      this.run.xdr += 1;
      this.showToast('AUDIT SETTLED · +1.0 XDR · the book closed itself');
    } else if (e.quirk === 'commons') {
      this.shield = Math.min(this.m.shieldMax + 20, this.shield + 5);
    }
    if (this.m.deathBlast && Math.random() < this.m.deathBlast) {
      for (const other of [...this.enemies]) {
        if (Math.hypot(other.x - e.x, other.y - e.y) < 80) this.killEnemy(other);
      }
    }
    if (this.m.reflexivity) this.fireBoost = Math.min(0.5, (this.fireBoost || 0) + 0.05);
    if (this.m.momentum) this.momentumMult = Math.min(1, (this.momentumMult || 0) + 0.05);
  }

  // ── Trophy targets and the rare instrument cabinet ──────────────────────
  /** A target is a trophy when hitting it is the awkward part: tiny, fast,
   *  armoured, crossing the screen, or the rare counterpart. The ordinary
   *  drone is not one, so the cabinet stays a find rather than a fountain. */
  isTrophyTarget(e) {
    if (!e) return false;
    if (e.rare) return true;
    const mode = this.stage.mode;
    if (mode === 'moonpatrol' && e.type === 'ufo') return true;
    if (mode === 'containment' && e.kind === 'particle') return true;
    if (mode === 'loop' && e.kind === 'quanta') return true;
    if (mode === 'icarus' && e.kind === 'harpy') return true;
    if (mode === 'seapatrol' && e.kind === 'plane') return true;
    if (mode === 'dogfight' && e.kind === 'fighter') return true;
    if ((mode === 'assault' || mode === 'assaultplus') && e.kind === 'tank') return true;
    if ((mode === 'rushn' || mode === 'orbitwatch') && e.kind === 'raider') return true;
    if (mode === 'vsgumshoe' && e.kind === 'enforcer') return true;
    if (mode === 'rotorwing' && e.kind === 'chopper') return true;
    if (mode === 'gyruss' && (e.hp || 1) >= 2) return true;
    if ((mode === 'zaxxon' || mode === 'viewpoint') && (e.r || 13) <= 12) return true;
    // The universal cases: a tiny body or a genuinely fast one is hard to hit
    // in any grammar, and both read as a trophy in the field.
    if ((e.r || 13) <= 9) return true;
    return Math.hypot(e.vx || 0, e.vy || 0) > 235;
  }

  trophyKill(e, source) {
    this.trophyKills++;
    const sky = this.stage.mode === 'moonpatrol' && e.type === 'ufo' && source === 'c';
    const pts = Math.round((sky ? 900 : 260) * (1 + this.m.scoreMult) * (1 + (this.karma?.bonus || 0)));
    const xdr = sky ? 8 : 3;
    this.run.score += pts;
    this.run.xdr += xdr;
    const label = sky ? 'SKY CLAIM · TERTIARY HIT' : 'TROPHY CLAIM';
    const target = String(e.kind || e.type || 'TARGET').toUpperCase();
    this.showBanner(label,
      `${target} · +${pts} PTS · +${xdr} XDR · a rare instrument falls out of the wreck.`,
      sky ? COL.pink : COL.amber, true);
    this.chyronPush(`${label} · ${target} · the audit finds an instrument that was not on the manifest.`);
    this.burst(e.x, e.y, sky ? COL.pink : COL.amber, sky ? 38 : 20);
    this.shake = Math.max(this.shake || 0, sky ? 11 : 6);
    this.fireBoost = Math.min(0.5, (this.fireBoost || 0) + (sky ? 0.18 : 0.08));
    this.dropAnomaly(e.x, e.y, sky);
    G.audio.play('clear');
  }

  /** The cabinet is shuffled by the run, not by the leg: the first cycle is
   *  fourteen distinct instruments, then it reshuffles. A run therefore sees
   *  the whole strange range before it sees a repeat. */
  nextAnomalySpec() {
    if (!this.run.anomalySeen) this.run.anomalySeen = [];
    let pool = ANOMALIES.filter((s) => !this.run.anomalySeen.includes(s.id));
    if (!pool.length) { this.run.anomalySeen = []; pool = ANOMALIES.slice(); }
    const spec = pool[Math.floor(Math.random() * pool.length)];
    this.run.anomalySeen.push(spec.id);
    return spec;
  }

  dropAnomaly(x, y, sky = false) {
    const spec = this.nextAnomalySpec();
    if (!spec) return null;
    const c = { kind: 'anomaly', spec, x, y, t: 0, spin: 1, sky };
    this.coins.push(c);
    this.anomalyDrops++;
    this.showToast(`RARE INSTRUMENT · ${spec.tag} · ${sky ? 'A SKY CLAIM DROPS IT' : 'FLY IT DOWN'}`);
    this.burst(x, y, spec.color, sky ? 26 : 12);
    return c;
  }

  anomalyActive(id) {
    return !!this.anomaly && this.anomaly.spec.id === id && this.anomaly.t > 0;
  }

  collectAnomaly(c) {
    this.activateAnomaly(c.spec);
    this.run.score += 120;
    this.run.xdr += 1;
    this.burst(c.x, c.y, c.spec.color, 24);
    G.audio.play('law');
  }

  activateAnomaly(spec) {
    if (!spec) return;
    if (this.anomaly) {
      this.showToast(`${this.anomaly.spec.tag} CLOSES · ${spec.tag} TAKES THE TAPE`);
      this.anomaly = null;
    }
    this.showBanner(`RARE INSTRUMENT · ${spec.tag}`, `${spec.name}. ${spec.text}`, spec.color, true);
    this.chyronPush(`RARE INSTRUMENT · ${spec.tag} · ${spec.text}`);
    this.shake = Math.max(this.shake || 0, 7);
    if (spec.id === 'margin_call') {
      let n = 0;
      for (const e of [...this.enemies]) {
        const i = this.enemies.indexOf(e);
        if (i < 0) continue;
        this.enemies.splice(i, 1);
        this.burst(e.x, e.y, spec.color, 16);
        this.run.score += Math.round(70 * (1 + this.m.scoreMult));
        this.run.stats.kills++; this.legKills++; n++;
      }
      this.showToast(`FORCED LIQUIDATION · ${n} HAZARD${n === 1 ? '' : 'S'} CLEARED`);
      this.shake = Math.max(this.shake, 12);
    } else if (spec.id === 'reverse_repo') {
      let n = 0;
      for (const b of this.eBullets) {
        this.coins.push({ x: b.x, y: b.y, t: 0, spin: 1, xdr: 1, face: 0.5 });
        n++;
      }
      this.eBullets.length = 0;
      this.showToast(`REPURCHASED · ${n} HOSTILE SHOT${n === 1 ? '' : 'S'} TURNED INTO COIN`);
    } else if (spec.id === 'too_big') {
      this.shield = Math.min(this.m.shieldMax + 80, this.shield + 80);
      this.hull = Math.min(this.maxHull, this.hull + 30);
    } else if (spec.id === 'backdated_tape') {
      this.progress = Math.max(0.01, this.progress - 0.1);
      this.showToast('RESTATEMENT · CHART −10% · THE LANDING WINDOW OPENS');
    }
    if (spec.dur > 0) this.anomaly = { spec, t: spec.dur };
    G.audio.play(spec.dur > 0 ? 'law' : 'clear');
  }

  updateAnomaly(dt) {
    const a = this.anomaly;
    if (!a) return;
    if (a.spec.id === 'dividend') {
      this.run.score += 24 * dt * (1 + this.m.scoreMult + (this.karma?.bonus || 0));
      this.run.xdr += 0.5 * dt;
      a.tick = (a.tick || 0) + dt;
      if (a.tick >= 2) { a.tick = 0; this.showToast(`DIVIDEND YIELD · ${Math.ceil(a.t)}s LEFT · the position is paying`); }
    }
    a.t -= dt;
    if (a.t <= 0) {
      this.showToast(`${a.spec.tag} CLOSES · the window shuts`);
      this.anomaly = null;
    }
  }

  /** One hook at the end of every volley, so both the default gun and the
   *  three ladders share the anomaly rules. The shots are already in the
   *  array; this only changes what they do and adds the strange escorts. */
  anomalyAfterVolley(shotStart, mode, dmg) {
    if (!this.anomaly) return;
    if (this.anomalyActive('short_squeeze')) {
      for (let i = shotStart; i < this.bullets.length; i++) {
        const b = this.bullets[i];
        b.dmg *= 2.5;
        b.pierce = Math.max(b.pierce || 0, 2);
      }
    }
    if (this.anomalyActive('ghost_ledger')) {
      const echoes = [];
      for (let i = shotStart; i < this.bullets.length; i++) {
        const b = this.bullets[i];
        if (b._echo) continue;
        echoes.push({ ...b, x: b.x - b.vx * 0.012, y: b.y - b.vy * 0.012,
          vx: -b.vx * 0.62, vy: -b.vy * 0.62, life: Math.min(b.life, 1.1),
          dmg: b.dmg * 0.55, _echo: true, color: COL.pink });
      }
      this.bullets.push(...echoes);
    }
    if (this.anomalyActive('phantom_syndicate')) {
      const aim = this.aimFor(mode);
      for (const side of [-1, 1]) {
        const a = aim + side * 0.035;
        this.bullets.push({ x: this.ship.x + side * 46, y: this.ship.y + 6,
          vx: Math.cos(a) * 600, vy: Math.sin(a) * 600, r: 2.4, life: 1.4,
          dmg: 1.15 * this.m.damage, color: COL.violet, phantom: true });
      }
    }
  }

  drawTrophyMark(g, e) {
    const r = (e.r || 13) + 8;
    const t = this.t || 0;
    g.lineStyle(1.2, COL.pink, 0.8);
    g.strokeCircle(e.x, e.y, r);
    const a = t * 2.1;
    const d = 5;
    g.lineStyle(1.7, COL.pink, 0.95);
    g.beginPath();
    g.moveTo(e.x, e.y - r - d);
    g.lineTo(e.x + d, e.y - r);
    g.lineTo(e.x, e.y - r + d);
    g.lineTo(e.x - d, e.y - r);
    g.closePath(); g.strokePath();
    g.lineStyle(1, COL.amber, 0.55);
    g.lineBetween(e.x + Math.cos(a) * (r + 3), e.y + Math.sin(a) * (r + 3),
      e.x + Math.cos(a) * (r + 9), e.y + Math.sin(a) * (r + 9));
  }

  drawAnomalyGlyph(g, c) {
    const spec = c.spec || ANOMALIES[0];
    const t = c.t || 0;
    const r = 15 + Math.sin(t * 3.2) * 2.5;
    g.fillStyle(spec.color, 0.09); g.fillCircle(c.x, c.y, r + 8);
    g.lineStyle(2, spec.color, 0.95); g.strokeCircle(c.x, c.y, r);
    const a = t * 1.3;
    g.lineStyle(1.4, COL.paper, 0.9);
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = a + (i / 6) * TAU;
      const px = c.x + Math.cos(ang) * (r - 4), py = c.y + Math.sin(ang) * (r - 4);
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath(); g.strokePath();
    g.lineStyle(1, spec.color, 0.8);
    g.strokeCircle(c.x, c.y, r + 6);
    // A small ledger tick: the instrument is on the manifest, not scenery.
    g.lineBetween(c.x - 5, c.y + r + 8, c.x + 5, c.y + r + 8);
  }

  tearNote(e) {
    const bills = billsFor(this.stage.baseId);
    const idx = Math.min((e.sizeIdx ?? 0) + 1, 5);
    const label = bills[Math.min(idx, bills.length - 1)];
    for (const sgn of [-1, 1]) {
      this.enemies.push({
        type: 'note', sizeIdx: idx, label, hp: 1, r: Math.max(7, e.r * 0.8),
        x: e.x + sgn * e.r * 0.32, y: e.y + sgn * e.r * 0.12,
        vx: (e.vx || 0) + sgn * 70, vy: (e.vy || 0) - 30,
        t: Math.random() * 6.28, color: e.color, dmg: Math.max(2, e.dmg * 0.45),
        value: 0, angle: e.angle,
        a: (e.a || 0) + sgn * 0.05, rad: e.rad, cx: e.cx, cy: e.cy, spiral: e.spiral,
      });
    }
  }

  revalue() {
    // A note reached the centre in Paris: the whole ring revalues.
    this.damage(18, 'revalue');
    this.run.xdr *= 0.94;
    this.showBanner('THE RING REVALUES', 'A note reached the centre. Every claim on it was repriced at once.', COL.red);
    G.audio.play('alarm');
  }

  // ── Coins ───────────────────────────────────────────────────────────────
  updateCoins(dt) {
    const s = this.ship;
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i];
      c.t += dt;
      c.spin = 0.35 + Math.abs(Math.cos(c.t * 3));
      if (c.kind === 'curio') c.y += Math.sin(c.t * 1.4) * 9 * dt;
      if (this.stage.mode === 'scramble') c.x -= 150 * dt;
      if (this.stage.mode === 'sectionz') c.x -= 160 * dt;
      if (this.stage.mode === 'moonpatrol' || this.stage.mode === 'minecart') {
        c.x -= 145 * dt;
        // Follow the contour under the coin. A pickup frozen at the tape's
        // right edge is scenery the moment the ground moves.
        if (c.hover != null) c.y = this.moonGroundAt(c.x) - c.hover;
      }
      // A rare instrument hangs where its target broke: it bobs, drifts a
      // little, and never rides a grammar's conveyor.
      if (c.kind === 'anomaly') {
        c.y += Math.sin(c.t * 2.4) * 9 * dt;
      }
      // The island's contour shifts under the fruit as the tape advances; a
      // coconut left at its spawn height ends up buried or out of reach.
      if (this.stage.mode === 'island' && c.hover != null) c.y = this.islandGround(c.x) - c.hover;
      if (this.stage.mode === 'vanguard') c.y += 130 * dt;
      if (this.stage.mode === 'zaxxon' || this.stage.mode === 'viewpoint') c.x -= 30 * dt;
      if (this.stage.mode === 'gyruss') {
        const dx = c.x - 640, dy = c.y - 350;
        const a = Math.atan2(dy, dx) + 0.2 * dt;
        const r = Math.hypot(dx, dy);
        c.x = 640 + Math.cos(a) * r; c.y = 350 + Math.sin(a) * r;
      }
      // Magnet.
      const dx = s.x - c.x, dy = s.y - c.y;
      const dist = Math.hypot(dx, dy);
      const pull = this.anomalyActive('event_horizon') ? 2400 : this.m.magnet;
      if (dist < pull) {
        const speed = this.anomalyActive('event_horizon') ? 760 : 240;
        c.x += (dx / dist) * speed * dt;
        c.y += (dy / dist) * speed * dt;
      }
      if (dist < 26) {
        this.collect(c);
        if (c.img) c.img.destroy();
        this.coins.splice(i, 1);
        continue;
      }
      if (c.x < -40 || c.y > BOT + 40 || c.y < TOP - 40) {
        if (c.img) c.img.destroy();
        this.coins.splice(i, 1);
      }
    }
  }

  collect(c) {
    if (c.kind === 'escort') { this.grantEscort(c); return; }
    if (c.kind === 'anomaly') { this.collectAnomaly(c); return; }
    if (c.kind === 'core') {
      const kind = c.weapon || 'z';
      if (!this.run.weapons) this.run.weapons = { z: 1, x: 1, c: 1 };
      const before = this.run.weapons[kind] || 1;
      this.run.weapons[kind] = Math.min(4, before + 1);
      const spec = WEAPONS[kind];
      this.run.score += 80; this.run.xdr += 2;
      this.showToast(`${spec.name} ${this.run.weapons[kind]}/4 · ${spec.levels[this.run.weapons[kind] - 1]} · +80 PTS`);
      if (this.run.weapons[kind] > before) this.showBanner('THE INSTRUMENT CHANGES', `${spec.name}: ${spec.levels[this.run.weapons[kind] - 1]}.`, COL.amber);
      this.burst(c.x, c.y, spec.color, 12);
      G.audio.play('card');
      return;
    }
          if (c.kind === 'item') { this.applyCommerce(c); return; }
      if (c.kind === 'curio') { this.collectCurio(c); return; }
      if (c.kind === 'thesis') { this.collectThesis(c); return; }
      const [face, baseXdr] = COIN[this.stage.baseId] || [1, 2];
    if (this.stage.mode === 'island') this.stamina = Math.min(100, this.stamina + 16);
    // Ballast: the lander is carrying its takings. More mass means a slower
    // chart, which is the difference between a last pad that is reachable and
    // one the go-around can never quite serve. The cap is deliberate: the
    // pilot still has to fly the approach.
    if (this.stage.mode === 'lander') {
      this.landerBallast = Math.min(0.45, (this.landerBallast || 0) + 0.02);
      if (this.legCoins % 4 === 0) this.showToast(`BALLAST · CHART −${Math.round(this.landerBallast * 100)}% · the descent stage carries the money`);
    }
    let nominal = (c.face || face) * (c.value || 1) * (this.m.arbitrage && c.t > 3 ? 1.6 : 1);
    if (this.anomalyActive('arbitrage')) nominal *= 2;
    // Munger's incentive and the tariff wedge are price effects, so they move
    // the nominal before it is banked, not the score after the fact.
    if (this.m.incentive) nominal *= 1.2;
    if (this.m.edgePenalty && (c.x < W / 3 || c.x > (W * 2) / 3)) nominal *= this.m.edgePenalty;
    const before = this.run.xdr;
    const beforePts = this.run.score;
    bankNominal(this.run, nominal, baseXdr / face, this.m);
    const gained = this.run.xdr - before;
    // Contrarian, the fiscal multiplier and Shiller's bubble premium are all
    // conditional score multipliers; they are applied here so they can read
    // the live hull, book and volatility rather than a static card value.
    let bonus = 0;
    if (this.m.contrarian && this.hull < this.maxHull * 0.3) bonus += 0.5;
    if (this.m.multiplier) bonus += Math.min(0.3, this.run.xdr * this.m.multiplier);
    if (this.m.narrative && this.stage.volatility > 1.7) bonus += 0.35;
    // Long Volatility pays for speed itself: at double the tape's base rate
    // the pickup is worth twice as much. The rider must be uncomfortable.
    if (this.m.volScore) bonus += Math.max(0, (this.rateNow || 1) - 1) * this.m.volScore;
    if (bonus) this.run.score += gained * bonus;
    const pts = this.run.score - beforePts;
    // Theory Karma's dividend is paid on the money itself, so the HUD's
    // "+N% PTS" is a real number and not an alignment badge.
    const karmaPts = Math.round(pts * (this.karma?.bonus || 0));
    // A live chain pays too. Credit is paid the most per link and loses the
    // chain fastest; the other schools are gentler in both directions.
    const chain = 1 + Math.min(0.6, this.combo * (this.karma?.school === 'credit' ? 0.02 : 0.012));
    const chainPts = Math.round(pts * (chain - 1));
    if (karmaPts > 0) this.run.score += karmaPts;
    if (chainPts > 0) this.run.score += chainPts;
    const chainNow = Math.floor(this.combo / 10);
    if (chainNow > this.chainMilestone) {
      this.chainMilestone = chainNow;
      const school = this.karma?.school;
      const reward = school === 'credit' ? 2 : 1;
      this.run.xdr += reward;
      if (school === 'commons') this.shield = Math.min(this.m.shieldMax, this.shield + 6);
      if (school === 'market') this.run.score += 40;
      if (school === 'state') this.run.score += 25;
      this.showToast(`CHAIN ${chainNow * 10} · +${reward} XDR · ${school ? SCHOOLS[school].short : 'ECLECTIC'} CARRIES THE STREAK`);
      this.burst(this.ship.x, this.ship.y, this.karma?.color || COL.amber, 10);
    }
    this.legCoins++;
    this.comboT = 4;
    this.combo += 0.2 * (this.karma?.school === 'credit' ? 1.5 : 1);
    this.run.stats.pickups++;
    const paid = Math.round(pts + karmaPts + chainPts);
    const chainTag = chainPts > 0 ? ` · CHAIN +${chainPts}` : '';
    this.showToast(`+${nominal >= 1e6 ? nominal.toExponential(2) : nominal.toFixed(2)} ${stageCurrency(this.stage).symbol} · ${gained.toFixed(2)} XDR · +${paid} PTS${chainTag}`);
    G.audio.play('coin');
    this.burst(c.x, c.y, COL.amber, 5);
  }

  /** A rare law artifact: points, XDR, and the rule printed in its own words. */
  collectCurio(c) {
    const spec = c.spec;
    if (!spec) return;
    const heat = this.curioHeat || 0;
    const pts = Math.round(spec.value * (1 + heat) * (1 + (this.karma?.bonus || 0)));
    const xdr = Math.min(18, spec.xdr + Math.round(heat * 3));
    this.run.score += pts;
    this.run.xdr += xdr;
    this.run.stats.curios = (this.run.stats.curios || 0) + 1;
    if (!this.run.curios) this.run.curios = [];
    if (!this.run.curios.includes(spec.id)) this.run.curios.push(spec.id);
    if (this.run.npc) this.run.npc.portfolio += 4;
    this.showBanner(`LEX MERCATORIA · ${spec.name}`,
      `${spec.law.date} · ${spec.law.jurisdiction}. ${spec.law.rule} ${spec.law.corollary}`,
      COL.amber, true);
    this.showToast(`CURIO · +${pts} PTS · +${xdr} XDR · ${spec.law.citation}`);
    this.chyronPush(`${spec.law.date} · ${spec.law.jurisdiction} · ${spec.law.rule}`);
    this.burst(c.x, c.y, COL.amber, 30);
    G.audio.play('law');
  }

  /** The counter-thesis pamphlet: a record, not a respec. */
  collectThesis(c) {
    const th = c.thesis;
    if (!th) return;
    this.run.karmaThesis = th.school;
    this.thesisLive = false;
    this.recordSecret(`thesis:${th.school}`);
    const pts = Math.round(800 * (1 + (this.karma?.bonus || 0)));
    this.run.score += pts;
    this.run.xdr += 5;
    this.showBanner(`THE OTHER HAND · ${SCHOOLS[th.school].name}`,
      `${th.rule} ${th.corollary} The draft is unchanged; the argument is on the record.`, th.color, true);
    this.showToast(`COUNTER-THESIS · +${pts} PTS · +5 XDR · ${SCHOOLS[th.school].short} IS ON THE RECORD`);
    this.chyronPush(`THE OTHER HAND · ${SCHOOLS[th.school].name} · ${th.rule}`);
    this.burst(c.x, c.y, th.color, 28);
    G.audio.play('law');
  }

  // ── The Llama Run (an original vector menagerie) ───────────────────────
  /**
   * Once, late, when a doctrine has fully settled: a herd of vector llamas and
   * camels crosses the tape with rainbow echoes. It is a friendly event, not a
   * hazard: touching a member pays, and the herd does not shoot back.
   *
   * This is the game's homage to the woolly vector menageries of the 1980s —
   * original polygons, no borrowed sprites.
   */
  startLlamaRun() {
    this.llamaDone = true;
    this.run.llamaDone = true;
    const fromLeft = Math.random() < 0.5;
    const dir = fromLeft ? 1 : -1;
    const herd = Array.from({ length: 7 }, (_, i) => ({
      i, kind: i % 3 === 0 ? 'camel' : 'llama',
      x: (fromLeft ? -80 : W + 80) - dir * i * 105,
      y: 190 + (i % 4) * 62,
      facing: dir, vx: dir * (190 + (i % 3) * 28),
      t: i * 0.7, scale: 1 + (i % 2) * 0.18,
      color: [COL.paper, COL.amber, COL.pink, COL.teal][i % 4], taken: false,
    }));
    this.llamaRun = { t: 0, herd, pops: [] };
    this.showBanner('THE LLAMA RUN', 'A vector menagerie crosses the tape. It is not a hazard. Touch the animals; the wool is collateral.', COL.pink);
    this.chyronPush('THE LLAMA RUN · a herd of long-necked quadrupeds is quoted at par.');
    G.audio.play('clear');
  }

  updateLlama(dt) {
    if (!this.llamaRun && !this.llamaDone && this.karma?.tier === 3 &&
        (this.run.cleared?.length || 0) >= 5 && this.progress > 0.4 && !this.dead) {
      this.startLlamaRun();
    }
    if (!this.llamaRun) return;
    const run = this.llamaRun;
    run.t += dt;
    for (let i = run.herd.length - 1; i >= 0; i--) {
      const a = run.herd[i];
      if (a.taken) { run.herd.splice(i, 1); continue; }
      a.x += a.vx * dt;
      a.t += dt;
      if (a.x < -160 || a.x > W + 160) { run.herd.splice(i, 1); continue; }
      if (Math.hypot(a.x - this.ship.x, a.y - this.ship.y) < 32) {
        a.taken = true;
        const pts = Math.round(220 * (1 + (this.karma?.bonus || 0)));
        this.run.score += pts;
        this.run.xdr += 1;
        run.pops.push({ x: a.x, y: a.y, age: 0, color: a.color });
        this.burst(a.x, a.y, a.color, 10);
        this.showToast(`LLAMA · +${pts} PTS · +1 XDR · the wool is collateral`);
        G.audio.play('coin');
      }
    }
    for (let i = run.pops.length - 1; i >= 0; i--) {
      run.pops[i].age += dt;
      if (run.pops[i].age > 0.6) run.pops.splice(i, 1);
    }
    if (!run.herd.length) {
      this.llamaRun = null;
      this.showToast('THE HERD HAS LEFT THE TAPE · the menagerie was never on the balance sheet');
    }
  }

  /**
   * The tools of the trade, as mechanics.
   *
   * Every effect is instant and visible: an umbrella replaces shield, a ledger
   * banks XDR, an abacus pays points, a wheelbarrow pays a hyperinflation-sized
   * nominal, a stamp voids the nearest threats, a telegraph reveals the next
   * dated shock, a lantern refuels. The object names the concept; the effect is
   * the concept doing its job.
   */
  applyCommerce(c) {
    const item = c.item || {};
    const label = item.name || 'COMMERCE';
    switch (item.effect) {
      case 'shield': {
        const before = this.shield;
        this.shield = Math.min(this.m.shieldMax + 40, this.shield + 40);
        this.run.score += 40;
        this.showToast(`${label} · SHIELD +${Math.round(this.shield - before)} · the risk is carried elsewhere`);
        break;
      }
      case 'xdr': {
        const before = this.run.xdr;
        this.run.xdr += 9;
        this.run.score += 45 * (1 + this.m.scoreMult);
        if (this.run.npc) this.run.npc.portfolio += 4;
        this.showToast(`${label} · +${(this.run.xdr - before).toFixed(1)} XDR · ${item.verb}`);
        break;
      }
      case 'big': {
        const [face, baseXdr] = COIN[this.stage.baseId] || [1, 2];
        const before = this.run.xdr;
        const beforePts = this.run.score;
        bankNominal(this.run, face * 6, (baseXdr / face) * 1.6, this.m);
        this.showToast(`${label} · +${(this.run.xdr - before).toFixed(1)} XDR · +${Math.round(this.run.score - beforePts)} PTS · ${item.verb}`);
        break;
      }
      case 'stamp': {
        let n = 0;
        for (const e of [...this.enemies]) {
          if (Math.hypot(e.x - c.x, e.y - c.y) < 170) { this.killEnemy(e); n++; }
        }
        this.run.score += 30 * n;
        this.showToast(`${label} · ${n} POSITION${n === 1 ? '' : 'S'} VOIDED · ${item.verb}`);
        break;
      }
      case 'reveal': {
        const now = this.tape.dateAt(this.progress);
        const next = this.stageEvents.find((e) => tms(e.date) > now);
        this.run.score += 55;
        this.showToast(`${label} · +55 PTS · ${next ? `${next.date} ${next.headline}` : 'no shock left on the tape'}`);
        if (next) this.chyronPush(`WIRE · ${next.date} · ${next.headline} — priced before you can act on it.`);
        break;
      }
      case 'fuel': {
        this.fuel = Math.min(this.m.fuelMax, this.fuel + 30);
        this.hull = Math.min(this.maxHull, this.hull + 6);
        this.run.score += 25;
        this.showToast(`${label} · FUEL +30 · ${item.verb}`);
        break;
      }
      default: {
        this.run.score += 90 * (1 + this.m.scoreMult);
        this.run.legScoreMult = clamp(this.run.legScoreMult + 0.1, 0.2, 3);
        this.showToast(`${label} · +${Math.round(90 * (1 + this.m.scoreMult))} PTS · LEG ×${this.run.legScoreMult.toFixed(2)}`);
      }
    }
    this.combo += 0.4;
    this.run.stats.pickups++;
    // Every object is collateral for the client, not only the ledgers.
    if (this.run.npc) this.run.npc.portfolio += 3;
    G.audio.play('coin');
    this.burst(c.x, c.y, COL.teal, 7);
  }

  // ── Damage, death, landing ──────────────────────────────────────────────
  /** Arcade extra lives: 2,000, then 5,000, 9,000, 14,000 ... The first is
   *  generous; the interval widens by a thousand points each time. */
  checkExtraLives() {
    const run = this.run;
    if (run.nextLifeAt == null) { run.nextLifeAt = 2000; run.lifeStep = 2000; }
    // The ninth reserve ship is the last one this session ever grants. Once
    // the cap is reached the ladder retires for good, even after a bailout,
    // so the HUD can never advertise a threshold the score has passed.
    if (this.lives >= 9) run.lifeCapReached = true;
    while (!run.lifeCapReached && run.score >= run.nextLifeAt) {
      this.lives++;
      run.lives = (run.lives || 0) + 1;
      const step = run.lifeStep || 2000;
      run.nextLifeAt += step + 1000;
      run.lifeStep = step + 1000;
      if (this.lives >= 9) {
        run.lifeCapReached = true;
        this.showToast('EXTRA LIFE · NINE IN RESERVE · THE LADDER RETIRES FOR THIS RUN');
      } else {
        this.showToast(`EXTRA LIFE · ${this.lives} IN RESERVE · NEXT AT ${run.nextLifeAt.toLocaleString('en-US')}`);
      }
      G.audio.play('card');
    }
  }

  /** The tape's own surface. In the horizontal grammars the floor and the
   *  ceiling are not a soft boundary: contact closes the position. */
  /** A two-sided chart barrier. The line is solid only when the ship actually
   *  crosses it: a scrolling line passing under a stationary ship is not a
   *  death. Used by the grammars whose chart is drawn across the playfield. */
  tapeBarrier(s, lineY, name) {
    const now = s.y - lineY;
    if (s.chartPrev == null) { s.chartPrev = now; s.chartPrevY = s.y; return; }
    const moved = Math.abs(s.y - (s.chartPrevY ?? s.y)) > 0.3;
    if (moved && s.chartPrev !== 0 && Math.sign(now) !== Math.sign(s.chartPrev) && Math.abs(now) < 28) {
      if (this.ship.respawnGrace <= 0) this.terrainKill(name);
    }
    s.chartPrev = now;
    s.chartPrevY = s.y;
  }

  terrainKill(surface) {
    if (this.dead) return;
    // A bailout grants three seconds of RESPAWN grace. Hit i-frames are a
    // separate timer: a shot must not also buy a free ride through the tape.
    if (this.ship.respawnGrace > 0) {
      const floor = this.stage.mode === 'scramble' ? this.scrambleFloor(this.progress) : this.corridorFloor(this.progress);
      const ceil = this.stage.mode === 'scramble' ? this.scrambleCeil(this.progress) : this.corridorCeil(this.progress);
      this.ship.y = clamp(this.ship.y, ceil + 18, floor - 18);
      this.ship.vy = 0;
      return;
    }
    this.hull = 0;
    this.shield = 0;
    this.showBanner('CONTROL SURFACE', `The ${surface} is the tape. In this grammar, contact is not a scrape.`, COL.red);
    this.die();
  }

  damage(amount, source) {
    if (this.ship.invuln > 0 || this.dead) return;
    let dmg = amount * (this.m.damageTaken || 1) * (1 - this.m.armor);
    if (this.anomalyActive('negative_interest')) dmg *= 0.3;
    if (this.m.put > 0 && !this.putUsed) { this.putUsed = true; this.showToast('PROTECTIVE PUT EXERCISED'); return; }
    if (this.m.covenant) this.covenantBroken = true;
    if (this.shield > 0) {
      this.shield -= dmg;
      if (this.shield < 0) {
        dmg = -this.shield; this.shield = 0;
        // Financial Covenant: the multiplier is tested when the shield breaks.
        if (this.m.covenant && !this.m.commit) this.run.legScoreMult = Math.max(0.2, this.run.legScoreMult - 0.2);
      } else dmg = 0;
    }
    if (dmg > 0) {
      this.hull -= dmg;
      this.hull = Math.min(this.hull, this.maxHull);
      // Public Goods Provision halves the client markdown; Ostrom's advisor
      // does the same, and the two do not stack past zero loss.
      if (this.run.npc) this.run.npc.portfolio *= 1 - 0.02 * (1 - Math.min(0.5, this.m.npcShield || 0));
    }
    // Lender of Last Resort and Sen's capability floor: one rescue each, only
    // when the hull is actually in the band the card names.
    if (this.hull > 0 && this.hull < this.maxHull * 0.25 && this.m.lastResort && !this.lastResortUsed) {
      this.lastResortUsed = true;
      this.shield = this.m.shieldMax;
      this.showToast('LENDER OF LAST RESORT · SHIELD REFILLED · the next repair costs double');
    }
    if (this.hull > 0 && this.hull < this.maxHull * 0.2 && this.m.capability && !this.capabilityUsed) {
      this.capabilityUsed = true;
      this.shield = this.m.shieldMax;
      this.showToast('CAPABILITY FLOOR · SHIELD REFILLED · the freedom to recover');
    }
    this.ship.invuln = this.m.phase;
    this.ship.shieldHit = 0.3;
    this.combo = 0; this.momentumMult = 0; this.fireBoost = 0;
    this.shake = 6;
    this.burst(this.ship.x, this.ship.y, COL.red, 6);
    G.audio.play('hit');
    if (this.hull <= 0) this.die();
  }

  crash(x, y) {
    this.burst(x, y, COL.red, 24);
    G.audio.play('crash');
    // The ground is the tape; the tape is a constraint. A hard landing costs
    // a ship, not a hull slice. Hull points still absorb enemy fire.
    this.hull = 0;
    this.shield = 0;
    this.showToast(`HARD LANDING · the tape does not forgive a vertical speed above ${LAND_VY}`);
    this.die();
  }

  padAt(x) {
    if (this.stage.mode !== 'lander') return null;
    const pads = this.stage.pads || [];
    for (let i = this.padIndex; i < pads.length; i++) {
      const px = pads[i] * W;
      if (Math.abs(x - px) < 34) return { index: i, x: px };
    }
    return null;
  }

  land(pad) {
    this.landedPads++;
    this.padIndex = pad.index + 1;
    this.run.stats.landed++;
    const bonus = 14 * (1 + this.m.scoreMult);
    this.run.xdr += bonus;
    this.run.score += bonus;
    // A touchdown is the client's money too, otherwise eight sessions of
    // landing practice could never move a portfolio that resets each session.
    if (this.run.npc) this.run.npc.portfolio += bonus;
    this.fuel = Math.min(this.m.fuelMax, this.fuel + 26);
    this.hull = Math.min(this.maxHull, this.hull + 8);
    G.audio.play('landSuccess');
    this.landHold = 1.15;
    // A landing is a success state, not a quieter crash. The banner and the
    // rising vector +N are deliberately different from HARD LANDING.
    const padY = this.landerGround(pad.x);
    this.landFx.push({ x: pad.x, y: padY - 20, t: 0, bonus: Math.round(bonus) });
    this.showBanner('TOUCHDOWN', `Pad ${this.landedPads} of ${(this.stage.pads || []).length} · +${Math.round(bonus)} PTS · +${bonus.toFixed(1)} XDR · fuel and hull replenished.`, COL.green);
    this.burst(pad.x, padY, COL.green, 10);
    if (!this.stage.pads || this.padIndex >= this.stage.pads.length) this.finishLeg();
  }

  die() {
    if (this.dead) return;
    // Flight school is a sandbox: a crash resets the ship so the lesson can
    // continue, and never spends one of the player's real reserve ships.
    if (this.data_.tutorial && this.tutorial && !this.tutorial.done) {
      const s = this.ship;
      s.x = W / 2; s.y = 230; s.vx = 0; s.vy = 0; s.angle = 0; s.thrust = 0;
      s.respawnGrace = 2; s.invuln = 2;
      this.hull = this.maxHull; this.shield = this.m.shieldMax; this.fuel = 100;
      this.burst(s.x, s.y, COL.teal, 12);
      this.showToast('FLIGHT SCHOOL · SHIP RESET · NO LIFE SPENT');
      return;
    }
    // Hysteresis: every death scars the hull permanently and hardens the
    // multiplier. The scar is on the run, so it survives a Journey save.
    if (this.m.hysteresis) {
      this.run.hullPenalty = Math.min(0.5, (this.run.hullPenalty || 0) + 0.1);
      this.run.hysteresisBonus = Math.min(0.6, (this.run.hysteresisBonus || 0) + 0.15);
      this.maxHull = Math.max(40, this.maxHull * 0.9);
      this.hull = Math.min(this.hull, this.maxHull);
      this.showToast('HYSTERESIS · MAX HULL −10% · LEG MULTIPLIER +0.15');
    }
    if (this.lives > 0) {
      this.lives--;
      if (this.run.lives > 0) this.run.lives--;
      this.hull = this.maxHull * 0.5;
      this.shield = this.m.shieldMax;
      this.fuel = this.m.fuelMax;
      this.ship.invuln = 3;
      this.ship.respawnGrace = 3;
      // Put the replacement ship back in the corridor rather than on the
      // surface that just killed it, or a bailout would be a death loop.
      if (this.stage.mode === 'scramble' || this.stage.mode === 'sectionz') {
        const floor = this.stage.mode === 'scramble' ? this.scrambleFloor(this.progress) : this.corridorFloor(this.progress);
        const ceil = this.stage.mode === 'scramble' ? this.scrambleCeil(this.progress) : this.corridorCeil(this.progress);
        this.ship.x = Math.min(260, W - 160);
        this.ship.y = (floor + ceil) / 2;
        this.ship.vx = 0; this.ship.vy = 0; this.ship.angle = 0;
      } else if (this.stage.mode === 'lander') {
        this.ship.x = W / 2;
        this.ship.y = 140;
        this.ship.vx = 20; this.ship.vy = 0; this.ship.angle = 0;
      } else if (NEW_MODES.has(this.stage.mode)) {
        const m = this.stage.mode;
        // A rover must not respawn in a crater bowl and lose the next ship to
        // the bailout grace expiring. Find a clear stretch first.
        const moonX = m === 'moonpatrol' ? this.moonSafeX() : 300;
        this.ship.x = m === 'gyruss' || m === 'gravitywell' ? 640 : moonX;
        this.ship.y = ROAD_MODES.has(m) || m === 'armor' ? 520
          : m === 'seapatrol' ? this.seaY(300)
          : m === 'moonpatrol' ? this.moonGroundAt(moonX)
          : m === 'breach' ? (this.hullFloor(300) + this.hullCeil(300)) / 2
          : m === 'facility' ? this.planY(300) - 30
          : m === 'tower' ? 466
          : m === 'island' ? this.islandGround(300)
          : 360;
        this.ship.vx = 0; this.ship.vy = 0; this.ship.angle = 0;
      }
      this.showBanner('BAILOUT', `${this.lives} EXTRA ${this.lives === 1 ? 'LIFE' : 'LIVES'} LEFT. The next one is a funeral.`, COL.amber);
      return;
    }
    this.dead = true;
    this.run.stats.deaths++;
    G.audio.play('death');
    this.burst(this.ship.x, this.ship.y, COL.red, 40);
    this.time.delayedCall(900, () => {
      this.finishRun('defeat');
    });
  }

  finishRun(kind) {
    const run = this.run;
    run.hull = Math.max(0, this.hull);
    // Deposit Insurance is the difference between keeping a quarter of the
    // book and keeping half. Without the card, a death is expensive.
    run.score = Math.round(run.score * (kind === 'defeat' ? (this.m.deathPenalty ?? 0.25) : 1));
    G.save.best = Math.max(G.save.best || 0, run.score);
    const entry = {
      initials: 'AAA',
      score: run.score,
      stages: run.cleared.length,
      date: new Date().toISOString().slice(0, 10),
      kind,
    };
    if (!G.save.journey) G.save.journey = makeJourney(run);
    writeSave(G.save);
    this.scene.stop(SCENES.play);
    this.scene.start(SCENES.scores, { entry, run, kind });
  }

  goAround() {
    const pads = this.stage.pads || [];
    const target = pads[this.padIndex] ?? 1;
    // A 0.9 pad sits 952 px from the go-around drop point. Thirty fuel cannot
    // carry the lander that far, let alone brake for the pad, so a player who
    // reached the tape's end on fumes could never finish the session. Refill
    // the tank and rewind far enough for a full approach at every market rate.
    this.goArounds = (this.goArounds || 0) + 1;
    // Each go-around opens a wider window. The old fixed 0.42 rewind could
    // return the lander to the same unreachable last pad forever; the window
    // now grows with the number of attempts, and ballast makes the chart
    // slower still.
    const window = clamp(0.42 + this.goArounds * 0.07, 0.42, 0.68);
    this.progress = Math.max(0.03, target - window);
    this.ship.x = 200;
    this.ship.y = 140;
    this.ship.vx = 20; this.ship.vy = 0; this.ship.angle = 0;
    this.ship.invuln = Math.max(this.ship.invuln, 1.5);
    this.ship.respawnGrace = Math.max(this.ship.respawnGrace || 0, 1.5);
    this.fuel = this.m.fuelMax;
    this.hull = Math.min(this.maxHull, this.hull + 5);
    this.showBanner('GO AROUND', `The runway ended with ${pads.length - this.padIndex} pad${pads.length - this.padIndex === 1 ? '' : 's'} still open. Fuel refilled; the chart window is ${Math.round(window * 100)}% of a leg.`, COL.amber);
  }

  finishLeg() {
    if (this.cleared) return;
    this.cleared = true;
    const run = this.run;
    const stage = this.stage;
    const gain = Math.round(this.run.score - this.legStartScore);
    const parMet = gain >= this.budget.par;
    const parBonus = parMet ? Math.round(this.budget.par * 0.35) : 0;
    const fee = this.budget.fee;
    const bonus = 40 + Math.round(gain * 0.05) + parBonus;
    run.score += bonus;
    // The exchange pays the session fee into the book, not into the void.
    run.xdr += fee;
    run.cleared = [...new Set([...run.cleared, stage.id])];
    // The win condition, recorded on the run itself: all 912 sessions cleared.
    run.won = run.cleared.length >= campaignLength(run);
    run.hull = Math.max(8, Math.round(this.hull));
    // Keynes: demand creates its own supply of score at the close.
    if (this.m.effectiveDemand) run.score += Math.round(run.score * 0.02);
    // Overhang: the suppressed unit appreciates one last time.
    if (this.m.overhang) run.xdr = +(run.xdr * 1.02).toFixed(2);
    const client = run.npc;
    if (client) {
      client.portfolio += fee;
      client.won = client.portfolio >= client.goal;
      client.lost = !client.won;
      if (!run.clientResults) run.clientResults = {};
      run.clientResults[stage.id] = { won: client.won, portfolio: client.portfolio, name: client.name };
      if (client.won) {
        run.xdr += 25;
        run.score += 30;
      }
    }
    G.audio.play('clear');
    clearHeld();
    // One short beat, not a cutscene: the plaque is readable, the next screen
    // arrives, and the tail of the lock covers the first press a player was
    // already making when the leg closed.
    lockInput(1700);
    this.beginStageClear(stage, bonus, parMet, gain, fee, client);
    this.time.delayedCall(800, () => {
      const last = run.cleared.length >= campaignLength(run);
      if (last) {
        this.scene.start(SCENES.ending, { run });
      } else {
        this.scene.start(SCENES.draft, { run });
      }
    });
  }

  /** Build the closing plaque once, in the market's own language and with a
   *  motif drawn from its own palette. The input lock is set by the caller;
   *  this method only owns the type and the vector. */
  beginStageClear(stage, bonus, parMet, gain, fee, client) {
    const entry = STAGE_CLEAR[stage.baseId] || {
      line: 'STAGE {n} CLEAR', sub: 'THE SESSION IS CLOSED', note: stage.locale || 'THE EXCHANGE',
      motif: 'star', color: stage.palette?.[2] || COL.teal,
    };
    const phrase = entry.line.replace('{n}', stage.n);
    const size = Math.min(46, Math.max(23, 720 / Math.max(7, phrase.length)));
    const title = this.add.text(W / 2, 326, phrase, textStyle(size, entry.color, { mono: true, bold: true }))
      .setOrigin(0.5).setDepth(30).setShadow(0, 0, '#000000', 12);
    if (phrase.length > 24) title.setFontSize(Math.max(20, size - 6));
    // A small typographic difference per leg: the era's plaque is not the same
    // font treatment twice, even when two markets share a language.
    title.setAngle(((stage.n % 5) - 2) * 0.32);
    const sub = this.add.text(W / 2, 372, entry.sub, textStyle(12, COL.paper, { mono: true }))
      .setOrigin(0.5).setDepth(30);
    const note = this.add.text(W / 2, 396, entry.note, textStyle(8, COL.dim, { mono: true }))
      .setOrigin(0.5).setDepth(30);
    const stats = this.add.text(W / 2, 424,
      `+${bonus} PTS · PAR ${this.budget.par} ${parMet ? 'MET' : 'MISSED'} (${gain}) · FEE ${fee} XDR` +
      (client ? ` · ${client.name} ${client.won ? 'IS SAVED' : 'MISSED THE FLOOR'}` : ''),
      textStyle(9, client && client.won ? COL.green : COL.amber, { mono: true })).setOrigin(0.5).setDepth(30);
    const english = this.add.text(W / 2, 450,
      `STAGE ${stage.n} CLEAR · ${stage.place} · ${String(stage.to).slice(0, 4)}`,
      textStyle(8, COL.dimmer, { mono: true })).setOrigin(0.5).setDepth(30);
    // The arrival placard, a live banner and a toast all sit at depth 24–30.
    // A closing plaque is modal: retire them rather than letting the last
    // trophy claim bleed through the local line.
    for (const t of [this.intro, this.introSub, this.bannerText, this.bannerSub, this.toast]) {
      if (t) { this.tweens.killTweensOf(t); t.setAlpha(0); }
    }
    this.stageClearGfx = this.add.graphics().setDepth(24);
    this.stageClear = { t: 0, dur: 0.85, entry, stage, bonus, parMet, gain, fee, client,
      title, sub, note, stats, english };
  }

  /** The plaque itself: one band, two era motifs, a row of chart ticks and the
   *  local line. It is drawn on its own high-depth layer so the HUD cannot
   *  bleed through the close of the session. */
  drawStageClear(g) {
    const sc = this.stageClear;
    if (!sc || !this.stageClearGfx) return;
    const lg = this.stageClearGfx;
    lg.clear();
    const a = Math.min(1, sc.t / 0.16) * Math.min(1, Math.max(0, (sc.dur - sc.t) / 0.25));
    if (a <= 0) return;
    const color = sc.entry.color;
    lg.fillStyle(0x05070a, 0.94 * a); lg.fillRect(0, 0, W, H);
    lg.fillStyle(0x081016, 0.99 * a); lg.fillRect(62, 252, W - 124, 222);
    lg.lineStyle(2, color, 0.9 * a); lg.lineBetween(62, 252, W - 62, 252);
    lg.lineStyle(1, color, 0.55 * a); lg.lineBetween(62, 474, W - 62, 474);
    lg.lineStyle(1, color, 0.22 * a); lg.lineBetween(78, 268, W - 78, 268);
    // The local motifs, twice, at opposite ends of the band.
    this.drawClearMotif(lg, sc.entry.motif, 148, 360, color, sc.t, a);
    this.drawClearMotif(lg, sc.entry.motif, W - 148, 360, color, sc.t + 0.35, a);
    // A chart strip: the session is measured out one last time.
    for (let i = 0; i < 23; i++) {
      const x = 260 + (i / 22) * (W - 520);
      const h = 3 + ((i + Math.floor(sc.t * 8)) % 4) * 2;
      lg.lineStyle(1, i % 4 === 0 ? color : COL.dimmer, (i % 4 === 0 ? 0.75 : 0.35) * a);
      lg.lineBetween(x, 458, x, 458 - h);
    }
    for (const t of [sc.title, sc.sub, sc.note, sc.stats, sc.english]) t.setAlpha(a);
    sc.title.setY(326 + Math.sin(sc.t * 1.4) * 1.5);
  }

  drawClearMotif(g, motif, x, y, color, t, a) {
    const s = 1.15;
    g.lineStyle(1.5, color, 0.7 * a);
    if (motif === 'canal') {
      for (let i = -1; i <= 1; i++) {
        g.beginPath(); g.arc(x + i * 20, y + 18, 14, Math.PI, 0); g.strokePath();
        g.lineBetween(x + i * 20 - 14, y + 18, x + i * 20 - 14, y + 38);
        g.lineBetween(x + i * 20 + 14, y + 18, x + i * 20 + 14, y + 38);
      }
      g.lineBetween(x - 44, y + 42, x + 44, y + 42);
      g.lineStyle(1, color, 0.35 * a);
      g.lineBetween(x - 38, y + 50, x + 38, y + 50);
    } else if (motif === 'crown') {
      g.beginPath(); g.moveTo(x - 30, y + 20); g.lineTo(x - 22, y - 22);
      g.lineTo(x - 4, y); g.lineTo(x, y - 26); g.lineTo(x + 4, y);
      g.lineTo(x + 22, y - 22); g.lineTo(x + 30, y + 20); g.closePath(); g.strokePath();
      g.lineBetween(x - 30, y + 28, x + 30, y + 28);
    } else if (motif === 'fleur') {
      g.lineBetween(x, y - 28, x, y + 32);
      g.beginPath(); g.arc(x - 12, y - 4, 16, -0.8, 1.5); g.strokePath();
      g.beginPath(); g.arc(x + 12, y - 4, 16, Math.PI - 1.5, Math.PI + 0.8); g.strokePath();
      g.lineBetween(x - 20, y + 16, x, y + 4); g.lineBetween(x + 20, y + 16, x, y + 4);
      g.lineBetween(x - 16, y + 32, x + 16, y + 32);
    } else if (motif === 'crest') {
      g.beginPath(); g.moveTo(x - 30, y - 28); g.lineTo(x + 30, y - 28);
      g.lineTo(x + 26, y + 16); g.lineTo(x, y + 38); g.lineTo(x - 26, y + 16);
      g.closePath(); g.strokePath();
      g.lineStyle(1, color, 0.4 * a);
      g.lineBetween(x - 30, y - 28, x + 30, y + 38); g.lineBetween(x + 30, y - 28, x - 30, y + 38);
    } else if (motif === 'eagle') {
      g.lineBetween(x, y - 26, x, y + 26);
      g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x - 42, y - 22); g.lineTo(x - 24, y + 4); g.lineTo(x - 38, y + 18); g.strokePath();
      g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 42, y - 22); g.lineTo(x + 24, y + 4); g.lineTo(x + 38, y + 18); g.strokePath();
    } else if (motif === 'ticker') {
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const px = x - 44 + i * 9.8, py = y + Math.sin(i * 1.7 + t * 1.4) * 14;
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.strokePath();
      g.lineStyle(1, color, 0.3 * a); g.strokeRect(x - 48, y - 30, 96, 60);
    } else if (motif === 'bridge') {
      g.beginPath(); g.arc(x, y + 10, 38, Math.PI, 0); g.strokePath();
      g.lineBetween(x - 44, y + 10, x + 44, y + 10);
      g.lineBetween(x - 44, y + 18, x + 44, y + 18);
      g.lineBetween(x - 34, y + 10, x - 34, y + 18); g.lineBetween(x + 34, y + 10, x + 34, y + 18);
    } else if (motif === 'torii') {
      g.lineBetween(x - 34, y - 22, x + 34, y - 22);
      g.lineBetween(x - 26, y - 12, x + 26, y - 12);
      g.lineBetween(x - 24, y - 22, x - 24, y + 34); g.lineBetween(x + 24, y - 22, x + 24, y + 34);
      g.lineBetween(x - 30, y + 26, x + 30, y + 26);
    } else if (motif === 'sun') {
      g.strokeCircle(x, y, 25);
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * TAU + t * 0.15;
        g.lineBetween(x + Math.cos(ang) * 32, y + Math.sin(ang) * 32,
          x + Math.cos(ang) * 43, y + Math.sin(ang) * 43);
      }
    } else if (motif === 'onion') {
      g.beginPath(); g.arc(x, y + 6, 24, Math.PI, 0); g.strokePath();
      g.lineBetween(x - 24, y + 6, x - 24, y + 34); g.lineBetween(x + 24, y + 6, x + 24, y + 34);
      g.lineBetween(x - 30, y + 34, x + 30, y + 34);
      g.lineBetween(x, y - 18, x, y - 38); g.lineBetween(x - 5, y - 30, x + 5, y - 30);
    } else if (motif === 'hash') {
      g.lineBetween(x - 30, y - 12, x + 30, y - 12); g.lineBetween(x - 30, y + 12, x + 30, y + 12);
      g.lineBetween(x - 12, y - 32, x - 20, y + 32); g.lineBetween(x + 12, y - 32, x + 4, y + 32);
      g.lineStyle(1, color, 0.35 * a); g.strokeRect(x - 40, y - 40, 80, 80);
    } else if (motif === 'lm') {
      g.beginPath(); g.moveTo(x - 24, y - 12); g.lineTo(x + 24, y - 12);
      g.lineTo(x + 15, y + 14); g.lineTo(x - 15, y + 14); g.closePath(); g.strokePath();
      g.lineBetween(x - 28, y + 14, x - 42, y + 38); g.lineBetween(x + 28, y + 14, x + 42, y + 38);
      g.lineBetween(x - 20, y + 14, x - 28, y + 38); g.lineBetween(x + 20, y + 14, x + 28, y + 38);
      g.lineBetween(x - 12, y - 12, x, y - 32); g.lineBetween(x, y - 32, x + 10, y - 38);
    } else if (motif === 'arch') {
      for (let i = -1; i <= 1; i++) {
        g.beginPath(); g.arc(x + i * 24, y + 18, 11, Math.PI, 0); g.strokePath();
        g.lineBetween(x + i * 24 - 11, y + 18, x + i * 24 - 11, y + 38);
        g.lineBetween(x + i * 24 + 11, y + 18, x + i * 24 + 11, y + 38);
      }
      g.lineBetween(x - 38, y + 38, x + 38, y + 38);
    } else if (motif === 'lantern') {
      g.lineBetween(x, y - 38, x, y - 24);
      g.strokeRect(x - 14, y - 24, 28, 34);
      g.lineBetween(x - 20, y - 24, x + 20, y - 24); g.lineBetween(x - 20, y + 10, x + 20, y + 10);
      g.lineBetween(x, y + 10, x, y + 26); g.lineBetween(x - 5, y + 26, x + 5, y + 26);
    } else if (motif === 'wheel') {
      g.strokeCircle(x, y, 30);
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * TAU + t * 0.1;
        g.lineBetween(x, y, x + Math.cos(ang) * 30, y + Math.sin(ang) * 30);
        g.strokeRect(x + Math.cos(ang) * 36 - 3, y + Math.sin(ang) * 36 - 3, 6, 6);
      }
      g.lineBetween(x - 18, y + 38, x + 18, y + 38);
    } else {
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * TAU + t * 0.2;
        g.lineBetween(x + Math.cos(ang) * 14, y + Math.sin(ang) * 14,
          x + Math.cos(ang) * 34, y + Math.sin(ang) * 34);
      }
      g.strokeCircle(x, y, 14);
    }
  }

  // ── Boss ────────────────────────────────────────────────────────────────
  spawnBossIfNeeded() {
    if (this.castle) return; // the exchange tower is this session's boss
    if (this.bossSpawned || !this.stage.boss || this.progress < 0.8) return;
    this.bossSpawned = true;
    this.boss = {
      x: W / 2, y: 250, r: 58, hp: 220, max: 220, tranches: 3, phase: 0,
      t: 0, fireT: 0, exposed: false,
    };
    G.audio.play('alarm');
    this.showBanner('THE SHADOW BANK', 'Three tranches, one balance sheet. Shoot the senior claims first; the junior is absorbing nothing.', COL.pink);
  }

  updateBoss(dt) {
    const b = this.boss;
    b.t += dt;
    b.x = W / 2 + Math.sin(b.t * 0.7) * 300;
    b.y = 240 + Math.sin(b.t * 1.1) * 60;
    b.fireT -= dt;
    if (b.fireT <= 0) {
      b.fireT = b.exposed ? 0.9 : 1.4;
      const n = b.exposed ? 10 : 6;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + b.t;
        this.eBullets.push({ x: b.x, y: b.y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, r: 3, life: 4, dmg: 8 });
      }
    }
    if (Math.hypot(b.x - this.ship.x, b.y - this.ship.y) < b.r + 14) this.damage(16, 'boss');
  }

  hitBoss(dmg) {
    const b = this.boss;
    if (!b) return;
    b.hp -= dmg;
    G.audio.play('hit');
    if (b.hp <= (b.max * (b.tranches - 1)) / 3) {
      b.tranches--;
      this.burst(b.x, b.y, COL.violet, 18);
      this.showBanner(b.tranches > 0 ? `TRANCHE ${3 - b.tranches} DETACHED` : 'SENIOR CLAIMS GONE', b.tranches > 0 ? 'The waterfall moved. The next claim is riskier.' : 'The core is exposed. It was always the same risk.', COL.pink);
      if (b.tranches <= 0) b.exposed = true;
    }
    if (b.hp <= 0) {
      this.burst(b.x, b.y, COL.pink, 50);
      G.audio.play('explode');
      this.run.score += 180;
      this.run.xdr += 40;
      if (this.run.npc) this.run.npc.portfolio += 40;
      this.boss = null;
      this.showBanner('BOOK CLOSED', 'The balance sheet is marked to reality. The client keeps the house.', COL.green);
      this.finishLeg();
    }
  }

  // ── Star Castle: the hostile exchange at the centre of Gyruss ───────────
  buildStarCastle() {
    this.castle = null;
    if (this.stage.mode !== 'gyruss') return;
    // One Gyruss session in five, fixed by the stage id so a Journey replays
    // the same encounter. It is not a random streak; the same deck is a map.
    if (hashString(`${this.stage.id}:star-castle-2`) % 5 !== 0) return;
    const cur = stageCurrency(this.stage);
    const symbol = cur?.symbol || '$';
    this.castle = {
      x: 640, y: 350, t: 0, coreR: 27, coreHp: 52, coreMax: 52,
      rings: CASTLE_RINGS.map((spec, i) => ({
        ...spec, rot: i * 0.21,
        segs: Array.from({ length: CASTLE_SEGMENTS }, () => ({ hp: 2, max: 2, flash: 0 })),
      })),
      charge: 0, aim: 0, fireCool: 4.2, charging: false, coreFlash: 0,
      defeated: false, symbol, currency: cur,
    };
    // The asterisk is the currency itself, not a generic skull or eye. The
    // arcade's central threat is the market's own mark inside the rings.
    this.castleSymbol = this.add.text(640, 350, symbol, {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: symbol.length > 1 ? '46px' : '70px',
      color: '#ffb08a', fontStyle: 'bold', stroke: '#ff5a4a', strokeThickness: 2,
    }).setOrigin(0.5).setDepth(7).setAlpha(0.92);
    this.time.delayedCall(3400, () => {
      if (!this.castle || this.castle.defeated || this.cleared) return;
      // A toast, not a centre banner: the first shield tunnel is the tutorial
      // and the core must stay visible while the player reads it.
      this.showToast(`STAR EXCHANGE · CUT A TUNNEL THROUGH ALL THREE RINGS · THE ${symbol} FIRES OUTWARD`);
    });
  }

  castleSegmentAt(ring, angle) {
    const local = wrap(angle - ring.rot, 0, TAU);
    const slot = Math.floor(local / CASTLE_SEG) % CASTLE_SEGMENTS;
    const off = local - slot * CASTLE_SEG;
    const gap = (CASTLE_SEG - CASTLE_ARC) / 2;
    if (off < gap || off > CASTLE_SEG - gap) return null;
    return slot;
  }

  castleLineClear(angle) {
    const c = this.castle;
    if (!c) return false;
    for (const ring of c.rings) {
      const idx = this.castleSegmentAt(ring, angle);
      if (idx == null) continue; // a physical gap between sections
      if (ring.segs[idx].hp > 0) return false;
    }
    return true;
  }

  castleShieldHit(b, px, py) {
    const c = this.castle;
    if (!c || c.defeated) return false;
    const newR = Math.hypot(b.x - c.x, b.y - c.y);
    const oldR = Math.hypot(px - c.x, py - c.y);
    for (let ri = c.rings.length - 1; ri >= 0; ri--) {
      const ring = c.rings[ri];
      if ((oldR - ring.r) * (newR - ring.r) > 0) continue;
      const idx = this.castleSegmentAt(ring, Math.atan2(b.y - c.y, b.x - c.x));
      if (idx == null) continue;
      const seg = ring.segs[idx];
      if (seg.hp <= 0) continue;
      seg.hp--; seg.flash = 0.22;
      this.burst(b.x, b.y, ring.color, 4);
      G.audio.play('hit');
      if (seg.hp <= 0) { this.run.score += 30; this.run.xdr += 0.3; }
      return true;
    }
    return false;
  }

  hitCastleCore(dmg) {
    const c = this.castle;
    if (!c || c.defeated) return;
    c.coreHp -= dmg;
    c.coreFlash = 0.18;
    this.burst(c.x, c.y, COL.pink, 4);
    G.audio.play('hit');
    if (c.coreHp <= 0) this.defeatCastle();
  }

  defeatCastle() {
    const c = this.castle;
    if (!c || c.defeated) return;
    c.defeated = true; c.charging = false; c.charge = 0;
    this.castleBeams = [];
    this.run.score += 1600;
    this.run.xdr += 32;
    if (this.run.npc) this.run.npc.portfolio += 16;
    this.burst(c.x, c.y, COL.amber, 60);
    this.burst(c.x, c.y, COL.pink, 40);
    G.audio.play('explode');
    if (this.castleSymbol) this.castleSymbol.setAlpha(0.08);
    this.showBanner('THE STAR EXCHANGE IS DARK',
      `The ${c.symbol} has no bid. +1,600 PTS · +32 XDR · the ring is yours.`, COL.green);
    this.time.delayedCall(1200, () => { if (!this.cleared && !this.dead) this.finishLeg(); });
  }

  fireCastleBeam(angle) {
    const c = this.castle;
    if (!c) return;
    c.fireCool = 1.9;
    c.charge = 0;
    c.charging = false;
    this.castleBeams.push({ a: angle, t: 0, life: 0.38, dmg: 18, hit: false });
    this.burst(c.x + Math.cos(angle) * 36, c.y + Math.sin(angle) * 36, COL.red, 12);
    this.flash = 0.3; this.flashColor = '#ff5a4a';
    G.audio.play('shootHeavy');
  }

  updateCastle(dt) {
    const c = this.castle;
    if (!c) return;
    c.t += dt;
    c.coreFlash = Math.max(0, c.coreFlash - dt);
    for (const ring of c.rings) {
      ring.rot = wrap(ring.rot + ring.dir * ring.speed * dt, 0, TAU);
      for (const seg of ring.segs) seg.flash = Math.max(0, seg.flash - dt);
    }
    for (let i = this.castleBeams.length - 1; i >= 0; i--) {
      const b = this.castleBeams[i];
      b.t += dt;
      if (!b.hit) {
        const dx = this.ship.x - c.x, dy = this.ship.y - c.y;
        const along = dx * Math.cos(b.a) + dy * Math.sin(b.a);
        const perp = Math.abs(-dx * Math.sin(b.a) + dy * Math.cos(b.a));
        if (along > 18 && along < 430 && perp < 15) {
          b.hit = true;
          this.damage(b.dmg, 'quotile');
        }
      }
      if (b.t >= b.life) this.castleBeams.splice(i, 1);
    }
    if (this.castleSymbol) {
      const pulse = 1 + Math.sin(c.t * 5) * 0.035 + (c.coreFlash > 0 ? 0.06 : 0);
      this.castleSymbol
        .setRotation(c.t * 0.22)
        .setScale(pulse, pulse)
        .setColor(c.coreFlash > 0 ? '#ffffff' : '#ffb08a')
        .setAlpha(c.defeated ? 0.08 : 0.92);
    }
    if (c.defeated || this.dead || this.cleared) return;
    c.fireCool = Math.max(0, c.fireCool - dt);
    const aim = Math.atan2(this.ship.y - c.y, this.ship.x - c.x);
    c.aim = aim;
    const open = this.castleLineClear(aim);
    if (open && c.fireCool <= 0) {
      if (!c.charging) { c.charging = true; c.charge = 0; G.audio.play('alarm'); }
      c.charge = Math.min(1, c.charge + dt);
      if (c.charge >= 1) this.fireCastleBeam(aim);
    } else {
      c.charge = Math.max(0, c.charge - dt * 2.5);
      if (c.charge <= 0) c.charging = false;
    }
  }

  drawStarCastle(g) {
    const c = this.castle;
    if (!c) return;
    // The facade: an exchange with steps, columns and a vault, drawn behind
    // the currency mark. The threat is an institution, not a generic eye.
    g.fillStyle(0x05070a, 0.72); g.fillCircle(c.x, c.y, 42);
    exchangeGlyph(g, c.x, c.y, 40, COL.amber);
    g.lineStyle(2, COL.amber, 0.85);
    g.lineBetween(c.x - 52, c.y + 28, c.x + 52, c.y + 28);
    g.lineBetween(c.x - 42, c.y + 35, c.x + 42, c.y + 35);
    g.strokeCircle(c.x, c.y, 24 + Math.sin(c.t * 3) * 1.5);
    // The asterisk spikes. Alternating long and short rays make the silhouette
    // read as the Yar's Revenge threat without stealing the currency symbol.
    for (let i = 0; i < 16; i++) {
      const a = c.t * 0.45 + (i / 16) * TAU;
      const r0 = 31, r1 = i % 2 ? 46 : 58;
      g.lineStyle(i % 2 ? 1 : 2, c.coreFlash > 0 ? COL.paper : COL.red, 0.42);
      g.lineBetween(c.x + Math.cos(a) * r0, c.y + Math.sin(a) * r0,
        c.x + Math.cos(a) * r1, c.y + Math.sin(a) * r1);
    }
    for (const ring of c.rings) {
      for (let i = 0; i < CASTLE_SEGMENTS; i++) {
        const seg = ring.segs[i];
        if (seg.hp <= 0) continue;
        const a0 = ring.rot + i * CASTLE_SEG + (CASTLE_SEG - CASTLE_ARC) / 2;
        const a1 = a0 + CASTLE_ARC;
        const steps = 7;
        g.lineStyle(seg.hp === 1 ? 2.3 : 3.1,
          seg.flash > 0 ? COL.paper : seg.hp === 1 ? COL.paper : ring.color,
          seg.flash > 0 ? 1 : 0.82);
        g.beginPath();
        for (let k = 0; k <= steps; k++) {
          const a = a0 + (a1 - a0) * (k / steps);
          const px = c.x + Math.cos(a) * ring.r;
          const py = c.y + Math.sin(a) * ring.r;
          k ? g.lineTo(px, py) : g.moveTo(px, py);
        }
        g.strokePath();
        g.lineStyle(1, ring.color, 0.55);
        g.lineBetween(c.x + Math.cos(a0) * (ring.r - 5), c.y + Math.sin(a0) * (ring.r - 5),
          c.x + Math.cos(a0) * (ring.r + 4), c.y + Math.sin(a0) * (ring.r + 4));
        g.lineBetween(c.x + Math.cos(a1) * (ring.r - 5), c.y + Math.sin(a1) * (ring.r - 5),
          c.x + Math.cos(a1) * (ring.r + 4), c.y + Math.sin(a1) * (ring.r + 4));
      }
    }
    if (c.charging && !c.defeated) {
      // A dashed line is the promise; the beam is the payment.
      g.lineStyle(1, COL.red, 0.25 + c.charge * 0.55);
      for (let d = 34; d < 390; d += 14) {
        g.lineBetween(c.x + Math.cos(c.aim) * d, c.y + Math.sin(c.aim) * d,
          c.x + Math.cos(c.aim) * (d + 7), c.y + Math.sin(c.aim) * (d + 7));
      }
      g.lineStyle(2, COL.red, 0.35 + c.charge * 0.45);
      g.strokeCircle(c.x, c.y, 34 + c.charge * 22);
    }
    for (const b of this.castleBeams) {
      const k = Math.max(0, 1 - b.t / b.life);
      const ex = c.x + Math.cos(b.a) * 430, ey = c.y + Math.sin(b.a) * 430;
      g.lineStyle(12, COL.red, 0.16 * k);
      g.lineBetween(c.x, c.y, ex, ey);
      g.lineStyle(5, COL.amber, 0.82 * k);
      g.lineBetween(c.x, c.y, ex, ey);
      g.lineStyle(2, COL.paper, 0.95 * k);
      g.lineBetween(c.x, c.y, ex, ey);
      for (let i = 1; i < 6; i++) {
        const px = c.x + Math.cos(b.a) * i * 68;
        const py = c.y + Math.sin(b.a) * i * 68;
        const off = (i % 2 ? 1 : -1) * (12 - i * 1.4) * k;
        g.lineStyle(1, COL.pink, 0.5 * k);
        g.lineBetween(px, py, px + Math.cos(b.a + Math.PI / 2) * off, py + Math.sin(b.a + Math.PI / 2) * off);
      }
    }
  }

  drawCastleBar(g) {
    const c = this.castle;
    if (!c) return;
    const w = 520, x = 380, y = 676;
    g.fillStyle(0x05070a, 0.94); g.fillRect(x - 4, y - 3, w + 8, 17);
    g.lineStyle(1, COL.pink, 0.65); g.strokeRect(x, y, w, 10);
    g.fillStyle(c.coreFlash > 0 ? COL.paper : COL.red, 0.9);
    g.fillRect(x + 1, y + 1, (w - 2) * Math.max(0, c.coreHp / c.coreMax), 8);
    for (let i = 0; i < 3; i++) {
      const live = c.rings[i].segs.filter((s) => s.hp > 0).length;
      const px = x + i * 178;
      g.lineStyle(1, COL.dimmer, 0.65); g.strokeRect(px, y + 13, 160, 4);
      g.fillStyle(c.rings[i].color, 0.8); g.fillRect(px + 1, y + 14, 158 * (live / CASTLE_SEGMENTS), 2);
    }
  }

  chartLensLabel() {
    const z = this.timeZoom || 1;
    if (z < 0.999) return `CHART LENS ${(1 / z).toFixed(1)}× IN · ${Math.max(1, Math.round(z * 100))}% OF LEG`;
    if (z > 1.001) return `CHART LENS ${z.toFixed(1)}× OUT · ${Math.max(1, Math.round(100 / z))}% OF LEG`;
    return 'CHART LENS 1× · ENTIRE LEG';
  }

  // ── Events ──────────────────────────────────────────────────────────────
  updateEvents() {
    const date = this.tape.dateAt(this.progress);
    // Fama's efficient-market advisor: the HUD sees the print five seconds
    // before the tape reaches it. The effect still lands on the date; only the
    // warning is early, which is precisely what "priced in" means.
    if (this.m.efficient && this.tape.n > 1) {
      const span = (this.tape.dates[this.tape.n - 1] - this.tape.dates[0]) || 1;
      for (const ev of this.stageEvents) {
        if (this.warned.has(ev.id)) continue;
        const d = tms(ev.date) - date;
        if (d > 0 && d < span * 0.055) {
          this.warned.add(ev.id);
          this.chyronPush(`WIRE EARLY · ${ev.date} · ${ev.headline} — priced five seconds before the print.`);
        }
      }
    }
    for (const ev of this.stageEvents) {
      if (this.fired.has(ev.id)) continue;
      if (tms(ev.date) <= date) {
        this.fired.add(ev.id);
        this.applyEvent(ev);
      }
    }
    // The four new grammars carry their own calls. They fire on progress, not
    // on the era's calendar, because the grammar can appear in any market.
    for (const ev of this.modeEvents) {
      if (this.fired.has(ev.id)) continue;
      if (this.progress < ev.at) continue;
      this.fired.add(ev.id);
      this.applyEvent(ev);
      this.showBanner(ev.headline, ev.body, ev.kind === 'law' ? COL.amber : COL.red);
      this.chyronPush(`${ev.headline} · ${ev.concept.toUpperCase()}`);
    }
  }

  applyEvent(ev) {
    const f = ev.effect || {};
    if (f.restore === 'wall') this.rebuildBrickRow();
    if (f.vol) this.volMult = clamp(f.vol, 0.4, 2.8);
    if (f.rate) this.rateLock = f.rate;
    if (f.flash) this.flash = 0.85;
    if (f.flash) this.flashColor = f.flash;
    if (f.shield) this.shield = clamp(this.shield + f.shield, 0, this.m.shieldMax);
    if (f.fuel) this.fuel = clamp(this.fuel + f.fuel * this.m.eventFuel * (this.m.incentive ? 0.8 : 1), 0, this.m.fuelMax);
    if (f.repair) this.hull = Math.min(this.maxHull, this.hull + f.repair);
    if (f.spawn) for (let i = 0; i < f.spawn; i++) this.spawnEnemy(this.stage.hazard);
    if (f.tax && !this.m.capture) {
      // Tax is a money event, not a points event. It takes XDR and half of it
      // off the client, and it costs earning power for the rest of the leg.
      // Subtracting XDR from score (the old code) cost 0.16 points on a 2 XDR
      // run: a mechanic that read as confiscation and played as nothing.
      const take = this.run.xdr * f.tax;
      this.run.xdr -= take;
      if (this.run.npc) this.run.npc.portfolio -= take * 0.5;
      // Credible Commitment: the rule survives the tax. Regulatory Capture
      // already exempts the player entirely.
      if (!this.m.commit) this.run.legScoreMult = Math.max(0.2, this.run.legScoreMult * (1 - f.tax * 0.5));
    }
    // Carry Trade: the premium is collected every second, and the tail is
    // paid at every dated shock. It works until it does not.
    if (this.m.carryRisk) {
      const take = Math.min(this.run.xdr, this.m.carryRisk);
      this.run.xdr -= take;
      if (take > 0) this.showToast(`CARRY UNWIND · −${take.toFixed(1)} XDR · the premium was the warning`);
    }
    if (f.score) {
      // `score` is the documented leg multiplier, not a flat +100x bonus. It
      // compounds on every coin and event for the rest of the leg, so an
      // "easy money" headline is felt in the next twenty seconds.
      this.run.legScoreMult = clamp(this.run.legScoreMult + f.score, 0.2, 3);
    }
    if (ev.kind === 'law') {
      this.run.stats.laws++;
      this.run.lawThisLeg++;
      if (this.m.capture) {
        for (const e of this.enemies) { e.vx *= 1.05; e.vy *= 1.05; }
      }
    }
    this.showBanner(ev.headline, ev.body, ev.kind === 'law' ? COL.amber : COL.paper, ev.kind === 'law');
    G.audio.play(ev.kind === 'law' ? 'law' : 'alarm');
    this.eventTimer = 7;
    // The same moment, told as news: date, what happened, what it cost.
    this.chyronPush(`${ev.date} · ${ev.headline} — ${ev.body}`);
  }

  // ── Chyron ──────────────────────────────────────────────────────────────
  chyronPush(msg) {
    if (!this.chyron) return;
    this.chyronQueue.push(msg.length > 130 ? `${msg.slice(0, 129)}…` : msg);
    if (!this.chyronBusy) this.chyronNext();
  }

  chyronNext() {
    const msg = this.chyronQueue.shift();
    if (!msg || !this.chyron) { this.chyronBusy = false; return; }
    this.chyronBusy = true;
    const t = this.chyron.setText(`▌ ${msg}`).setVisible(true);
    t.x = W + 8;
    // Constant crawl speed: a long dispatch is not hurried and a short one does
    // not crawl.
    const dist = W + 8 + t.width + 24;
    this.tweens.add({
      targets: t, x: -t.width - 24, duration: (dist / 100) * 1000, ease: 'Linear',
      onComplete: () => {
        if (!this.chyron) return;
        t.setVisible(false);
        this.chyronBusy = false;
        this.time.delayedCall(220, () => this.chyronNext());
      },
    });
  }

  showBanner(head, body, color = COL.amber, law = false) {
    this.bannerText.setText(head).setColor(color).setAlpha(1);
    this.bannerSub.setText(body).setAlpha(1);
    this.lawFlash = law ? 1 : 0;
    this.tweens.killTweensOf([this.bannerText, this.bannerSub]);
    this.tweens.add({ targets: [this.bannerText, this.bannerSub], alpha: 0, delay: 4200, duration: 900 });
  }

  showToast(msg) {
    this.toast.setText(msg).setAlpha(1);
    this.tweens.killTweensOf(this.toast);
    this.tweens.add({ targets: this.toast, alpha: 0, delay: 900, duration: 500 });
  }

  // ── Particles ───────────────────────────────────────────────────────────
  /**
   * Pre-render a vector explosion sheet once per colour.
   *
   * The old burst drew every shard as a fresh line segment on the fx graphics
   * on every frame of every explosion: high detail, paid again each time. The
   * cached sheet is the same line-art burst, rasterised at 160 px and played as
   * one sprite. Textures and animations live in the global managers, so a
   * scene restart reuses them; a colour is only built the first time it is
   * actually used. The first four house colours are built in create(), so the
   * common explosions never pay the build cost in the middle of a fight.
   */
  ensureBurstSheet(color) {
    const hex = typeof color === 'string' ? color : `#${Number(color).toString(16).padStart(6, '0')}`;
    const key = `burst_${hex.replace('#', '')}`;
    const N = 11, S = 160, C = S / 2;
    if (!this.textures.exists(`${key}_0`)) {
      for (let f = 0; f < N; f++) {
        const p = f / (N - 1);
        const cv = document.createElement('canvas');
        cv.width = S; cv.height = S;
        const ctx = cv.getContext('2d');
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = hex;
        ctx.fillStyle = hex;
        const fade = 1 - p;
        const rad = 7 + p * 64;
        // Ring.
        ctx.globalAlpha = 0.55 * fade;
        ctx.lineWidth = 2.2 * fade + 0.4;
        ctx.beginPath(); ctx.arc(C, C, rad, 0, TAU); ctx.stroke();
        // Shards on fixed angles: consecutive frames are the same burst, so
        // the animation reads as expansion rather than noise.
        for (let i = 0; i < 14; i++) {
          const a = i * 2.399 + 0.35;
          const j = 0.72 + ((i * 37) % 23) / 80;
          const r0 = rad * 0.28, r1 = rad * j;
          ctx.globalAlpha = (0.35 + (i % 3) * 0.2) * fade;
          ctx.lineWidth = Math.max(0.5, 2.6 * fade);
          ctx.beginPath();
          ctx.moveTo(C + Math.cos(a) * r0, C + Math.sin(a) * r0);
          ctx.lineTo(C + Math.cos(a) * r1, C + Math.sin(a) * r1);
          ctx.stroke();
        }
        // Core flash for the first third of the animation.
        if (p < 0.34) {
          ctx.globalAlpha = (1 - p / 0.34) * 0.9;
          ctx.beginPath(); ctx.arc(C, C, 7 + p * 22, 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;
        this.textures.addCanvas(`${key}_${f}`, cv);
      }
    }
    if (!this.anims.exists(key)) {
      this.anims.create({
        key,
        frames: Array.from({ length: N }, (_, f) => ({ key: `${key}_${f}` })),
        frameRate: 26,
        hideOnComplete: true,
      });
    }
    return key;
  }
  prepareBursts() {
    for (const c of [COL.red, COL.amber, COL.pink, COL.teal]) this.ensureBurstSheet(c);
  }
  burst(x, y, color, n) {
    // Substantial bursts play from the cached sheet; only a handful of live
    // sparks remain, so the animation keeps its detail without paying the
    // per-line cost on every frame.
    if (n >= 10) {
      const key = this.ensureBurstSheet(color);
      if (key) {
        const s = this.add.sprite(x, y, `${key}_0`)
          .setDepth(5)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setRotation(Math.random() * TAU)
          .setScale(0.55 + Math.min(1.15, n / 42));
        s.play(key);
        s.once('animationcomplete', () => s.destroy());
        this.burstParticles(x, y, color, Math.min(6, Math.max(2, Math.round(n * 0.12))));
        return;
      }
    }
    this.burstParticles(x, y, color, n);
  }
  burstParticles(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, sp = 40 + Math.random() * 160;
      this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.4 + Math.random() * 0.5, max: 0.9, color });
    }
  }
  spark(x, y, color) {
    this.particles.push({ x, y, vx: (Math.random() - 0.5) * 30, vy: 60 + Math.random() * 40, life: 0.25, max: 0.25, color });
  }
  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  // ── Drawing ─────────────────────────────────────────────────────────────
  draw(dt) {
    const g = this.world;
    const fx = this.fx;
    g.clear(); fx.clear();
    const mode = this.stage.mode;

    // The tape, in the mode's projection.
    g.lineStyle(1, COL.grid2, 0.5);
    for (let y = TOP; y < BOT; y += 36) g.lineBetween(0, y, W, y);
    for (let x = 0; x < W; x += 64) g.lineBetween(x, TOP, x, BOT);

    if (mode === 'lander') {
      this.drawLanderTape(g);
      this.drawLanderPads(g);
    } else if (mode === 'scramble') {
      this.drawScrambleTape(g);
    } else if (mode === 'sectionz') {
      this.drawCorridor(g);
    } else if (mode === 'vanguard') {
      this.drawWalls(g);
    } else if (mode === 'gyruss') {
      this.drawRing(g);
    } else if (mode === 'moonpatrol' || mode === 'minecart') {
      this.drawMoon(g);
    } else if (mode === 'breach') {
      this.drawBreach(g);
    } else if (mode === 'facility') {
      this.drawFacility(g);
    } else if (mode === 'loop') {
      this.drawLoopField(g);
    } else if (mode === 'containment') {
      this.drawContainment(g);
    } else if (mode === 'dogfight') {
      this.drawDogfight(g);
    } else if (mode === 'armor') {
      this.drawArmor(g);
    } else if (mode === 'seapatrol') {
      this.drawSea(g);
    } else if (ROAD_MODES.has(mode)) {
      this.drawRoad(g);
    } else if (mode === 'labyrinth' || mode === 'orchard' || mode === 'turnstile') {
      this.drawLabyrinth(g);
    } else if (mode === 'orbitwatch') {
      this.drawOrbitWatch(g);
    } else if (mode === 'intruder' || mode === 'aftermath') {
      this.drawRooms(g);
    } else if (mode === 'hive') {
      this.drawHive(g);
    } else if (mode === 'vault') {
      this.drawVault(g);
    } else if (mode === 'tower' || mode === 'keep') {
      this.drawTower(g);
    } else if (mode === 'island') {
      this.drawIsland(g);
    } else if (mode === 'icarus') {
      this.drawIcarus(g);
    } else if (mode === 'rushn') {
      this.drawRushn(g);
    } else if (mode === 'netrek') {
      this.drawNetrek(g);
    } else if (mode === 'blacktiger') {
      this.drawBlackTiger(g);
    } else if (mode === 'gauntlet' || mode === 'gauntlet2') {
      this.drawGauntlet(g);
    } else if (mode === 'gyromite') {
      this.drawGyromite(g);
    } else if (mode === 'vsgumshoe') {
      this.drawGumshoe(g);
    } else if (mode === 'munchkin') {
      this.drawMunchkin(g);
    } else if (mode === 'venture') {
      this.drawVenture(g);
    } else if (mode === 'arkanoid') {
      this.drawArkanoid(g);
    } else if (mode === 'assault' || mode === 'assaultplus') {
      this.drawAssault(g);
    } else if (FIELD_MODES.has(mode)) {
      this.drawField(g);
    } else if (mode === 'gravitywell') {
      this.drawGravity(g);
    } else {
      this.drawOblique(g);
    }

    // The sixteen-regime environment wash sits above the mode's own projection
    // and below the entities. It never changes collision; it changes the read.
    // Ambient layers are repainted at 30 Hz: at 6× CPU the line-heavy street
    // and weather washes were competing with the tape for frame budget, and a
    // pedestrian walking at 20 px/s cannot show the difference.
    this.decorTick = (this.decorTick || 0) + 1;
    // Ambient scenery repaints at 20 Hz, not 30: walkers move a few pixels a
    // second, and the 6× probe showed the wash competing with the tape. The
    // landmark row is baked; the far and near rows are cheap vector passes.
    const midOff = (this.streetOffsets?.mid || 0) % (W * 2);
    if (this.streetMid) {
      for (let i = 0; i < this.streetMid.length; i++) this.streetMid[i].x = -midOff + i * W;
    }
    if (this.decorTick % 3 === 0) {
      if (this.envGfx && this.env) {
        this.envGfx.clear();
        drawEnvironment(this.envGfx, this.env, this);
      }
      if (this.streetFarGfx && this.street) {
        this.streetFarGfx.clear();
        drawStreetFar(this.streetFarGfx, this.street, this, this.streetPlan);
      }
      if (this.streetWatcherGfx && this.streetWatchers) {
        this.streetWatcherGfx.clear();
        drawStreetWatchers(this.streetWatcherGfx, this.street, this, this.streetWatchers, this.streetOffsets);
      }
      // Life and rail move on the near tier. Two copies per layer share the
      // same drawing, so the wrap at the right edge never opens a gap.
      const nearOff = (this.streetOffsets?.near || 0) % W;
      const fixed = this.stage.mode === 'lander' || this.stage.mode === 'hive';
      for (const [i, layer] of [this.streetLife, this.streetLifeB].entries()) {
        if (!layer) continue;
        layer.clear();
        layer.x = fixed ? 0 : -nearOff + i * W;
        if (!fixed || i === 0) drawStreetLife(layer, this.street, this);
      }
      for (const [i, layer] of [this.streetNearGfx, this.streetNearGfxB].entries()) {
        if (!layer) continue;
        layer.clear();
        layer.x = -((nearOff * 1.18) % W) + i * W;
        drawStreetNear(layer, this.street, this);
      }
    }
    if (mode === 'rally' && this.specialFlag) this.drawSpecialFlag(g);
    if (this.secretGlyph && !this.secretGlyph.found) this.drawSecret(g);

    // Entities.
    for (const e of this.enemies) {
      drawVariantMark(g, e);
      if (this.isTrophyTarget(e)) this.drawTrophyMark(g, e);
      if (e.quirk) this.drawDoctrineMark(g, e);
      if (NEW_MODES.has(mode)) { this.drawModeEnemy(g, e); continue; }
      enemyGlyph(g, e.type, e.x, e.y, e.r, e.color, e.t, e.angle);
      // A hostile coin: the era's own face inside the enemy disc, tinted red so
      // it never reads as a pickup. Same raster, opposite meaning.
      if (!DISC_ENEMY.has(e.type)) continue;
      if (!e.face) e.face = Math.random() < 0.5 ? 'b' : 'a';
      const key = `enemyface_${this.stage.baseId}_${e.face}`;
      ensurePlate(this, key, pickupPlate(this.stage.baseId, e.face));
      if (!e.img && this.textures.exists(key)) {
        // Half-toned, not hidden: the plate is there to be read as a coin, and
        // the red ring is what tells the player it is hostile.
        e.img = this.add.image(e.x, e.y, key).setDepth(6).setAlpha(0.72).setTint(0xffc0c0);
        this.enemyFaces.set(e, e.img);
      }
      if (e.img) {
        const d = e.r * 1.7;
        e.img.setPosition(e.x, e.y).setRotation((e.t || 0) * 0.35);
        e.img.setScale(d / e.img.width, d / e.img.height);
      }
    }
    // Each note is stamped with its bill. A tear promotes the halves one rung,
    // so the smallest shard is the country's obsolete extreme.
    for (const e of this.enemies) {
      if (e.type !== 'note') continue;
      if (!e.txt) {
        e.txt = this.add.text(e.x, e.y, e.label || '', {
          fontFamily: '"Courier New", monospace', fontSize: '9px', color: '#ffc2c2',
        }).setOrigin(0.5).setDepth(6).setAlpha(0.9);
        this.enemyLabels.set(e, e.txt);
      } else if (e.txt.text !== (e.label || '')) e.txt.setText(e.label || '');
      e.txt.setPosition(e.x, e.y).setRotation(Math.sin((e.t || 0) * 1.3) * 0.38);
      e.txt.setFontSize(e.r > 14 ? 8 : e.r > 10 ? 7 : 6);
    }
    for (const [e, txt] of this.enemyLabels) {
      if (!this.enemies.includes(e)) { txt.destroy(); this.enemyLabels.delete(e); }
    }
    // Sweep: an enemy can die in four different branches, so the face is
    // retired here rather than in each one.
    for (const [e, img] of this.enemyFaces) {
      if (!this.enemies.includes(e)) { img.destroy(); this.enemyFaces.delete(e); }
    }
    for (const c of this.coins) {
      if (c.kind === 'thesis') { this.drawThesis(g, c); continue; }
      if (c.kind === 'anomaly') { this.drawAnomalyGlyph(g, c); continue; }
      if (c.kind === 'core') {
        const spec = WEAPONS[c.weapon] || WEAPONS.z;
        const r = 11 + Math.sin((c.t || 0) * 3) * 1.5;
        g.lineStyle(2, spec.color, 0.95);
        g.strokeCircle(c.x, c.y, r + 4);
        g.lineStyle(1, spec.color, 0.6);
        g.strokeCircle(c.x, c.y, r + 9);
        g.lineBetween(c.x - r, c.y, c.x + r, c.y);
        g.lineBetween(c.x, c.y - r, c.x, c.y + r);
        continue;
      }
      if (c.kind === 'item') {
        commerceGlyph(g, c.item?.glyph, c.x, c.y, 13, COL.teal, c.t);
        continue;
      }
      if (c.kind === 'curio') {
        drawCurio(g, c.x, c.y, c.spec, c.t || 0);
        continue;
      }
      if (c.kind === 'escort') {
        // A visible syndicate token: a wing pair around a claim, ringed and
        // pulsing so it is never mistaken for a coin or a weapon core.
        const pul = 1 + Math.sin((c.t || 0) * 3) * 0.08;
        g.fillStyle(COL.green, 0.12).fillCircle(c.x, c.y, 22 * pul);
        g.lineStyle(2, COL.green, 0.92).strokeCircle(c.x, c.y, 15 * pul);
        g.lineStyle(1.4, COL.paper, 0.9);
        g.beginPath();
        g.moveTo(c.x, c.y - 9); g.lineTo(c.x + 9, c.y); g.lineTo(c.x, c.y + 9); g.lineTo(c.x - 9, c.y);
        g.closePath(); g.strokePath();
        g.lineBetween(c.x - 16, c.y + 4, c.x - 8, c.y + 4);
        g.lineBetween(c.x + 8, c.y + 4, c.x + 16, c.y + 4);
        g.fillStyle(COL.amber, 0.95).fillCircle(c.x, c.y, 2.4);
        continue;
      }
      // A pickup coin has to show the struck design, not a dot. The face was
      // rendered at 17 px against 50–70 px background coins, so the whole point
      // of the plate data was invisible in the hand. The ring and face now read
      // at 40 px, with a shallower squash so the relief survives the spin.
      coinGlyph(g, c.x, c.y, 20, '', COL.amber, c.spin);
      if (!c.img) {
        const key = `pickup_${this.stage.baseId}_${c.side || 'a'}`;
        const uri = pickupPlate(this.stage.baseId, c.side || 'a');
        ensurePlate(this, key, uri);
        if (uri && this.textures.exists(key)) c.img = this.add.image(c.x, c.y, key).setDepth(6).setAlpha(0.97);
      }
      if (c.img) {
        const squash = 0.55 + 0.45 * Math.abs(Math.cos(c.spin || 0));
        c.img.setPosition(c.x, c.y).setRotation((c.spin || 0) * 0.5);
        c.img.setScale((40 / c.img.width) * squash, 40 / c.img.height);
      }
    }
    if (this.llamaRun) {
      drawMenagerie(g, this.llamaRun.herd, this.t);
      for (const p of this.llamaRun.pops) drawLlamaPop(g, p.x, p.y, p.age, p.color);
    }
    // Dark Pool: the shots are invisible until they land. The player still
    // gets the hit burst, which is the only evidence a dark pool ever offers.
    if (!this.m.stealthShots) {
      for (const b of this.bullets) {
        // A dark halo keeps a one-pixel teal shot legible on a teal tape, a
        // gold shot on a gold tape and a fast shot at 6x CPU throttle.
        g.lineStyle(5, 0x041014, 0.9);
        g.lineBetween(b.x - 7, b.y, b.x + 7, b.y);
        g.lineStyle(2, b.color || COL.teal, 1);
        g.lineBetween(b.x - 6, b.y, b.x + 6, b.y);
      }
    }
    if (this.muzzle > 0 && !this.dead) {
      // The muzzle is the evidence of fire when Dark Pool hides the shots.
      g.lineStyle(2, COL.amber, this.muzzle / 0.1);
      g.strokeCircle(this.ship.x, this.ship.y, 24 + (0.1 - this.muzzle) * 80);
    }
    for (const b of this.eBullets) {
      g.fillStyle(COL.red, 0.9);
      g.fillCircle(b.x, b.y, b.r || 3);
    }
    if (this.friend && !this.friend.taken) {
      const f = this.friend;
      g.lineStyle(2, COL.green, 0.9);
      g.strokeCircle(f.x, f.y, 13 + Math.sin(f.t * 3) * 2);
      g.lineBetween(f.x - 7, f.y, f.x + 7, f.y);
      g.lineBetween(f.x, f.y - 7, f.x, f.y + 7);
    }
    if (this.boss) {
      bossGlyph(g, this.boss.x, this.boss.y, this.boss.r, this.boss.exposed ? COL.red : COL.violet, this.boss.t);
      this.drawBossBar(g);
    }

    // Ship.
    const s = this.ship;
    if (!this.dead) {
      if (this.anomaly) {
        const spec = this.anomaly.spec;
        g.lineStyle(1.4, spec.color, 0.55 + Math.sin(this.t * 4) * 0.12);
        g.strokeCircle(s.x, s.y, 30 + Math.sin(this.t * 2.6) * 3);
      }
      if (this.anomalyActive('phantom_syndicate')) {
        shipDart(g, s.x - 46, s.y + 6, 0, 0, 0.72, COL.violet);
        shipDart(g, s.x + 46, s.y + 6, 0, 0, 0.72, COL.violet);
      }
      g.lineStyle(1, COL.teal, 0.25);
      g.strokeCircle(s.x, s.y, 22);
      if (mode === 'lander') shipLander(g, s.x, s.y, s.angle, s.thrust, 1);
      else if (mode === 'gyruss') shipDart(g, s.x, s.y, s.angleVis + Math.PI / 2, 0, 1);
      else if (mode === 'zaxxon' || mode === 'viewpoint') {
        // The shadow is the truth; the craft is the claim.
        g.fillStyle(0x000000, 0.35);
        g.fillEllipse(s.x, this.ridgeAt(s.x) - 2, 30, 9);
        shipDart(g, s.x, s.y, 0, 0, 1.1);
        g.lineStyle(1, COL.dim, 0.5);
        g.lineBetween(s.x, s.y + 10, s.x, this.ridgeAt(s.x) - 2);
      } else if (mode === 'moonpatrol' || mode === 'minecart') {
        // The physics origin is the terrain surface. Lift the drawing by the
        // wheel clearance so the tyres touch the ground instead of sinking.
        const roverScale = 1.15;
        moonRover(g, s.x, s.y - MOON_ROVER_GROUND_CLEARANCE * roverScale,
          this.progress * 40, s.onGround ? 0 : 1, roverScale);
      } else if (ROAD_MODES.has(mode)) {
        this.drawCar(g, s.x, s.y, COL.green, s.angle, 1);
      } else if (mode === 'armor') {
        this.drawTank(g, s.x, s.y, COL.green, 1);
      } else if (NEW_MODES.has(mode)) {
        const alpha = this.cloakT > 0 ? 0.22 : 1;
        if (mode === 'gravitywell' || mode === 'dogfight') shipDart(g, s.x, s.y, s.angle ?? 0, 0, 1);
        else if (mode === 'seapatrol') this.drawCar(g, s.x, s.y + 8, COL.teal, 0, 1.1);
        else if (ON_FOOT_MODES.has(mode)) {
          const crouch = mode === 'rushn' && this.crouching;
          const walkY = (mode === 'island' ? s.y - 22
            : mode === 'tower' || mode === 'keep' || mode === 'hive' ? s.y - 10 : s.y) + (crouch ? 9 : 0);
          const climbing = (mode === 'tower' || mode === 'keep') && this.climb;
          shipPennybags(g, s.x, walkY, climbing ? this.t * 9 : (s.walkPhase || 0), s.facing || 1, 1.16,
            (mode === 'island' && !this.islandOnGround) || (mode === 'hive' && !this.hiveOnGround),
            crouch ? 'crouch' : (s.pose || 'idle'));
        }
        else if (mode === 'breach') shipDart(g, s.x, s.y, (s.facing || 1) < 0 ? Math.PI : 0, 0, 1);
        else if (mode === 'loop') shipDart(g, s.x, s.y, s.angle ?? 0, 0, 1);
        else if (mode === 'arkanoid' || mode === 'assault' || mode === 'assaultplus') { /* body drawn by the grammar */ }
        else shipDart(g, s.x, s.y, 0, 0, 1);
        if (alpha < 1) {
          g.lineStyle(1, COL.teal, 0.7);
          g.strokeCircle(s.x, s.y, 20 + Math.sin(this.t * 6) * 2);
        }
      } else shipDart(g, s.x, s.y, s.angle ?? 0, s.thrust || 0, 1);
      this.drawEscorts(g);
    }

    // Particles.
    for (const p of this.particles) {
      const a = Math.max(0, p.life / p.max);
      fx.lineStyle(1.5, p.color, a);
      fx.lineBetween(p.x, p.y, p.x - p.vx * 0.02, p.y - p.vy * 0.02);
    }

    // Flash and shake.
    // Accessibility: the event flash and the law frame scale with the saved
    // setting. 0% still changes the rule, it just does not strobe the screen.
    const flashScale = G.settings.flashIntensity ?? 1;
    if (this.flash > 0 && flashScale > 0) {
      fx.fillStyle(Phaser.Display.Color.HexStringToColor(this.flashColor || '#ffffff').color, this.flash * 0.28 * flashScale);
      fx.fillRect(0, TOP, W, BOT - TOP);
    }
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 1.6);
    if (this.lawFlash > 0) {
      this.lawFlash = Math.max(0, this.lawFlash - dt * 0.8);
      if (flashScale > 0) {
        fx.lineStyle(4, COL.amber, this.lawFlash * 0.5 * flashScale);
        fx.strokeRect(4, 4, W - 8, H - 8);
      }
    }
    this.drawLandFx(g);
    this.drawLocalTicks(g);
    this.drawHudFrame(g);
    this.drawStageClear(g);
  }

  drawLandFx(g) {
    for (const f of this.landFx) {
      const life = Math.max(0, 1 - f.t / 1.9);
      const y = f.y - f.t * 46;
      // Expanding success rings, then a vector bonus that rises out of them.
      g.lineStyle(2, COL.green, life * 0.65);
      g.strokeCircle(f.x, f.y, 18 + f.t * 36);
      g.lineStyle(1, COL.teal, life * 0.5);
      g.strokeCircle(f.x, f.y, 26 + f.t * 52);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + f.t * 0.4;
        g.lineBetween(f.x + Math.cos(a) * (30 + f.t * 20), f.y + Math.sin(a) * (30 + f.t * 20),
          f.x + Math.cos(a) * (44 + f.t * 30), f.y + Math.sin(a) * (44 + f.t * 30));
      }
      g.lineStyle(2, COL.green, life);
      g.strokeCircle(f.x, y, 22);
      vectorNumber(g, f.x - 26, y - 8, `+${f.bonus}`, COL.green, 1.55);
    }
  }

  // ── Moon Patrol ─────────────────────────────────────────────────────────
  drawMoon(g) {
    // Sky: a near-black lunar night with a hard, vector horizon. Nothing here
    // is raster; the craters, the rover and the saucer are line contours.
    g.fillStyle(0x080b14, 0.92);
    g.fillRect(0, TOP, W, BOT - TOP);
    g.fillStyle(COL.paper, 0.5);
    for (let i = 0; i < 46; i++) {
      const x = (i * 97 + 31) % W;
      const y = TOP + 16 + ((i * 53) % (BOT - TOP - 50));
      g.fillCircle(x, y, i % 11 === 0 ? 1.2 : 0.6);
    }
    earthCrescent(g, 155, 185, 32, COL.teal);
    g.lineStyle(1, COL.dimmer, 0.45);
    g.lineBetween(198, 181, 238, 181);
    g.lineStyle(2, COL.teal, 0.9);
    const pts = [];
    for (let i = 0; i <= 96; i++) {
      const x = (i / 96) * W;
      pts.push([x, this.moonGroundDraw(x)]);
    }
    this.strokeSeries(g, pts, COL.teal, 2);
    g.fillStyle(0x0a1420, 0.8);
    g.beginPath(); g.moveTo(0, BOT); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W, BOT); g.closePath(); g.fillPath();
    g.lineStyle(1, COL.dimmer, 0.3);
    for (let i = 0; i < pts.length; i += 7) g.lineBetween(pts[i][0], pts[i][1], pts[i][0] - 8, pts[i][1] + 18);
    if (this.stage.mode === 'minecart') {
      // The rail is a second contour under the wheels, with sleepers.
      g.lineStyle(1, COL.amber, 0.65);
      for (let i = 0; i < pts.length; i += 2) {
        const [x, y] = pts[i];
        g.lineBetween(x, y + 4, x, y + 12);
        if (i % 8 === 0) g.lineBetween(x - 8, y + 10, x + 8, y + 10);
      }
    }
    // Craters scroll with the tape, not with the rover's own speed. These are
    // the real pits the collision reads: a filled bowl, a raised rim and
    // inward hatch marks, so they read as depth and not as a painted ring.
    if (this.stage.mode === 'moonpatrol') {
      const scroll = this.moonScroll || 0;
      for (let base = -MOON_CRATER_CYCLE; base <= W + MOON_CRATER_CYCLE; base += MOON_CRATER_CYCLE) {
        for (const [c, w] of MOON_CRATERS) {
          const x = base + c - scroll;
          if (x < -w || x > W + w) continue;
          const y = this.moonGroundDraw(clamp(x, 0, W));
          // A bowl, not a painted ring: the ground line breaks, the interior
          // falls into shadow, and the walls are hatched down to the floor.
          const depth = 13 + w * 0.085;
          const rim = [];
          for (let k = 0; k <= 12; k++) {
            const t = -1 + k / 6;
            rim.push([x + t * w / 2, y + Math.pow(1 - Math.abs(t), 0.72) * depth]);
          }
          // Break the contour across the mouth. Without this opaque gap the
          // teal ground line reads as a wire stretched over a puddle.
          g.fillStyle(0x02040a, 1);
          g.fillRect(x - w / 2, y - 3, w, 6);
          g.fillStyle(0x000000, 0.96);
          g.beginPath();
          g.moveTo(rim[0][0], y - 1.5);
          for (const [px, py] of rim) g.lineTo(px, py);
          g.lineTo(rim[12][0], y - 1.5);
          g.closePath(); g.fillPath();
          g.fillStyle(0x0b0d10, 0.9);
          g.fillEllipse(x, y + depth * 0.72, w * 0.62, depth * 0.42);
          g.lineStyle(1.8, COL.amber, 0.5);
          g.beginPath();
          g.moveTo(rim[0][0], rim[0][1]);
          for (const [px, py] of rim) g.lineTo(px, py);
          g.strokePath();
          g.lineStyle(1, COL.dimmer, 0.55);
          for (let k = -2; k <= 2; k++) {
            g.lineBetween(x + k * w * 0.13, y + 2, x + k * w * 0.095, y + depth * 0.62);
          }
          // Broken lip: two outward cracks and a pair of small spoil stones.
          g.lineStyle(1, COL.amber, 0.28);
          g.lineBetween(rim[0][0], y + 1, rim[0][0] - 10, y - 5);
          g.lineBetween(rim[12][0], y + 1, rim[12][0] + 10, y - 5);
          g.fillStyle(COL.amber, 0.3);
          g.fillTriangle(x - w / 2 - 8, y + 1, x - w / 2 - 3, y - 6, x - w / 2 + 1, y + 1);
          g.fillTriangle(x + w / 2 - 1, y + 1, x + w / 2 + 4, y - 5, x + w / 2 + 9, y + 1);
        }
      }
    }
  }

  drawLocalTicks(g) {
    if (!this.localTicks) return;
    const u = UNITS[this.stage.baseId] || UNITS.newyork2008;
    g.fillStyle(0x05070a, 0.72);
    g.fillRect(30, 584, W - 60, 19);
    const n = this.localTicks.length;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      const x = 42 + f * (W - 84);
      const mid = Math.abs(f - 0.5) < 0.001;
      // Time-of-day marks are the horizontal axis: one mark every 15 minutes,
      // stepped, with the centre mark at the tape's current session minute.
      const base = Math.floor(this.sessionMinutes / 15) * 15;
      const sc = sessionClock(this.stage, Math.max(0, base + (i - Math.floor(n / 2)) * 15));
      g.lineStyle(1, mid ? COL.amber : COL.dimmer, mid ? 0.9 : 0.45);
      g.lineBetween(x, 587, x, 594);
      this.localTicks[i]
        .setPosition(x, 599)
        .setText(`D${sc.day + 1} ${sc.text}`)
        .setColor(mid ? COL.amber : '#9fb8ba')
        .setVisible(true);
    }
    if (this.tickAxis) {
      const date = stamp(this.tape.dateAt(this.progress));
      this.tickAxis.setText(`X: TIME OF DAY · 15-MIN MARKS · ${date.slice(0, 10)}`);
    }
  }

  drawLanderTape(g) {
    const n = this.terrainPts.length;
    g.lineStyle(2, COL.teal, 0.9);
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * W;
      const y = BOT - 60 - this.terrainPts[i] * 300;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.strokePath();
    // Fill below the tape with a very dark wash and hatch it.
    g.fillStyle(0x0a1a20, 0.55);
    g.beginPath();
    g.moveTo(0, BOT); g.lineTo(0, BOT - 60 - this.terrainPts[0] * 300);
    for (let i = 0; i < n; i++) g.lineTo((i / (n - 1)) * W, BOT - 60 - this.terrainPts[i] * 300);
    g.lineTo(W, BOT); g.closePath(); g.fillPath();
    g.lineStyle(1, COL.dimmer, 0.25);
    for (let i = 0; i < n; i += 8) {
      const x = (i / (n - 1)) * W;
      const y = BOT - 60 - this.terrainPts[i] * 300;
      g.lineBetween(x, y, x - 6, y + 16);
    }
  }

  drawLanderPads(g) {
    const pads = this.stage.pads || [];
    pads.forEach((f, i) => {
      const x = f * W;
      const y = this.landerGround(x);
      padGlyph(g, x, y, 46, i >= this.padIndex ? COL.green : COL.dimmer, i >= this.padIndex, this.t);
      g.lineStyle(1, i >= this.padIndex ? COL.green : COL.dimmer, 0.35);
      g.lineBetween(x, y - 8, x, y - 40);
    });
    // The ship's ground shadow.
    const sx = this.ship.x;
    g.lineStyle(1, COL.amber, 0.3);
    g.lineBetween(sx, this.ship.y + 18, sx, this.landerGround(sx) - 3);
  }

  drawScrambleTape(g) {
    const floor = [], ceil = [];
    for (let i = 0; i <= 80; i++) {
      const p = clamp(this.chartProgress + i * 0.0006 * this.timeZoom, 0, 1);
      floor.push([(i / 80) * W, this.scrambleFloor(p)]);
      ceil.push([(i / 80) * W, this.scrambleCeil(p)]);
    }
    this.strokeSeries(g, floor, COL.teal, 2);
    this.strokeSeries(g, ceil, COL.dimmer, 1.4);
    g.fillStyle(0x0a1a20, 0.5);
    g.beginPath(); g.moveTo(0, BOT); floor.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W, BOT); g.closePath(); g.fillPath();
    g.fillStyle(0x080f14, 0.85);
    g.beginPath(); g.moveTo(0, TOP); ceil.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W, TOP); g.closePath(); g.fillPath();
  }

  drawCorridor(g) {
    const floor = [], ceil = [];
    for (let i = 0; i <= 80; i++) {
      const p = clamp(this.chartProgress + i * 0.0009 * this.timeZoom, 0, 1);
      floor.push([(i / 80) * W, this.corridorFloor(p)]);
      ceil.push([(i / 80) * W, this.corridorCeil(p)]);
    }
    this.strokeSeries(g, floor, COL.teal, 2);
    this.strokeSeries(g, ceil, COL.red, 2);
    // Printed notes in the walls: the corridor is made of paper.
    for (let i = 0; i < 18; i++) {
      const x = ((i * 97 + this.scroll * 1400) % (W + 80)) - 40;
      const yTop = this.corridorCeil(clamp(this.chartProgress + x / W * 0.0009 * this.timeZoom, 0, 1));
      const yBot = this.corridorFloor(clamp(this.chartProgress + x / W * 0.0009 * this.timeZoom, 0, 1));
      note(g, x, yTop - 14, 24, 12, COL.red);
      note(g, x, yBot + 14, 24, 12, COL.teal);
    }
  }

  drawWalls(g) {
    const L = [], R = [];
    for (let i = 0; i <= 90; i++) {
      const p = clamp(this.chartProgress + i * 0.0007 * this.timeZoom, 0, 1);
      const y = BOT - (i / 90) * (BOT - TOP);
      L.push([this.wallL(p), y]);
      R.push([this.wallR(p), y]);
    }
    this.strokeSeries(g, L, COL.teal, 2);
    this.strokeSeries(g, R, COL.teal, 2);
    g.fillStyle(0x0a1a20, 0.5);
    g.beginPath(); g.moveTo(0, TOP); L.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(0, BOT); g.closePath(); g.fillPath();
    g.beginPath(); g.moveTo(W, TOP); R.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W, BOT); g.closePath(); g.fillPath();
    // Rungs: the tape being read vertically.
    g.lineStyle(1, COL.dimmer, 0.28);
    for (let i = 0; i < 90; i += 6) {
      const p = clamp(this.chartProgress + i * 0.0007 * this.timeZoom, 0, 1);
      const y = BOT - (i / 90) * (BOT - TOP);
      g.lineBetween(this.wallL(p), y, this.wallR(p), y);
    }
  }

  drawRing(g) {
    if (this.castle) { this.drawStarCastle(g); return; }
    const pts = [];
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * TAU;
      const r = this.ringR(this.ringP(a));
      pts.push([640 + Math.cos(a) * r, 350 + Math.sin(a) * r]);
    }
    this.strokeSeries(g, pts, COL.teal, 2);
    g.lineStyle(1, COL.dimmer, 0.5);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      const r0 = this.ringR(this.ringP(a));
      g.lineBetween(640 + Math.cos(a) * (r0 - 4), 350 + Math.sin(a) * (r0 - 4), 640 + Math.cos(a) * (r0 + 6), 350 + Math.sin(a) * (r0 + 6));
    }
    exchangeGlyph(g, 640, 350, 18, COL.amber);
    g.lineStyle(1, COL.dimmer, 0.25);
    g.strokeCircle(640, 350, 268);
    g.strokeCircle(640, 350, 340);
  }

  drawOblique(g) {
    // The ridge as a set of vertical slats: a Zaxxon wall made of prices.
    const step = 22;
    const base = 560;
    for (let i = 0; i <= 40; i++) {
      const x = 200 + i * step;
      const p = clamp(this.chartProgress + i * 0.0025 * this.timeZoom, 0, 1);
      const h = this.tape.at(p);
      const ridge = base - h * 180;
      g.lineStyle(1, COL.teal, 0.55);
      g.lineBetween(x, ridge, x, base + 34);
      g.lineStyle(2, COL.teal, 0.85);
      g.lineBetween(x, ridge, x + step, base - this.tape.at(clamp(p + 0.0025 * this.timeZoom, 0, 1)) * 180);
      g.lineStyle(1, COL.amber, 0.4);
      g.lineBetween(x, ridge, x + step * 0.6, ridge - 10);
      g.lineStyle(1, COL.dimmer, 0.25);
      g.lineBetween(x, base + 34, x + step, base + 34);
    }
    g.lineStyle(1, COL.dimmer, 0.25);
    for (let y = 250; y < base; y += 28) g.lineBetween(120, y, 1180, y);
  }

  strokeSeries(g, pts, color, width) {
    g.lineStyle(width, color, 0.9);
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.strokePath();
  }

  // ── Newer grammar art ───────────────────────────────────────────────────
  drawBreach(g) {
    const floor = [], ceil = [];
    for (let i = 0; i <= 80; i++) {
      const x = (i / 80) * W;
      floor.push([x, this.hullFloor(x)]);
      ceil.push([x, this.hullCeil(x)]);
    }
    g.fillStyle(0x0a1a20, 0.72);
    g.beginPath(); g.moveTo(0, BOT); floor.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W, BOT); g.closePath(); g.fillPath();
    g.fillStyle(0x080f14, 0.9);
    g.beginPath(); g.moveTo(0, TOP); ceil.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W, TOP); g.closePath(); g.fillPath();
    this.strokeSeries(g, floor, COL.teal, 2);
    this.strokeSeries(g, ceil, COL.amber, 1.4);
    for (const lock of this.breachLocks) {
      const y = this.hullFloor(lock.x) - 18;
      const lc = lock.open ? COL.green : COL.red;
      g.lineStyle(2, lc, 0.95);
      // A padlock: shackle, body, keyhole. The old box-with-a-diagonal read as
      // the renderer's missing-art placeholder, not as a lock.
      g.strokeEllipse(lock.x, y - 7, 18, 15);
      g.fillStyle(0x08131a, 1); g.fillRect(lock.x - 13, y - 2, 26, 19);
      g.strokeRect(lock.x - 13, y - 2, 26, 19);
      g.fillStyle(lc, 0.9); g.fillCircle(lock.x, y + 5, 2.6);
      g.lineBetween(lock.x, y + 7, lock.x, y + 11);
      if (!lock.open) {
        for (let i = 0; i < lock.hp; i++) {
          g.fillStyle(COL.red, 0.9);
          g.fillCircle(lock.x - 9 + i * 6, y + 21, 2);
        }
      } else {
        g.lineStyle(1, COL.green, 0.6);
        g.strokeCircle(lock.x, y, 20 + Math.sin(this.t * 4) * 2);
      }
    }
    if (this.exitOpen) {
      const hy = (this.hullFloor(W - 40) + this.hullCeil(W - 40)) / 2;
      g.lineStyle(3, COL.green, 0.9);
      g.strokeRect(W - 62, hy - 46, 24, 92);
      g.lineStyle(1, COL.green, 0.5);
      for (let i = 0; i < 5; i++) g.lineBetween(W - 62, hy - 40 + i * 18, W - 38, hy - 40 + i * 18);
    }
  }

  drawFacility(g) {
    const plan = [];
    for (let i = 0; i <= 60; i++) {
      const x = (i / 60) * W;
      plan.push([x, this.planY(x)]);
    }
    this.strokeSeries(g, plan, COL.teal, 2);
    for (const b of this.briefs) {
      const y = this.planY(b.x);
      g.lineStyle(1, b.taken ? COL.dimmer : COL.amber, 0.5);
      g.strokeRect(b.x - 70, y - 56, 140, 112);
      g.lineBetween(b.x - 70, y - 56, b.x - 70, y - 46);
      if (!b.taken) {
        g.fillStyle(COL.amber, 0.85);
        g.fillRect(b.x - 9, y - 6, 18, 13);
        g.lineStyle(1, COL.ink, 0.9);
        g.lineBetween(b.x - 4, y - 7, b.x - 4, y - 10);
        g.lineBetween(b.x + 4, y - 7, b.x + 4, y - 10);
      }
    }
    const dy = this.planY(W - 70);
    g.lineStyle(this.doorOpen ? 3 : 2, this.doorOpen ? COL.green : COL.red, 0.9);
    g.strokeRect(W - 82, dy - 42, 18, 84);
    g.lineStyle(1, COL.dimmer, 0.5);
    g.lineBetween(56, TOP + 40, 56, BOT - 40);
    g.lineBetween(W - 56, TOP + 40, W - 56, BOT - 40);
  }

  drawLoopField(g) {
    const field = [];
    for (let i = 0; i <= 60; i++) {
      const x = (i / 60) * W;
      field.push([x, this.loopY(x)]);
    }
    g.lineStyle(1, COL.violet, 0.55);
    for (let i = 0; i < field.length; i += 2) g.strokeCircle(field[i][0], field[i][1], 3);
    g.lineStyle(1, COL.dimmer, 0.35);
    g.beginPath(); field.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokePath();
    if (this.loopPts.length > 1) {
      g.lineStyle(2, this.looping ? COL.violet : COL.teal, 0.95);
      g.beginPath();
      this.loopPts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
      g.strokePath();
      if (this.looping) {
        g.lineStyle(1, COL.dimmer, 0.5);
        g.lineBetween(this.loopPts[this.loopPts.length - 1].x, this.loopPts[this.loopPts.length - 1].y, this.loopPts[0].x, this.loopPts[0].y);
      }
    }
    for (let i = 0; i < 3; i++) {
      g.fillStyle(i < Math.floor(this.loopCharge) ? COL.violet : COL.dimmer, 0.9);
      g.fillRect(W / 2 - 26 + i * 20, H - 112, 12, 5);
    }
  }

  drawContainment(g) {
    const core = [];
    for (let i = 0; i <= 60; i++) {
      const x = (i / 60) * W;
      core.push([x, this.coreY(x)]);
    }
    g.lineStyle(5, COL.amber, 0.16);
    g.beginPath(); core.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokePath();
    this.strokeSeries(g, core, COL.amber, 2);
    g.lineStyle(1, COL.dimmer, 0.35);
    for (let i = 0; i < core.length; i += 4) g.lineBetween(core[i][0], core[i][1] - 8, core[i][0], core[i][1] + 8);
    g.fillStyle(0x05070a, 0.8); g.fillRect(W / 2 - 90, 88, 180, 8);
    g.lineStyle(1, COL.dimmer, 0.7); g.strokeRect(W / 2 - 90, 88, 180, 8);
    g.fillStyle(COL.red, 0.9); g.fillRect(W / 2 - 89, 89, Math.min(1, this.coreHeat / 8) * 178, 6);
    g.lineStyle(1, COL.red, 0.6); g.strokeRect(W / 2 - 90, 88, 180, 8);
  }

  drawDogfight(g) {
    g.lineStyle(1, COL.dimmer, 0.3);
    g.strokeRect(60, TOP + 40, W - 120, BOT - TOP - 80);
    const horizon = [];
    for (let i = 0; i <= 40; i++) {
      const x = 60 + (i / 40) * (W - 120);
      horizon.push([x, 300 + (1 - this.tape.at(this.zoomP(x, 0.2))) * 180]);
    }
    this.strokeSeries(g, horizon, COL.teal, 1);
    g.lineStyle(1, COL.amber, 0.45);
    g.lineBetween(W - 92, TOP + 56, W - 72, TOP + 76);
    g.lineBetween(W - 92, TOP + 76, W - 72, TOP + 56);
  }

  drawArmor(g) {
    const ridge = [];
    for (let i = 0; i <= 50; i++) {
      const x = (i / 50) * W;
      ridge.push([x, 300 + (1 - this.tape.at(this.zoomP(x, 0.2))) * 150]);
    }
    g.fillStyle(0x0a1a20, 0.55);
    g.beginPath(); ridge.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineTo(W, BOT); g.lineTo(0, BOT); g.closePath(); g.fillPath();
    this.strokeSeries(g, ridge, COL.teal, 1.4);
    g.lineStyle(2, COL.amber, 0.8);
    g.lineBetween(60, this.armorY() + 18, W - 60, this.armorY() + 18);
    for (const c of this.armorCover) {
      g.fillStyle(0x0a1a20, 0.9);
      g.fillRect(c.x - c.w / 2, c.y, c.w, c.h);
      g.lineStyle(1, COL.dimmer, 0.7);
      g.strokeRect(c.x - c.w / 2, c.y, c.w, c.h);
    }
    if (this.tank && this.tank.respawn <= 0) this.drawTank(g, this.tank.x, this.armorY(), COL.red, 1);
  }

  drawSea(g) {
    g.fillStyle(0x071019, 0.9); g.fillRect(0, TOP, W, BOT - TOP);
    const coast = [];
    for (let i = 0; i <= 60; i++) {
      const x = (i / 60) * W;
      coast.push([x, this.seaY(x)]);
    }
    g.fillStyle(0x0a2a33, 0.7);
    g.beginPath(); coast.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineTo(W, BOT); g.lineTo(0, BOT); g.closePath(); g.fillPath();
    this.strokeSeries(g, coast, COL.teal, 2);
    g.lineStyle(1, COL.dimmer, 0.4);
    for (let i = 0; i < 16; i++) {
      const x = (i * 83 + this.scroll * 900) % W;
      const y = this.seaY(x) + 14 + (i % 3) * 9;
      g.lineBetween(x, y, x + 22, y);
    }
    g.lineStyle(1, COL.amber, 0.35);
    for (let i = 0; i < 5; i++) g.lineBetween(0, TOP + 60 + i * 60, W, TOP + 60 + i * 60);
  }

  drawRoad(g) {
    const pts = [];
    for (let y = TOP + 20; y <= BOT - 10; y += 14) pts.push({ y, x: this.roadX(y) });
    const half = this.roadHalf();
    g.fillStyle(0x101820, 0.96);
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p.x - half, p.y) : g.moveTo(p.x - half, p.y)));
    for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i].x + half, pts[i].y);
    g.closePath(); g.fillPath();
    for (const sgn of [-1, 1]) {
      g.lineStyle(2, sgn < 0 ? COL.teal : COL.amber, 0.8);
      g.beginPath();
      pts.forEach((p, i) => (i ? g.lineTo(p.x + sgn * half, p.y) : g.moveTo(p.x + sgn * half, p.y)));
      g.strokePath();
    }
    // Lane dashes: the road's centre is the tape, so the dashes bend with it.
    g.lineStyle(1, COL.dimmer, 0.55);
    for (let i = 0; i < pts.length; i += 2) {
      const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)];
      g.lineBetween(p.x, p.y, q.x, q.y);
    }
    g.lineStyle(1, COL.paper, 0.22);
    for (let i = 0; i < pts.length; i += 3) {
      const p = pts[i];
      g.lineBetween(p.x - half + 18, p.y, p.x - half + 46, p.y);
      g.lineBetween(p.x + half - 46, p.y, p.x + half - 18, p.y);
    }
    if (this.stage.mode === 'circuit') {
      for (const c of this.checkpoints) {
        if (c.done) continue;
        const y = 520 - ((c.f - this.progress) / 0.22) * 240;
        if (y < TOP + 20 || y > BOT - 10) continue;
        const x = this.roadX(y);
        g.lineStyle(2, COL.green, 0.8);
        g.lineBetween(x - half, y, x + half, y);
      }
    }
    if (this.stage.mode === 'rally') {
      for (const f of this.rallyFlags) {
        if (f.got || f.missed) continue;
        const y = 520 - ((f.f - this.progress) / 0.22) * 240;
        if (y < TOP + 20 || y > BOT - 10) continue;
        const x = this.roadX(y);
        g.lineStyle(2, f.got ? COL.green : COL.amber, 0.85);
        g.lineBetween(x - half + 16, y, x + half - 16, y);
        g.lineBetween(x - half + 16, y, x - half + 16, y - 22);
        g.lineBetween(x + half - 16, y, x + half - 16, y - 22);
        g.fillStyle(COL.amber, 0.8);
        g.fillTriangle(x - 8, y - 18, x + 10, y - 12, x - 8, y - 6);
      }
    }
    g.lineStyle(1, COL.dimmer, 0.5);
    g.lineBetween(60, BOT - 18, W - 60, BOT - 18);
  }

  drawGravity(g) {
    const contour = [];
    for (let i = 0; i <= 50; i++) {
      const x = (i / 50) * W;
      contour.push([x, 240 + (1 - this.tape.at(this.zoomP(x, 0.2))) * 240]);
    }
    g.lineStyle(1, COL.dimmer, 0.3);
    g.beginPath(); contour.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokePath();
    g.fillStyle(0x101820, 0.95); g.fillCircle(640, 360, 92);
    g.lineStyle(2, COL.amber, 0.8); g.strokeCircle(640, 360, 92);
    g.lineStyle(1, COL.dimmer, 0.45);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + this.t * 0.1;
      g.lineBetween(640 + Math.cos(a) * 96, 360 + Math.sin(a) * 96, 640 + Math.cos(a) * 128, 360 + Math.sin(a) * 128);
    }
    g.lineStyle(1, COL.teal, 0.3);
    g.strokeEllipse(640, 360, 300, 240);
    for (const b of this.bunkers) {
      if (b.hp <= 0) continue;
      const p = this.bunkerPos(b);
      g.fillStyle(COL.red, 0.15);
      g.fillTriangle(p.x + Math.cos(p.a) * 16, p.y + Math.sin(p.a) * 16, p.x + Math.cos(p.a + 2.5) * 13, p.y + Math.sin(p.a + 2.5) * 13, p.x + Math.cos(p.a - 2.5) * 13, p.y + Math.sin(p.a - 2.5) * 13);
      g.lineStyle(2, COL.red, 0.9);
      g.strokeTriangle(p.x + Math.cos(p.a) * 16, p.y + Math.sin(p.a) * 16, p.x + Math.cos(p.a + 2.5) * 13, p.y + Math.sin(p.a + 2.5) * 13, p.x + Math.cos(p.a - 2.5) * 13, p.y + Math.sin(p.a - 2.5) * 13);
      for (let i = 0; i < b.hp; i++) { g.fillStyle(COL.amber, 0.8); g.fillCircle(p.x - 8 + i * 8, p.y + 22, 2); }
    }
  }

  /** Eight later readings share the field grammar but not the same painting.
   *  The tape is still the horizon; the marks are the load-bearing claims. */
  drawField(g) {
    const mode = this.stage.mode;
    g.fillStyle(0x071014, 0.65);
    g.fillRect(0, TOP, W, BOT - TOP);
    if (mode === 'ford') {
      // The ford: a shallow blue band, five home banks and lane ticks. It is
      // scenery first; the five homes are the load-bearing marks drawn below.
      g.fillStyle(0x0d2a35, 0.9);
      g.fillRect(0, TOP, W, 110);
      g.lineStyle(1, COL.blue, 0.35);
      for (let x = 40; x < W; x += 80) g.lineBetween(x, TOP + 18, x + 36, TOP + 92);
      for (let y = 180; y < BOT - 40; y += 54) g.lineBetween(40, y, W - 40, y);
    } else if (mode === 'grid') {
      // A painted grid: every cell edge is a claim the player can read.
      g.lineStyle(1, COL.teal, 0.28);
      for (let x = 210; x <= W - 210; x += 215) g.lineBetween(x, 200, x, 500);
      for (let y = 200; y <= 500; y += 150) g.lineBetween(210, y, W - 210, y);
      g.lineStyle(2, COL.amber, 0.5);
      g.strokeRect(210, 200, W - 420, 300);
    } else if (mode === 'round') {
      // A closed round: three posts on a circuit, with the tape as the hub.
      g.lineStyle(1, COL.teal, 0.35);
      g.strokeEllipse(640, 360, 520, 250);
      g.strokeEllipse(640, 360, 360, 170);
      g.lineStyle(2, COL.amber, 0.45);
      g.strokeCircle(640, 360, 54);
    }
    if (mode === 'ford') {
      // Homes are drawn as banks so a missing mark reads as an empty berth.
      for (const m of this.fieldMarks) {
        g.lineStyle(2, m.taken ? COL.dimmer : COL.green, m.taken ? 0.4 : 0.8);
        g.lineBetween(m.x - 28, m.y + 26, m.x + 28, m.y + 26);
      }
    }
    // The tape under the field: a horizon the player can read but not touch.
    const pts = [];
    for (let i = 0; i <= 60; i++) {
      const p = clamp(this.chartProgress + i / 60 * 0.18 * this.timeZoom, 0, 1);
      pts.push([(i / 60) * W, BOT - 24 - this.tape.at(p) * 52]);
    }
    g.lineStyle(1, COL.teal, 0.55);
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokePath();
    g.lineStyle(1, COL.dimmer, 0.25);
    for (let x = 80; x < W; x += 120) g.lineBetween(x, TOP + 20, x, BOT - 20);
    if (mode === 'tread' || mode === 'deckbattle') {
      g.lineStyle(1, COL.amber, 0.2);
      for (let y = TOP + 50; y < BOT; y += 90) g.lineBetween(50, y, W - 50, y);
    }
    for (const m of this.fieldMarks) {
      if (m.taken) continue;
      const r = 20 + Math.sin(this.t * 3 + m.i) * 2;
      g.lineStyle(2, m.kind === 'air' ? COL.blue : COL.amber, 0.95);
      g.strokeRect(m.x - r, m.y - r, r * 2, r * 2);
      g.lineStyle(1, COL.dimmer, 0.6);
      g.lineBetween(m.x - r - 8, m.y, m.x + r + 8, m.y);
      g.lineBetween(m.x, m.y - r - 8, m.x, m.y + r + 8);
      g.strokeCircle(m.x, m.y, r + 8);
    }
    g.lineStyle(1, COL.dimmer, 0.35);
    g.lineBetween(52, TOP + 24, 52, BOT - 24);
    g.lineBetween(W - 52, TOP + 24, W - 52, BOT - 24);
  }

  drawSecret(g) {
    const q = this.secretGlyph;
    const a = 0.10 + 0.05 * Math.sin(this.t * 1.7 + q.x * 0.01);
    g.lineStyle(1, COL.paper, a);
    g.strokeCircle(q.x - 10, q.y - 4, 10);
    g.strokeCircle(q.x + 10, q.y - 4, 10);
    g.lineBetween(q.x - 20, q.y + 2, q.x + 20, q.y + 2);
    // A very small cow, made of four strokes. No label: the player has to see
    // it, the same way the cloud cow was seen rather than announced.
    g.lineStyle(1, COL.paper, a * 1.6);
    g.strokeRect(q.x - 7, q.y - 4, 14, 8);
    g.lineBetween(q.x - 7, q.y + 4, q.x - 8, q.y + 9);
    g.lineBetween(q.x + 7, q.y + 4, q.x + 8, q.y + 9);
    g.lineBetween(q.x + 8, q.y - 2, q.x + 12, q.y - 8);
  }

  drawSpecialFlag(g) {
    const sf = this.specialFlag;
    if (!sf || sf.got) return;
    const x = 640 + Math.sin(sf.f * 9) * 300;
    const y = 430;
    g.lineStyle(2, COL.amber, 0.9);
    g.lineBetween(x, y - 74, x, y - 10);
    g.lineStyle(2, COL.amber, 0.95);
    g.strokeTriangle(x, y - 74, x + 34, y - 60, x, y - 46);
    g.lineStyle(1, COL.dimmer, 0.7);
    g.lineBetween(x + 8, y - 66, x + 22, y - 63);
    g.lineBetween(x + 22, y - 63, x + 10, y - 58);
    g.lineBetween(x + 10, y - 58, x + 24, y - 55);
  }

  drawVault(g) {
    g.lineStyle(1, COL.dimmer, 0.45);
    g.strokeRect(60, TOP + 40, W - 120, BOT - TOP - 80);
    for (const px of [360, 660, 940]) {
      g.lineStyle(1, COL.teal, 0.5);
      g.lineBetween(px, TOP + 60, px, BOT - 60);
      g.lineStyle(1, COL.dimmer, 0.3);
      for (let y = TOP + 70; y < BOT - 60; y += 26) g.lineBetween(px - 5, y, px + 5, y);
    }
    for (const h of this.heirlooms) {
      if (h.taken) continue;
      g.lineStyle(2, COL.violet, 0.9);
      g.strokeCircle(h.x, h.y, 15 + Math.sin(this.t * 3) * 2);
      g.lineBetween(h.x - 8, h.y, h.x + 8, h.y);
      g.lineBetween(h.x, h.y - 8, h.x, h.y + 8);
    }
    if (this.exitOpen) {
      g.lineStyle(3, COL.green, 0.9);
      g.strokeRect(W - 90, 300, 20, 170);
    }
    g.lineStyle(1, COL.amber, 0.35);
    g.lineBetween(80, BOT - 46, W - 80, BOT - 46);
  }

  drawTower(g) {
    if (this.stage.mode === 'keep') {
      // Keep banners, one per floor; the climb is a claim on the household.
      for (let i = 0; i < 3; i++) {
        const x = 140 + i * 90, y = this.towerFloors[i] - 70;
        g.lineStyle(1, COL.violet, 0.55);
        g.lineBetween(x, y, x, y + 44);
        g.fillStyle(COL.violet, 0.18); g.fillTriangle(x, y, x + 34, y + 10, x, y + 24);
      }
    }
    for (const [i, y] of this.towerFloors.entries()) {
      g.lineStyle(2, COL.teal, 0.75);
      g.lineBetween(80, y, W - 80, y);
      g.lineStyle(1, COL.dimmer, 0.3);
      for (let x = 100; x < W - 80; x += 40) g.lineBetween(x, y - 4, x + 16, y + 4);
    }
    // A ladder is drawn for its whole run between two floors, not as a 40 px
    // stub: the player has to be able to see the distance the climb costs.
    const ladderRun = (i, yLo, yHi, active) => {
      const x = this.towerLadders[i];
      g.lineStyle(2, COL.amber, active ? 0.95 : 0.42);
      g.lineBetween(x - 12, yLo, x - 12, yHi);
      g.lineBetween(x + 12, yLo, x + 12, yHi);
      for (let y = yLo - 14; y > yHi; y -= 18) {
        g.lineStyle(1, COL.amber, active ? 0.8 : 0.3);
        g.lineBetween(x - 12, y, x + 12, y);
      }
      if (this.climb && this.climb.i === i) {
        // The live rail is bracketed so reversing reads before it is pressed.
        g.lineStyle(1, COL.paper, 0.7);
        g.lineBetween(x - 18, yLo, x - 18, yHi);
        g.lineBetween(x + 18, yLo, x + 18, yHi);
      }
    };
    ladderRun(0, this.towerFloors[0], this.towerFloors[1], this.towerFloor === 0 || this.climb?.i === 0);
    ladderRun(1, this.towerFloors[1], this.towerFloors[2], this.towerFloor === 1 || this.climb?.i === 1);
    // The top-floor fire escape is scenery: there is no fourth storey.
    g.lineStyle(2, COL.amber, 0.4);
    g.lineBetween(this.towerLadders[2] - 12, this.towerFloors[2], this.towerLadders[2] - 12, this.towerFloors[2] - 40);
    g.lineBetween(this.towerLadders[2] + 12, this.towerFloors[2], this.towerLadders[2] + 12, this.towerFloors[2] - 40);
    for (let k = 1; k < 4; k++) g.lineBetween(this.towerLadders[2] - 12, this.towerFloors[2] - k * 10, this.towerLadders[2] + 12, this.towerFloors[2] - k * 10);
    for (const seal of this.towerSeals) {
      if (seal.taken) continue;
      g.lineStyle(2, COL.violet, 0.9);
      g.strokeCircle(seal.x, seal.y, 15 + Math.sin(this.t * 3) * 2);
      g.lineBetween(seal.x - 8, seal.y, seal.x + 8, seal.y);
    }
    if (this.exitOpen) {
      g.lineStyle(3, COL.green, 0.9);
      g.strokeRect(W - 100, 120, 20, 70);
    }
    g.lineStyle(1, COL.dimmer, 0.4);
    g.lineBetween(80, TOP + 30, 80, BOT - 20);
    g.lineBetween(W - 80, TOP + 30, W - 80, BOT - 20);
  }

  drawIsland(g) {
    g.fillStyle(0x0a1a2a, 0.85); g.fillRect(0, TOP, W, BOT - TOP);
    g.fillStyle(0x0a2a33, 0.55); g.fillRect(0, 330, W, BOT - 330);
    const shore = [];
    for (let i = 0; i <= 60; i++) {
      const x = (i / 60) * W;
      shore.push([x, this.islandGround(x)]);
    }
    g.fillStyle(0x1a2418, 0.85);
    g.beginPath(); shore.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineTo(W, BOT); g.lineTo(0, BOT); g.closePath(); g.fillPath();
    this.strokeSeries(g, shore, COL.amber, 2);
    for (let i = 0; i < 6; i++) {
      const x = 140 + i * 200;
      const y = this.islandGround(x);
      g.lineStyle(1, COL.teal, 0.5);
      g.lineBetween(x, y, x + 4, y - 40);
      g.lineBetween(x + 4, y - 40, x - 16, y - 54);
      g.lineBetween(x + 4, y - 40, x + 24, y - 56);
    }
    g.fillStyle(0x05070a, 0.8); g.fillRect(60, 86, 190, 8);
    g.lineStyle(1, COL.dimmer, 0.7); g.strokeRect(60, 86, 190, 8);
    g.fillStyle(this.stamina > 30 ? COL.green : COL.red, 0.9);
    g.fillRect(61, 87, Math.min(1, this.stamina / 100) * 188, 6);
  }

  drawHive(g) {
    // Each chamber's roof is the tape at its own historical slice. The whole
    // cross-section is on screen, so the player can see the way down before
    // the organs allow it.
    for (let i = 0; i < 4; i++) {
      const y0 = i === 0 ? TOP : this.hiveFloors[i - 1];
      const y1 = i < 3 ? this.hiveFloors[i] : BOT;
      const roof = [];
      for (let k = 0; k <= 30; k++) {
        const x = 70 + (k / 30) * (W - 140);
        const p = clamp(this.progress + i * 0.09 + k / 30 * 0.06, 0, 1);
        roof.push([x, y0 + 14 + (1 - this.tape.at(p)) * Math.max(10, (y1 - y0) * 0.34)]);
      }
      g.lineStyle(1, COL.teal, 0.55);
      g.beginPath(); roof.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokePath();
      g.lineStyle(1, COL.dimmer, 0.25);
      for (let k = 2; k < roof.length; k += 3) g.lineBetween(roof[k][0], roof[k][1], roof[k][0] - 7, roof[k][1] + 16);
      if (i < 3) {
        const fy = this.hiveFloors[i];
        const open = this.hiveStage > i;
        const gap = this.hiveHatches[i];
        if (open) {
          g.lineStyle(2, COL.green, 0.75);
          g.lineBetween(70, fy, gap - 52, fy);
          g.lineBetween(gap + 52, fy, W - 70, fy);
          g.lineStyle(1, COL.green, 0.5);
          g.lineBetween(gap - 52, fy, gap - 52, fy + 14);
          g.lineBetween(gap + 52, fy, gap + 52, fy + 14);
        } else {
          g.lineStyle(2, COL.amber, 0.8);
          g.lineBetween(70, fy, W - 70, fy);
          g.lineStyle(1, COL.dimmer, 0.4);
          for (let x = 90; x < W - 90; x += 34) g.lineBetween(x, fy - 4, x + 14, fy + 4);
        }
      }
    }
    for (const o of this.hiveOrgans) {
      if (o.taken) continue;
      g.lineStyle(2, COL.violet, 0.9);
      g.strokeCircle(o.x, o.y, 14 + Math.sin(this.t * 3 + o.i) * 2);
      g.lineStyle(1, COL.violet, 0.6);
      g.strokeCircle(o.x, o.y, 22);
    }
    g.lineStyle(2, this.hiveStage >= 3 ? COL.green : COL.red, 0.9);
    g.strokeCircle(640, BOT - 40, 24);
    g.lineStyle(1, COL.dimmer, 0.5);
    g.lineBetween(640 - 24, BOT - 40, 640 + 24, BOT - 40);
    g.lineBetween(640, BOT - 64, 640, BOT - 16);
    g.lineStyle(1, COL.dimmer, 0.4);
    g.lineBetween(70, TOP + 20, 70, BOT - 10);
    g.lineBetween(W - 70, TOP + 20, W - 70, BOT - 10);
    // The run's mosaic, one column per era and one row per chamber. The full
    // block only exists for a run that has flown every era's descent.
    const eras = [...new Set(this.run.stages.map((s) => s.baseId))];
    const seen = this.run.hiveSeen || {};
    const total = Object.values(seen).reduce((a, r) => a + r.filter(Boolean).length, 0);
    const mx = W - 62 - eras.length * 9;
    for (let c = 0; c < eras.length; c++) {
      for (let r = 0; r < 4; r++) {
        const on = seen[eras[c]]?.[r];
        g.fillStyle(on ? COL.green : COL.dimmer, on ? 0.9 : 0.22);
        g.fillRect(mx + c * 9, 96 + r * 9, 7, 7);
      }
    }
    g.lineStyle(1, COL.dimmer, 0.4);
    g.strokeRect(mx - 2, 94, eras.length * 9 + 2, 38);
  }

  drawRooms(g) {
    const labels = ['EARTH', 'FIRE', 'WATER', 'AIR'];
    for (let i = 0; i < 4; i++) {
      g.lineStyle(1, COL.dimmer, 0.35);
      g.lineBetween(60, 128 + i * 120, 60, 236 + i * 120);
      this.add && null;
    }
    for (let i = 0; i < 4; i++) {
      const y = 180 + i * 120;
      g.fillStyle(0x070c10, 0.0);
      // The element is printed on the left wall, not on the floor.
      g.lineStyle(1, COL.dimmer, 0.5);
      g.lineBetween(64, y - 6, 84, y - 6);
    }
    for (const wall of this.roomWalls) {
      const gapL = wall.gapX - wall.gapW / 2, gapR = wall.gapX + wall.gapW / 2;
      const intact = wall.max === 0 || wall.hp > 0;
      if (intact) {
        g.fillStyle(0x0a1a20, 0.92);
        g.fillRect(64, wall.y - 7, Math.max(0, gapL - 64), 14);
        g.fillRect(gapR, wall.y - 7, Math.max(0, W - 64 - gapR), 14);
        g.lineStyle(2, COL.red, 0.85);
        g.lineBetween(64, wall.y, gapL, wall.y);
        g.lineBetween(gapR, wall.y, W - 64, wall.y);
      }
      g.lineStyle(1, COL.amber, 0.5);
      g.lineBetween(gapL, wall.y - 5, gapL, wall.y + 5);
      g.lineBetween(gapR, wall.y - 5, gapR, wall.y + 5);
      if (wall.max > 0) {
        g.fillStyle(COL.red, 0.8);
        g.fillRect(W - 64 - 90, wall.y - 3, 90 * Math.max(0, wall.hp / wall.max), 4);
      }
    }
    for (const r of this.relics) {
      if (r.taken) continue;
      g.lineStyle(2, COL.violet, 0.9);
      g.strokeCircle(r.x, r.y, 16 + Math.sin(this.t * 3 + r.i) * 2);
      g.lineBetween(r.x - 9, r.y, r.x + 9, r.y);
      g.lineBetween(r.x, r.y - 9, r.x, r.y + 9);
    }
    for (const v of this.vaults) {
      if (v.hp <= 0) continue;
      g.lineStyle(2, COL.amber, 0.9);
      g.strokeRect(v.x - 14, v.y - 14, 28, 28);
      for (let i = 0; i < v.hp; i++) { g.fillStyle(COL.red, 0.85); g.fillCircle(v.x - 12 + i * 8, v.y + 22, 2); }
    }
    for (const hunter of this.hunters) {
      const r = 18 + Math.sin(hunter.t * 4) * 2;
      g.lineStyle(2, COL.red, 0.95);
      g.strokeTriangle(hunter.x, hunter.y - r, hunter.x + r * 0.9, hunter.y + r * 0.7, hunter.x - r * 0.9, hunter.y + r * 0.7);
      g.lineStyle(1, COL.pink, 0.8);
      g.strokeCircle(hunter.x, hunter.y, r + 5);
    }
    if (this.exitOpen) {
      g.lineStyle(3, COL.green, 0.9);
      g.strokeRect(W - 86, 300, 18, 160);
    }
    g.lineStyle(1, COL.dimmer, 0.4);
    g.lineBetween(64, TOP + 30, 64, BOT - 30);
    g.lineBetween(W - 64, TOP + 30, W - 64, BOT - 30);
  }

  drawLabyrinth(g) {
    const labMode = this.stage.mode;
    if (labMode === 'orchard') {
      // Rows of trees: passive cover that makes the maze read as an orchard.
      for (let i = 0; i < 7; i++) {
        const x = 160 + i * 160, y = 160 + (i % 2) * 70;
        g.lineStyle(1, COL.green, 0.45);
        g.lineBetween(x, y + 22, x, y + 44);
        g.strokeCircle(x, y + 10, 16);
        g.strokeCircle(x - 10, y + 16, 11);
        g.strokeCircle(x + 10, y + 16, 11);
      }
    } else if (labMode === 'turnstile') {
      // The gates rotate: the bar is a moving environmental hazard, not decor.
      for (const wall of this.mazeWalls) {
        const a = this.t * 0.8 + wall.y;
        g.lineStyle(2, COL.amber, 0.55);
        g.lineBetween(wall.gapX - 34, wall.y - 30, wall.gapX + Math.cos(a) * 34, wall.y + Math.sin(a) * 30);
      }
    }
    for (const wall of this.mazeWalls) {
      const gapL = wall.gapX - wall.gapW / 2, gapR = wall.gapX + wall.gapW / 2;
      g.fillStyle(0x0a1a20, 0.95);
      g.fillRect(wall.x, wall.y - wall.h / 2, Math.max(0, gapL - wall.x), wall.h);
      g.fillRect(gapR, wall.y - wall.h / 2, Math.max(0, wall.x + wall.w - gapR), wall.h);
      g.lineStyle(2, COL.red, 0.85);
      g.lineBetween(wall.x, wall.y, gapL, wall.y);
      g.lineBetween(gapR, wall.y, wall.x + wall.w, wall.y);
      g.lineStyle(1, COL.amber, 0.6);
      g.lineBetween(gapL, wall.y - wall.h, gapL, wall.y + wall.h);
      g.lineBetween(gapR, wall.y - wall.h, gapR, wall.y + wall.h);
      g.lineStyle(1, COL.dimmer, 0.45);
      for (let x = wall.x; x < gapL; x += 26) g.lineBetween(x, wall.y - wall.h / 2, x + 12, wall.y + wall.h / 2);
      for (let x = gapR; x < wall.x + wall.w; x += 26) g.lineBetween(x, wall.y - wall.h / 2, x + 12, wall.y + wall.h / 2);
    }
    for (const seal of this.seals) {
      if (seal.taken) continue;
      g.lineStyle(2, COL.violet, 0.9);
      g.strokeCircle(seal.x, seal.y, 16 + Math.sin(this.t * 3) * 2);
      g.lineBetween(seal.x - 8, seal.y, seal.x + 8, seal.y);
      g.lineBetween(seal.x, seal.y - 8, seal.x, seal.y + 8);
    }
    if (this.exitOpen) {
      g.lineStyle(3, COL.green, 0.9);
      g.strokeRect(W - 96, 250, 22, 220);
    }
  }

  drawOrbitWatch(g) {
    g.fillStyle(0x07111a, 0.6); g.fillRect(0, TOP, W, BOT - TOP);
    g.lineStyle(1, COL.dimmer, 0.28);
    for (let x = 80; x < W; x += 80) g.lineBetween(x, TOP + 20, x, BOT - 20);
    for (let y = TOP + 50; y < BOT; y += 50) g.lineBetween(60, y, W - 60, y);
    const sector = [];
    for (let i = 0; i <= 40; i++) {
      const x = 80 + (i / 40) * (W - 160);
      sector.push([x, 240 + (1 - this.tape.at(this.zoomP(x, 0.2))) * 240]);
    }
    this.strokeSeries(g, sector, COL.teal, 1.2);
    for (const anchor of this.stageEvents.slice(0, 3)) {
      const px = 120 + ((anchor.t ?? 0) % 1) * 0;
      g.lineStyle(1, COL.amber, 0.4);
      g.lineBetween(100 + (anchor.headline.length * 13) % (W - 240), TOP + 60, 100 + (anchor.headline.length * 13) % (W - 240), BOT - 60);
    }
    g.lineStyle(2, COL.green, 0.7);
    g.strokeRect(80, TOP + 34, W - 160, BOT - TOP - 68);
    g.fillStyle(0x05070a, 0.85); g.fillRect(80, 88, 200, 8);
    g.lineStyle(1, COL.dimmer, 0.7); g.strokeRect(80, 88, 200, 8);
    g.fillStyle(COL.green, 0.9); g.fillRect(81, 89, Math.min(1, (this.waves + this.waveKills / this.waveTarget) / 3) * 198, 6);
  }

  /** THE ASCENT: a storm-lit cliff, five ledges, three laurels and the altar. */
  drawIcarus(g) {
    g.fillStyle(0x0a1a2a, 0.3); g.fillRect(0, TOP, W, BOT - TOP);
    g.lineStyle(1, COL.grid2, 0.55);
    for (let x = 80; x < W; x += 120) g.lineBetween(x, TOP, x - 60, BOT);
    for (let i = 0; i < this.icarusPlatforms.length; i++) {
      const p = this.icarusPlatforms[i];
      g.lineStyle(2, i === this.icarusFloor - 1 ? COL.amber : COL.teal, 0.9);
      g.lineBetween(p.x, p.y, p.x + p.w, p.y);
      g.lineStyle(1, COL.dimmer, 0.45);
      for (let x = p.x + 8; x < p.x + p.w; x += 18) g.lineBetween(x, p.y + 2, x - 8, p.y + 14);
    }
    for (const l of this.icarusLaurels) {
      if (l.taken) continue;
      g.lineStyle(1.6, COL.green, 0.95);
      g.strokeCircle(l.x, l.y, 8);
      for (let i = 0; i < 5; i++) {
        const a = this.t * 0.8 + i * (TAU / 5);
        g.lineBetween(l.x + Math.cos(a) * 9, l.y + Math.sin(a) * 9, l.x + Math.cos(a) * 15, l.y + Math.sin(a) * 15);
      }
    }
    // The altar only reads as finished when every laurel is in hand.
    const open = this.icarusLaurels.every((l) => l.taken);
    g.lineStyle(2, open ? COL.green : COL.dimmer, 0.9);
    g.strokeRect(730, 122, 60, 28);
    g.lineBetween(724, 122, 760, 104); g.lineBetween(760, 104, 796, 122);
    g.lineStyle(1, open ? COL.green : COL.red, 0.7);
    g.lineBetween(760, 116, 760, 136); g.lineBetween(750, 132, 770, 132);
  }

  /** THE BEACHHEAD: barbed wire, three landing cages and the extraction. */
  drawRushn(g) {
    const ground = BOT - 40;
    g.fillStyle(0x101a12, 0.28); g.fillRect(0, TOP, W, BOT - TOP);
    g.lineStyle(1, COL.grid2, 0.45);
    const drift = (this.chartProgress * 1800) % 120;
    for (let x = -drift; x < W; x += 120) g.lineBetween(x, TOP, x + 90, BOT);
    g.lineStyle(2, COL.green, 0.8); g.lineBetween(0, ground + 20, W, ground + 20);
    g.lineStyle(1, COL.dimmer, 0.5);
    for (let x = 20; x < W; x += 46) {
      g.lineBetween(x, ground + 20, x + 10, ground + 10);
      g.lineBetween(x + 10, ground + 10, x + 20, ground + 20);
    }
    for (const t of this.rushTargets) {
      const y = t.y;
      g.lineStyle(1.6, t.taken ? COL.green : COL.amber, 0.95);
      g.strokeRect(t.x - 22, y - 34, 44, 40);
      for (let i = -2; i <= 2; i++) g.lineBetween(t.x + i * 8, y - 34, t.x + i * 8, y + 6);
      g.lineBetween(t.x - 22, y - 38, t.x + 22, y - 38);
      if (t.taken) { g.fillStyle(COL.green, 0.25); g.fillRect(t.x - 22, y - 34, 44, 40); }
    }
    const open = this.rushTargets.every((t) => t.taken);
    g.lineStyle(2, open ? COL.green : COL.dimmer, 0.9);
    g.strokeRect(W - 118, ground - 42, 58, 24);
    g.lineBetween(W - 100, ground - 18, W - 88, ground - 2);
    g.lineBetween(W - 76, ground - 18, W - 88, ground - 2);
    g.fillStyle(open ? COL.green : COL.dimmer, 0.7);
    g.fillTriangle(W - 112, ground - 50, W - 90, ground - 58, W - 90, ground - 42);
  }

  /** THE CLEARING FLEET: three planets, their clearing lines, one starbase. */
  drawNetrek(g) {
    g.fillStyle(0x050a14, 0.35); g.fillRect(0, TOP, W, BOT - TOP);
    for (let i = 0; i < 46; i++) {
      const x = (i * 137) % W;
      const y = TOP + ((i * 61) % (BOT - TOP));
      g.fillStyle(COL.paper, i % 7 ? 0.16 : 0.5);
      g.fillCircle(x, y, i % 7 ? 0.7 : 1.3);
    }
    for (const p of this.netPlanets) {
      g.lineStyle(1, p.claimed ? COL.green : COL.violet, 0.45);
      g.strokeCircle(p.x, p.y, p.r + 10);
      g.strokeEllipse(p.x, p.y, p.r * 2.8, 22);
      g.fillStyle(p.claimed ? COL.green : COL.violet, 0.16).fillCircle(p.x, p.y, p.r);
      g.lineStyle(1.4, p.claimed ? COL.green : COL.violet, 0.9);
      g.strokeCircle(p.x, p.y, p.r);
      g.lineBetween(p.x - p.r + 8, p.y, p.x + p.r - 8, p.y);
      g.lineBetween(p.x, p.y - p.r + 8, p.x, p.y + p.r - 8);
    }
    const baseX = 640, baseY = 360;
    g.lineStyle(1, this.netBaseOpen ? COL.green : COL.dimmer, 0.8);
    g.strokeCircle(baseX, baseY, 26);
    g.lineBetween(baseX - 34, baseY, baseX + 34, baseY);
    g.lineBetween(baseX, baseY - 34, baseX, baseY + 34);
    if (this.netBaseOpen) { g.lineStyle(1, COL.green, 0.3); g.strokeCircle(baseX, baseY, 54); }
  }

  /** THE BLACK HOARD: cave ledges, three relics and the redemption gate. */
  drawBlackTiger(g) {
    g.fillStyle(0x120a08, 0.38); g.fillRect(0, TOP, W, BOT - TOP);
    g.lineStyle(1, COL.amber, 0.16);
    for (let i = 0; i < 9; i++) {
      const x = 60 + i * 150, h = 60 + (i % 3) * 34;
      g.lineBetween(x, TOP, x + 40, TOP + h);
      g.lineBetween(x + 40, TOP + h, x + 10, TOP + h + 40);
    }
    for (let i = 0; i < this.btPlatforms.length; i++) {
      const p = this.btPlatforms[i];
      g.lineStyle(2, i === this.btFloor - 1 ? COL.amber : COL.orange || COL.amber, 0.9);
      g.lineBetween(p.x, p.y, p.x + p.w, p.y);
      g.lineStyle(1, COL.dimmer, 0.45);
      for (let x = p.x + 10; x < p.x + p.w; x += 24) g.lineBetween(x, p.y + 2, x - 10, p.y + 18);
    }
    for (const r of this.btRelics) {
      if (r.taken) continue;
      g.lineStyle(1.6, COL.amber, 0.95);
      g.strokeCircle(r.x, r.y, 9);
      g.strokeRect(r.x - 4, r.y - 4, 8, 8);
      g.lineBetween(r.x - 12, r.y, r.x + 12, r.y);
    }
    const open = this.btRelics.every((r) => r.taken);
    g.lineStyle(2, open ? COL.green : COL.dimmer, 0.9);
    g.strokeRect(W - 112, BOT - 120, 60, 90);
    g.lineBetween(W - 100, BOT - 120, W - 60, BOT - 120);
    g.lineBetween(W - 82, BOT - 120, W - 82, BOT - 30);
  }

  /** THE FOUR-WAY SPLIT / THE SECOND LIEN: a top-down guild vault. */
  drawGauntlet(g) {
    g.fillStyle(0x0e0a18, 0.38); g.fillRect(0, TOP, W, BOT - TOP);
    g.lineStyle(1, COL.grid2, 0.55);
    for (let x = 40; x < W; x += 80) g.lineBetween(x, TOP, x, BOT);
    for (let y = TOP; y < BOT; y += 60) g.lineBetween(0, y, W, y);
    // Pillars: cover, not collision, so the room stays readable.
    for (const [x, y] of [[390, 230], [770, 230], [390, 470], [770, 470]]) {
      g.lineStyle(1, COL.dimmer, 0.55);
      g.strokeRect(x - 26, y - 26, 52, 52);
      g.strokeRect(x - 14, y - 14, 28, 28);
    }
    for (const k of this.gauntletKeys) {
      if (k.taken) continue;
      g.lineStyle(1.6, COL.violet, 0.95);
      g.strokeCircle(k.x, k.y - 8, 7);
      g.lineBetween(k.x, k.y - 1, k.x, k.y + 16);
      g.lineBetween(k.x, k.y + 12, k.x + 9, k.y + 12);
      g.lineBetween(k.x, k.y + 16, k.x + 7, k.y + 16);
    }
    g.lineStyle(2, this.gauntletExit ? COL.green : COL.dimmer, 0.9);
    g.strokeRect(W - 106, 250, 54, 150);
    g.lineBetween(W - 92, 250, W - 92, 400);
    if (this.gauntletExit) { g.fillStyle(COL.green, 0.12); g.fillRect(W - 106, 250, 54, 150); }
  }

  /** THE TWO-COLUMN LIFT: a pension corridor, two hand-raised columns, charges. */
  drawGyromite(g) {
    const ground = BOT - 20;
    g.fillStyle(0x0a1018, 0.4); g.fillRect(0, TOP, W, BOT - TOP);
    g.lineStyle(1, COL.grid2, 0.4);
    for (let x = 40; x < W; x += 100) g.lineBetween(x, TOP, x, BOT);
    g.lineStyle(2, COL.green, 0.85); g.lineBetween(0, ground, W, ground);
    if (this.gyroLedge) {
      g.lineStyle(2, COL.amber, 0.8);
      g.lineBetween(this.gyroLedge.x, this.gyroLedge.y, this.gyroLedge.x + this.gyroLedge.w, this.gyroLedge.y);
      g.lineStyle(1, COL.dimmer, 0.4);
      for (let x = this.gyroLedge.x + 10; x < this.gyroLedge.x + this.gyroLedge.w; x += 28) g.lineBetween(x, this.gyroLedge.y + 2, x - 8, this.gyroLedge.y + 18);
    }
    for (const gate of this.gyroGates) {
      const h = gate.up ? 44 : 210;
      const color = gate.label === 'RED' ? COL.red : COL.blue || COL.teal;
      g.lineStyle(3, color, 0.95);
      g.lineBetween(gate.x - 16, ground, gate.x - 16, ground - h);
      g.lineBetween(gate.x + 16, ground, gate.x + 16, ground - h);
      g.lineBetween(gate.x - 16, ground - h, gate.x + 16, ground - h);
      g.lineStyle(1, color, 0.35);
      for (let y = ground - 20; y > ground - h; y -= 20) g.lineBetween(gate.x - 16, y, gate.x + 16, y);
      g.fillStyle(color, 0.75).fillCircle(gate.x, ground - h - 8, 3);
    }
    for (const b of this.gyroBombs) {
      if (b.taken) continue;
      g.lineStyle(2, COL.amber, 0.95);
      g.strokeRect(b.x - 9, b.y - 13, 18, 26);
      g.lineBetween(b.x, b.y - 13, b.x + 6, b.y - 22);
      g.lineStyle(1, COL.amber, 0.6);
      g.lineBetween(b.x - 5, b.y - 4, b.x + 5, b.y - 4);
    }
    const open = this.gyroBombs.every((b) => b.taken);
    g.lineStyle(2, open ? COL.green : COL.dimmer, 0.85);
    g.strokeRect(W - 108, ground - 100, 56, 100);
    g.lineBetween(W - 88, ground - 100, W - 88, ground);
  }

  /** THE LIGHT-GUN COLLECTION: drifting bags, a crosshair and the receipt. */
  drawGumshoe(g) {
    g.fillStyle(0x0a0c14, 0.4); g.fillRect(0, TOP, W, BOT - TOP);
    g.lineStyle(1, COL.grid2, 0.45);
    for (let x = 60; x < W; x += 120) g.lineBetween(x, TOP, x + 60, BOT);
    for (const bag of this.gumBags) {
      if (bag.taken) continue;
      g.lineStyle(2, COL.green, 0.9);
      g.strokeCircle(bag.x, bag.y, bag.r);
      g.strokeRect(bag.x - 11, bag.y - 8, 22, 20);
      g.lineBetween(bag.x - 6, bag.y - 8, bag.x - 2, bag.y - 15);
      g.lineBetween(bag.x + 6, bag.y - 8, bag.x + 2, bag.y - 15);
      g.fillStyle(COL.green, 0.7).fillCircle(bag.x, bag.y + 2, 3);
      g.lineStyle(1, COL.green, 0.25);
      g.strokeCircle(bag.x, bag.y, bag.r + 8 + Math.sin(this.t * 3) * 2);
    }
    g.lineStyle(1, COL.paper, 0.5);
    g.strokeCircle(640, 360, 26);
    g.lineBetween(640, 320, 640, 336); g.lineBetween(640, 384, 640, 400);
  }

  /** THE LIQUIDITY MAZE: twelve dots, three pellets and four ghosts. */
  drawMunchkin(g) {
    g.fillStyle(0x0a0a18, 0.42); g.fillRect(0, TOP, W, BOT - TOP);
    g.lineStyle(1, COL.blue || COL.teal, 0.35);
    for (let x = 180; x <= 1060; x += 210) g.lineBetween(x, 170, x, 530);
    for (let y = 170; y <= 530; y += 120) g.lineBetween(180, y, 1060, y);
    g.lineStyle(1, COL.dimmer, 0.5);
    g.strokeRect(180, 170, 880, 360);
    for (const d of this.munchDots) {
      if (d.taken) continue;
      if (d.power) {
        g.fillStyle(COL.paper, 0.95).fillCircle(d.x, d.y, 9);
        g.lineStyle(1, COL.amber, 0.5); g.strokeCircle(d.x, d.y, 13);
      } else g.fillStyle(COL.paper, 0.7).fillCircle(d.x, d.y, 3.2);
    }
    for (const ghost of this.munchGhosts) {
      if (ghost.dead) continue;
      const col = this.munchPower > 0 ? COL.blue || COL.teal : ghost.color;
      g.lineStyle(1.6, col, 0.9);
      g.strokeCircle(ghost.x, ghost.y - 4, 11);
      g.lineBetween(ghost.x - 11, ghost.y + 8, ghost.x - 11, ghost.y + 16);
      g.lineBetween(ghost.x - 5, ghost.y + 8, ghost.x - 5, ghost.y + 16);
      g.lineBetween(ghost.x + 5, ghost.y + 8, ghost.x + 5, ghost.y + 16);
      g.lineBetween(ghost.x + 11, ghost.y + 8, ghost.x + 11, ghost.y + 16);
      g.lineBetween(ghost.x - 11, ghost.y + 16, ghost.x - 5, ghost.y + 11);
      g.lineBetween(ghost.x - 5, ghost.y + 16, ghost.x + 5, ghost.y + 11);
      g.lineBetween(ghost.x + 5, ghost.y + 16, ghost.x + 11, ghost.y + 11);
    }
    g.lineStyle(2, this.munchExit ? COL.green : COL.dimmer, 0.85);
    g.strokeRect(W - 100, TOP + 80, 54, BOT - TOP - 160);
  }

  /** THE DUNGEON CLAIM: three treasure rooms and a winged warden. */
  drawVenture(g) {
    g.fillStyle(0x100c08, 0.4); g.fillRect(0, TOP, W, BOT - TOP);
    for (let i = 0; i < 3; i++) {
      const x = 170 + i * 380;
      g.lineStyle(1.4, COL.amber, 0.5);
      g.strokeRect(x, 190, 300, 360);
      g.lineBetween(x, 190, x + 150, 150);
      g.lineBetween(x + 150, 150, x + 300, 190);
      g.lineStyle(1, COL.dimmer, 0.45);
      g.strokeRect(x + 112, 505, 76, 45);
      g.lineBetween(x + 130, 505, x + 130, 550);
    }
    for (const tr of this.venTreasures) {
      if (tr.taken) continue;
      g.lineStyle(2, COL.amber, 0.95);
      g.strokeRect(tr.x - 15, tr.y - 10, 30, 22);
      g.lineBetween(tr.x - 15, tr.y - 10, tr.x, tr.y - 18);
      g.lineBetween(tr.x, tr.y - 18, tr.x + 15, tr.y - 10);
      g.fillStyle(COL.amber, 0.4).fillRect(tr.x - 15, tr.y - 10, 30, 22);
    }
    const w = this.venWarden;
    if (w && !w.dead) {
      g.lineStyle(2.2, COL.red, 0.95);
      g.strokeCircle(w.x, w.y, w.r);
      g.lineBetween(w.x - w.r - 16, w.y - 10, w.x - w.r + 4, w.y);
      g.lineBetween(w.x - w.r - 16, w.y + 10, w.x - w.r + 4, w.y);
      g.lineBetween(w.x + w.r - 4, w.y, w.x + w.r + 16, w.y - 10);
      g.lineBetween(w.x + w.r - 4, w.y, w.x + w.r + 16, w.y + 10);
      g.lineBetween(w.x - 10, w.y - 10, w.x + 10, w.y - 10);
      g.fillStyle(COL.red, 0.15).fillCircle(w.x, w.y, w.r);
      g.fillStyle(COL.red, 0.8);
      g.fillRect(w.x - w.r, w.y - w.r - 14, w.r * 2 * (w.hp / w.max), 4);
    }
    g.lineStyle(2, this.venExit ? COL.green : COL.dimmer, 0.9);
    g.strokeRect(W - 100, 300, 54, 140);
  }

  /** THE COLLATERAL WALL: three tranches of bricks, a clearing line and a ball. */
  drawArkanoid(g) {
    g.lineStyle(1, COL.teal, 0.45);
    g.strokeRect(44, TOP + 10, W - 88, 272);
    for (const k of this.bricks) {
      if (!k.alive) continue;
      g.fillStyle(k.color, 0.16); g.fillRect(k.x, k.y, k.w, k.h);
      g.lineStyle(1, k.color, 0.8); g.strokeRect(k.x, k.y, k.w, k.h);
      g.lineStyle(1, k.color, 0.4);
      g.lineBetween(k.x + 8, k.y + 6, k.x + k.w - 8, k.y + 6);
      g.lineBetween(k.x + 8, k.y + 12, k.x + k.w - 8, k.y + 12);
    }
    const s = this.ship;
    g.fillStyle(COL.paper, 0.95).fillRoundedRect(s.x - 58, 596, 116, 7, 3);
    g.lineStyle(1.8, COL.amber, 0.95).strokeRoundedRect(s.x - 60, 594, 120, 11, 4);
    g.lineStyle(1, COL.paper, 0.45).lineBetween(s.x - 60, 610, s.x + 60, 610);
    if (this.ball) {
      const b = this.ball;
      // A claim in flight leaves a short trail. The trail is the difference
      // between a ball the player is tracking and a white pixel that vanishes.
      if (!b.stuck && b.trail) {
        for (let i = 0; i < b.trail.length; i++) {
          const t = b.trail[i];
          const a = (i / b.trail.length) * 0.22;
          g.fillStyle(COL.amber, a).fillCircle(t.x, t.y, Math.max(2, b.r * (i / b.trail.length)));
        }
      }
      const pulse = 1 + Math.sin((this.t || 0) * 4) * 0.08;
      g.fillStyle(COL.amber, 0.14).fillCircle(b.x, b.y, (b.r + 10) * pulse);
      g.fillStyle(b.stuck ? COL.paper : COL.amber, 1);
      g.fillCircle(b.x, b.y, b.r);
      g.fillStyle(COL.paper, 1).fillCircle(b.x, b.y, b.r * 0.44);
      g.lineStyle(2, b.stuck ? COL.amber : COL.paper, 0.92);
      g.strokeCircle(b.x, b.y, b.r + 3);
      if (b.stuck) {
        // The serve line is drawn, not implied: a player who has never seen
        // the wall knows the claim is waiting on Space.
        for (let i = 1; i <= 4; i++) {
          g.lineStyle(1, COL.amber, 0.3 - i * 0.05);
          g.lineBetween(b.x, b.y - 18 - i * 10, b.x, b.y - 24 - i * 10);
        }
        g.lineStyle(1.4, COL.amber, 0.75);
        g.beginPath();
        g.moveTo(b.x - 7, b.y - 34); g.lineTo(b.x, b.y - 43); g.lineTo(b.x + 7, b.y - 34);
        g.strokePath();
      }
    }
  }

  /** THE ARMOURED CLAIM: a ground field, a hull and a tracking turret. */
  drawAssault(g) {
    const s = this.ship;
    g.lineStyle(1, COL.grid2, 0.55);
    for (let y = TOP + 30; y < BOT; y += 58) g.lineBetween(0, y, W, y);
    g.lineStyle(1, COL.amber, 0.25);
    for (let x = 120; x < W; x += 160) g.lineBetween(x, TOP + 30, x, BOT);
    const n = this.assaultTargets.length || 3;
    for (let i = 0; i < n; i++) {
      g.fillStyle(i < this.assaultWave ? COL.green : COL.dimmer, 0.75);
      g.fillRect(W / 2 - n * 17 + i * 34, 126, 28, 5);
    }
    // Hull is upright; the turret is the part that aims. Filled and banded so
    // the player's tank never reads as a pickup among the red claim markers.
    g.fillStyle(0x0a1418, 0.94).fillRect(s.x - 22, s.y - 15, 44, 30);
    g.fillStyle(COL.teal, 0.18).fillRect(s.x - 18, s.y - 10, 36, 20);
    g.lineStyle(2, COL.teal, 0.95);
    g.strokeRect(s.x - 22, s.y - 15, 44, 30);
    g.lineStyle(2, COL.teal, 0.8);
    g.lineBetween(s.x - 25, s.y - 18, s.x + 25, s.y - 18);
    g.lineBetween(s.x - 25, s.y + 18, s.x + 25, s.y + 18);
    g.fillStyle(COL.amber, 0.95).fillCircle(s.x, s.y, 6);
    g.lineStyle(2.5, COL.amber, 0.95);
    g.lineBetween(s.x, s.y, s.x + Math.cos(s.angle ?? -Math.PI / 2) * 26, s.y + Math.sin(s.angle ?? -Math.PI / 2) * 26);
  }

  drawModeEnemy(g, e) {
    const x = e.x, y = e.y, r = e.r;
    if (e.kind === 'particle') {
      g.fillStyle(COL.amber, 0.9); g.fillCircle(x, y, r * 0.6);
      g.lineStyle(1, COL.red, 0.7); g.strokeCircle(x, y, r + Math.sin(e.t * 5) * 2);
    } else if (e.kind === 'fighter') {
      const a = e.angle || 0;
      g.lineStyle(2, COL.red, 0.95);
      g.strokeTriangle(x + Math.cos(a) * 16, y + Math.sin(a) * 16,
        x + Math.cos(a + 2.5) * 11, y + Math.sin(a + 2.5) * 11,
        x + Math.cos(a - 2.5) * 11, y + Math.sin(a - 2.5) * 11);
    } else if (e.kind === 'plane') {
      g.lineStyle(2, COL.red, 0.9);
      g.strokeTriangle(x, y + 13, x - 13, y - 9, x + 13, y - 9);
      g.lineBetween(x - 13, y - 2, x + 13, y - 2);
    } else if (e.kind === 'traffic' || e.kind === 'car') {
      this.drawCar(g, x, y, e.kind === 'car' ? COL.red : COL.dimmer, Math.PI, 0.92);
    } else if (e.kind === 'enforcer') {
      // The collection agency's field agent: hat, coat, badge and a drawn
      // sidearm. Gumshoe's room should read as a gallery, not a flight lane.
      g.lineStyle(1.8, COL.red, 0.92);
      g.strokeRect(x - 8, y - 4, 16, 13);
      g.strokeCircle(x, y - 10, 6);
      g.lineBetween(x - 7, y - 14, x + 7, y - 14);
      g.fillStyle(COL.amber, 0.9);
      g.fillRect(x - 2, y, 4, 4);
      g.lineStyle(1.4, COL.amber, 0.8);
      g.lineBetween(x + 8, y + 2, x + 14, y - 3);
      g.lineBetween(x + 14, y - 3, x + 14, y - 7);
    } else if (e.kind === 'guard') {
      // A room guard is a person, not a red square: shoulders, head, a visor
      // and a spear. The same plate serves the vault, the cave and the keep.
      g.lineStyle(1.8, COL.red, 0.92);
      g.lineBetween(x - 9, y + 14, x - 7, y + 2);
      g.lineBetween(x + 9, y + 14, x + 7, y + 2);
      g.strokeRect(x - 8, y - 3, 16, 12);
      g.strokeCircle(x, y - 9, 6);
      g.fillStyle(COL.red, 0.85);
      g.fillCircle(x - 2, y - 10, 1); g.fillCircle(x + 2, y - 10, 1);
      g.lineStyle(1.2, COL.amber, 0.8);
      g.lineBetween(x + 10, y - 2, x + 10, y - 18);
      g.lineBetween(x + 10, y - 18, x + 7, y - 14);
      g.lineBetween(x + 10, y - 18, x + 13, y - 14);
    } else if (e.kind === 'quanta') {
      g.lineStyle(1, COL.violet, 0.9);
      g.strokeCircle(x, y, r);
      g.fillStyle(COL.amber, 0.9); g.fillCircle(x, y, 3);
    } else if (e.kind === 'pursuer') {
      this.drawCar(g, x, y, COL.red, Math.PI, 1);
    } else if (e.kind === 'auditor') {
      g.lineStyle(2, COL.red, 0.9);
      g.strokeRect(x - 12, y - 12, 24, 24);
      g.lineBetween(x - 12, y, x + 12, y);
      g.fillStyle(COL.amber, 0.9); g.fillCircle(x, y - 4, 3);
    } else if (e.kind === 'crab') {
      g.lineStyle(2, COL.red, 0.9);
      g.strokeEllipse(x, y, 24, 14);
      g.lineBetween(x - 12, y - 2, x - 20, y - 8);
      g.lineBetween(x + 12, y - 2, x + 20, y - 8);
      g.lineBetween(x - 8, y + 6, x - 14, y + 13);
      g.lineBetween(x + 8, y + 6, x + 14, y + 13);
    } else if (e.kind === 'raider') {
      const a = e.angle || Math.PI / 2;
      g.lineStyle(2, COL.red, 0.9);
      g.strokeTriangle(x + Math.cos(a) * 14, y + Math.sin(a) * 14,
        x + Math.cos(a + 2.5) * 9, y + Math.sin(a + 2.5) * 9,
        x + Math.cos(a - 2.5) * 9, y + Math.sin(a - 2.5) * 9);
    } else if (e.kind === 'chopper') {
      // Rotor Wing: a rotor disc, a mast, a cabin and a tail boom. A box with
      // a diagonal is not a helicopter, and this is the mode's only hazard.
      g.lineStyle(1, COL.red, 0.5);
      g.strokeEllipse(x, y - 13, 48 + Math.sin(e.t * 9) * 2, 7);
      g.lineStyle(2, COL.red, 0.92);
      g.strokeEllipse(x, y, 21, 12);
      g.lineBetween(x, y - 13, x, y - 5);
      g.lineBetween(x + 10, y, x + 27, y - 4);
      g.lineBetween(x + 27, y - 4, x + 27, y - 11);
      g.lineBetween(x - 3, y + 6, x - 9, y + 13);
      g.lineBetween(x + 3, y + 6, x + 9, y + 13);
    } else if (e.kind === 'crawler') {
      // The Descent: three body segments, legs and antennae, so the hive's
      // crawler reads as an animal on the floor rather than a missing sprite.
      g.lineStyle(1.8, COL.red, 0.9);
      for (let i = -1; i <= 1; i++) g.strokeCircle(x + i * 7, y, 4.5);
      g.lineStyle(1.2, COL.red, 0.8);
      g.lineBetween(x - 11, y + 3, x - 16, y + 9);
      g.lineBetween(x - 4, y + 4, x - 6, y + 10);
      g.lineBetween(x + 4, y + 4, x + 6, y + 10);
      g.lineBetween(x + 11, y + 3, x + 16, y + 9);
      g.lineBetween(x - 3, y - 3, x - 5, y - 9);
      g.lineBetween(x + 3, y - 3, x + 5, y - 9);
    } else if (e.kind === 'harpy') {
      // Kid Icarus lineage: a wing, a body and a claw, drawn as strokes.
      g.lineStyle(1.8, COL.red, 0.92);
      g.strokeTriangle(x, y, x - 16, y - 9, x - 6, y + 6);
      g.strokeTriangle(x, y, x + 16, y - 9, x + 6, y + 6);
      g.lineBetween(x, y - 4, x, y + 8);
      g.lineBetween(x - 4, y + 8, x - 8, y + 14);
      g.lineBetween(x + 4, y + 8, x + 8, y + 14);
    } else if (e.kind === 'tank') {
      // Assault lineage: a hull and a turret that points at the nearest claim.
      const a = Math.atan2((this.ship?.y || 0) - y, (this.ship?.x || 0) - x);
      g.lineStyle(2, COL.red, 0.92);
      g.strokeRect(x - 15, y - 11, 30, 22);
      g.lineBetween(x - 15, y - 4, x + 15, y - 4);
      g.lineStyle(2, COL.amber, 0.9);
      g.lineBetween(x, y, x + Math.cos(a) * 22, y + Math.sin(a) * 22);
      g.strokeCircle(x, y, 5);
    } else if (e.kind === 'air') {
      // Dual Front's ground-attack aircraft: a straight wing and two struts.
      g.lineStyle(2, COL.red, 0.92);
      g.strokeTriangle(x, y + 13, x - 14, y - 7, x + 11, y - 7);
      g.lineBetween(x - 16, y - 1, x + 13, y - 1);
      g.lineStyle(1, COL.red, 0.7);
      g.lineBetween(x + 11, y - 7, x + 17, y - 12);
      g.lineBetween(x - 6, y + 3, x - 6, y + 9);
      g.lineBetween(x + 4, y + 3, x + 4, y + 9);
    } else {
      // The shared field hazard — also the catch-all: four rotors, a hub and a
      // hull. Every grammar in the 0.60/0.62 families draws this instead of the
      // old boxed diagonal placeholder, so an unhandled kind stays a real ship.
      g.lineStyle(1.4, COL.red, 0.9);
      g.strokeCircle(x, y, 7);
      g.lineBetween(x - 11, y - 11, x - 4, y - 4);
      g.lineBetween(x + 11, y - 11, x + 4, y - 4);
      g.lineBetween(x - 11, y + 11, x - 4, y + 4);
      g.lineBetween(x + 11, y + 11, x + 4, y + 4);
      g.lineStyle(1, COL.red, 0.7);
      g.strokeCircle(x - 12, y - 12, 3);
      g.strokeCircle(x + 12, y - 12, 3);
      g.strokeCircle(x - 12, y + 12, 3);
      g.strokeCircle(x + 12, y + 12, 3);
    }
    if (e.rare) {
      g.lineStyle(1, '#ffd27a', 0.9);
      g.strokeCircle(x, y, r + 6 + Math.sin((e.t || 0) * 4) * 2);
    }
  }

  drawCar(g, x, y, color, angle = 0, scale = 1) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const P = (px, py) => [x + px * c - py * s, y + px * s + py * c];
    const box = [[-10, -17], [10, -17], [10, 17], [-10, 17]].map(([px, py]) => P(px * scale, py * scale));
    g.fillStyle(color, 0.9);
    g.beginPath(); box.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); g.fillPath();
    g.lineStyle(1, COL.paper, 0.8);
    g.beginPath(); box.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); g.strokePath();
    g.lineStyle(1, COL.ink, 0.9);
    g.lineBetween(...P(-8, -14), ...P(-8, 14));
    g.lineBetween(...P(8, -14), ...P(8, 14));
  }

  drawTank(g, x, y, color, scale = 1) {
    g.fillStyle(color, 0.85);
    g.fillRect(x - 20 * scale, y - 14 * scale, 40 * scale, 14 * scale);
    g.lineStyle(1, COL.paper, 0.8);
    g.strokeRect(x - 20 * scale, y - 14 * scale, 40 * scale, 14 * scale);
    g.lineStyle(2, COL.paper, 0.9);
    g.lineBetween(x, y - 14 * scale, x, y - 30 * scale);
    g.lineStyle(1, COL.ink, 0.9);
    for (let i = -2; i <= 2; i++) g.lineBetween(x + i * 7 * scale, y, x + i * 7 * scale, y + 5 * scale);
  }

  drawBossBar(g) {
    const b = this.boss;
    const w = 520, x = W / 2 - w / 2, y = 676;
    g.lineStyle(1, COL.dimmer, 0.7); g.strokeRect(x, y, w, 10);
    const frac = Math.max(0, b.hp / b.max);
    g.fillStyle(b.exposed ? COL.red : COL.pink, 0.9);
    g.fillRect(x + 1, y + 1, (w - 2) * frac, 8);
    for (let i = 1; i < 3; i++) {
      g.lineStyle(1, COL.ink, 0.9);
      g.lineBetween(x + (w / 3) * i, y, x + (w / 3) * i, y + 10);
    }
  }

  drawHudFrame(g) {
    // The header grew from 52 to 96 px in v0.71: the objective, conditions
    // and KARMA are now readable at arm's length instead of being packed into
    // the old one-line band.
    g.fillStyle(0x05070a, 0.94);
    g.fillRect(0, 0, W, 96);
    g.fillRect(0, BOT, W, H - BOT);
    g.lineStyle(1, COL.teal, 0.35);
    g.lineBetween(0, 96, W, 96);
    g.lineBetween(0, BOT, W, BOT);
    frame(g, 8, 4, W - 16, 88, COL.teal, 0.25, 8);

    // Bars: hull, shield, fuel. Drawn, not filled with DOM.
    const bars = [
      [this.hull / this.maxHull, COL.red],
      [this.shield / this.m.shieldMax, COL.teal],
      [this.fuel / this.m.fuelMax, COL.amber],
    ];
    bars.forEach(([v, c], i) => {
      const y = H - 90 + i * 16;
      g.lineStyle(1, COL.dimmer, 0.7); g.strokeRect(170, y + 1, 150, 6);
      g.fillStyle(c, 0.9); g.fillRect(171, y + 2, Math.max(0, Math.min(1, v)) * 148, 4);
    });

    // Tape progress with anchor ticks.
    const px = W - 420, py = H - 32, pw = 300;
    g.lineStyle(1, COL.dimmer, 0.6); g.lineBetween(px, py, px + pw, py);
    g.lineStyle(2, COL.teal, 0.9); g.lineBetween(px, py, px + pw * Math.min(1, this.progress), py);
    ticks(g, px, py + 3, pw, 8, COL.dimmer, 3);
    for (let i = 0; i < this.tape.n; i += 2) {
      const x = px + (i / (this.tape.n - 1)) * pw;
      g.lineStyle(1, COL.amber, 0.5);
      g.lineBetween(x, py - 3, x, py + 2);
    }

    // Hayek's dispersed knowledge: the next two dated anchors are marked on
    // the passage. They are a forecast of where the tape is going, not a
    // guarantee of the price it will print there.
    if (this.m.knowledge && this.tape.n > 1) {
      const today = this.tape.dateAt(this.progress);
      const next = [];
      for (let i = 0; i < this.tape.n && next.length < 2; i++) {
        if (this.tape.dates[i] > today) next.push(i);
      }
      next.forEach((i, n) => {
        const x = px + (i / (this.tape.n - 1)) * pw;
        g.fillStyle(COL.amber, 0.85 - n * 0.25);
        g.fillTriangle(x - 4, py - 8, x + 4, py - 8, x, py - 2);
      });
    }

    // The client's floor, drawn as a line on the bottom rail.
    if (this.run.npc) {
      const ratio = clamp(this.run.npc.portfolio / this.run.npc.goal, 0, 1.2);
      g.lineStyle(1, COL.dimmer, 0.5);
      g.lineBetween(700, 118, 700 + 240, 118);
      g.lineStyle(3, ratio >= 1 ? COL.green : COL.amber, 0.9);
      g.lineBetween(700, 118, 700 + 240 * Math.min(1, ratio), 118);
    }
    // Money axis: major marks labelled in the era's money, minor marks between
    // them in the same scale. A 1720 chart in dollars would be a lie.
    const u = UNITS[this.stage.baseId] || UNITS.newyork2008;
    for (let i = 0; i < 9; i++) {
      const f = i / 8;
      const y = 150 + f * (BOT - 190);
      const major = i % 2 === 0;
      g.lineStyle(1, major ? COL.amber : COL.dimmer, major ? 0.5 : 0.22);
      g.lineBetween(120, y, 120 + (major ? 11 : 5), y);
    }
    // Left and right historical rails: the raster-skin.
    this.drawRails(g);
    this.drawScanner(g);
    if (this.castle && !this.castle.defeated) this.drawCastleBar(g);
  }

  /** Whole-leg scanner. It is a second time scale, not a second chart: the
   *  line is the entire session's tape, the amber ticks are dated anchors and
   *  the green cursor is the ship's current price. */
  drawScanner(g) {
    const x = 898, y = 100, w = 366, h = 30;
    g.fillStyle(0x05070a, 0.86); g.fillRect(x, y, w, h);
    g.lineStyle(1, COL.dimmer, 0.55); g.strokeRect(x, y, w, h);
    const n = 96;
    const vals = [];
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i <= n; i++) {
      const v = this.tape.at(i / n);
      vals.push(v);
      if (v < lo) lo = v; if (v > hi) hi = v;
    }
    const span = Math.max(0.0001, hi - lo);
    const sx = (i) => x + 5 + (i / n) * (w - 10);
    const sy = (v) => y + h - 5 - ((v - lo) / span) * (h - 10);
    g.fillStyle(COL.teal, 0.07);
    g.beginPath(); g.moveTo(sx(0), y + h - 4);
    vals.forEach((v, i) => g.lineTo(sx(i), sy(v)));
    g.lineTo(sx(n), y + h - 4); g.closePath(); g.fillPath();
    g.lineStyle(1.3, COL.teal, 0.85);
    g.beginPath(); vals.forEach((v, i) => (i ? g.lineTo(sx(i), sy(v)) : g.moveTo(sx(i), sy(v))));
    g.strokePath();
    for (let i = 0; i < this.tape.n; i += 2) {
      const px = sx(Math.round((i / Math.max(1, this.tape.n - 1)) * n));
      g.lineStyle(1, COL.amber, 0.42); g.lineBetween(px, y + h - 4, px, y + h - 1);
    }
    const cur = clamp(this.progress, 0, 1);
    const cx = sx(Math.round(cur * n));
    const cy = sy(this.tape.at(cur));
    g.lineStyle(1, COL.green, 0.7); g.lineBetween(cx, y + 2, cx, y + h - 2);
    g.fillStyle(COL.green, 1); g.fillCircle(cx, cy, 2.4);
    if (this.scannerText) this.scannerText.setText(`SCANNER · ${this.env?.name || 'WHOLE LEG'} · WHOLE LEG`);
  }

  drawRails(g) {
    const evs = this.stageEvents;
    if (!evs.length) return;
    const date = this.tape.dateAt(this.progress);
    g.fillStyle(0x05070a, 0.55);
    g.fillRect(0, 60, 46, BOT - 68);
    g.fillRect(W - 46, 60, 46, BOT - 68);
    g.lineStyle(1, COL.dimmer, 0.4);
    g.lineBetween(46, 60, 46, BOT - 8);
    g.lineBetween(W - 46, 60, W - 46, BOT - 8);
    const shown = evs.map((e, i) => ({ e, t: tms(e.date), i })).sort((a, b) => a.t - b.t);
    shown.forEach(({ e, t }, i) => {
      const past = t <= date;
      const y = 76 + (i / Math.max(1, shown.length - 1)) * (BOT - 140);
      const active = Math.abs(t - date) < (this.tape.dates[this.tape.n - 1] - this.tape.dates[0]) * 0.05;
      g.lineStyle(1, past ? COL.amber : COL.dimmer, past ? 0.8 : 0.4);
      g.lineBetween(38, y, 46, y);
      g.lineStyle(active ? 2 : 1, active ? COL.green : past ? COL.amber : COL.dimmer, active ? 1 : 0.5);
      g.lineBetween(30, y, 38, y);
    });
    // The nearest headline rides the rail as vertical type.
    const nearest = shown.reduce((best, cur) => Math.abs(cur.t - date) < Math.abs(best.t - date) ? cur : best, shown[0]);
    if (nearest && this.railText) {
      this.railText.setAlpha(1).setPosition(12, BOT - 100).setText(nearest.e.headline.slice(0, 40));
      this.railText.setColor(COL.dimmer);
    }
  }

  dateLabel(date) {
    const iso = stamp(date).slice(0, 10);
    const label = this.stage?.yearLabel;
    // BC tapes use astronomical negative years internally. The HUD, the venue
    // plaque and the calendar must all agree on the house label (700 BC), not
    // print `-699-08-22` next to it.
    return label && /BC/.test(label) ? `${label} · ${iso.slice(5, 10)}` : iso;
  }

  updateHudText() {
    const h = this.hudTexts;
    const stage = this.stage;
    const date = this.tape.dateAt(this.progress);
    const sc = sessionClock(stage, this.sessionMinutes);
    const yearText = stage.yearLabel || String(new Date(date).getUTCFullYear());
    h.place.setText(`${stage.place} · ${yearText}${stage.special ? ' · SPECIAL' : ''}`);
    h.exchange.setText(`${stage.special ? 'NON-ECONOMIC · ' : ''}${stage.exchange} · ${stage.instrument}`);
    // The historical panel carries the date; the session clock carries the
    // 15-minute time. Printing the tape's synthesized time here made the two
    // clocks look disagreeing when they were answering different questions.
    h.date.setText(this.dateLabel(date));
    h.clock.setText(`SESSION ${sc.text} · 15-MIN MARKS · ${this.resumed ? 'JOURNEY' : 'LIVE TAPE'}`);
    h.score.setText(String(Math.round(this.run.score)).padStart(7, '0'));
    h.xdr.setText(`${this.run.xdr.toFixed(2)} XDR BANKED`);
    h.lives.setText(`LIVES ×${this.lives} · ${this.run.lifeCapReached ? 'MAX · LADDER RETIRED' : `NEXT ${(this.run.nextLifeAt || 2000).toLocaleString('en-US')}`}`);
    h.hull.setText(`HULL ${Math.ceil(this.hull)}/${this.maxHull}`);
    h.shield.setText(`SHIELD ${Math.ceil(this.shield)}/${this.m.shieldMax}`);
    h.fuel.setText(`FUEL ${Math.ceil(this.fuel)}/${this.m.fuelMax}`);
    h.client.setText(this.run.npc ? `${this.run.npc.name}: ${this.run.npc.portfolio.toFixed(1)} / ${this.run.npc.goal} XDR` : '');
    if (h.karma) {
      const k = this.karma;
      const chainTag = this.combo >= 1 ? ` · CHAIN ×${Math.floor(this.combo)}` : '';
      const line = `KARMA · ${k.tier ? `${SCHOOLS[k.school].short} ${Math.round(k.conviction * 100)}% · CONVICTION ${'I'.repeat(k.tier)} · +${Math.round(k.bonus * 100)}% PTS` : 'ECLECTIC · NO SETTLED DOCTRINE'}${chainTag}`;
      // Text rasterisation is not free at 6× CPU: only rebuild the glyph cache
      // when the chain crosses an integer or the doctrine changes.
      if (h.karma.text !== line) h.karma.setText(line);
    }
    if (this.weatherText) {
      const wline = karmaWeatherLine(this.karma, this.karmaWild);
      if (this.weatherText.text !== wline) this.weatherText.setText(wline);
    }
    // The cue is computed before the line that names it, so the HUD and the
    // pointer can never disagree about which objective is next.
    this.updateObjectiveCue();
    if (h.objective) {
      const oline = this.objectiveText();
      if (h.objective.text !== oline) h.objective.setText(oline);
    }
    const u = UNITS[this.stage.baseId] || UNITS.newyork2008;
    if (this.axis) {
      for (let i = 0; i < this.axis.length; i++) {
        const f = i / (this.axis.length - 1);
        const y = 150 + f * (BOT - 190);
          this.axis[i].setY(y).setText(formatUnits(this.stage.baseId, lerp(u.hi, u.lo, f)));
      }
    }
    if (this.axisMinor) {
      for (let i = 0; i < this.axisMinor.length; i++) {
        const f = (i * 2 + 1) / 8;
        const y = 150 + f * (BOT - 190);
        this.axisMinor[i].setY(y).setText(formatMinor(this.stage.baseId, lerp(u.hi, u.lo, f)));
      }
    }
    const mult = this.run.legScoreMult || 1;
    const rateNow = marketRate(this.tape, this.progress, stage, {
      volMult: Math.min(this.volMult * this.rateLock, this.m.volCap || 99),
    });
    const wc = this.warpChargeNow();
    const portals = this.run.warpTokens || 0;
    h.progress.setText(`TAPE ${Math.round(this.progress * 100)}% · RATE ×${rateNow.toFixed(1)} · WARP ${Math.round(wc.threshold * 100)}%${portals ? ` · PORTAL ×${portals}` : ''}${mult !== 1 ? ` · ×${mult.toFixed(2)} PTS` : ''}`);
    h.budget.setText(`PAR ${this.budget.par} · FEE ${this.budget.fee} XDR · PRESS ×${this.budget.pressure.toFixed(2)}`);
    h.conditions.setText(`CONDITIONS · ${this.budget.conditionLabel}`);
    h.concept.setText(this.concept ? `CUE: ${MUSIC_CONCEPTS[this.stage.concept]?.label || this.stage.concept} · ${this.concept.term}` : '');
    h.controls.setText(this.controlHint());
    if (this.tickerText) {
      this.tickerText.setText(`TICKER ${tickerAt(this.stage.baseId, this.progress, this.t, this.stage.windowReturn || 0)}`);
    }
    // Var Limit's forecast: the exact incoming number, attached to the danger
    // rather than buried in a bar. Cleared every frame so a dead bolt cannot
    // leave a ghost label behind.
    if (this.forecastText) {
      let near = null;
      let best = 170;
      if (this.m.forecast) {
        for (const b of this.eBullets) {
          const d = Math.hypot(b.x - this.ship.x, b.y - this.ship.y);
          if (d < best) { best = d; near = b; }
        }
      }
      if (near) {
        this.forecastText.setVisible(true)
          .setPosition(this.ship.x, this.ship.y - 26)
          .setText(`VAR ${Math.round(near.dmg || 8)}`);
      } else this.forecastText.setVisible(false);
    }
    const stealth = this.m.stealthShots ? ' · DARK POOL: SHOTS INVISIBLE · THE MUZZLE FLASH IS THE RECEIPT' : '';
    const castleTag = this.castle ? (this.castle.defeated ? ' · STAR EXCHANGE DOWN' : ' · STAR EXCHANGE') : '';
    const escortTag = this.escorts.length || (this.m.escort || 0) ? ` · SYNDICATE ${this.escorts.length}/3` : '';
    const anomalyTag = this.anomaly ? ` · ${this.anomaly.spec.tag} ${Math.max(1, Math.ceil(this.anomaly.t))}s` : '';
    h.leg.setText(`LEG ${stage.n}/${campaignLength(this.run)} · S${stage.session}/${SESSIONS_PER_ERA} ${stage.place} · ${stage.modeName} · Z${this.run.weapons?.z || 1} X${this.run.weapons?.x || 1} C${this.run.weapons?.c || 1}${escortTag}${anomalyTag} · R WARP · P PAUSE${stealth}${castleTag}`);
    if (h.zoom) h.zoom.setText(this.chartLensLabel());
    // The rover's five local marks sit under its wheels and travel with the
    // ground. For every other mode they are hidden; the global rail above is
    // still the same Moon Patrol idea applied to the whole tape.
    if (this.roverTicks) {
      if (this.stage.mode === 'moonpatrol' || this.stage.mode === 'minecart') {
        for (let i = 0; i < this.roverTicks.length; i++) {
          const x = this.ship.x + (i - 2) * 58;
          const p = this.moonP(x);
          this.roverTicks[i].setPosition(x, this.ship.y + 26)
            .setText(`${stamp(this.tape.dateAt(p)).slice(5, 10)} · $${this.tape.priceAt(p).toFixed(1)}B`)
            .setColor(i === 2 ? COL.amber : '#9fb8ba').setVisible(true);
        }
      } else for (const t of this.roverTicks) t.setVisible(false);
    }
    if (this.railText && this.hudTexts) {
      const evs = this.stageEvents;
      if (evs.length) {
        const dateNow = this.tape.dateAt(this.progress);
        const nearest = evs.reduce((b, e) => Math.abs(tms(e.date) - dateNow) < Math.abs(tms(b.date) - dateNow) ? e : b, evs[0]);
        this.railText.setText(nearest.headline.slice(0, 46));
        this.railText.setColor(tms(nearest.date) <= dateNow ? COL.amber : COL.dimmer);
      }
    }
  }

  /** Every live, unclaimed objective point in screen space. The HUD counter,
   *  the beacon and the wayfinding gate all read this one table, so a grammar
   *  cannot count a target it does not point at (or point at a dead one). */
  objectiveTargets() {
    const mode = this.stage.mode;
    const live = (list, key = 'taken') => (list || []).filter((o) => o && !o[key]);
    const pts = [];
    const add = (x, y, label) => {
      if (Number.isFinite(x) && Number.isFinite(y)) pts.push({ x, y, label });
    };
    if (mode === 'lander') {
      const pads = this.stage.pads || [];
      for (let i = this.padIndex; i < pads.length; i++) {
        const x = pads[i] * W;
        add(x, this.landerGround(x), 'PAD');
      }
    } else if (mode === 'breach') {
      for (const l of live(this.breachLocks, 'open')) add(l.x, this.hullFloor(l.x) - 18, 'LOCK');
    } else if (mode === 'facility') {
      for (const b of live(this.briefs)) add(b.x, this.planY(b.x), 'CASE');
    } else if (FIELD_MODES.has(mode)) {
      for (const m of live(this.fieldMarks)) add(m.x, m.y, m.name || 'MARK');
    } else if (mode === 'intruder' || mode === 'aftermath') {
      for (const r of live(this.relics)) add(r.x, r.y, 'RELIC');
      if (mode === 'aftermath') for (const v of (this.vaults || []).filter((q) => q.hp > 0)) add(v.x, v.y, 'VAULT');
    } else if (mode === 'labyrinth' || mode === 'orchard' || mode === 'turnstile') {
      for (const s of live(this.seals)) add(s.x, s.y, 'SEAL');
    } else if (mode === 'hive') {
      for (const o of live(this.hiveOrgans)) add(o.x, o.y, o.name || 'ORGAN');
    } else if (mode === 'vault') {
      for (const h of live(this.heirlooms)) add(h.x, h.y, h.name || 'HEIRLOOM');
    } else if (mode === 'tower' || mode === 'keep') {
      for (const s of live(this.towerSeals)) add(s.x, s.y, 'SEAL');
    } else if (mode === 'icarus') {
      for (const l of live(this.icarusLaurels)) add(l.x, l.y, 'LAUREL');
    } else if (mode === 'rushn') {
      for (const t of live(this.rushTargets)) add(t.x, t.y, 'LANDING');
    } else if (mode === 'netrek') {
      for (const p of live(this.netPlanets, 'claimed')) add(p.x, p.y, p.name || 'CLEARING');
      if (!this.netBaseOpen) add(640, 360, 'BASE');
    } else if (mode === 'blacktiger') {
      for (const r of live(this.btRelics)) add(r.x, r.y, 'RELIC');
    } else if (mode === 'gauntlet' || mode === 'gauntlet2') {
      for (const k of live(this.gauntletKeys)) add(k.x, k.y, 'KEY');
    } else if (mode === 'gyromite') {
      for (const b of live(this.gyroBombs)) add(b.x, b.y, 'CHARGE');
    } else if (mode === 'vsgumshoe') {
      for (const b of live(this.gumBags)) add(b.x, b.y, 'BAG');
    } else if (mode === 'munchkin') {
      for (const d of live(this.munchDots)) add(d.x, d.y, d.power ? 'POWER' : 'DOT');
    } else if (mode === 'venture') {
      for (const t of live(this.venTreasures)) add(t.x, t.y, t.name || 'TREASURE');
      if (this.venWarden && !this.venWarden.dead) add(this.venWarden.x, this.venWarden.y, 'WARDEN');
    } else if (mode === 'containment') {
      // The core is not collectable, but it is the one thing the grammar asks
      // the pilot to keep. A ring on it answers the defensive projection's
      // legibility debt without inventing a target to fly through.
      add(640, 360, 'CORE');
    } else if (mode === 'armor' && this.tank) {
      add(this.tank.x, this.armorY(), 'TANK');
    } else if (mode === 'gravitywell') {
      for (const b of (this.bunkers || []).filter((q) => q.hp > 0)) {
        const p = this.bunkerPos(b);
        add(p.x, p.y, 'BUNKER');
      }
    }
    return pts;
  }

  /** The wayfinding cue: a pulsing ring when the nearest live objective is on
   *  screen, an edge chevron pointing at it when it is not. It is the answer to
   *  the thin-plane finding: a room grammar no longer asks the pilot to guess
   *  which relic, seal or heirloom the counter means. */
  updateObjectiveCue() {
    const g = this.beaconG;
    if (!g) return;
    g.clear();
    const s = this.ship;
    const pts = this.objectiveTargets();
    if (!s || !pts.length) { this.beacon = null; return; }
    let best = null;
    let bd = Infinity;
    for (const p of pts) {
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      if (d < bd) { bd = d; best = p; }
    }
    const INSET = 38;
    const onScreen = best.x > INSET && best.x < W - INSET && best.y > TOP + 24 && best.y < BOT - 18;
    this.beacon = {
      label: best.label, dist: Math.round(bd / 10) * 10,
      x: best.x, y: best.y, mode: onScreen ? 'ring' : 'arrow',
      tether: onScreen && bd > 150, count: pts.length,
    };
    if (onScreen) {
      // The camera is fixed, so every objective is already on screen; an edge
      // arrow would never fire. The useful cue is the tether: a dim dotted
      // line from the ship to the target, so a relic in a cluttered room is not
      // a needle in hay. The ring marks the thing itself.
      if (bd > 150) {
        const a = Math.atan2(best.y - s.y, best.x - s.x);
        const r0 = 24;
        const r1 = Math.max(r0, bd - 26);
        g.lineStyle(1, COL.amber, 0.2);
        for (let d = r0; d < r1; d += 14) {
          const d2 = Math.min(r1, d + 7);
          g.lineBetween(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d,
            s.x + Math.cos(a) * d2, s.y + Math.sin(a) * d2);
        }
      }
      const r = 20 + 4 * Math.sin(this.t * 6);
      g.lineStyle(2, COL.amber, 0.8);
      g.strokeCircle(best.x, best.y, r);
      g.lineStyle(1, COL.amber, 0.3);
      g.strokeCircle(best.x, best.y, r + 7);
    } else {
      const ang = Math.atan2(best.y - s.y, best.x - s.x);
      const cw = W / 2 - INSET;
      const ch = (BOT - TOP) / 2 - INSET;
      const t = Math.min(cw / Math.max(0.0001, Math.abs(Math.cos(ang))),
        ch / Math.max(0.0001, Math.abs(Math.sin(ang))));
      const x = W / 2 + Math.cos(ang) * t;
      const y = (TOP + BOT) / 2 + Math.sin(ang) * t;
      const ux = Math.cos(ang), uy = Math.sin(ang);
      const px = -uy, py = ux;
      g.lineStyle(3, COL.amber, 0.95);
      for (const back of [0, 9]) {
        const bx = x - ux * back;
        const by = y - uy * back;
        g.beginPath();
        g.moveTo(bx + px * 9, by + py * 9);
        g.lineTo(bx + ux * 8, by + uy * 8);
        g.lineTo(bx - px * 9, by - py * 9);
        g.strokePath();
      }
      g.lineStyle(1, COL.amber, 0.35);
      g.strokeCircle(x - ux * 16, y - uy * 16, 4);
    }
  }

  /** The session's objective with the counter the mode already owns. The
   *  static half is MODE_OBJECTIVE, so a new grammar cannot ship without a
   *  sentence (objectivetest fails the deck if one is missing). */
  objectiveText() {
    const mode = this.stage.mode;
    const base = MODE_OBJECTIVE[mode] || 'READ THE TAPE TO 100%';
    const count = (xs, key = 'taken') => `${xs.filter((x) => x[key]).length}/${xs.length}`;
    const pct = `${Math.round(this.progress * 100)}%`;
    let live = '';
    switch (mode) {
      case 'lander': live = `PADS ${this.padIndex}/${(this.stage.pads || []).length}${this.landerBallast > 0 ? ` · BALLAST −${Math.round(this.landerBallast * 100)}% CHART` : ''}`; break;
      case 'breach': live = `LOCKS ${this.breachLocks.filter((l) => l.open).length}/3`; break;
      case 'facility': live = `CASES ${count(this.briefs)}`; break;
      case 'loop': live = `CHARGES ${Math.floor(this.loopCharge)}/3`; break;
      case 'containment': live = `CORE BREACHES ${this.coreHeat}`; break;
      case 'armor': live = `TANK ${this.tank ? Math.ceil(this.tank.hp) : 0}/${this.tank?.max || 6}`; break;
      case 'gravitywell': live = `BUNKERS ${this.bunkers.filter((b) => b.hp <= 0).length}/3`; break;
      case 'circuit': live = `CHECKPOINTS ${this.checkpoints.filter((c) => c.done).length}/3`; break;
      case 'rally': live = `FLAGS ${this.rallyFlags.filter((f) => f.got).length}/5`; break;
      case 'labyrinth': case 'orchard': case 'turnstile': live = `SEALS ${count(this.seals)}`; break;
      case 'intruder': live = `RELICS ${count(this.relics)}`; break;
      case 'aftermath': live = `VAULTS ${this.vaults.filter((v) => v.hp <= 0).length}/${this.vaults.length || 4} · RELICS ${count(this.relics)}`; break;
      case 'hive': live = `ORGANS ${this.hiveStage}/3`; break;
      case 'vault': live = `HEIRLOOMS ${count(this.heirlooms)}`; break;
      case 'tower': case 'keep': live = `FLOOR ${this.towerFloor + 1}/3 · SEALS ${count(this.towerSeals)}`; break;
      case 'island': live = `STAMINA ${Math.ceil(this.stamina)}%`; break;
      case 'icarus': live = `LAURELS ${this.icarusLaurels.filter((l) => l.taken).length}/3 · LEDGE ${this.icarusFloor}/5`; break;
      case 'rushn': live = `LANDINGS ${this.rushTargets.filter((t) => t.taken).length}/3`; break;
      case 'netrek': live = `PLANETS ${this.netPlanets.filter((p) => p.claimed).length}/3 · BASE ${this.netBaseOpen ? 'OPEN' : 'SEALED'}`; break;
      case 'blacktiger': live = `RELICS ${this.btRelics.filter((r) => r.taken).length}/3 · LEDGE ${this.btFloor}/3`; break;
      case 'gauntlet': case 'gauntlet2': live = `KEYS ${this.gauntletKeys.filter((k) => k.taken).length}/${this.gauntletKeys.length || 3}${this.gauntletExit ? ' · EXIT OPEN' : ''}`; break;
      case 'gyromite': live = `CHARGES ${this.gyroBombs.filter((b) => b.taken).length}/3 · LIFTS ${this.gyroGates.filter((g) => g.up).length}/2`; break;
      case 'vsgumshoe': live = `BAGS ${this.gumCollected}/3`; break;
      case 'munchkin': live = `DOTS ${this.munchDots.filter((d) => d.taken).length}/${this.munchDots.length || 12} · POWER ${this.munchPower > 0 ? 'ON' : 'OFF'}`; break;
      case 'venture': live = `TREASURES ${this.venTreasures.filter((t) => t.taken).length}/3 · WARDEN ${this.venWarden?.dead ? 'DOWN' : `${Math.max(0, this.venWarden?.hp || 0)}/${this.venWarden?.max || 14}`}`; break;
      case 'arkanoid': live = `WALL ${this.arkanoidWall}/3 · BRICKS ${this.bricks.filter((b) => b.alive).length}/${this.bricks.length || 45} · BALLS ${this.arkanoidBalls}`; break;
      case 'assault': case 'assaultplus': {
        const t = this.assaultTargets[Math.min(this.assaultWave, this.assaultTargets.length - 1)] || 0;
        live = `WAVE ${Math.min(this.assaultWave + 1, this.assaultTargets.length)}/${this.assaultTargets.length} · KILLS ${this.legKills}/${t}`;
        break;
      }
      default:
        if (this.fieldMarks?.length) live = `MARKS ${count(this.fieldMarks)}`;
        break;
    }
    const cue = this.beacon ? ` · NEXT ${this.beacon.label} ${this.beacon.dist}PX` : '';
    return `${base}${live ? ` · ${live}` : ''}${cue} · ${pct} TAPE`;
  }

  controlHint() {
    if (MODE_CONTROL[this.stage.mode]) return MODE_CONTROL[this.stage.mode];
    switch (this.stage.mode) {
      case 'lander': return `← → ROTATE · ↑ THRUST · SPACE FIRE · LAND UNDER ${LAND_VY} V-SPEED`;
      case 'scramble': return 'ARROWS FLY · SPACE FIRE · B BOMB · THE CURVE IS THE FLOOR';
      case 'sectionz': return 'ARROWS AIM & FLY · SPACE FIRE · THE CORRIDOR IS CLOSING';
      case 'gyruss': return '← → ORBIT · ↑ ↓ RADIUS · SPACE FIRE INWARD · CUT THREE RINGS';
      case 'vanguard': return 'ARROWS FLY · SPACE FIRE UP · THE WALLS ARE THE TAPE';
      case 'moonpatrol': return '← → DRIVE · ↑ JUMP · SPACE FIRE · WHEEL = LONGER TAPE';
      case 'breach': return 'ARROWS FLY · SPACE FIRE · SHOOT 3 LOCKS · THEN THE HATCH';
      case 'facility': return 'ARROWS MOVE · SPACE FIRE · B CLOAK · THREE CASES THEN THE DOOR';
      case 'loop': return 'ARROWS DRAW · HOLD SPACE TO LOOP · RELEASE TO CLAIM · 3 CHARGES';
      case 'containment': return 'ARROWS FLY · SPACE DEFLECT · KEEP THE PARTICLES OFF THE CORE';
      case 'dogfight': return 'ARROWS THRUST · SPACE FIRE · THE ARENA WRAPS AT EVERY EDGE';
      case 'armor': return '← → DRIVE · SPACE FIRE · SHELLS RICOCHET OFF THE WALLS';
      case 'seapatrol': return '← → SAIL · SPACE FIRE UP · DO NOT LET A BOMBER CROSS THE COAST';
      case 'circuit': return `← → STEER · ↑ GAS · ↓ BRAKE · GAS ${Math.round((this.roadSpeed || 0) / 0.075 * 100)}% · THE TAPE IS THE ROAD`;
      case 'interceptor': return `← → STEER · ↑ GAS · ↓ BRAKE · SPACE FIRE · GAS ${Math.round((this.roadSpeed || 0) / 0.075 * 100)}%`;
      case 'rally': return `← → STEER · ↑ GAS · ↓ BRAKE · FIVE FLAGS · GAS ${Math.round((this.roadSpeed || 0) / 0.075 * 100)}%`;
      case 'labyrinth': return 'ARROWS MOVE · SPACE FIRE · THREE SEALS · THE BANDS ARE THE WALLS';
      case 'orbitwatch': return 'ARROWS FLY · SPACE FIRE · THREE WAVES · THE SECTOR IS THE TAPE';
      case 'gravitywell': return 'ARROWS THRUST · SPACE FIRE · THE PLANET PULLS · THREE BUNKERS';
      case 'intruder': return 'ARROWS MOVE · SPACE FIRE · FOUR RELICS · THE INTRUDER DOES NOT STOP';
      case 'aftermath': return 'ARROWS MOVE · SPACE FIRE · SHOOT THE WALLS · PURGE FOUR VAULTS';
      case 'hive': return '← → CRAWL · ↑ JUMP · SPACE FIRE · THREE ORGANS OPEN THE FLOORS';
      case 'vault': return 'ARROWS MOVE · SPACE FIRE · FOUR HEIRLOOMS · THEN THE CHAMBER DOOR';
      case 'tower': return '← → WALK · ↑ LADDER UP · ↓ LADDER DOWN · THREE SEALS · REACH THE TOP';
      case 'ford': return 'ARROWS CROSS THE WHOLE FORD · SPACE FIRE · FIVE HOMES · Z/X/C';
      case 'orchard': return 'ARROWS MOVE · SPACE FIRE · THREE FRUITS · THE BANDS ARE THE WALLS';
      case 'keep': return '← → WALK · ↑ LADDER UP · THREE KEYS · REACH THE TOP';
      case 'round': return 'ARROWS FLY · SPACE FIRE · THREE POSTS · CLOSE THE ROUND';
      case 'minecart': return '← → DRIVE · ↑ JUMP · SPACE FIRE · THE RAIL IS THE TAPE';
      case 'turnstile': return 'ARROWS MOVE · SPACE FIRE · THREE GATES · THE BANDS ARE THE WALLS';
      case 'grid': return 'ARROWS PAINT THE GRID · SPACE FIRE · FOUR CORNERS · Z/X/C';
      case 'island': return '← → RUN · ↑ JUMP · SPACE FIRE · FRUIT REFILLS THE HEAT CLOCK';
      case 'canalrun': return 'ARROWS FLY THE WHOLE CANAL · SPACE FIRE · THREE LOCKS · Z/X/C INSTRUMENTS';
      case 'crossing': return 'ARROWS CROSS THE WHOLE FIELD · SPACE FIRE · THREE PRISONERS · Z/X/C';
      case 'tread': return 'ARROWS DRIVE THE TANK · SPACE SHELL · THREE BUNKERS · Z/X/C';
      case 'relief': return 'ARROWS MOVE · SPACE FIRE · THREE DOG TAGS · Z/X/C';
      case 'clockwind': return 'ARROWS FLY · SPACE FIRE · THREE ANCHORS · Z/X/C';
      case 'century84': return 'ARROWS FLY · SPACE FIRE · FOUR ANCHORS · Z/X/C';
      case 'escort': return 'ARROWS FLY · SPACE FIRE · THREE CONVOY MARKS · Z/X/C';
      case 'dualfront': return 'ARROWS FLY · SPACE AIR · B GROUND · Z/X/C INSTRUMENTS';
      case 'deckbattle': return 'ARROWS CROSS THE DECK · SPACE FIRE · THREE CHESTS · Z/X/C';
      case 'rotorwing': return 'ARROWS FLY · SPACE FIRE · THREE RADARS · Z/X/C INSTRUMENTS';
      default: return 'ARROWS: LANE / ALTITUDE · SPACE FIRE · THE SHADOW IS THE TRUTH';
    }
  }

  // ── Pause / journey ─────────────────────────────────────────────────────
  openHelp() {
    if (this.paused || this.dead || G.helpOpen) return;
    this.paused = true;
    if (G.touch) G.touch.setVisible(false);
    this.scene.launch(SCENES.help, { from: 'play' });
    this.scene.pause();
  }

  pauseGame(fromVisibility = false) {
    if (this.paused || this.dead || G.helpOpen) return;
    this.paused = true;
    if (G.touch) G.touch.setVisible(false);
    this.scene.launch(SCENES.pause, { from: 'play', visible: fromVisibility });
    this.scene.pause();
  }

  /**
   * How soon this leg can leave the country.
   *
   * The base gate is 20% flown. Beating the leg's par cuts it by up to ten
   * points, and a settled doctrine cuts up to five more. The charge is shown
   * on the budget line, and a rare-target portal bypasses it entirely.
   */
  warpChargeNow() {
    return warpCharge({
      score: this.run.score,
      legStart: this.legStartScore,
      par: this.budget.par,
      tier: this.karma?.tier || 0,
      conviction: this.karma?.conviction || 0,
    });
  }

  grantWarpPortal(reason) {
    const n = Math.min(3, (this.run.warpTokens || 0) + 1);
    this.run.warpTokens = n;
    this.showToast(`${reason} · WARP PORTAL ×${n} · R TO OPEN`);
    this.burst(this.ship.x, this.ship.y, COL.amber, 18);
  }

  /**
   * The Terra Force beat: leave this market without leaving the run.
   *
   * A warp opens when the leg is charged, or immediately when a rare target
   * left a portal. The scene then offers three destinations, first among them
   * a different era whenever one remains. Nothing about the current leg is
   * destroyed before the overlay is running, so the tape never freezes.
   */
  beginWarp() {
    if (this.warping || this.dead || this.cleared) return;
    const ch = this.warpChargeNow();
    const portals = this.run.warpTokens || 0;
    const free = portals > 0 && this.progress < ch.threshold;
    if (this.progress < ch.threshold && !free) {
      const pct = Math.floor(this.progress * 100);
      this.showToast(`WARP CHARGE ${pct}% · NEEDS ${Math.round(ch.threshold * 100)}% · KARMA/LEG CUT ${Math.round(ch.cut * 100)}%`);
      return;
    }
    const choices = this.run.stages ? this.run.stages : [];
    if (!choices.length) return;
    this.warping = true;
    G.audio.play('alarm');
    this.scene.launch(SCENES.warp, { from: this.stage, run: this.run, token: free });
    this.scene.pause();
  }

  resumeFromPause() {
    this.paused = false;
    G.helpOpen = false;
    this.musicTick?.root?.setVisible(true);
    if (G.touch) G.touch.setVisible(G.touch.wantsTouch(G.settings.touch));
    this.scene.resume();
  }

  saveJourney() {
    G.save.journey = makeJourney(this.run);
    writeSave(G.save);
    this.journeyToast = 2;
    this.showToast('JOURNEY SAVED');
    G.audio.play('card');
  }

  loadJourney() {
    if (!G.save.journey) { this.showToast('NO JOURNEY ON FILE'); return; }
    const j = G.save.journey;
    this.scene.restart({ resume: j });
  }
}


