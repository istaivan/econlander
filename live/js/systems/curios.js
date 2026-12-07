/**
 * systems/curios.js — the vector art for the rare law artifacts.
 *
 * Every curio is a polygon reliquary: a rotating hexagonal frame, a notched
 * outer ring and a line-engraved device inside. No bitmap, no text, no glow
 * raster: it has to read as the same drawing instrument as the tape.
 */
import { COL } from '../core/theme.js';

const TAU = Math.PI * 2;

function device(g, glyph) {
  g.lineStyle(1.6, COL.paper, 0.95);
  switch (glyph) {
    case 'ledger': // an open book with a ruled page
      g.lineBetween(-7, -4, 0, -1); g.lineBetween(0, -1, 7, -4);
      g.lineBetween(-7, -4, -7, 5); g.lineBetween(7, -4, 7, 5);
      g.lineBetween(-7, 5, 0, 8); g.lineBetween(0, 8, 7, 5);
      g.lineStyle(1, COL.amber, 0.8);
      g.lineBetween(-5, 0, -2, 1.5); g.lineBetween(2, 1.5, 5, 0);
      break;
    case 'seal': // a wax seal on a ribbon
      g.strokeCircle(0, -1, 6);
      g.lineBetween(-3, -6, -6, -10); g.lineBetween(3, -6, 6, -10);
      g.lineStyle(1, COL.amber, 0.9); g.lineBetween(-2, -1, 2, -1); g.lineBetween(0, -3, 0, 1);
      break;
    case 'stamp': // a rubber stamp, handle up
      g.strokeRect(-6, 0, 12, 5);
      g.lineBetween(-4, 0, -2, -7); g.lineBetween(4, 0, 2, -7);
      g.lineBetween(-2, -7, 2, -7);
      g.lineStyle(1, COL.amber, 0.8); g.lineBetween(-5, 7, 5, 7);
      break;
    case 'bell': // a suspension bell
      g.beginPath(); g.moveTo(-6, 5); g.lineTo(-4, -4); g.lineTo(0, -7); g.lineTo(4, -4);
      g.lineTo(6, 5); g.closePath(); g.strokePath();
      g.lineBetween(-2, 7, 2, 7);
      break;
    case 'vault': // a strongbox with a combination wheel
      g.strokeRect(-7, -6, 14, 12);
      g.strokeCircle(0, 0, 3.4);
      g.lineBetween(-5, -8, 5, -8); g.lineBetween(-5, 8, 5, 8);
      break;
    case 'column': // a courthouse column
      g.lineBetween(-5, -7, 5, -7); g.lineBetween(-7, -5, 7, -5);
      g.lineBetween(-3, -5, -3, 6); g.lineBetween(0, -5, 0, 6); g.lineBetween(3, -5, 3, 6);
      g.lineBetween(-6, 6, 6, 6);
      break;
    case 'wheat': // a sheaf
      g.lineBetween(0, 8, 0, -7);
      for (const y of [-5, -1, 3]) {
        g.lineBetween(0, y, -5, y - 3); g.lineBetween(0, y, 5, y - 3);
      }
      break;
    case 'orbit': // a body and its trace
      g.strokeCircle(0, 0, 3);
      g.strokeEllipse(0, 0, 18, 9);
      g.fillStyle(COL.amber, 0.9); g.fillCircle(7, -3, 1.4);
      break;
    case 'gate': // a credit ceiling
      g.lineBetween(-7, 7, -7, -7); g.lineBetween(7, 7, 7, -7);
      g.lineBetween(-7, -4, 7, -4);
      for (const x of [-4, 0, 4]) g.lineBetween(x, -4, x, 7);
      g.lineStyle(1, COL.amber, 0.9); g.lineBetween(-9, -8, 9, -8);
      break;
    case 'rope': // a band under tension, snapping
      g.beginPath(); g.moveTo(-8, 2); g.lineTo(-3, -6); g.lineTo(1, 4); g.lineTo(5, -4); g.lineTo(8, 3);
      g.strokePath();
      g.lineStyle(1, COL.amber, 0.8); g.lineBetween(-2, 7, 2, 7);
      break;
    case 'lock': // a moratorium padlock
      g.strokeRect(-5, -1, 10, 8);
      g.beginPath(); g.arc(0, -1, 4, Math.PI, 0); g.strokePath();
      break;
    case 'lifeboat': // a rescue ring
      g.strokeCircle(0, 0, 7);
      g.strokeCircle(0, 0, 3);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + Math.PI / 4;
        g.lineBetween(Math.cos(a) * 3, Math.sin(a) * 3, Math.cos(a) * 7, Math.sin(a) * 7);
      }
      break;
    case 'gear': // a token register
      g.strokeCircle(0, 0, 3);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        g.lineBetween(Math.cos(a) * 4, Math.sin(a) * 4, Math.cos(a) * 7.5, Math.sin(a) * 7.5);
      }
      break;
    case 'salt': // a salt crystal
      g.beginPath(); g.moveTo(0, -7); g.lineTo(6, -2); g.lineTo(3, 6); g.lineTo(-3, 6); g.lineTo(-6, -2); g.closePath(); g.strokePath();
      g.lineStyle(1, COL.amber, 0.8); g.lineBetween(0, -7, 0, 6);
      break;
    case 'liberty': // a liberty tree with a cap
      g.lineBetween(0, 8, 0, -2);
      g.strokeCircle(0, -5, 4.5);
      g.lineBetween(-6, 6, -2, 2); g.lineBetween(6, 6, 2, 2);
      break;
    default:
      g.strokeCircle(0, 0, 6);
      g.lineBetween(-6, 0, 6, 0);
  }
}

/**
 * Draw one curio. `t` drives the frame rotation and the halo pulse; the glyph
 * itself stays upright so it can be read at a glance.
 */
export function drawCurio(g, x, y, spec, t = 0, dim = 1) {
  const spin = t * 0.7;
  const pulse = 0.85 + Math.sin(t * 2.6) * 0.15;
  // Halo and orbit ticks: the object is rare, and the field should say so
  // before the player reads the device.
  g.lineStyle(1, COL.amber, 0.22 * dim);
  g.strokeCircle(x, y, 27 + Math.sin(t * 1.7) * 2);
  for (let i = 0; i < 8; i++) {
    const a = spin * 0.6 + (i / 8) * TAU;
    g.lineBetween(x + Math.cos(a) * 22, y + Math.sin(a) * 22,
      x + Math.cos(a) * 27, y + Math.sin(a) * 27);
  }
  // Hex frame.
  g.lineStyle(1.6, COL.amber, 0.9 * dim);
  for (let i = 0; i < 6; i++) {
    const a = spin + (i / 6) * TAU;
    const b = spin + ((i + 1) / 6) * TAU;
    g.lineBetween(x + Math.cos(a) * 18, y + Math.sin(a) * 18,
      x + Math.cos(b) * 18, y + Math.sin(b) * 18);
  }
  // Inner plate.
  g.fillStyle(COL.ink, 0.72 * dim);
  g.fillCircle(x, y, 16);
  g.lineStyle(1, COL.amber, 0.55 * pulse * dim);
  g.strokeCircle(x, y, 16);
  g.lineStyle(1, COL.paper, 0.18 * dim);
  g.strokeCircle(x, y, 20);

  g.save();
  g.translateCanvas(x, y);
  device(g, spec.glyph);
  g.restore();
}
