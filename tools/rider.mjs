/**
 * tools/rider.mjs — a keyboard-only rider for the playthrough harness.
 *
 * This is the recursive byplay the takes need: instead of pressing keys at
 * random, the rider reads the same state a player can see (position, velocity,
 * fuel, the next pad, the nearest coin, the nearest threat) and drives the
 * real keyboard path. No game state is written, no ship is teleported, and no
 * test-only hook is added to the build.
 *
 * It is deliberately a commonsense pilot, not a solver: it lands on pads, it
 * leans toward money, it shoots what is in front of it, and it runs from a
 * wall. If a grammar cannot be flown competently by these rules, that is a
 * finding about the grammar, not about the rider.
 *
 * 0.61 extends the registry and the policy to all thirty-seven grammars. The
 * new families are generic two-axis "seek the nearest coin and fire", with
 * specific rules for the road, platform and tower grammars where Up means
 * throttle, jump or ladder rather than altitude.
 */

const W = 1280;

/** One read of what the pilot can see. */
export async function readSnapshot(page) {
  return page.evaluate(() => {
    const B = window.__BLL__;
    const s = B?.playRef;
    const run = B?.run;
    const base = {
      scenes: B?.game?.scene?.getScenes(true).map((x) => x.scene.key) || [],
      stage: s?.stage?.id || null,
      baseId: s?.stage?.baseId || null,
      mode: s?.stage?.mode || null,
      session: s?.stage?.session || 0,
      progress: Number(s?.progress || 0),
      score: Math.round(run?.score || 0),
      xdr: Number(run?.xdr || 0),
      cleared: run?.cleared?.length || 0,
      hull: Math.round(s?.hull || 0),
      fuel: Math.round(s?.fuel || 0),
      padIndex: s?.padIndex || 0,
      landed: run?.stats?.landed || 0,
      dead: !!s?.dead,
      paused: !!s?.paused,
      warping: !!s?.warping,
    };
    if (!s || !s.ship) return base;
    const ship = s.ship;
    const padFrac = s.stage?.pads?.[s.padIndex] ?? s.stage?.pads?.[0] ?? null;
    const padX = padFrac == null ? null : padFrac * 1280;
    let ground = null;
    try { ground = padX == null ? s.landerGround(ship.x) : s.landerGround(padX); } catch { /* not a lander */ }
    // Geometry the game draws and the pilot can therefore see. The corridor
    // walls are printed on screen and the tower ladders are amber rails, so a
    // rider that cannot read them is a blindfold, not a difficulty finding.
    let corridor = null;
    try { corridor = { floor: s.corridorFloor(s.progress), ceil: s.corridorCeil(s.progress) }; } catch { /* not a corridor */ }
    let tower = null;
    try {
      tower = {
        floor: s.towerFloor,
        ladder: s.towerLadders?.[s.towerFloor] ?? null,
        ladders: s.towerLadders ? [...s.towerLadders] : null,
        seals: (s.towerSeals || []).map((q) => ({ x: q.x, taken: !!q.taken })),
        climb: s.climb ? { i: s.climb.i, dir: s.climb.dir } : null,
      };
    } catch { /* not a tower */ }
    const coins = (s.coins || []).map((c) => ({ x: c.x, y: c.y, item: c.kind === 'item' }));
    const enemies = (s.enemies || []).map((e) => ({ x: e.x, y: e.y, r: e.r }));
    let nearCoin = null;
    let best = 1e9;
    for (const c of coins) {
      const d = Math.hypot(c.x - ship.x, c.y - ship.y) * (c.item ? 0.7 : 1);
      if (d < best) { best = d; nearCoin = c; }
    }
    let nearEnemy = null;
    best = 1e9;
    for (const e of enemies) {
      const d = Math.hypot(e.x - ship.x, e.y - ship.y);
      if (d < best) { best = d; nearEnemy = e; }
    }
    return {
      ...base,
      x: ship.x, y: ship.y, vx: ship.vx || 0, vy: ship.vy || 0, angle: ship.angle || 0,
      padX, padFrac, ground, corridor, tower,
      nearCoin, nearEnemy, coinCount: coins.length, enemyCount: enemies.length,
      onGround: !!ship.onGround,
    };
  });
}

/** Seek a 2D point with arrow keys; the deadband stops left/right chatter. */
function seek2D(keys, s, tx, ty, { fire = true, bomb = false } = {}) {
  const dx = tx - s.x;
  const dy = ty - s.y;
  if (dx > 14) keys.add('ArrowRight');
  else if (dx < -14) keys.add('ArrowLeft');
  if (dy > 14) keys.add('ArrowDown');
  else if (dy < -14) keys.add('ArrowUp');
  if (fire) keys.add('Space');
  if (bomb) keys.add('KeyB');
  return keys;
}

const ROAD_MODES = new Set(['circuit', 'interceptor', 'rally']);
const PLATFORM_MODES = new Set(['hive', 'island']);

/**
 * One control decision. Returns the set of keys that should be held now.
 * Called every ~90 ms; the caller diffs against what it already holds.
 */
export function policy(s) {
  const keys = new Set();
  if (!s || s.dead) return keys;
  // v0.62 first-wave grammars reuse the family policy; the snapshot still
  // reports the real mode, only the control family is normalized.
  let mode = s.mode;
  if (mode === 'orchard' || mode === 'turnstile') mode = 'labyrinth';
  else if (mode === 'keep') mode = 'tower';
  else if (mode === 'minecart') mode = 'moonpatrol';
  else if (mode === 'ford' || mode === 'grid' || mode === 'round') mode = 'crossing';
  const coin = s.nearCoin;
  const enemy = s.nearEnemy;

  if (mode === 'lander') {
    // Pick the pad the session still wants, not always the first one.
    const targetX = s.padX ?? W / 2;
    const dx = targetX - s.x;
    const desiredVx = Math.max(-70, Math.min(70, dx * 1.1));
    const ground = s.ground ?? 560;
    const alt = ground - s.y;
    // Level the ship for the last metre. A pad demands |angle| < 0.32 rad,
    // and a rider that is still leaning sideways when the contour arrives is
    // a crash, not a landing.
    const low = alt < 90;
    const targetAngle = low ? 0 : Math.max(-0.35, Math.min(0.35, (desiredVx - s.vx) * 0.009));
    // Rotate in coarse steps with hysteresis. At 2.4 rad/s a 90 ms held key is
    // a 0.22 rad step, so a 0.035 rad deadband chatters and averages to zero
    // horizontal thrust. A 0.18 rad band lets the ship sit at the angle.
    if (s.angle < targetAngle - 0.18) keys.add('ArrowRight');
    else if (s.angle > targetAngle + 0.18) keys.add('ArrowLeft');
    // Predictive descent: brake on time-to-impact, not on a fixed altitude.
    // Free fall from the drop point reaches the ground faster than the eye
    // expects, and the old rule braked too late every time.
    const tti = alt / Math.max(1, s.vy);
    // Hold a descent of roughly 55 px/s, not free fall. The lander has enough
    // fuel for one controlled approach; it does not have enough to hover for a
    // whole 88-second tape, so the rider spends it on the approach and keeps
    // the last few metres for the pad itself.
    const brake = s.vy > 55 || (s.vy > 12 && (tti < 2.3 || (low && s.vy > 18)));
    // Horizontal correction is thrust too. A rider that has drifted past the
    // pad, or bounced off the edge, must burn fuel to come back rather than
    // wait for gravity to solve a problem it cannot solve.
    const wrongWay = (dx < -20 && s.vx > -10) || (dx > 20 && s.vx < 10);
    const overspeed = Math.abs(s.vx) > 55;
    const lateral = (wrongWay || overspeed) && Math.abs(s.angle) > 0.15;
    if (Math.abs(s.angle) < 0.9 && (brake || lateral)) keys.add('ArrowUp');
    // A pad is under the ship and the descent is slow: stop thrusting.
    if (padAt(s, targetX) && alt < 30 && Math.abs(s.vy) < 90) keys.delete('ArrowUp');
    // Sitting on the pad with another pad still to visit: lift off, then the
    // horizontal rule above takes over. Without this the rider lands once and
    // waits for the tape to end, which is not what a player does.
    if (alt < 45 && Math.abs(dx) > 35 && s.vy >= 0) keys.add('ArrowUp');
    return keys;
  }

  if (mode === 'scramble' || mode === 'sectionz') {
    const tx = coin ? coin.x : W * 0.45;
    let ty = coin ? coin.y : 360;
    // Section Z's corridor closes as the tape advances. Aim at the money but
    // keep a hull's width off both printed walls; the coin can sit on an edge
    // the tape has already moved past.
    if (mode === 'sectionz' && s.corridor) ty = Math.max(s.corridor.ceil + 52, Math.min(s.corridor.floor - 52, ty));
    seek2D(keys, s, tx, ty, { fire: true });
    if (mode === 'scramble') keys.add('KeyB');
    return keys;
  }

  if (mode === 'vanguard') {
    const tx = coin ? coin.x : W / 2;
    if (tx > s.x + 10) keys.add('ArrowRight');
    else if (tx < s.x - 10) keys.add('ArrowLeft');
    keys.add('Space');
    return keys;
  }

  if (mode === 'gyruss') {
    // Orbit toward the nearest coin; fire inward while doing it.
    const a = Math.atan2((coin?.y ?? 350) - 350, (coin?.x ?? 640) - 640);
    let diff = a - (s.angle - Math.PI / 2);
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (diff > 0.08) keys.add('ArrowRight');
    else if (diff < -0.08) keys.add('ArrowLeft');
    if (s.y > 380) keys.add('ArrowUp');
    else if (s.y < 320) keys.add('ArrowDown');
    keys.add('Space');
    return keys;
  }

  if (mode === 'zaxxon' || mode === 'viewpoint') {
    const tx = coin ? coin.x : W / 2;
    const ty = coin ? coin.y : 360;
    seek2D(keys, s, tx, ty, { fire: !!enemy || !!coin });
    return keys;
  }

  if (mode === 'moonpatrol') {
    const tx = coin ? coin.x : s.x;
    if (tx > s.x + 8) keys.add('ArrowRight');
    else if (tx < s.x - 8) keys.add('ArrowLeft');
    // Jump a rock that is close and low, or a coin that is above the wheels.
    const rock = s.enemyCount > 0 && enemy && enemy.x > s.x && enemy.x - s.x < 120;
    if ((rock && enemy.r > 12) || (coin && coin.y < s.y - 40)) keys.add('ArrowUp');
    keys.add('Space');
    return keys;
  }

  if (ROAD_MODES.has(mode)) {
    // Up is throttle, not altitude. Steer toward the nearest coin and stay on
    // the road; Space is the interceptor's gun.
    const tx = coin ? coin.x : s.x;
    if (tx > s.x + 10) keys.add('ArrowRight');
    else if (tx < s.x - 10) keys.add('ArrowLeft');
    keys.add('ArrowUp');
    if (mode === 'interceptor') keys.add('Space');
    return keys;
  }

  if (PLATFORM_MODES.has(mode)) {
    // Up is a jump. Collect fruit/coins on the ground and jump when the money
    // is in the arc above the boots, or a hazard is close.
    const tx = coin ? coin.x : s.x;
    if (tx > s.x + 10) keys.add('ArrowRight');
    else if (tx < s.x - 10) keys.add('ArrowLeft');
    const above = coin && coin.y < s.y - 40;
    const threat = enemy && Math.abs(enemy.x - s.x) < 95;
    if (above || threat) keys.add('ArrowUp');
    keys.add('Space');
    return keys;
  }

  if (mode === 'tower') {
    // The tower is climbed, not flown. The snapshot now carries the whole
    // ladder state, because a climb can be reversed and a missed seal on a
    // lower floor is still reachable: pick the nearest untaken seal, walk to
    // the rail that leads toward its floor, and hold the matching direction.
    const t = s.tower;
    if (!t) { keys.add('Space'); return keys; }
    if (t.climb) {
      // Mid-climb the body is on the rail; only direction and fire exist.
      keys.add(t.climb.dir > 0 ? 'ArrowUp' : 'ArrowDown');
      keys.add('Space');
      return keys;
    }
    const sealIdx = t.seals.findIndex((q) => !q.taken);
    const allSeals = t.seals.length > 0 && sealIdx < 0;
    let tx = s.x;
    let wantDir = 0;
    if (allSeals) {
      if (t.floor < 2) { wantDir = 1; tx = t.ladders[t.floor]; }
      else tx = W - 90;
    } else if (sealIdx === t.floor) {
      tx = t.seals[sealIdx].x;
    } else if (sealIdx > t.floor) {
      wantDir = 1; tx = t.ladders[t.floor];
    } else {
      wantDir = -1; tx = t.ladders[t.floor - 1];
    }
    if (tx > s.x + 8) keys.add('ArrowRight');
    else if (tx < s.x - 8) keys.add('ArrowLeft');
    const atLadder = Math.abs(s.x - tx) < 16 && wantDir !== 0;
    if (atLadder) keys.add(wantDir > 0 ? 'ArrowUp' : 'ArrowDown');
    keys.add('Space');
    return keys;
  }

  if (mode === 'loop') {
    // Holding fire draws the lasso; the rider traces toward the money.
    const tx = coin ? coin.x : W / 2;
    const ty = coin ? coin.y : 360;
    seek2D(keys, s, tx, ty, { fire: true });
    return keys;
  }

  // The remaining grammars share the full-canvas, both-axis movement model.
  // Seek the nearest coin (or the centre), fire forward, and let the mission
  // marks do the rest. Dual Front also drops a ground bomb.
  const tx = coin ? coin.x : W / 2;
  const ty = coin ? coin.y : 360;
  seek2D(keys, s, tx, ty, { fire: true, bomb: mode === 'dualfront' });
  return keys;
}

function padAt(s, x) {
  return s.padFrac != null && Math.abs(x - s.padX) < 30;
}

/** Apply a desired key set, pressing and releasing only the difference. */
export async function applyKeys(page, held, want) {
  for (const k of [...held]) {
    if (!want.has(k)) { await page.keyboard.up(k).catch(() => {}); held.delete(k); }
  }
  for (const k of want) {
    if (!held.has(k)) { await page.keyboard.down(k).catch(() => {}); held.add(k); }
  }
}

/** Release everything the rider can hold. */
export async function releaseAll(page, held) {
  for (const k of [...held]) {
    await page.keyboard.up(k).catch(() => {});
    held.delete(k);
  }
}

/**
 * Fly for `ms` milliseconds. The callback gets one telemetry sample a second
 * so a take can prove what the pilot was solving, not only where it ended.
 */
export async function flyFor(page, ms, { onSample, tick = 90 } = {}) {
  const held = new Set();
  const start = Date.now();
  let nextSample = 0;
  let last = null;
  while (Date.now() - start < ms) {
    const s = await readSnapshot(page);
    if (!s.scenes.includes('Play')) break;
    last = s;
    const want = policy(s);
    await applyKeys(page, held, want);
    const t = Date.now() - start;
    if (onSample && t >= nextSample) {
      nextSample = t + 1000;
      onSample(s);
    }
    await page.waitForTimeout(tick);
  }
  await releaseAll(page, held);
  return last;
}

/**
 * All thirty-seven grammars plus the warp. Each grammar names the era it is
 * flown on in the probe: the native era where the projection was designed
 * around a market, and a thematically matched market otherwise. The warp is
 * not a grammar and is handled separately by riderprobe.
 */
export const ALL_PLANES = [
  { key: 'lander', label: 'LUNAR LANDER', era: 'amsterdam1602', plane: 'surface: gravity and pads', lore: 'the tape is the ground; fuel is the budget' },
  { key: 'scramble', label: 'SCRAMBLE', era: 'london1720', plane: 'cave: floor and ceiling', lore: 'the corridor is the price range' },
  { key: 'gyruss', label: 'GYRUSS', era: 'paris1720', plane: 'polar: orbit the exchange', lore: 'the ring is the market around the issuer' },
  { key: 'zaxxon', label: 'ZAXXON', era: 'vienna1873', plane: 'oblique: altitude is leverage', lore: 'the shadow is the truth' },
  { key: 'viewpoint', label: 'VIEWPOINT', era: 'tokyo1989', plane: 'oblique: isometric ridge', lore: 'leverage seen from a second angle' },
  { key: 'sectionz', label: 'SECTION Z', era: 'berlin1923', plane: 'corridor: collapsing walls', lore: 'the corridor is the credit channel' },
  { key: 'vanguard', label: 'VANGUARD', era: 'newyork1929', plane: 'vertical: walls are the tape', lore: 'price is a channel, not a line' },
  { key: 'moonpatrol', label: 'MOON PATROL', era: 'moon1969', plane: 'rover: the ground scrolls', lore: 'the Apollo outlay is the terrain' },
  { key: 'breach', label: 'STATION BREACH', era: 'moscow1998', plane: 'field: three locks and a hatch', lore: 'the station is a closed claim' },
  { key: 'facility', label: 'THE HANDOFF', era: 'newyork2008', plane: 'floor plan: three cases, one door', lore: 'three cases and one door' },
  { key: 'loop', label: 'CAPTURE LOOP', era: 'london1720', plane: 'field: draw the lasso', lore: 'a closed loop captures everything inside it' },
  { key: 'containment', label: 'CONTAINMENT', era: 'moscow1998', plane: 'field: defend the core', lore: 'the core is the tape' },
  { key: 'dogfight', label: 'DOGFIGHT', era: 'newyork1929', plane: 'wrapping arena', lore: 'the arena has no edge' },
  { key: 'armor', label: 'ARMOR DUEL', era: 'chicago1893', plane: 'shelf: two-axis tank duel', lore: 'the shelf is the whole field' },
  { key: 'seapatrol', label: 'SEA PATROL', era: 'genoa1622', plane: 'sky: the coastline is the ground line', lore: 'the coastline is the ground line' },
  { key: 'circuit', label: 'CIRCUIT', era: 'mexico1994', plane: 'road: the tape is the road', lore: 'the road is the tape’s slope' },
  { key: 'interceptor', label: 'INTERCEPTOR', era: 'boston1775', plane: 'road: throttle and fire', lore: 'the road is the tape’s slope' },
  { key: 'rally', label: 'CHECKPOINT RUN', era: 'chicago1893', plane: 'road: five flags and a receiver', lore: 'five flags and a receiver behind you' },
  { key: 'labyrinth', label: 'THE LABYRINTH', era: 'vienna1873', plane: 'maze: gaps are the through-lines', lore: 'the gaps are the only through-lines' },
  { key: 'orbitwatch', label: 'ORBITAL WATCH', era: 'tokyo1989', plane: 'sector: three waves', lore: 'the sector is the map' },
  { key: 'gravitywell', label: 'GRAVITY WELL', era: 'bitcoin2026', plane: 'field: the planet pulls', lore: 'the planet pulls everything down' },
  { key: 'intruder', label: 'THE INTRUDER', era: 'boston1775', plane: 'rooms: four relics', lore: 'four relics in a room that does not stop' },
  { key: 'aftermath', label: 'THE AFTERMATH', era: 'berlin1923', plane: 'rooms: walls can be shot', lore: 'the walls can be shot away' },
  { key: 'hive', label: 'THE DESCENT', era: 'budapest1946', plane: 'platforms: four chambers', lore: 'the floors open where an organ was taken' },
  { key: 'vault', label: 'THE INHERITANCE', era: 'genoa1622', plane: 'chamber: four heirlooms', lore: 'four heirlooms and a chamber door' },
  { key: 'tower', label: 'THE TOWER', era: 'newyork2008', plane: 'floors: three ladders', lore: 'the tower is climbed, not flown' },
  { key: 'island', label: 'THE ISLAND', era: 'mexico1994', plane: 'shore: heat clock and fruit', lore: 'the ground is the tape; fruit is capital' },
  { key: 'canalrun', label: 'CANAL RUN', era: 'amsterdam1602', plane: 'full canvas: three locks', lore: 'the canal is the whole field' },
  { key: 'crossing', label: 'THE CROSSING', era: 'boston1775', plane: 'full canvas: three prisoners', lore: 'the field is the crossing' },
  { key: 'tread', label: 'TRACKED COLUMN', era: 'moscow1998', plane: 'full canvas: three bunkers', lore: 'the column is the tape' },
  { key: 'relief', label: 'THE RELIEF', era: 'budapest1946', plane: 'full canvas: three dog tags', lore: 'three dog tags in the open' },
  { key: 'clockwind', label: 'CLOCKWIND', era: 'london1720', plane: 'full canvas: three anchors', lore: 'three anchors in the open' },
  { key: 'century84', label: 'SECOND CENTURY', era: 'newyork1929', plane: 'full canvas: four anchors', lore: 'four anchors in the open' },
  { key: 'escort', label: 'ORBITAL ESCORT', era: 'bitcoin2026', plane: 'full canvas: three convoy marks', lore: 'three convoy marks in the open' },
  { key: 'dualfront', label: 'DUAL FRONT', era: 'berlin1923', plane: 'full canvas: air and ground', lore: 'air and ground in one field' },
  { key: 'deckbattle', label: 'DECK BATTLE', era: 'genoa1622', plane: 'full canvas: three chests', lore: 'the deck is the whole field' },
  { key: 'rotorwing', label: 'ROTOR WING', era: 'moon1969', plane: 'full canvas: the rotor owns the sky', lore: 'the rotor owns the sky' },
  { key: 'ford', label: 'THE FORD', era: 'boston1775', plane: 'full canvas: five homes', lore: 'the crossing is the whole field' },
  { key: 'orchard', label: 'THE ORCHARD', era: 'genoa1622', plane: 'maze: fruit and pursuers', lore: 'the orchard is a maze of claims' },
  { key: 'keep', label: 'THE KEEP', era: 'vienna1873', plane: 'floors: three keys', lore: 'the keep is climbed, not flown' },
  { key: 'round', label: 'THE ROUND', era: 'london1720', plane: 'full canvas: three posts', lore: 'the round is a closed circuit' },
  { key: 'minecart', label: 'THE MINE CART', era: 'chicago1893', plane: 'rail: the ground scrolls', lore: 'the rail is the tape' },
  { key: 'turnstile', label: 'THE TURNSTILE', era: 'paris1720', plane: 'maze: rotating gates', lore: 'the gates turn on the tape' },
  { key: 'grid', label: 'THE GRID', era: 'newyork1929', plane: 'full canvas: four corners', lore: 'the grid is painted, not bought' },
  { key: 'icarus', label: 'THE ASCENT', era: 'paris1720', plane: 'ledges: one jump, three laurels', lore: 'the collateral ladder is climbed, not flown' },
  { key: 'arkanoid', label: 'THE COLLATERAL WALL', era: 'london1720', plane: 'paddle: ball, bricks, three tranches', lore: 'the wall is pledged; the paddle is the clearing line' },
  { key: 'assault', label: 'THE ARMOURED CLAIM', era: 'berlin1923', plane: 'tank: turret tracks the nearest claim', lore: 'the hull is leveraged; the coupon tracks' },
  { key: 'assaultplus', label: 'THE ARMOURED CLAIM · PLUS', era: 'newyork2008', plane: 'tank: five waves, faster turret', lore: 'the same claim in a higher tranche' },
  { key: 'rushn', label: 'THE BEACHHEAD', era: 'boston1775', plane: 'beach: run, jump, three landings', lore: 'the withdrawal is the close' },
  { key: 'netrek', label: 'THE CLEARING FLEET', era: 'moon1969', plane: 'fleet: three planets, one starbase', lore: 'the clearing is the collateral' },
  { key: 'blacktiger', label: 'THE BLACK HOARD', era: 'vienna1873', plane: 'cave: three relics, one gate', lore: 'the gate is the redemption window' },
  { key: 'gauntlet', label: 'THE FOUR-WAY SPLIT', era: 'london1720', plane: 'vault: three keys, four creditors', lore: 'the party splits before the vault opens' },
  { key: 'gauntlet2', label: 'THE SECOND LIEN', era: 'amsterdam1602', plane: 'vault: four keys, a second claim', lore: 'the same hoard pledged twice' },
  { key: 'gyromite', label: 'THE TWO-COLUMN LIFT', era: 'london1720', plane: 'corridor: two hand-raised columns', lore: 'the pension was never unfunded; the path was' },
  { key: 'vsgumshoe', label: 'THE LIGHT-GUN COLLECTION', era: 'chicago1893', plane: 'gallery: three drifting bags', lore: 'the receipt is the only proof' },
  { key: 'munchkin', label: 'THE LIQUIDITY MAZE', era: 'tokyo1989', plane: 'maze: twelve dots, four ghosts', lore: 'power pellets make the old creditors answerable' },
  { key: 'venture', label: 'THE DUNGEON CLAIM', era: 'vienna1873', plane: 'dungeon: three treasures, one warden', lore: 'the guardian is paid before the exit opens' },
  { key: 'warp', label: 'THE WARP', era: 'transition', plane: 'transition: dive and climb', lore: 'the market changes under the pilot' },
];

/** Backwards-compatible name for the original eight-plane probe. */
export const NINE_PLANES = ALL_PLANES;
