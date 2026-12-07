/**
 * theme.js — the vector look, and only the vector look.
 *
 * Everything visible in this game is drawn from lines, fills, text and
 * WebAudio. No bitmap assets ship except the promo screenshots. That is a
 * jam rule (free assets only) and an aesthetic choice: Lunar Lander's original
 * vector display is the house style, and every mode is a variation on it.
 */
export const W = 1280;
export const H = 720;

export const COL = {
  ink: '#05070a',
  deep: '#070d12',
  panel: '#0a1218',
  grid: '#12242c',
  grid2: '#0d1a20',
  paper: '#e8eef2',
  dim: '#7d8b96',
  dimmer: '#43535d',
  amber: '#ffd27a',
  teal: '#8fe3d6',
  red: '#ff5a4a',
  green: '#60e0a0',
  violet: '#c8a6ff',
  pink: '#ff7ab8',
  blue: '#8fb8ff',
};

export const FONT = {
  mono: '"Courier New", "Consolas", monospace',
  sans: '"Trebuchet MS", "Segoe UI", system-ui, sans-serif',
};

export const STAGE_BG = 0x05070a;

/**
 * Phaser 4's Graphics primitives take an integer colour; Phaser 3 tolerated a
 * CSS string. The theme is written in CSS strings because Text needs them, so
 * this shim converts at the Graphics boundary once, at boot. Without it every
 * stroke and fill renders black and the whole vector game looks unlit.
 */
export function installColorCompat() {
  if (typeof Phaser === 'undefined') return;
  const proto = Phaser.GameObjects.Graphics.prototype;
  if (proto.__colorCompat) return;
  proto.__colorCompat = true;
  const toInt = (c) => (typeof c === 'string' ? Phaser.Display.Color.HexStringToColor(c).color : c);
  const lineStyle = proto.lineStyle;
  const fillStyle = proto.fillStyle;
  proto.lineStyle = function (width, color, alpha) { return lineStyle.call(this, width, toInt(color), alpha); };
  proto.fillStyle = function (color, alpha) { return fillStyle.call(this, toInt(color), alpha); };
  if (proto.fillGradientStyle) {
    const grad = proto.fillGradientStyle;
    proto.fillGradientStyle = function (tl, tr, bl, br, alpha) { return grad.call(this, toInt(tl), toInt(tr), toInt(bl), toInt(br), alpha); };
  }
}

export function hex(n) { return '#' + n.toString(16).padStart(6, '0'); }

/** A vector HUD frame: corner ticks, a hairline, and an optional glow rule. */
export function frame(g, x, y, w, h, color = COL.teal, alpha = 0.55, corner = 14) {
  g.lineStyle(1, color, alpha);
  g.strokeRect(x + 0.5, y + 0.5, w, h);
  g.lineStyle(2, color, Math.min(1, alpha + 0.25));
  const c = corner;
  // Four L-shaped corner ticks, drawn outside the hairline.
  g.beginPath();
  g.moveTo(x - 2, y + c); g.lineTo(x - 2, y - 2); g.lineTo(x + c, y - 2);
  g.moveTo(x + w - c, y - 2); g.lineTo(x + w + 2, y - 2); g.lineTo(x + w + 2, y + c);
  g.moveTo(x + w + 2, y + h - c); g.lineTo(x + w + 2, y + h + 2); g.lineTo(x + w - c, y + h + 2);
  g.moveTo(x + c, y + h + 2); g.lineTo(x - 2, y + h + 2); g.lineTo(x - 2, y + h - c);
  g.strokePath();
}

/** A dashed horizontal rule, the "ledger line" motif. */
export function dashed(g, x1, y, x2, color = COL.dimmer, alpha = 0.8, dash = 6, gap = 6) {
  g.lineStyle(1, color, alpha);
  for (let x = x1; x < x2; x += dash + gap) {
    g.lineBetween(x, y, Math.min(x2, x + dash), y);
  }
}

/** Tick scale along a rule: the exchange's axis, used on every placard. */
export function ticks(g, x, y, w, n = 8, color = COL.dimmer, len = 5) {
  g.lineStyle(1, color, 0.7);
  for (let i = 0; i <= n; i++) {
    const tx = x + (w * i) / n;
    g.lineBetween(tx, y, tx, y + (i % 2 === 0 ? len : len * 0.55));
  }
}

// v0.71 readability pass. The old deck was set at 7–10 px because it was
// authored against a print-like 1280×720 mock rather than a living screen; at
// arm's length those labels are half the size they need to be. Small type gets
// the largest correction, headings only a gentle one, so the hierarchy still
// reads and the layouts keep their proportions. `readablePx` is exported for
// the few HUD labels that use Phaser's raw text style instead of textStyle().
export function readablePx(size = 16) {
  const factor = size <= 9 ? 1.45 : size <= 12 ? 1.28 : 1.18;
  return Math.max(10, Math.round(size * factor * 2) / 2);
}

export function textStyle(size = 16, color = COL.paper, opts = {}) {
  return {
    fontFamily: opts.mono === false ? FONT.sans : FONT.mono,
    fontSize: `${readablePx(size)}px`,
    color,
    align: opts.align || 'left',
    fontStyle: opts.bold ? 'bold' : 'normal',
    ...(opts.wrap ? { wordWrap: { width: opts.wrap, useAdvancedWrap: true } } : {}),
    ...(opts.lineSpacing ? { lineSpacing: opts.lineSpacing } : {}),
    ...(opts.fixed ? { fixedWidth: opts.fixed } : {}),
    ...(opts.shadow ? { shadow: { offsetX: 0, offsetY: 0, color: opts.shadow, blur: 8, fill: true } } : {}),
  };
}

/** Label + value row, the workhorse of the placards. */
export function row(scene, x, y, label, value, opts = {}) {
  const l = scene.add.text(x, y, label, textStyle(opts.lSize || 11, opts.lColor || COL.dim, { mono: true }));
  const v = scene.add.text(x + (opts.gap || 150), y - 2, value, textStyle(opts.vSize || 15, opts.vColor || COL.paper, { mono: true, align: 'right' }));
  return { label: l, value: v, set(val) { v.setText(val); } };
}

/** A button made of vector parts. Returns { root, bg, label, setEnabled }. */
export function button(scene, x, y, w, h, label, onClick, opts = {}) {
  const root = scene.add.container(x, y);
  const bg = scene.add.graphics();
  const draw = (hover = false, active = false) => {
    bg.clear();
    const fill = active ? 0x1c2a30 : hover ? 0x122028 : 0x0a141a;
    bg.fillStyle(fill, opts.solid ? 1 : 0.85);
    bg.fillRect(0, 0, w, h);
    bg.lineStyle(1, opts.color || COL.teal, hover ? 0.95 : 0.5);
    bg.strokeRect(0.5, 0.5, w - 1, h - 1);
    bg.lineStyle(2, opts.color || COL.teal, hover ? 1 : 0.7);
    bg.lineBetween(0, 0, 8, 0);
    bg.lineBetween(w - 8, h, w, h);
  };
  draw();
  const t = scene.add.text(w / 2, h / 2, label, {
    ...textStyle(opts.size || 14, opts.textColor || COL.paper, { mono: true }),
    align: 'center',
  }).setOrigin(0.5);
  root.add([bg, t]);
  root.setSize(w, h);
  // The hit target is a Zone, not the Container. A container's hit area is in
  // local space and lands offset from what is drawn, so edge clicks missed and
  // only the centre worked. A Zone is a world-space rectangle with a 4 px
  // tolerance, and firing on pointerup is forgiving of a small drag.
  const hit = scene.add.zone(-4, -4, w + 8, h + 8).setOrigin(0).setInteractive({ useHandCursor: true });
  hit.on('pointerover', () => draw(true));
  hit.on('pointerout', () => draw(false));
  hit.on('pointerup', (p) => {
    if (p && p.rightButtonDown && p.rightButtonDown()) return;
    draw(true);
    if (onClick) onClick();
  });
  root.add(hit);
  return { root, bg, label: t, hit, redraw: draw };
}

/** Small colored dot + word. Used for status and for service buttons. */
export function chip(scene, x, y, label, color = COL.teal, size = 10) {
  const root = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(color, 1);
  g.fillRect(0, 3, 5, 5);
  const t = scene.add.text(11, 0, label, textStyle(size, color, { mono: true }));
  root.add([g, t]);
  return root;
}

/** Monogram plate: the respectful stand-in for a portrait. */
export function monogram(scene, x, y, initials, tint, size = 54, label = '') {
  const root = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.lineStyle(1, tint, 0.8);
  g.strokeRect(0, 0, size, size);
  g.lineStyle(1, tint, 0.25);
  g.strokeRect(4, 4, size - 8, size - 8);
  g.beginPath();
  g.moveTo(0, size * 0.72); g.lineTo(size * 0.28, size * 0.55); g.lineTo(size * 0.46, size * 0.66);
  g.lineTo(size * 0.62, size * 0.48); g.lineTo(size, size * 0.6);
  g.strokePath();
  const t = scene.add.text(size / 2, size / 2 - 2, initials, {
    ...textStyle(Math.round(size * 0.42), tint, { mono: true }),
    align: 'center',
  }).setOrigin(0.5);
  root.add([g, t]);
  if (label) root.add(scene.add.text(size / 2, size + 6, label, textStyle(9, COL.dim, { mono: true })).setOrigin(0.5, 0));
  return root;
}

/** The cascade's unit: a letter riding a candlestick, which is the animation
 *  this title screen owns (the line drops as a price candle, not as type). */
export function candlestickLetter(scene, ch, color, glow) {
  const root = scene.add.container(0, 0);
  const g = scene.add.graphics();
  const wickTop = -22, wickBot = 26;
  g.lineStyle(1, color, 0.7);
  g.lineBetween(0, wickTop, 0, wickBot);
  g.fillStyle(color, 0.22);
  g.fillRect(-5, -10, 10, 26);
  g.lineStyle(1, color, 0.9);
  g.strokeRect(-5, -10, 10, 26);
  if (glow) {
    g.lineStyle(1, color, 0.18);
    g.strokeRect(-8, -13, 16, 32);
  }
  const t = scene.add.text(0, 3, ch, {
    ...textStyle(26, COL.paper, { mono: true, bold: true }),
    align: 'center',
  }).setOrigin(0.5, 0.5);
  root.add([g, t]);
  return root;
}

export function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

/** Word-wrap helper for the plain-Graphics splash pages. */
export function wrapLines(str, chars) {
  const words = String(str).split(/\s+/);
  const out = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > chars) { out.push(line.trim()); line = w; }
    else line += ' ' + w;
  }
  if (line.trim()) out.push(line.trim());
  return out;
}

/** Deterministic star/tick field for backgrounds. */
export function bgField(g, rng, w, h, count = 80, color = COL.grid) {
  g.fillStyle(color, 0.8);
  for (let i = 0; i < count; i++) {
    const x = Math.floor(rng() * w);
    const y = Math.floor(rng() * h);
    const s = rng() < 0.9 ? 1 : 2;
    g.fillRect(x, y, s, s);
  }
}
