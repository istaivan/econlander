/**
 * vectors.js — every sprite in the game, drawn as lines.
 *
 * The brief asks for Lunar Lander's 1979 vector vocabulary applied to five
 * other arcade grammars. So a "sprite" here is a function of (g, x, y, angle,
 * scale): no atlas, no frames, and every glyph can be redrawn at any size or
 * skew for the isometric modes.
 */
import { COL } from '../core/theme.js';

const TAU = Math.PI * 2;

export function shipLander(g, x, y, angle, thrust, scale = 1, color = COL.paper) {
  g.save && g.save();
  const s = scale;
  const c = Math.cos(angle), sn = Math.sin(angle);
  const P = (px, py) => [x + (px * c - py * sn) * s, y + (px * sn + py * c) * s];
  g.lineStyle(2, color, 1);
  // Octagonal ascent stage.
  const body = [
    [-10, -8], [4, -8], [10, -3], [10, 5], [4, 10], [-8, 10], [-12, 5], [-12, -3],
  ].map(([px, py]) => P(px, py));
  g.beginPath();
  body.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
  g.strokePath();
  // Descent legs.
  g.lineStyle(1.5, color, 0.85);
  g.beginPath();
  [[-9, 7], [-17, 19], [-12, 20]].forEach(([px, py], i) => { const p = P(px, py); i ? g.lineTo(...p) : g.moveTo(...p); });
  [[9, 7], [17, 19], [12, 20]].forEach(([px, py], i) => { const p = P(px, py); i ? g.lineTo(...p) : g.moveTo(...p); });
  g.strokePath();
  // Antenna and window ticks.
  g.beginPath();
  const a1 = P(0, -8), a2 = P(0, -15);
  g.moveTo(...a1); g.lineTo(...a2);
  g.strokePath();
  g.lineStyle(1, COL.teal, 0.9);
  const w1 = P(-4, -2), w2 = P(4, -2);
  g.moveTo(...w1); g.lineTo(...w2);
  g.strokePath();
  // Flame.
  if (thrust > 0) {
    const len = (12 + Math.random() * 14) * thrust;
    g.lineStyle(2, COL.amber, 0.9);
    g.beginPath();
    const f1 = P(-5, 12), f2 = P(0, 12 + len), f3 = P(5, 12);
    g.moveTo(...f1); g.lineTo(...f2); g.lineTo(...f3);
    g.strokePath();
    g.lineStyle(1, COL.red, 0.6);
    const g1 = P(-2, 12), g2 = P(0, 12 + len * 0.6), g3 = P(2, 12);
    g.beginPath(); g.moveTo(...g1); g.lineTo(...g2); g.lineTo(...g3); g.strokePath();
  }
  g.restore && g.restore();
}

/** The shmup craft: a dart with two fins. Angle 0 points right. */
export function shipDart(g, x, y, angle, thrust, scale = 1, color = COL.paper) {
  const s = scale;
  const c = Math.cos(angle), sn = Math.sin(angle);
  const P = (px, py) => [x + (px * c - py * sn) * s, y + (px * sn + py * c) * s];
  g.lineStyle(2, color, 1);
  g.beginPath();
  const nose = P(14, 0), tailTop = P(-10, -9), tailMid = P(-5, 0), tailBot = P(-10, 9);
  g.moveTo(...nose); g.lineTo(...tailTop); g.lineTo(...tailMid); g.lineTo(...tailBot); g.closePath();
  g.strokePath();
  g.lineStyle(1, COL.teal, 0.8);
  const w1 = P(2, -3), w2 = P(-6, -7), w3 = P(-7, 0), w4 = P(-6, 7), w5 = P(2, 3);
  g.beginPath(); g.moveTo(...w1); g.lineTo(...w2); g.moveTo(...w1); g.lineTo(...w5);
  g.moveTo(...w3); g.lineTo(...w4); g.strokePath();
  if (thrust > 0) {
    const len = 10 + Math.random() * 8;
    g.lineStyle(2, COL.amber, 0.85);
    const f1 = P(-11, -3), f2 = P(-11 - len, 0), f3 = P(-11, 3);
    g.beginPath(); g.moveTo(...f1); g.lineTo(...f2); g.lineTo(...f3); g.strokePath();
  }
}

/** A wireframe orb with an equatorial ring: the speculative bubble. */
export function enemyBubble(g, x, y, r, color = COL.amber, t = 0) {
  g.lineStyle(1.5, color, 0.95);
  g.strokeCircle(x, y, r);
  g.lineStyle(1, color, 0.5);
  g.strokeEllipse(x, y, r * 2, r * 0.7 + Math.sin(t * 2) * 2);
  g.strokeEllipse(x, y, r * 0.7, r * 2);
  g.lineStyle(1, color, 0.8);
  g.lineBetween(x - r, y, x + r, y);
  g.lineBetween(x, y - r, x, y + r);
}

/** Chevron: the short seller, always pointing at your exit. */
export function enemyShort(g, x, y, r, color = COL.red, angle = 0) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const P = (px, py) => [x + px * c - py * s, y + px * s + py * c];
  g.lineStyle(2, color, 0.95);
  g.beginPath();
  g.moveTo(...P(r, 0)); g.lineTo(...P(-r * 0.5, -r * 0.75)); g.lineTo(...P(-r * 0.2, 0)); g.lineTo(...P(-r * 0.5, r * 0.75));
  g.closePath(); g.strokePath();
}

/** Diamond with a cross-bar: the margin call. */
export function enemyMargin(g, x, y, r, color = COL.red) {
  g.lineStyle(1.6, color, 0.95);
  g.beginPath();
  g.moveTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.lineTo(x, y - r); g.closePath(); g.strokePath();
  g.lineStyle(1, color, 0.7);
  g.lineBetween(x - r * 0.6, y, x + r * 0.6, y);
  g.lineBetween(x, y - r * 0.6, x, y + r * 0.6);
  g.strokeRect(x - r * 0.28, y - r * 0.28, r * 0.56, r * 0.56);
}

/** Stacked bars: a tranche. */
export function enemyTranche(g, x, y, r, color = COL.violet, t = 0) {
  for (let i = 0; i < 3; i++) {
    g.lineStyle(1.4, color, 0.9 - i * 0.2);
    const w = r * (1 - i * 0.18) * 2;
    g.strokeRect(x - w / 2, y - r * 0.7 + i * r * 0.55 + Math.sin(t + i) * 1.5, w, r * 0.34);
  }
}

/** The printer: rollers and a sheet. Berlin and Budapest's engine. */
export function enemyPrinter(g, x, y, r, color = COL.amber) {
  g.lineStyle(1.5, color, 0.95);
  g.strokeRect(x - r, y - r * 0.7, r * 2, r * 1.4);
  g.strokeCircle(x - r * 0.5, y, r * 0.3);
  g.strokeCircle(x + r * 0.5, y, r * 0.3);
  g.lineStyle(1, color, 0.6);
  g.lineBetween(x - r * 0.8, y - r * 0.95, x + r * 0.8, y - r * 0.95);
  g.lineBetween(x - r * 0.5, y + r * 0.75, x + r * 0.5, y + r * 0.75);
}

/** A whale: large, slow, and worth a lot. */
export function enemyWhale(g, x, y, r, color = COL.teal, t = 0) {
  g.lineStyle(2, color, 0.9);
  g.beginPath();
  g.moveTo(x - r, y);
  g.lineTo(x - r * 0.5, y - r * 0.55);
  g.lineTo(x + r * 0.6, y - r * 0.5);
  g.lineTo(x + r, y);
  g.lineTo(x + r * 0.6, y + r * 0.5);
  g.lineTo(x - r * 0.5, y + r * 0.55);
  g.closePath(); g.strokePath();
  g.lineStyle(1, color, 0.5);
  g.strokeCircle(x + r * 0.55, y - r * 0.15, r * 0.08);
  g.beginPath();
  g.moveTo(x - r * 0.9, y); g.lineTo(x - r * 1.4, y - Math.sin(t) * r * 0.4); g.lineTo(x - r * 1.4, y + Math.cos(t) * r * 0.2);
  g.strokePath();
}

/** Distance from the rover origin (its body centre) to the bottom of the
 *  wheels at scale 1. The physics puts the origin on the terrain, so the draw
 *  call lifts by this amount to put the tyre contact patch on the surface. */
export const MOON_ROVER_GROUND_CLEARANCE = 20;

/** Moon Patrol's rover, in the same line vocabulary as the lander: two
 *  spoked wheels, a hexagonal pressure body, a dish and a forward cannon.
 *  No raster, no sprite sheet; every wheel is redrawn as a vector. */
export function moonRover(g, x, y, wheel = 0, jump = 0, scale = 1, color = COL.paper) {
  const s = scale;
  const P = (px, py) => [x + px * s, y + py * s];
  g.lineStyle(2, color, 1);
  const body = [[-18, 2], [-12, -10], [10, -10], [20, 2], [14, 9], [-14, 9]];
  g.beginPath();
  body.forEach(([px, py], i) => { const p = P(px, py); i ? g.lineTo(...p) : g.moveTo(...p); });
  g.closePath(); g.strokePath();
  // Cabin, dish and cannon.
  g.lineStyle(1.2, COL.teal, 0.9);
  const c1 = P(-5, -6), c2 = P(7, -6), c3 = P(7, 2), c4 = P(-5, 2);
  g.beginPath(); g.moveTo(...c1); g.lineTo(...c2); g.lineTo(...c3); g.lineTo(...c4); g.closePath(); g.strokePath();
  g.lineStyle(1, color, 0.7);
  const a1 = P(-6, -10), a2 = P(-12, -20), a3 = P(-18, -22);
  g.beginPath(); g.moveTo(...a1); g.lineTo(...a2); g.lineTo(...a3); g.strokePath();
  g.lineBetween(...P(19, 1), ...P(33, -5));
  // Two wheels, each with six spokes; the spokes turn with distance.
  for (const wx of [-17, 17]) {
    const [cx, cy] = P(wx, 12);
    g.lineStyle(2, color, 0.95);
    g.strokeCircle(cx, cy, 8 * s);
    g.lineStyle(1, COL.dimmer, 0.8);
    for (let i = 0; i < 6; i++) {
      const a = wheel + (i / 6) * TAU;
      g.lineBetween(cx, cy, cx + Math.cos(a) * 6 * s, cy + Math.sin(a) * 6 * s);
    }
  }
  if (jump) {
    g.lineStyle(1, COL.amber, 0.55);
    g.lineBetween(...P(-6, 10), ...P(-6, 16));
    g.lineBetween(...P(6, 10), ...P(6, 16));
  }
}

/** A lunar boulder: a jagged closed contour, deliberately not a circle. */
export function moonRock(g, x, y, r, color = COL.amber, t = 0) {
  const n = 8;
  g.lineStyle(2, color, 0.95);
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + Math.sin(t + i) * 0.08;
    const rr = r * (0.78 + 0.22 * Math.sin(i * 2.7 + 1.3));
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.8;
    i ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.closePath(); g.strokePath();
  g.lineStyle(1, color, 0.45);
  g.strokeCircle(x - r * 0.2, y - r * 0.1, r * 0.24);
  g.strokeCircle(x + r * 0.28, y + r * 0.18, r * 0.15);
}

/** A survey saucer: vector disc, dome, three lights; the UFO that shares the
 *  Moon Patrol sky with the rover. */
export function moonUfo(g, x, y, r, color = COL.teal, t = 0) {
  g.lineStyle(2, color, 0.95);
  g.strokeEllipse(x, y, r * 2, r * 0.62);
  g.lineStyle(1.2, color, 0.8);
  g.strokeCircle(x - r * 0.35, y - r * 0.08, r * 0.12);
  g.strokeCircle(x, y - r * 0.08, r * 0.12);
  g.strokeCircle(x + r * 0.35, y - r * 0.08, r * 0.12);
  g.beginPath();
  g.arc(x, y - r * 0.05, r * 0.48, Math.PI, 0);
  g.strokePath();
  g.lineStyle(1, color, 0.5);
  const bob = Math.sin(t * 2.5) * 2;
  g.lineBetween(x - r * 0.7, y + bob, x + r * 0.7, y + bob);
}

/** Earth as a crescent over the lunar horizon: one circle and one offset
 *  occluder, both outline-only. */
export function earthCrescent(g, x, y, r, color = COL.teal) {
  g.lineStyle(1.5, color, 0.8);
  g.strokeCircle(x, y, r);
  g.lineStyle(1.2, COL.ink, 1);
  g.fillStyle(0x0a0d14, 1);
  g.fillCircle(x + r * 0.42, y - r * 0.18, r * 0.94);
  g.strokeCircle(x + r * 0.42, y - r * 0.18, r * 0.94);
}

/** Line-segment numerals for the landing bonus. Not a Text object: the
 *  seven-segment strokes belong to the same vector vocabulary as the ship. */
export function vectorNumber(g, x, y, text, color = COL.green, scale = 1) {
  const SEG = {
    0: ['a', 'b', 'c', 'd', 'e', 'f'], 1: ['b', 'c'],
    2: ['a', 'b', 'g', 'e', 'd'], 3: ['a', 'b', 'g', 'c', 'd'],
    4: ['f', 'g', 'b', 'c'], 5: ['a', 'f', 'g', 'c', 'd'],
    6: ['a', 'f', 'g', 'e', 'c', 'd'], 7: ['a', 'b', 'c'],
    8: ['a', 'b', 'c', 'd', 'e', 'f', 'g'], 9: ['a', 'b', 'c', 'd', 'f', 'g'],
  };
  const w = 9 * scale, h = 15 * scale, t = 1.6 * scale;
  const map = {
    a: [[0, 0], [w, 0]], b: [[w, 0], [w, h / 2]],
    c: [[w, h / 2], [w, h]], d: [[w, h], [0, h]],
    e: [[0, h], [0, h / 2]], f: [[0, h / 2], [0, 0]],
    g: [[0, h / 2], [w, h / 2]],
  };
  let cx = x;
  g.lineStyle(t, color, 1);
  for (const ch of String(text)) {
    if (ch === '+') {
      g.lineBetween(cx + w * 0.5, y + h * 0.25, cx + w * 0.5, y + h * 0.75);
      g.lineBetween(cx + w * 0.2, y + h * 0.5, cx + w * 0.8, y + h * 0.5);
      cx += w + 5 * scale;
      continue;
    }
    if (ch === '.') { g.fillStyle(color, 1); g.fillCircle(cx + w * 0.5, y + h + 3 * scale, 1.7 * scale); cx += w * 0.7; continue; }
    const segs = SEG[ch];
    if (segs) for (const s of segs) g.lineBetween(cx + map[s][0][0], y + map[s][0][1], cx + map[s][1][0], y + map[s][1][1]);
    cx += w + 5 * scale;
  }
}

export function enemyGlyph(g, type, x, y, r, color, t = 0, angle = 0) {
  switch (type) {
    case 'bubble': return enemyBubble(g, x, y, r, color, t);
    case 'short': return enemyShort(g, x, y, r, color, angle || Math.PI);
    case 'margin': return enemyMargin(g, x, y, r, color);
    case 'tranche': return enemyTranche(g, x, y, r, color, t);
    case 'printer': return enemyPrinter(g, x, y, r, color);
    case 'whale': return enemyWhale(g, x, y, r, color, t);
    case 'note': return enemyNote(g, x, y, r, color, t);
    case 'moonrock': return moonRock(g, x, y, r, color, t);
    case 'ufo': return moonUfo(g, x, y, r, color, t);
    default: return enemyBubble(g, x, y, r, color, t);
  }
}

/** A banknote in flight, drawn as a rotating quadrilateral. A disc can spin on
 *  its axis; a rectangle has to turn broadside, so it banks like an Asteroids
 *  rock made of paper — and tears into halves when shot. */
export function enemyNote(g, x, y, r, color = COL.green, t = 0) {
  const a = Math.sin(t * 1.3) * 0.38;
  const c = Math.cos(a), s = Math.sin(a);
  const P = (px, py) => [x + px * c - py * s, y + px * s + py * c];
  const w = r * 1.9, h = r * 1.15;
  const box = (sx, sy) => [[-w * sx, -h * sy], [w * sx, -h * sy], [w * sx, h * sy], [-w * sx, h * sy]].map(([px, py]) => P(px, py));
  const edge = (pts) => {
    g.beginPath();
    pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
    g.strokePath();
  };
  g.lineStyle(1.6, color, 0.95);
  edge(box(0.5, 0.5));
  g.lineStyle(1, color, 0.55);
  edge(box(0.38, 0.34));
  g.strokeCircle(x, y, h * 0.26);
  // Torn notches, so the note reads as paper rather than a plain panel.
  g.lineStyle(1, color, 0.7);
  const n1 = P(-w * 0.5, -h * 0.18), n2 = P(-w * 0.38, -h * 0.1);
  const n3 = P(w * 0.5, h * 0.18), n4 = P(w * 0.38, h * 0.1);
  g.beginPath(); g.moveTo(...n1); g.lineTo(...n2); g.moveTo(...n3); g.lineTo(...n4); g.strokePath();
}

/** A coin: a rimmed disc with a currency glyph. */
export function coin(g, x, y, r, glyph, color = COL.amber, spin = 1) {
  g.lineStyle(1.4, color, 0.95);
  g.strokeEllipse(x, y, r * 2 * spin, r * 2);
  g.lineStyle(1, color, 0.55);
  g.strokeEllipse(x, y, r * 1.5 * spin, r * 1.5);
  if (spin > 0.35) {
    g.lineStyle(1, color, 0.9);
    g.lineBetween(x - r * 0.5 * spin, y, x + r * 0.5 * spin, y);
    g.lineBetween(x, y - r * 0.5, x, y + r * 0.5);
  }
}

/** A landing pad on the tape: two lips and a lit centre line. */
export function pad(g, x, y, w, color = COL.green, active = true, t = 0) {
  const pulse = 0.55 + Math.sin(t * 4) * 0.25;
  g.lineStyle(2, color, active ? 1 : 0.35);
  g.lineBetween(x - w / 2, y, x - w / 2, y - 8);
  g.lineBetween(x + w / 2, y, x + w / 2, y - 8);
  g.lineBetween(x - w / 2, y, x + w / 2, y);
  g.lineStyle(1, color, active ? pulse : 0.15);
  g.lineBetween(x - w / 2 + 3, y - 3, x + w / 2 - 3, y - 3);
}

/** The walking rich uncle: top hat, monocle, watch chain and cane. Used by
 *  the on-foot grammars so a platformer is not flown by an Asteroids wedge.
 *
 *  The animation is a real frame set, not a sine on two legs: a four-beat run
 *  (contact, pass, contact, pass), an idle with the cane planted, distinct
 *  jump and fall poses, and a two-beat hand-over-hand climb. Frames are stroke
 *  paths, so the character can be drawn at any scale; the hat, monocle and
 *  watch chain are held at 1× so the character still reads on a phone. */
export function shipPennybags(g, x, y, phase = 0, facing = 1, scale = 1, airborne = false, state = 'idle') {
  const f = facing < 0 ? -1 : 1;
  const P = (px, py) => [x + px * f * scale, y + py * scale];
  const pose = state || (airborne ? 'jump' : 'idle');
  const runBeat = ((Math.floor(phase / (Math.PI / 2)) % 4) + 4) % 4;
  const climbBeat = ((Math.floor(phase / (Math.PI / 2)) % 2) + 2) % 2;
  // A one-pixel body bob on the two contact frames; none while climbing.
  const bob = pose === 'run' ? [0, -1.4, 0, -1.4][runBeat] : 0;
  // [frontFootX, frontFootY, backFootX, backFootY, frontKneeX, frontKneeY, backKneeX, backKneeY]
  let legs;
  if (pose === 'run') {
    legs = [
      [-10, 21, 8, 23, -7, 15, 5, 15],
      [-3, 22, 4, 22, -3, 15, 3, 15],
      [8, 23, -10, 21, 5, 15, -7, 15],
      [4, 22, -3, 22, 3, 15, -3, 15],
    ][runBeat];
  } else if (pose === 'jump') {
    legs = [-8, 16, 6, 14, -8, 13, 6, 12];
  } else if (pose === 'fall') {
    legs = [-9, 22, 8, 21, -7, 15, 6, 14];
  } else if (pose === 'climb') {
    legs = climbBeat ? [-5, 19, 5, 15, -5, 14, 4, 12] : [-5, 15, 5, 19, -4, 12, 5, 14];
  } else if (pose === 'crouch') {
    // Knees folded, both boots planted, body low: the down-arrow stance.
    legs = [-9, 14, 7, 14, -6, 10, 5, 10];
  } else {
    legs = [-4, 22, 4, 22, -3, 15, 3, 15];
  }
  const [fFootX, fFootY, bFootX, bFootY, fKneeX, fKneeY, bKneeX, bKneeY] = legs;
  g.lineStyle(1.7, COL.paper, 0.95);
  const hip = P(0, 6 + bob);
  g.beginPath(); g.moveTo(...hip); g.lineTo(...P(fKneeX, fKneeY + bob)); g.lineTo(...P(fFootX, fFootY));
  g.moveTo(...hip); g.lineTo(...P(bKneeX, bKneeY + bob)); g.lineTo(...P(bFootX, bFootY)); g.strokePath();
  g.lineStyle(1.4, COL.amber, 0.9);
  g.lineBetween(...P(fFootX, fFootY), ...P(fFootX + 3, fFootY + 1));
  g.lineBetween(...P(bFootX, bFootY), ...P(bFootX + 3, bFootY + 1));
  // Tailcoat, shoulders and the split tail. The tails trail on a run, lift on
  // a jump and hang on a climb, so the silhouette changes with the verb.
  g.lineStyle(2, COL.paper, 1);
  const tailX = pose === 'run' ? -10 : pose === 'jump' ? -8 : -7;
  const tailY = pose === 'run' ? 9 : pose === 'jump' ? 2 : 9;
  const shoulders = [P(-8, -8 + bob), P(8, -8 + bob), P(7, 4 + bob), P(2, 7 + bob),
    P(0, 2 + bob), P(-2, 7 + bob), P(-7, 4 + bob), P(tailX, tailY + bob)];
  g.beginPath();
  shoulders.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath(); g.strokePath();
  // White shirt, bow tie and the gold watch chain.
  g.lineStyle(1.1, COL.paper, 0.85);
  g.beginPath(); g.moveTo(...P(-3, -8 + bob)); g.lineTo(...P(0, 0 + bob)); g.lineTo(...P(3, -8 + bob)); g.strokePath();
  g.fillStyle(COL.paper, 0.9); g.fillCircle(...P(0, -5 + bob), 1.6 * scale);
  g.lineStyle(1, COL.amber, 0.95);
  g.beginPath();
  g.moveTo(...P(-6, 1 + bob)); g.lineTo(...P(-2, 4 + bob)); g.lineTo(...P(2, 2 + bob)); g.lineTo(...P(6, 4 + bob));
  g.strokePath();
  g.fillStyle(COL.amber, 1); g.fillCircle(...P(3, 4 + bob), 1.2 * scale);
  // Arms. Climb: both hands reach for rungs, alternating. Run: the free arm
  // counters the legs. Jump/fall: arms out for balance. Idle: cane planted.
  g.lineStyle(1.5, COL.paper, 0.95);
  let caneTop = null;
  if (pose === 'climb') {
    const hi = climbBeat ? 1 : 0;
    g.beginPath();
    g.moveTo(...P(-7, -6 - bob)); g.lineTo(...P(-10, -12 - hi * 4)); g.lineTo(...P(-9, -19 - hi * 5));
    g.moveTo(...P(7, -6 - bob)); g.lineTo(...P(10, -12 - (1 - hi) * 4)); g.lineTo(...P(9, -19 - (1 - hi) * 5));
    g.strokePath();
  } else if (pose === 'run') {
    const arm = [6, 0, -6, 0][runBeat];
    g.beginPath();
    g.moveTo(...P(-7, -6 + bob)); g.lineTo(...P(-10, 0 + arm * 0.5)); g.lineTo(...P(-9, 5 + arm));
    g.moveTo(...P(7, -6 + bob)); g.lineTo(...P(11, 0 - arm * 0.5)); g.lineTo(...P(10, 4 - arm * 0.5));
    g.strokePath();
    caneTop = P(10, 4 - arm * 0.5);
  } else if (pose === 'jump' || pose === 'fall') {
    g.beginPath();
    g.moveTo(...P(-7, -6)); g.lineTo(...P(-12, -2)); g.lineTo(...P(-14, 2));
    g.moveTo(...P(7, -6)); g.lineTo(...P(12, -2)); g.lineTo(...P(14, 2));
    g.strokePath();
  } else if (pose === 'crouch') {
    // Both hands on the gun, elbows braced on the knees. The cane is stowed.
    g.beginPath();
    g.moveTo(...P(-7, -3)); g.lineTo(...P(-12, 3)); g.lineTo(...P(-15, 5));
    g.moveTo(...P(7, -3)); g.lineTo(...P(12, 3)); g.lineTo(...P(15, 5));
    g.strokePath();
  } else {
    g.beginPath();
    g.moveTo(...P(-7, -6)); g.lineTo(...P(-10, 1)); g.lineTo(...P(-8, 6));
    g.moveTo(...P(7, -6)); g.lineTo(...P(11, 0)); g.lineTo(...P(9, 5));
    g.strokePath();
    caneTop = P(11, 0);
  }
  if (caneTop) {
    g.lineStyle(1.6, COL.amber, 0.95);
    const caneFoot = pose === 'run' ? P(17, 21) : P(13, 22);
    g.lineBetween(...caneTop, ...caneFoot);
    g.strokeCircle(...caneFoot, 1.2 * scale);
  }
  // Head, nose, moustache and monocle.
  g.lineStyle(1.7, COL.paper, 1);
  g.strokeCircle(...P(0, -15 + bob), 5 * scale);
  g.lineStyle(1.2, COL.paper, 0.95);
  g.lineBetween(...P(4, -15 + bob), ...P(6, -14 + bob));
  g.lineStyle(1.3, COL.amber, 1);
  g.strokeCircle(...P(2, -16 + bob), 2.1 * scale);
  g.lineBetween(...P(3, -14 + bob), ...P(5, -11 + bob));
  g.lineStyle(1.2, COL.paper, 0.9);
  g.beginPath(); g.moveTo(...P(-3, -12 + bob)); g.lineTo(...P(0, -11 + bob)); g.lineTo(...P(3, -12 + bob)); g.strokePath();
  // Top hat: brim, crown, band.
  g.lineStyle(2, COL.paper, 1);
  g.lineBetween(...P(-8, -20 + bob), ...P(8, -20 + bob));
  g.strokeRect(...P(-6, -31 + bob), 12 * scale, 11 * scale);
  g.lineStyle(1.3, COL.amber, 1);
  g.lineBetween(...P(-6, -22 + bob), ...P(6, -22 + bob));
}
export function note(g, x, y, w, h, color = COL.green) {
  g.lineStyle(1.4, color, 0.95);
  g.strokeRect(x - w / 2, y - h / 2, w, h);
  g.strokeCircle(x, y, Math.min(w, h) * 0.26);
  g.lineStyle(1, color, 0.6);
  g.lineBetween(x - w / 2 + 3, y - h / 2 + 3, x - w / 2 + w * 0.25, y - h / 2 + 3);
  g.lineBetween(x - w / 2 + 3, y + h / 2 - 3, x - w / 2 + w * 0.25, y + h / 2 - 3);
}

/** The exchange: a colonnade with a pediment, used as the level marker. */
export function exchangeGlyph(g, x, y, s, color = COL.teal) {
  g.lineStyle(1.6, color, 0.9);
  g.beginPath();
  g.moveTo(x - s, y - s * 0.4); g.lineTo(x, y - s); g.lineTo(x + s, y - s * 0.4);
  g.strokePath();
  g.lineBetween(x - s, y - s * 0.4, x + s, y - s * 0.4);
  for (let i = -2; i <= 2; i++) {
    g.lineBetween(x + i * s * 0.38, y - s * 0.4, x + i * s * 0.38, y + s * 0.5);
  }
  g.lineBetween(x - s, y + s * 0.55, x + s, y + s * 0.55);
  g.lineBetween(x - s * 1.1, y + s * 0.7, x + s * 1.1, y + s * 0.7);
}

/** A tiny ticker glyph: rising/falling candles for the HUD. */
export function candles(g, x, y, w, h, up = true, color = COL.green) {
  g.lineStyle(1, color, 0.9);
  g.lineBetween(x + w / 2, y, x + w / 2, y + h);
  g.strokeRect(x + w * 0.25, y + h * 0.2, w * 0.5, h * 0.55);
  if (up) {
    g.lineBetween(x + w / 2, y + h * 0.1, x + w * 0.5, y + h * 0.1);
  }
}

/** A generic boss: concentric rings with a core. */
export function bossGlyph(g, x, y, r, color = COL.red, t = 0, phase = 0) {
  g.lineStyle(2, color, 0.95);
  g.strokeCircle(x, y, r);
  g.lineStyle(1, color, 0.6);
  g.strokeCircle(x, y, r * 0.72);
  g.strokeCircle(x, y, r * 0.42);
  for (let i = 0; i < 8; i++) {
    const a = t * 0.6 + phase + (i * Math.PI) / 4;
    g.lineBetween(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75,
      x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r * 1.15);
  }
  g.lineStyle(2, color, 0.9);
  g.strokeRect(x - r * 0.16, y - r * 0.16, r * 0.32, r * 0.32);
}

/** A tiny stamp/gavel for law events. */
export function gavel(g, x, y, s, color = COL.amber) {
  g.lineStyle(2, color, 0.95);
  g.lineBetween(x - s, y - s * 0.5, x + s * 0.4, y + s * 0.5);
  g.strokeRect(x + s * 0.3, y + s * 0.35, s * 0.7, s * 0.4);
  g.lineBetween(x - s * 1.2, y + s * 0.8, x + s * 0.6, y + s * 0.8);
}
