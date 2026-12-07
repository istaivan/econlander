/**
 * campaign.js — THE DECK.
 *
 * v0.57 shipped thirteen legs in one fixed order. The grand conception is a
 * campaign of forty-eight sessions per era: 16 × 48 = 768 playable stages, with the
 * eras arriving in a seeded order and the grammar chosen independently of the
 * era. The same seed replays the same deck; a new seed shuffles it.
 *
 * THE THREE SEPARATIONS
 * ---------------------
 *   1. ERA vs SESSION. `baseId` is the historical era and owns every lookup
 *      that must not drift: currency, subunits, venue, palette, clients,
 *      events, coin plates, music ties. `id` is the unique session and owns
 *      clears, clients' results and the tape cache.
 *   2. DATE vs TAPE. Each session is a window of that era's dated anchors. The
 *      eight windows slide forward across the era, so the block tells the
 *      era's story in order while every session is its own flight.
 *   3. ERA vs GRAMMAR. Every era block contains all fifty-seven grammars in a
 *      seeded order. An era is never "the lander level" again; it is a market
 *      that can be flown thirty-five ways, and every grammar gets exactly one
 *      level in every era — sixteen levels each across the sixteen eras.
 *
 * A session is a plain object in the same shape as the old STAGES rows, so the
 * playfield, the tape and every projection keep working unchanged. The extra
 * keys (baseId, session, eraIndex, nativeMode, deck) are what the deck-aware
 * screens read.
 */
import { STAGES, tms } from './markets.js';

export const SESSIONS_PER_ERA = 57;
export const CAMPAIGN_LENGTH = STAGES.length * SESSIONS_PER_ERA;

/**
 * Every grammar the engine can project. The names are the game's own; the
 * arcade inspirations are cited only in the splash's grammar notes.
 */
export const MODE_NAMES = {
  lander: 'LUNAR LANDER',
  scramble: 'SCRAMBLE',
  gyruss: 'GYRUSS',
  zaxxon: 'ZAXXON',
  vanguard: 'VANGUARD',
  sectionz: 'SECTION Z',
  viewpoint: 'VIEWPOINT',
  moonpatrol: 'MOON PATROL',
  breach: 'STATION BREACH',
  facility: 'THE HANDOFF',
  loop: 'CAPTURE LOOP',
  containment: 'CONTAINMENT',
  dogfight: 'DOGFIGHT',
  armor: 'ARMOR DUEL',
  seapatrol: 'SEA PATROL',
  circuit: 'CIRCUIT',
  interceptor: 'INTERCEPTOR',
  rally: 'CHECKPOINT RUN',
  labyrinth: 'THE LABYRINTH',
  orbitwatch: 'ORBITAL WATCH',
  gravitywell: 'GRAVITY WELL',
  intruder: 'THE INTRUDER',
  aftermath: 'THE AFTERMATH',
  hive: 'THE DESCENT',
  vault: 'THE INHERITANCE',
  tower: 'THE TOWER',
  island: 'THE ISLAND',
  canalrun: 'CANAL RUN',
  crossing: 'THE CROSSING',
  tread: 'TRACKED COLUMN',
  relief: 'THE RELIEF',
  clockwind: 'CLOCKWIND',
  century84: 'SECOND CENTURY',
  escort: 'ORBITAL ESCORT',
  dualfront: 'DUAL FRONT',
  deckbattle: 'DECK BATTLE',
  rotorwing: 'ROTOR WING',
  // v0.62 first wave: seven named grammars on the existing families.
  ford: 'THE FORD',
  orchard: 'THE ORCHARD',
  keep: 'THE KEEP',
  round: 'THE ROUND',
  minecart: 'THE MINE CART',
  turnstile: 'THE TURNSTILE',
  grid: 'THE GRID',
  // v0.65: four cabinet readings with their own verbs, not reskins.
  icarus: 'THE ASCENT',
  rushn: 'THE BEACHHEAD',
  netrek: 'THE CLEARING FLEET',
  blacktiger: 'THE BLACK HOARD',
  gauntlet: 'THE FOUR-WAY SPLIT',
  gauntlet2: 'THE SECOND LIEN',
  gyromite: 'THE TWO-COLUMN LIFT',
  vsgumshoe: 'THE LIGHT-GUN COLLECTION',
  munchkin: 'THE LIQUIDITY MAZE',
  venture: 'THE DUNGEON CLAIM',
  arkanoid: 'THE COLLATERAL WALL',
  assault: 'THE ARMOURED CLAIM',
  assaultplus: 'THE ARMOURED CLAIM · PLUS',
};
export const MODES = Object.keys(MODE_NAMES);

/**
 * One line of objective per grammar. The play HUD prints this beside the live
 * counter, so a pilot who has never seen the projection is told what the
 * session is for before the first shot. The counters are composed in play.js;
 * this table is the sentence, and a test fails if a MODE has no sentence.
 */
export const MODE_OBJECTIVE = {
  lander: 'LAND EVERY PAD',
  scramble: 'CLEAR THE CAVE',
  gyruss: 'CUT THREE ORBITAL RINGS',
  zaxxon: 'STRIKE THE FORTRESS',
  viewpoint: 'CLEAR THE ISOMETRIC FIELD',
  vanguard: 'RUN THE WALLED CORRIDOR',
  sectionz: 'FLY THE SECTION LINE',
  moonpatrol: 'DRIVE THE TAPE AND CLEAR THE ROAD',
  breach: 'SHOOT 3 LOCKS THEN THE HATCH',
  facility: 'TAKE 3 CASES THEN THE DOOR',
  loop: 'DRAW A LOOP AROUND THE MONEY',
  containment: 'KEEP THE PARTICLES OFF THE CORE',
  dogfight: 'CLEAR THE WRAPPING ARENA',
  armor: 'BREAK THE ARMOUR',
  seapatrol: 'PATROL THE HARBOUR',
  circuit: 'PASS THREE CHECKPOINTS',
  interceptor: 'HOLD THE ROAD',
  rally: 'TAKE FIVE FLAGS',
  labyrinth: 'TAKE 3 SEALS AND REACH THE EXIT',
  orbitwatch: 'HOLD THE SECTOR',
  gravitywell: 'DARK 3 BUNKERS',
  intruder: 'TAKE 4 RELICS AND REACH THE VAULT',
  aftermath: 'SHOOT THE WALLS AWAY',
  hive: 'TAKE 3 ORGANS AND REACH THE CORE',
  vault: 'TAKE 4 HEIRLOOMS',
  tower: 'CLIMB THE TOWER',
  island: 'HOLD THE BEACH MARKET',
  canalrun: 'TAKE 3 LOCKS',
  crossing: 'ESCORT THE PRISONERS',
  tread: 'SILENCE 3 BUNKERS',
  relief: 'TAKE 3 DOG TAGS',
  clockwind: 'SET 3 ANCHORS',
  century84: 'TAKE 4 ANCHORS',
  escort: 'KEEP THE CONVOY',
  dualfront: 'CLEAR GROUND AND AIR',
  deckbattle: 'TAKE THE CHESTS AND THE CAPTAIN',
  rotorwing: 'KNOCK OUT 3 RADARS',
  ford: 'REACH 5 HOMES',
  orchard: 'TAKE 3 SEALS IN THE ORCHARD',
  keep: 'CLIMB THE KEEP',
  round: 'TAKE 3 POSTS',
  minecart: 'RIDE THE RAIL',
  turnstile: 'TAKE 3 SEALS AND REACH THE EXIT',
  grid: 'PAINT 4 CORNERS',
  icarus: 'CLIMB THE ASCENT',
  rushn: 'SECURE THREE LANDINGS',
  netrek: 'CLAIM THREE PLANETS',
  blacktiger: 'TAKE THREE RELICS',
  gauntlet: 'COLLECT THREE KEYS',
  gauntlet2: 'COLLECT FOUR KEYS',
  gyromite: 'TAKE THREE CHARGES THROUGH TWO LIFTS',
  vsgumshoe: 'SHOOT THREE COLLECTION BAGS',
  munchkin: 'EAT THE LIQUIDITY MAZE',
  venture: 'TAKE THREE TREASURES AND THE WARDEN',
  arkanoid: 'BREAK THE COLLATERAL WALL',
  assault: 'BREAK THREE ARMOUR WAVES',
  assaultplus: 'BREAK FIVE ARMOUR WAVES',
};

/** One control sentence per grammar. The play HUD and the gate read the same
 *  table, so a new reading cannot ship with a borrowed controller. */
export const MODE_CONTROL = {
  lander: '← → ROTATE · ↑ THRUST · SPACE FIRE · LAND UNDER 120 V-SPEED',
  scramble: 'ARROWS FLY · SPACE FIRE · B BOMB · THE CURVE IS THE FLOOR',
  gyruss: '← → ORBIT · ↑ ↓ RADIUS · SPACE FIRE INWARD · CUT THREE RINGS',
  zaxxon: 'ARROWS FLY · SPACE FIRE RIGHT · WATCH THE SHADOW',
  viewpoint: 'ARROWS FLY · SPACE FIRE RIGHT · THE SECOND ANGLE IS THE TRUTH',
  sectionz: 'ARROWS AIM & FLY · SPACE FIRE · THE CORRIDOR IS CLOSING',
  vanguard: 'ARROWS FLY · SPACE FIRE UP · THE WALLS ARE THE TAPE',
  moonpatrol: '← → DRIVE · ↑/SPACE JUMP · SPACE FIRE · WHEEL = LONGER TAPE',
  breach: 'ARROWS FLY · SPACE FIRE · SHOOT 3 LOCKS · THEN THE HATCH',
  facility: 'ARROWS MOVE · SPACE FIRE · B CLOAK · THREE CASES THEN THE DOOR',
  loop: 'ARROWS DRAW · HOLD SPACE TO LOOP · RELEASE TO CLAIM · 3 CHARGES',
  containment: 'ARROWS FLY · SPACE DEFLECT · KEEP THE PARTICLES OFF THE CORE',
  dogfight: 'ARROWS THRUST · SPACE FIRE · THE ARENA WRAPS AT EVERY EDGE',
  armor: '← → DRIVE · SPACE SHELL · THE SHELF BOUNCES',
  seapatrol: 'ARROWS FLY · SPACE FIRE UP · HOLD THE WATERLINE',
  circuit: '← → STEER · ↑ GAS · ↓ BRAKE · THE ROAD IS THE TAPE',
  interceptor: '← → STEER · ↑ GAS · ↓ BRAKE · SPACE FIRE AHEAD',
  rally: '← → STEER · ↑ GAS · ↓ BRAKE · TAKE FIVE FLAGS',
  labyrinth: 'ARROWS MOVE · SPACE FIRE · THE GAPS ARE THE ONLY THROUGH-LINES',
  orbitwatch: 'ARROWS FLY · SPACE FIRE · HOLD THREE WAVES',
  gravitywell: 'ARROWS THRUST · SPACE FIRE · THE PLANET PULLS EVERYTHING DOWN',
  intruder: 'ARROWS MOVE · SPACE FIRE · FOUR CHAMBERS, ONE EXIT',
  aftermath: 'ARROWS MOVE · SPACE FIRE · SHOOT THE WALLS AWAY',
  hive: 'ARROWS MOVE · ↑/SPACE JUMP · SPACE FIRE · THREE ORGANS OPEN THE FLOORS',
  vault: 'ARROWS MOVE · SPACE FIRE · FOUR HEIRLOOMS AND THE DOOR',
  tower: '← → WALK · ↑ ↓ CLIMB · SPACE FIRE · THREE FLOORS, THREE SEALS',
  island: '← → RUN · ↑/SPACE JUMP · SPACE FIRE · FRUIT REFILLS THE HEAT CLOCK',
  canalrun: 'ARROWS FLY · SPACE FIRE · THREE LOCKS IN THE CANAL',
  crossing: 'ARROWS FLY · SPACE FIRE · ESCORT THREE PRISONERS',
  tread: 'ARROWS DRIVE · SPACE FIRE · SILENCE THREE BUNKERS',
  relief: 'ARROWS FLY · SPACE FIRE · THREE DOG TAGS IN THE OPEN',
  clockwind: 'ARROWS FLY · SPACE FIRE · SET THREE ANCHORS',
  century84: 'ARROWS FLY · SPACE FIRE · FOUR ANCHORS, DEEPER WATER',
  escort: 'ARROWS FLY · SPACE FIRE · KEEP THE CONVOY',
  dualfront: 'ARROWS FLY · SPACE FIRE AIR · B FIRE GROUND',
  deckbattle: 'ARROWS MOVE · SPACE FIRE · CHESTS, CAPTAIN, CHESTS',
  rotorwing: 'ARROWS FLY · SPACE FIRE · KNOCK OUT THREE RADARS',
  ford: 'ARROWS HOP · SPACE FIRE · FIVE HOMES ACROSS THE CURRENT',
  orchard: 'ARROWS MOVE · SPACE FIRE · THREE FRUITS, BANDED ROWS',
  keep: '← → WALK · ↑ ↓ CLIMB · SPACE FIRE · THREE KEYS, TWO LADDERS',
  round: 'ARROWS MOVE · SPACE FIRE · CLOSE THE ROUND AT THREE POSTS',
  minecart: '← → RIDE · ↑ JUMP · SPACE FIRE · THE RAIL IS THE BID',
  turnstile: 'ARROWS MOVE · SPACE FIRE · THE GATES TURN ON THE TAPE',
  grid: 'ARROWS MOVE · SPACE FIRE · PAINT THE FOUR CORNERS',
  icarus: '← → WALK · ↑/SPACE JUMP · SPACE FIRE · THREE LAURELS, THEN THE ALTAR',
  rushn: '← → RUN · ↑/SPACE JUMP · SPACE FIRE · THREE BEACHES, THEN THE EXTRACTION',
  netrek: 'ARROWS FLY · SPACE FIRE · THREE PLANETS, THEN THE STARBASE',
  blacktiger: '← → WALK · ↑/SPACE JUMP · SPACE FIRE · THREE RELICS, THEN THE GATE',
  gauntlet: 'ARROWS MOVE · SPACE FIRE · THREE KEYS, THEN THE EXIT',
  gauntlet2: 'ARROWS MOVE · SPACE FIRE · FOUR KEYS, FASTER GUARDS',
  gyromite: '← → WALK · ↑ OR SPACE JUMP · Z/X RAISE THE TWO LIFTS · BOMBS, THEN THE EXIT',
  vsgumshoe: 'ARROWS MOVE · SPACE SHOOT · THREE COLLECTION BAGS, NO MISSES',
  munchkin: 'ARROWS MOVE · SPACE FIRE · EAT EVERY DOT · POWER PELLETS TURN THE GHOSTS',
  venture: 'ARROWS MOVE · SPACE FIRE · THREE TREASURES, THEN THE WARDEN',
  arkanoid: '← → MOVE THE CLEARING LINE · SPACE SERVE · BREAK THE WALL',
  assault: 'ARROWS DRIVE · SPACE FIRE · THE TURRET TRACKS THE NEAREST CLAIM',
  assaultplus: 'ARROWS DRIVE · SPACE FIRE · FIVE WAVES, NO REINS',
};

/** Default pads for a lander session on an era whose native mode had none. */
const DEFAULT_PADS = [0.16, 0.42, 0.68, 0.88];

// Same tiny deterministic RNG as state.js, duplicated here so this data module
// has no import cycle with the core (modules are evaluated in any order).
function rng32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStr(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffle(xs, rng) {
  const out = xs.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const hhmm = (mins) => {
  const h = String(Math.floor(mins / 60) % 24).padStart(2, '0');
  const m = String(mins % 60).padStart(2, '0');
  return `${h}:${m}:00Z`;
};

const mmdd = (iso) => String(iso).slice(5, 10);

/** The window's own arithmetic, so a session has an identity beyond a date. */
function windowStats(anchors) {
  const vals = anchors.map(([, v]) => v);
  const first = vals[0] || 0;
  const last = vals[vals.length - 1] || 0;
  const ret = first ? (last - first) / Math.abs(first) : 0;
  return {
    ret: +ret.toFixed(4),
    high: Math.max(...vals),
    low: Math.min(...vals),
  };
}

/**
 * Pads for a lander session. The era's own pads are kept where they exist; an
 * era that never had a lander gets a seeded layout that varies by session, so
 * the eight lander sessions of a block are not the same four marks on the
 * same contour. The margins keep every pad reachable from the drop point.
 */
function padsFor(base, mode, id, s, rng) {
  if (mode !== 'lander') return base.pads ? base.pads.slice() : [];
  if (base.pads && base.pads.length) return base.pads.slice();
  const count = 3 + (s % 3);
  const out = [];
  const span = 0.76;
  const step = span / Math.max(1, count - 1);
  for (let i = 0; i < count; i++) {
    const jitter = (rng() - 0.5) * Math.min(0.03, step * 0.35);
    out.push(+Math.max(0.12, Math.min(0.9, 0.12 + i * step + jitter)).toFixed(3));
  }
  return out;
}

const SESSION_TAGS = ['PRE-OPEN', 'MORNING', 'MIDDAY', 'AFTERNOON', 'CLOSE'];

/**
 * The dated windows of one era. Twenty-seven sessions walk the same anchors
 * forward: the early ones are short pre-open slices, the last reaches the
 * crisis. Overlap is deliberate.
 *
 * A window is four to seven real anchors, sliding forward so the last session
 * reaches the era's crisis. Overlap is deliberate: the player sees the same
 * turn from a different approach rather than eight unrelated tapes.
 */
function eraWindows(base) {
  const n = base.anchors.length;
  // Twenty-seven sessions will not fit in a single fixed-length window: an
  // eleven-anchor era only has seven four-anchor windows. Vary the span (3–7
  // anchors) and take every distinct window once, then walk the list forward
  // so the block still tells the era's story in order.
  const all = [];
  for (let len = 3; len <= Math.min(7, n); len++) {
    for (let start = 0; start + len <= n; start++) all.push({ start, len });
  }
  // A ten-anchor era has only thirty 3-7-anchor windows. Thirty-seven
  // sessions need the short two-anchor windows too; a short session is a
  // two-day slice, not a different market. Only eras that need them get them.
  // Windows are two to seven anchors. A forty-eight-session block can exhaust
  // the distinct windows of a short era, so the deck then reuses a window with
  // a different session tag. A one-anchor "window" is never a session: it has
  // a date but no arc, and the graph would be a dot.
  for (let start = 0; start + 2 <= n && all.length < SESSIONS_PER_ERA; start++) {
    all.push({ start, len: 2 });
  }
  // A ten-anchor era cannot supply forty-eight distinct *contiguous* windows.
  // It can supply distinct subsets that keep the first and last dated price
  // and choose which interior anchors the session walks: same open and close,
  // different path. That is a dated window, not a duplicated one.
  if (all.length < SESSIONS_PER_ERA) {
    const seen = new Set(all.map((w) => `${w.start}:${w.len}`));
    for (let len = 3; len <= Math.min(7, n) && all.length < SESSIONS_PER_ERA; len++) {
      const interiors = len - 2;
      for (let start = 0; start + len <= n && all.length < SESSIONS_PER_ERA; start++) {
        for (let mask = 1; mask < (1 << interiors) && all.length < SESSIONS_PER_ERA; mask++) {
          // A mask with every interior bit set is the contiguous window again.
          if (mask === (1 << interiors) - 1) continue;
          const key = `${start}:${len}:${mask}`;
          if (seen.has(key)) continue;
          seen.add(key);
          all.push({ start, len, mask });
        }
      }
    }
  }
  all.sort((a, b) => a.start - b.start || b.len - a.len || (a.mask || 0) - (b.mask || 0));
  const used = new Set();
  const picked = [];
  for (let s = 0; s < SESSIONS_PER_ERA; s++) {
    const want = Math.round((s / Math.max(1, SESSIONS_PER_ERA - 1)) * (all.length - 1));
    let idx = want;
    let guard = 0;
    while (used.has(idx) && guard++ < all.length) idx = (idx + 1) % all.length;
    used.add(idx);
    picked.push(all[idx]);
  }
  picked.sort((a, b) => a.start - b.start || b.len - a.len || (a.mask || 0) - (b.mask || 0));
  return picked.map((w) => {
    const out = [];
    for (let i = 0; i < w.len; i++) {
      // First and last anchors always travel; interior anchors follow the mask.
      if (i === 0 || i === w.len - 1 || ((w.mask || 0) & (1 << (i - 1)))) out.push(base.anchors[w.start + i]);
    }
    return out;
  });
}

/**
 * buildCampaign(seed) → 768 session stages in deck order.
 *
 * Era blocks are shuffled by seed; inside a block the forty-eight sessions stay
 * in historical order (that is the era's arc) but the fifty-seven grammars are
 * shuffled. Every block draws each grammar exactly once.
 */
export function buildCampaign(seed = 1) {
  const rng = rng32(hashStr('campaign:' + (seed >>> 0)));
  const blocks = shuffle(STAGES, rng);
  const stages = [];
  blocks.forEach((base, eraIndex) => {
    const windows = eraWindows(base);
    let modes = shuffle(MODES, rng);
    // A block of fifty-seven grammars drawn from fifty-seven modes cannot repeat within
    // the block; this guard only matters if MODES ever grows beyond the
    // session count, and costs nothing.
    if (modes.length > SESSIONS_PER_ERA) modes = modes.slice(0, SESSIONS_PER_ERA);
    windows.forEach((anchors, s) => {
      const mode = modes[s % modes.length];
      const first = anchors[0][0];
      const last = anchors[anchors.length - 1][0];
      const id = `${base.id}~s${s + 1}`;
      const stats = windowStats(anchors);
      const tag = SESSION_TAGS[Math.min(SESSION_TAGS.length - 1, Math.floor((s / SESSIONS_PER_ERA) * SESSION_TAGS.length))];
      const padRng = rng32(hashStr('pads:' + id));
      const pads = padsFor(base, mode, id, s, padRng);
      stages.push({
        ...base,
        id,
        key: id,
        baseId: base.id,
        eraIndex,
        eraCount: STAGES.length,
        session: s + 1,
        sessions: SESSIONS_PER_ERA,
        deck: stages.length + 1,
        n: stages.length + 1,
        nativeMode: base.mode,
        mode,
        modeName: MODE_NAMES[mode] || base.modeName,
        from: `${first}T${hhmm(base.open)}`,
        to: `${last}T${hhmm(base.close)}`,
        anchors: anchors.map(([iso, v]) => [iso, v]),
        // Lander needs somewhere to put down. An era whose native grammar had
        // no pads is given four legal pads rather than a leg that cannot end.
        pads: pads.length ? pads : DEFAULT_PADS.slice(),
        padCount: pads.length,
        // Only the era's last session carries its boss, so the Shadow Bank and
        // the Hydra stay climaxes rather than recurring furniture.
        boss: s === SESSIONS_PER_ERA - 1 ? base.boss : null,
        // The era's own volatility stays the dominant term; the session adds a
        // real ramp so the last session of a block is meaningfully hotter
        // than the first without making the early ones a formality.
        volatility: +(base.volatility * (0.9 + (s / (SESSIONS_PER_ERA - 1)) * 0.28)).toFixed(3),
        // The window's own numbers. `windowReturn` drives the ticker's drift so
        // a falling session prints red and a rally prints green; the brief is
        // printed on the hangar and the warp placard.
        windowReturn: stats.ret,
        windowHigh: stats.high,
        windowLow: stats.low,
        sessionTag: tag,
        // The session index is the uniqueness witness. A short era with ten anchors
        // can produce two masked windows with the same open, close, middle and
        // return statistics; the window is still a different path through the
        // interior anchors, so the brief names the session it belongs to rather
        // than pretending the two paths are the same price history.
        sessionBrief: `${tag} · ${mmdd(first)}–${mmdd(last)}${anchors.length > 2 ? ` · MID ${mmdd(anchors[Math.floor(anchors.length / 2)][0])}` : ''} · ${stats.ret >= 0 ? '+' : ''}${(stats.ret * 100).toFixed(1)}% · H${Math.round(stats.high)}/L${Math.round(stats.low)} · ${anchors.length} DATED PRICES · S${s + 1}`,
        sessionLabel: `SESSION ${s + 1}/${SESSIONS_PER_ERA}`,
        sessionDate: first,
      });
    });
  });
  // `n` and `deck` were provisional while blocks were assembled; renumber in
  // the final deck order so the HUD's LEG number is the true position.
  stages.forEach((st, i) => { st.n = i + 1; st.deck = i + 1; });
  return stages;
}

/** The run's live stage. Falls back to the first static leg if a deck is
 *  missing (a very old Journey, or a scene started by a test with no run). */
export function stageFor(run) {
  if (!run) return STAGES[0];
  if (run.stages && run.stages[run.stageIndex]) return run.stages[run.stageIndex];
  return STAGES[run.stageIndex] || STAGES[0];
}

export function deckFor(run) {
  return (run && run.stages) || STAGES;
}

export function campaignLength(run) {
  return deckFor(run).length;
}

/** First unplayed session after `from`, wrapping once; -1 when the deck is
 *  finished. Warps reorder the remaining deck, so "next" cannot be +1. */
export function nextStageIndex(run, from = run?.stageIndex ?? 0) {
  const deck = deckFor(run);
  const done = new Set(run?.cleared || []);
  for (let step = 1; step <= deck.length; step++) {
    const i = (from + step) % deck.length;
    if (!done.has(deck[i].id)) return i;
  }
  return -1;
}

/** Where a warp can take the player: any unplayed session except this one. */
export function warpChoices(run, from = run?.stageIndex ?? 0) {
  const deck = deckFor(run);
  const done = new Set(run?.cleared || []);
  const out = [];
  for (let i = 0; i < deck.length; i++) {
    if (i === from) continue;
    if (done.has(deck[i].id)) continue;
    out.push(i);
  }
  return out;
}

/** A seeded warp target. Deterministic for a given (seed, step, stage). */
export function pickWarp(run, step = 0) {
  const choices = warpChoices(run);
  if (!choices.length) return -1;
  const rng = rng32(hashStr(`${run.seed}:warp:${run.stageIndex}:${step}:${run.cleared.length}`));
  return choices[Math.floor(rng() * choices.length)];
}

/**
 * Three portals for the warp screen.
 *
 * The first is always a different era when one remains, because the complaint
 * the portals answer is "I am stuck in one country for fifty-seven stages".
 * The second prefers a different country; the third prefers a different
 * grammar. A run near the end may have fewer than three distinct choices and
 * the screen shows only what exists rather than inventing a destination.
 */
export function warpOptions(run, from = run?.stageIndex ?? 0, count = 3) {
  const deck = deckFor(run);
  const done = new Set(run?.cleared || []);
  if (!deck[from]) return [];
  const src = deck[from];
  const cand = [];
  for (let i = 0; i < deck.length; i++) {
    if (i === from || done.has(deck[i].id)) continue;
    cand.push(i);
  }
  if (!cand.length) return [];
  const rng = rng32(hashStr(`${run.seed}:portals:${from}:${run.cleared.length}`));
  const pick = (arr) => (arr.length ? arr[Math.floor(rng() * arr.length)] : -1);
  const out = [];
  const take = (i) => { if (i >= 0 && !out.includes(i)) out.push(i); };

  const otherEra = cand.filter((i) => deck[i].baseId !== src.baseId);
  if (otherEra.length) {
    // Nearest different era forward, so the portal feels like a passage rather
    // than a lottery. The ring wraps once.
    otherEra.sort((a, b) => ((a - from + deck.length) % deck.length) - ((b - from + deck.length) % deck.length));
    take(otherEra[0]);
  }
  const otherCountry = cand.filter((i) => deck[i].country !== src.country && !out.includes(i));
  take(pick(otherCountry));
  const otherMode = cand.filter((i) => deck[i].mode !== src.mode && !out.includes(i));
  take(pick(otherMode));
  while (out.length < count) {
    const pool = cand.filter((i) => !out.includes(i));
    if (!pool.length) break;
    take(pick(pool));
  }
  return out.slice(0, count).map((index) => ({ index, stage: deck[index] }));
}

/**
 * How much of a leg must be flown before R opens the portals.
 *
 * The base gate is 20%. A leg that is beating its par cuts up to 10 points,
 * and a settled doctrine cuts up to 5 more, floored at 6%. The intent is
 * directional: a player who is playing well and has committed to a school
 * gets out of the country sooner, while a struggling, eclectic run still has
 * the full 20% to survive. A rare-target portal bypasses this entirely.
 */
export function warpCharge({ score = 0, legStart = 0, par = 1, tier = 0, conviction = 0 } = {}) {
  const perf = Math.max(0, Math.min(2, (score - legStart) / Math.max(1, par)));
  const karma = Math.max(0, Math.min(1, (tier / 3) * (conviction / 0.6)));
  const cut = Math.min(0.14, perf * 0.05 + karma * 0.05);
  return {
    threshold: +Math.max(0.06, 0.20 - cut).toFixed(3),
    perf: +perf.toFixed(2),
    karma: +karma.toFixed(2),
    cut: +cut.toFixed(2),
  };
}

/**
 * The transition class between two sessions.
 *
 * The four kinds the design asks for, all derived from data rather than a
 * hard-coded wipe:
 *   dive   surface → underground   (chronologically forward)
 *   climb  underground → surface   (chronologically backward)
 *   era    era → era               (either direction; the tunnel changes market)
 *   mode   mode → mode             (the projection itself is re-cut)
 *
 * A single jump normally carries two of these at once, which is why the warp
 * scene takes a list rather than one enum.
 */
export function warpTransition(from, to) {
  if (!from || !to) return null;
  const forward = tms(to.from) >= tms(from.from);
  const era = from.baseId !== to.baseId;
  const mode = from.mode !== to.mode;
  const session = !era && !mode;
  const kinds = [forward ? 'dive' : 'climb'];
  if (era) kinds.push('era');
  if (mode) kinds.push('mode');
  if (session) kinds.push('session');
  const years = Math.abs(new Date(to.from).getUTCFullYear() - new Date(from.from).getUTCFullYear());
  // A warp is worth more the deeper it goes in the deck, the further the market
  // moves in time, and the more of the grammar it re-cuts. Kept in round fives
  // so the rising numeral reads as a score, not a spreadsheet.
  const bonus = Math.round((200
    + (from.session - 1) * 30
    + Math.min(80, years / 4)
    + (era ? 120 : 0)
    + (mode ? 160 : 0)) / 5) * 5;
  return {
    kinds,
    era,
    mode,
    forward,
    years,
    bonus,
    depthLabel: forward ? 'SURFACE → UNDERGROUND' : 'UNDERGROUND → SURFACE',
    crossLabel: era ? 'ERA → ERA' : (mode ? 'MODE → MODE' : 'SESSION → SESSION'),
    fromEra: from.baseId,
    toEra: to.baseId,
  };
}

/** One-line placard for the destination, used by the warp scene and the hangar. */
export function sessionLine(stage) {
  if (!stage) return '';
  const year = String(stage.from).slice(0, 4);
  return `S${stage.session}/${SESSIONS_PER_ERA} · ${stage.place} · ${year} · ${stage.modeName} · ${stage.sessionTag || ''}`.trim();
}
