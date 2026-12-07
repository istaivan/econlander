/**
 * systems/menagerie.js — the Llama Run.
 *
 * A deliberately small homage to the woolly vector menageries of the 1980s
 * arcade (Llamatron, Mutant Camels): long-necked quadrupeds, impossible leg
 * cycles, rainbow trails, no raster art. The animals are original polygon
 * drawings; nothing is traced or copied. They appear once in a settled
 * doctrine run, late, as a friendly stampede that pays.
 */
import { COL } from '../core/theme.js';

const TAU = Math.PI * 2;

function leg(g, x, y, phase, len, color, alpha) {
  const swing = Math.sin(phase) * 5;
  g.lineStyle(2, color, alpha);
  g.lineBetween(x, y, x + swing, y + len);
  g.lineBetween(x + swing, y + len, x + swing + (swing > 0 ? 3 : -3), y + len + 1);
}

/** One llama or camel, facing right, at (x,y), legs on a two-beat cycle. */
export function drawLlama(g, x, y, t, scale = 1, kind = 'llama', color = COL.paper, alpha = 1, facing = 1) {
  const P = (px, py) => [x + px * scale * facing, y + py * scale];
  g.save();
  g.lineStyle(2, color, alpha);
  // Body: a low polygon with a hump (or two, for the camel).
  const body = kind === 'camel'
    ? [[-18, 0], [-13, -12], [-4, -6], [4, -14], [13, -5], [18, 0], [10, 8], [-10, 8]]
    : [[-17, 0], [-12, -10], [2, -11], [14, -4], [18, 1], [10, 8], [-10, 8]];
  body.forEach(([px, py], i) => {
    const p = P(px, py);
    if (i) g.lineTo(...p); else g.moveTo(...p);
  });
  g.closePath(); g.strokePath();
  // Neck and head.
  g.beginPath();
  g.moveTo(...P(12, -4));
  g.lineTo(...P(17, -24));
  g.lineTo(...P(22, -26));
  g.lineTo(...P(26, -23));
  g.lineTo(...P(22, -20));
  g.lineTo(...P(19, -4));
  g.strokePath();
  // Ears.
  g.lineBetween(...P(19, -27), ...P(17, -32));
  g.lineBetween(...P(22, -27), ...P(23, -32));
  // Eye: one pixel of dot, as the old cabinets would.
  g.fillStyle(color, alpha);
  g.fillCircle(...P(23, -24), Math.max(0.8, scale));
  // Legs, two-beat.
  const legs = [[-12, 8], [-4, 8], [6, 8], [13, 8]];
  legs.forEach(([lx, ly], i) => leg(g, ...P(lx, ly), t * 9 + i * Math.PI / 2 + (kind === 'camel' ? 1 : 0), 12 * scale, color, alpha * 0.9));
  // Tail.
  g.lineStyle(1.5, color, alpha * 0.8);
  g.lineBetween(...P(-17, -2), ...P(-23, -7));
  g.restore();
}

/** A herd drawn with three ghost trails; the psychedelic part is the echo. */
export function drawMenagerie(g, herd, t) {
  const colors = [COL.pink, COL.amber, COL.teal];
  for (const a of herd) {
    if (a.taken) continue;
    for (let k = 2; k >= 0; k--) {
      const col = colors[(a.i + k) % colors.length];
      drawLlama(g, a.x - k * 10 * a.facing, a.y + Math.sin(t * 3 + a.i) * 3, a.t + k * 0.12,
        a.scale * (1 - k * 0.08), a.kind, col, 0.10 + (2 - k) * 0.08, a.facing);
    }
    drawLlama(g, a.x, a.y + Math.sin(t * 3 + a.i) * 3, a.t, a.scale, a.kind, a.color, 0.95, a.facing);
  }
}

/** One rainbow ring when a member of the herd is touched. */
export function drawLlamaPop(g, x, y, age, color) {
  const p = Math.min(1, age / 0.6);
  for (let i = 0; i < 3; i++) {
    g.lineStyle(1.5, i === 1 ? COL.amber : color, (1 - p) * (0.8 - i * 0.2));
    g.strokeCircle(x, y, 8 + p * (26 + i * 10));
  }
}
