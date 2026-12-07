/**
 * strokefont.js — the house vector stencil.
 *
 * A single-stroke alphabet on a 5 x 7 lattice, drawn with Phaser Graphics.
 * The line-count page uses it so its figures are geometry, not a webfont:
 * every glyph is a handful of segments in the same vector language as the
 * market tape. The slight rightward skew is the page's own cut.
 */

const GLYPHS = {
  A: [[[0, 7], [0, 2], [1, 0], [3, 0], [4, 2], [4, 7]], [[0, 4], [4, 4]]],
  B: [[[0, 0], [0, 7], [3, 7], [4, 6], [4, 4], [3, 3], [0, 3]], [[3, 3], [4, 2], [4, 1], [3, 0], [0, 0]]],
  C: [[[4, 0], [1, 0], [0, 1], [0, 6], [1, 7], [4, 7]]],
  D: [[[0, 0], [0, 7], [3, 7], [4, 6], [4, 1], [3, 0], [0, 0]]],
  E: [[[4, 0], [0, 0], [0, 7], [4, 7]], [[0, 3], [3, 3]]],
  F: [[[4, 0], [0, 0], [0, 7]], [[0, 3], [3, 3]]],
  G: [[[4, 0], [1, 0], [0, 1], [0, 6], [1, 7], [4, 7], [4, 4], [2, 4]]],
  H: [[[0, 0], [0, 7]], [[4, 0], [4, 7]], [[0, 3], [4, 3]]],
  I: [[[1, 0], [3, 0]], [[2, 0], [2, 7]], [[1, 7], [3, 7]]],
  J: [[[4, 0], [4, 6], [3, 7], [1, 7], [0, 6]]],
  K: [[[0, 0], [0, 7]], [[4, 0], [0, 4]], [[1, 3], [4, 7]]],
  L: [[[0, 0], [0, 7], [4, 7]]],
  M: [[[0, 7], [0, 0], [2, 3], [4, 0], [4, 7]]],
  N: [[[0, 7], [0, 0], [4, 7], [4, 0]]],
  O: [[[1, 0], [3, 0], [4, 1], [4, 6], [3, 7], [1, 7], [0, 6], [0, 1], [1, 0]]],
  P: [[[0, 7], [0, 0], [3, 0], [4, 1], [4, 3], [3, 4], [0, 4]]],
  Q: [[[1, 0], [3, 0], [4, 1], [4, 6], [3, 7], [1, 7], [0, 6], [0, 1], [1, 0]], [[2, 4], [4, 7]]],
  R: [[[0, 7], [0, 0], [3, 0], [4, 1], [4, 3], [3, 4], [0, 4]], [[2, 4], [4, 7]]],
  S: [[[4, 0], [1, 0], [0, 1], [0, 2], [1, 3], [3, 3], [4, 4], [4, 6], [3, 7], [0, 7]]],
  T: [[[0, 0], [4, 0]], [[2, 0], [2, 7]]],
  U: [[[0, 0], [0, 6], [1, 7], [3, 7], [4, 6], [4, 0]]],
  V: [[[0, 0], [2, 7], [4, 0]]],
  W: [[[0, 0], [1, 7], [2, 3], [3, 7], [4, 0]]],
  X: [[[0, 0], [4, 7]], [[4, 0], [0, 7]]],
  Y: [[[0, 0], [2, 3], [4, 0]], [[2, 3], [2, 7]]],
  Z: [[[0, 0], [4, 0], [0, 7], [4, 7]]],
  0: [[[1, 0], [3, 0], [4, 1], [4, 6], [3, 7], [1, 7], [0, 6], [0, 1], [1, 0]], [[1, 5], [3, 2]]],
  1: [[[1, 1], [2, 0], [2, 7]], [[1, 7], [3, 7]]],
  2: [[[0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [0, 7], [4, 7]]],
  3: [[[0, 0], [4, 0], [2, 3], [4, 5], [4, 6], [3, 7], [0, 7]]],
  4: [[[3, 7], [3, 0], [0, 4], [4, 4]]],
  5: [[[4, 0], [0, 0], [0, 3], [3, 3], [4, 4], [4, 6], [3, 7], [0, 7]]],
  6: [[[4, 0], [1, 0], [0, 1], [0, 6], [1, 7], [3, 7], [4, 6], [4, 4], [3, 3], [1, 3], [0, 4]]],
  7: [[[0, 0], [4, 0], [2, 7]]],
  8: [[[1, 0], [3, 0], [4, 1], [4, 2], [3, 3], [1, 3], [0, 2], [0, 1], [1, 0]], [[1, 3], [3, 3], [4, 4], [4, 6], [3, 7], [1, 7], [0, 6], [0, 4], [1, 3]]],
  9: [[[4, 4], [1, 4], [0, 3], [0, 1], [1, 0], [3, 0], [4, 1], [4, 6], [3, 7], [0, 7]]],
  ' ': [],
  '+': [[[2, 1], [2, 6]], [[0, 3.5], [4, 3.5]]],
  '/': [[[0, 7], [4, 0]]],
  '(': [[[3, 0], [1, 2], [1, 5], [3, 7]]],
  ')': [[[1, 0], [3, 2], [3, 5], [1, 7]]],
  ',': [[[2, 6], [1, 8]]],
  '.': [[[2, 6], [2, 7]]],
  ':': [[[2, 2], [2, 3]], [[2, 5], [2, 6]]],
  '-': [[[0, 4], [4, 4]]],
  '—': [[[0, 4], [4, 4]]],
};

const clean = (t) => String(t ?? '').toUpperCase().replace(/[^A-Z0-9 +\/(),.:\-—]/g, ' ');

export function strokeTextWidth(text, size = 12, tracking = 1) {
  const chars = clean(text);
  if (!chars.length) return 0;
  const unit = size / 7;
  return (chars.length - 1) * (6 * unit + tracking) + 4 * unit;
}

/**
 * Draw uppercase vector text. `align` is left, center or right.
 * Returns the drawn width so callers can lay out columns without a font metric.
 */
export function drawStrokeText(g, text, x, y, {
  size = 12, color = 0xffffff, alpha = 1, weight = 1.25,
  tracking = 1, skew = 0.14, align = 'left',
} = {}) {
  const chars = clean(text);
  const unit = size / 7;
  const width = strokeTextWidth(chars, size, tracking);
  let px = x;
  if (align === 'center') px -= width / 2;
  else if (align === 'right') px -= width;
  g.lineStyle(weight, color, alpha);
  for (let i = 0; i < chars.length; i++) {
    const glyph = GLYPHS[chars[i]];
    const ox = px + i * (6 * unit + tracking);
    if (glyph) {
      for (const stroke of glyph) {
        g.beginPath();
        stroke.forEach(([gx, gy], k) => {
          const sx = ox + (gx * unit + gy * unit * skew);
          const sy = y + gy * unit;
          k ? g.lineTo(sx, sy) : g.moveTo(sx, sy);
        });
        g.strokePath();
      }
    }
  }
  return width;
}
