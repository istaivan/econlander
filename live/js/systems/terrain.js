/**
 * terrain.js — "the mountains are the market".
 *
 * The tape is a monotone cubic spline through log-price anchors, plus a
 * deterministic microstructure layer. Monotone (Fritsch–Carlson) rather than
 * plain Catmull–Rom because a cubic that overshoots a hyperinflation anchor
 * would invent a price the market never printed; for a crash, overshoot would
 * invent a recovery. Monotone interpolation cannot overshoot.
 *
 * The same object serves every projection: in Lander the tape is the ground,
 * in Scramble/Section Z it is floor and ceiling, in Vanguard it is the side
 * walls, in Gyruss it is the ring, in Zaxxon/Viewpoint it is the ridge height.
 */
import { tms } from '../data/markets.js';
import { mulberry32 } from '../core/state.js';
import { bindTape, kernelAt, kernelSamples } from './tapekernel.js';

const SAMPLE_COUNT = 2048;

export class Tape {
  constructor(stage) {
    this.stage = stage;
    this.anchors = stage.anchors.map(([iso, value]) => ({
      t: tms(iso),
      logv: Math.log(Math.max(1e-12, value)),
      v: Math.max(1e-12, value),
    }));
    this.n = this.anchors.length;
    this.dates = this.anchors.map((a) => a.t);

    // Normalise the log curve to the unit interval so every stage uses the
    // full vertical range regardless of its price level.
    let lo = Infinity, hi = -Infinity;
    for (const a of this.anchors) { lo = Math.min(lo, a.logv); hi = Math.max(hi, a.logv); }
    this.logLo = lo; this.logHi = hi;
    this.range = Math.max(1e-6, hi - lo);

    // Fritsch–Carlson tangents in (segment index, normalised log value).
    const xs = this.anchors.map((_, i) => i);
    const ys = this.anchors.map((a) => (a.logv - lo) / this.range);
    this.ys = ys;
    const delta = [];
    for (let i = 0; i < this.n - 1; i++) delta.push(ys[i + 1] - ys[i]);
    const m = new Array(this.n).fill(0);
    m[0] = delta[0];
    m[this.n - 1] = delta[this.n - 2];
    for (let i = 1; i < this.n - 1; i++) {
      if (delta[i - 1] * delta[i] <= 0) m[i] = 0;
      else m[i] = (delta[i - 1] + delta[i]) / 2;
    }
    for (let i = 0; i < this.n - 1; i++) {
      if (delta[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
      const a = m[i] / delta[i], b = m[i + 1] / delta[i];
      const s = a * a + b * b;
      if (s > 9) {
        const tau = 3 / Math.sqrt(s);
        m[i] = tau * a * delta[i];
        m[i + 1] = tau * b * delta[i];
      }
    }
    this.tangents = m;

    // Microstructure: seeded, small, and monotone-preserving in effect only
    // because it is added after the spline and dwarfs no anchor.
    // Key the microstructure to the ERA, not the session: two windows of the
    // same market should share a texture, while two eras should not.
    const eraId = stage.baseId || stage.id;
    const seedRng = mulberry32(0x5EED ^ eraId.length * 7919);
    this.noise = [];
    let amp = 0.012 + 0.012 * stage.volatility;
    let v = 0;
    for (let i = 0; i < 12; i++) {
      this.noise.push({
        freq: 1 + i * 2.3,
        phase: seedRng() * Math.PI * 2,
        amp: amp / (1 + i * 0.55),
      });
    }
    this.noiseSeed = seedRng() * 1000;
    this._samples = null;
    // If the WebAssembly kernel is already loaded, hand it this tape's arrays.
    // If it loads later, tapekernel re-binds its last tape.
    bindTape(this);
  }

  /** Unit height of the tape at progress p ∈ [0,1]. 0 = trough, 1 = peak. */
  at(p) {
    const k = kernelAt(this, p);
    if (k !== null) return k;
    const x = Math.max(0, Math.min(1, p)) * (this.n - 1);
    const i = Math.min(this.n - 2, Math.floor(x));
    const t = x - i;
    const h00 = (2 * t ** 3) - (3 * t ** 2) + 1;
    const h10 = (t ** 3) - (2 * t ** 2) + t;
    const h01 = -(2 * t ** 3) + (3 * t ** 2);
    const h11 = (t ** 3) - (t ** 2);
    const base = h00 * this.ys[i] + h10 * this.tangents[i] + h01 * this.ys[i + 1] + h11 * this.tangents[i + 1];
    let wig = 0;
    for (const nz of this.noise) wig += Math.sin((x * nz.freq) + nz.phase) * nz.amp;
    return Math.max(0, Math.min(1, base + wig));
  }

  /** Nominal price at p — what the placard would have quoted. */
  priceAt(p) {
    const x = Math.max(0, Math.min(1, p)) * (this.n - 1);
    const i = Math.min(this.n - 2, Math.floor(x));
    const f = x - i;
    const lv = this.anchors[i].logv + (this.anchors[i + 1].logv - this.anchors[i].logv) * f;
    return Math.exp(lv);
  }

  /** Historical timestamp at p, interpolated within the active anchor pair. */
  dateAt(p) {
    const x = Math.max(0, Math.min(1, p)) * (this.n - 1);
    const i = Math.min(this.n - 2, Math.floor(x));
    const f = x - i;
    return this.dates[i] + (this.dates[i + 1] - this.dates[i]) * f;
  }

  /** Slope in unit height per unit progress — the local "market move". */
  slopeAt(p) {
    const d = 0.0025;
    return (this.at(Math.min(1, p + d)) - this.at(Math.max(0, p - d))) / (2 * d);
  }

  /** Realised move between anchors, used for hazard pacing and scoring. */
  realisedMove(p) {
    const x = Math.max(0, Math.min(1, p)) * (this.n - 1);
    const i = Math.min(this.n - 2, Math.floor(x));
    const a = this.anchors[i], b = this.anchors[i + 1];
    return Math.abs(b.logv - a.logv) / Math.max(1e-6, Math.abs((b.t - a.t) / 86400000));
  }

  /** Cached polyline for drawing; recomputed only if the count changes. */
  samples(count = 220) {
    if (this._samples && this._samples.length === count) return this._samples;
    const out = [];
    if (kernelSamples(this, count, out)) { this._samples = out; return out; }
    for (let i = 0; i <= count; i++) out.push(this.at(i / count));
    this._samples = out;
    return out;
  }

  /** Price range for the axis labels (nominal min/max of the anchors). */
  priceRange() {
    let lo = Infinity, hi = -Infinity;
    for (const a of this.anchors) { lo = Math.min(lo, a.v); hi = Math.max(hi, a.v); }
    return { lo, hi };
  }
}

/** The clock: minutes accelerate with realised volatility, which is what makes
 *  the terrain scroll speed itself a market variable. */
export function marketRate(tape, p, stage, modifiers = {}) {
  const move = tape.realisedMove(p);
  const slope = Math.abs(tape.slopeAt(p));
  // A calm tape runs at base; a violent one runs up to ~3x. This is the
  // gameplay translation of "how fast the minutes go is how fast the scroll".
  const intensity = Math.min(3.2, 0.55 + slope * 14 + Math.min(0.9, move / 40));
  const eventMult = modifiers.volMult || 1;
  return Math.max(0.35, intensity * eventMult);
}

/** Session clock: 15-minute marks, open→close, rolling to the next day. */
export function sessionClock(stage, minutesIntoStage) {
  const open = stage.open, close = stage.close;
  const dayLen = Math.max(15, close - open);
  const total = minutesIntoStage;
  const day = Math.floor(total / dayLen);
  const inDay = total % dayLen;
  const mins = Math.floor((open + inDay) / 15) * 15;
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return { day, text: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, minutes: mins };
}
