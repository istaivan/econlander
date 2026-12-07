/**
 * Warp — the Terra Force beat, now a choice of three portals.
 *
 * The old warp picked one unplayed session at random. That made the deck
 * reorder, but it did not answer the real complaint: a run can sit in one
 * country for fifty-seven stages. The portals now offer three ways out — the
 * first is always a different era when one remains — and the player chooses.
 *
 * v0.71 makes the destination legible before the choice: each card carries the
 * era, year, grammar, objective, session, client, budget, a thumbnail of the
 * destination tape and the transition class. The cards are selectable with
 * arrows or the pointer; 1/2/3 and Enter choose. The old card graphics were
 * drawn above their own labels at a higher depth, which is why they read as
 * blank squares — every label is now explicitly above the card art.
 *
 * The transition itself is still data, not a hard-coded wipe.
 */
import { G, SCENES } from '../core/game.js';
import { W, H, COL, textStyle, frame } from '../core/theme.js';
import { warpTransition, warpOptions, SESSIONS_PER_ERA } from '../data/campaign.js';
import { syncClient } from '../core/run.js';
import { sessionBudget } from '../systems/budget.js';
import { clientForStage } from '../data/npcs.js';
import { Tape } from '../systems/terrain.js';
import { vectorNumber } from '../systems/vectors.js';
import { bindKeys } from '../core/input.js';

const DURATION = 1650;

export class WarpScene extends Phaser.Scene {
  constructor() { super(SCENES.warp); }

  init(data) {
    this.data_ = data || {};
    this.t = 0;
    this.done = false;
    this.chosen = false;
    this.selected = 0;
  }

  create() {
    const run = this.data_.run || G.run;
    if (!run || !run.stages) { this.scene.start(SCENES.title); return; }
    this.run = run;
    this.from = this.data_.from || run.stages[run.stageIndex];
    this.options = warpOptions(run, run.stageIndex, 3);
    if (!this.options.length) {
      this.cancel('NO UNPLAYED SESSION TO WARP TO');
      return;
    }

    this.bg = this.add.graphics().setDepth(0);
    this.fx = this.add.graphics().setDepth(20);
    this.cardG = this.add.graphics().setDepth(2);

    const g = this.bg;
    g.fillStyle(0x05070a, 1); g.fillRect(0, 0, W, H);
    g.lineStyle(1, COL.grid2, 0.8);
    for (let x = 0; x < W; x += 64) g.lineBetween(x, 0, x, H);
    for (let y = 0; y < H; y += 64) g.lineBetween(0, y, W, y);
    frame(g, 30, 22, W - 60, H - 44, COL.teal, 0.24, 16);

    this.add.text(W / 2, 48, 'WARP · CHOOSE A DESTINATION', textStyle(28, COL.teal, { mono: true, bold: true })).setOrigin(0.5).setAlpha(0.98);
    this.add.text(W / 2, 84, `${this.from.place} · ${String(this.from.from).slice(0, 4)} · ${this.from.modeName}`, textStyle(12, COL.paper, { mono: true })).setOrigin(0.5);
    this.add.text(W / 2, 108, 'THREE UNPLAYED WINDOWS. THE DESTINATION IS CHOSEN BEFORE THE BONUS IS PAID.', textStyle(10, COL.amber, { mono: true })).setOrigin(0.5);

    this.cards = [];
    this.cardRoots = [];
    this.portals = this.options.map((opt, i) => this.makePortal(opt, i));
    this.hint = this.add.text(W / 2, H - 34, '← → SELECT · ENTER WARP · 1 / 2 / 3 CHOOSE · ESC CANCEL', textStyle(10, COL.dimmer, { mono: true })).setOrigin(0.5);
    this.select(0);

    bindKeys(this, {
      ArrowLeft: () => this.move(-1),
      ArrowRight: () => this.move(1),
      KeyA: () => this.move(-1),
      KeyD: () => this.move(1),
      Enter: () => this.choose(this.selected),
      Space: () => this.choose(this.selected),
      Digit1: () => this.choose(0), Numpad1: () => this.choose(0),
      Digit2: () => this.choose(1), Numpad2: () => this.choose(1),
      Digit3: () => this.choose(2), Numpad3: () => this.choose(2),
      Escape: () => (this.chosen ? this.finish() : this.cancel()),
    });
    G.audio.play('alarm');
    this.cameras.main.fadeIn(180, 0, 0, 0);
  }

  select(i) {
    if (this.chosen) return;
    this.selected = Math.max(0, Math.min(this.options.length - 1, i));
    this.drawCards();
  }

  move(dir) {
    if (this.chosen) return;
    this.select((this.selected + dir + this.options.length) % this.options.length);
    G.audio.play('ui');
  }

  drawCards() {
    const g = this.cardG;
    if (!g) return;
    g.clear();
    this.options.forEach((opt, i) => {
      const { x, y, w, h, color } = this.portals[i];
      const active = i === this.selected;
      g.fillStyle(active ? 0x11232b : 0x081016, 0.98);
      g.fillRect(x, y, w, h);
      frame(g, x, y, w, h, color, active ? 1 : 0.42, 12);
      g.lineStyle(active ? 4 : 2, color, active ? 1 : 0.85);
      g.lineBetween(x, y, x + 62, y);
      if (active) {
        g.lineStyle(1, COL.paper, 0.5);
        g.strokeRect(x + 7, y + 7, w - 14, h - 14);
      }
    });
    this.portals.forEach((p, i) => {
      p.sel.setVisible(i === this.selected);
      p.root.setAlpha(this.selected === i ? 1 : 0.82);
    });
    if (this.hint) {
      this.hint.setText(`← → SELECT · ENTER WARP · 1 / 2 / 3 CHOOSE · ${this.portals[this.selected]?.stage.place || ''} SELECTED`);
    }
  }

  makePortal(opt, i) {
    const w = 370, h = 390, x = 64 + i * 390, y = 158;
    const stage = opt.stage;
    const color = i === 0 ? COL.green : i === 1 ? COL.teal : COL.amber;
    const root = this.add.container(0, 0).setDepth(4);
    const lbl = (tx, ty, text, size, c = COL.paper, origin = 0) => {
      const t = this.add.text(tx, ty, text, textStyle(size, c, { mono: true })).setOrigin(origin, 0).setDepth(5);
      root.add(t);
      return t;
    };
    const wrap = w - 32;

    lbl(x + 16, y + 12, `PORTAL ${i + 1}`, 11, color);
    lbl(x + w - 16, y + 12, `KEY ${i + 1}`, 10, COL.dimmer, 1);
    const sel = lbl(x + w - 16, y + 32, 'SELECTED · ENTER', 9, COL.green, 1).setVisible(false);
    lbl(x + 16, y + 40, stage.place, 24, COL.paper);
    lbl(x + 16, y + 74, `${stage.country} · ${String(stage.from).slice(0, 4)} · ERA ${(stage.eraIndex ?? 0) + 1}/${stage.eraCount ?? 21}`, 10, COL.dim);
    lbl(x + 16, y + 94, stage.modeName, 15, color);

    // The card is a measured column, not a stack of guessed y values: every
    // wrapped paragraph pushes the next line down. That is what keeps the
    // objective and the client from running under the session line as soon as
    // a grammar has a longer sentence.
    let cy = y + 116;
    const objectiveText = lbl(x + 16, cy, `OBJECTIVE · ${stage.objective || 'CLEAR THE TAPE'}`, 10, COL.amber);
    objectiveText.setWordWrapWidth(wrap, true);
    cy += objectiveText.height + 4;
    lbl(x + 16, cy, `SESSION ${stage.session}/${SESSIONS_PER_ERA} · LEG ${stage.n}`, 10, COL.dim);
    cy += 20;
    const clientText = lbl(x + 16, cy, `${clientForStage(stage.baseId).name} · ${stage.exchange}`, 10, COL.teal);
    clientText.setWordWrapWidth(wrap, true);
    cy += clientText.height + 7;

    // Destination thumbnail: the actual tape, not an icon. A tiny line is more
    // informative than another square, and it lets the player see the shape of
    // the window before committing.
    const chart = this.add.graphics().setDepth(5);
    root.add(chart);
    const cx = x + 16, cw = w - 32, ch = 46;
    const chartY = cy;
    chart.fillStyle(0x050a0d, 0.95); chart.fillRect(cx, chartY, cw, ch);
    chart.lineStyle(1, COL.grid, 0.65); chart.strokeRect(cx, chartY, cw, ch);
    try {
      const tape = new Tape(stage);
      const vals = [];
      for (let k = 0; k <= 48; k++) vals.push(tape.at(k / 48));
      const lo = Math.min(...vals), hi = Math.max(...vals);
      const norm = (v) => (v - lo) / Math.max(1e-9, hi - lo);
      chart.lineStyle(1.8, color, 0.95);
      chart.beginPath();
      vals.forEach((v, k) => {
        const px = cx + 4 + (k / 48) * (cw - 8);
        const py = chartY + ch - 5 - norm(v) * (ch - 10);
        k ? chart.lineTo(px, py) : chart.moveTo(px, py);
      });
      chart.strokePath();
      chart.lineStyle(1, COL.amber, 0.5);
      for (let k = 0; k <= 4; k++) chart.lineBetween(cx + 4 + k * (cw - 8) / 4, chartY + ch - 3, cx + 4 + k * (cw - 8) / 4, chartY + ch - 8);
    } catch { /* a malformed tape must not prevent the choice */ }
    cy = chartY + ch + 6;
    lbl(x + 16, cy, `${stage.terrainLabel || 'TAPE'} · ${stage.windowLabel || 'DATED WINDOW'}`, 9, COL.dimmer);
    cy += 15;

    const budget = sessionBudget(stage);
    lbl(x + 16, cy, `PAR ${budget.par} · FEE ${budget.fee} · PRESSURE ×${budget.pressure.toFixed(2)}`, 10, COL.dim);
    cy += 16;
    const tr = warpTransition(this.from, stage);
    lbl(x + 16, cy, `${tr.depthLabel} · ${tr.crossLabel}`, 10, color);
    cy += 17;
    const brief = stage.sessionBrief || stage.sessionTag || stage.brief || '';
    if (brief) {
      const b = lbl(x + 16, cy, brief, 9, COL.paper);
      b.setWordWrapWidth(wrap, true);
    }
    const why = stage.baseId !== this.from.baseId
      ? (stage.country !== this.from.country ? 'NEW ERA · NEW COUNTRY' : 'NEW ERA · SAME COUNTRY')
      : 'NEW SESSION · SAME ERA';
    lbl(x + 16, y + h - 22, why, 10, color);

    const zone = this.add.zone(x, y, w, h).setOrigin(0).setDepth(8).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => { if (!this.chosen) this.select(i); });
    zone.on('pointerup', () => this.choose(i));
    this.cardRoots.push(root);
    return { stage, x, y, w, h, color, zone, root, sel };
  }

  choose(i) {
    if (this.chosen) return;
    const opt = this.options[i];
    if (!opt) return;
    const to = opt.stage;
    const tr = warpTransition(this.from, to);
    this.chosen = true;
    this.to = to;
    this.tr = tr;
    this.cardG.clear();
    for (const c of this.cards) c.destroy();
    for (const r of this.cardRoots) r.destroy(true);
    this.hint?.setText('THE TAPE IS STILL THE TAPE. THE MARKET IS NOT.');

    // Pay first, animate second: the numeral on screen is the score actually
    // banked. A portal earned from a rare target is spent here, not when R was
    // pressed, so cancelling the screen never eats it.
    this.run.score += tr.bonus;
    this.run.xdr += +(tr.bonus * 0.04).toFixed(2);
    if (this.data_.token && (this.run.warpTokens || 0) > 0) {
      this.run.warpTokens -= 1;
      this.showSpent = true;
    }
    this.run.stageIndex = opt.index;
    syncClient(this.run);

    this.add.text(W / 2, 150, `${this.from.place} · ${String(this.from.from).slice(0, 4)} · ${this.from.modeName}`, textStyle(14, COL.paper, { mono: true })).setOrigin(0.5);
    this.toText = this.add.text(W / 2, 180, `${to.place} · ${String(to.from).slice(0, 4)} · ${to.modeName}`, textStyle(16, COL.green, { mono: true, bold: true })).setOrigin(0.5).setAlpha(0);
    this.bonusText = this.add.text(W / 2, 470, `+${tr.bonus} · SESSION ${to.session}/${SESSIONS_PER_ERA} · LEG ${to.n}${this.showSpent ? ' · PORTAL SPENT' : ''}`, textStyle(12, COL.amber, { mono: true })).setOrigin(0.5).setAlpha(0);
    this.crossText = this.add.text(W / 2, 116, `${tr.depthLabel} · ${tr.crossLabel}`, textStyle(11, COL.amber, { mono: true })).setOrigin(0.5);

    const rgb = (hex) => {
      const h = String(hex || '#8fe3d6').replace('#', '');
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    };
    this.c0 = rgb(this.from.palette?.[2]);
    this.c1 = rgb(to.palette?.[2]);

    this.tweens.add({ targets: this.toText, alpha: 1, duration: 700, delay: 380 });
    this.time.delayedCall(DURATION, () => this.finish());
  }

  cancel(message) {
    this.scene.stop();
    if (message && G.playRef) G.playRef.showToast(message);
    if (this.data_.fromDraft) {
      if (this.scene.isPaused(SCENES.draft)) this.scene.resume(SCENES.draft);
      return;
    }
    if (G.playRef) { G.playRef.warping = false; G.playRef.resumeFromPause(); }
  }

  update(time, delta) {
    this.t += Math.min(0.05, delta / 1000);
    const t = this.t;
    if (!this.chosen) {
      // The selected destination card breathes. A slow ring behind it, no game
      // state touched.
      this.fx.clear();
      const p = this.portals[this.selected];
      const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
      const a = 0.12 + 0.08 * Math.sin(t * 1.8);
      this.fx.lineStyle(1, p.color, a);
      this.fx.strokeCircle(cx, cy, 174 + Math.sin(t) * 6);
      this.fx.strokeCircle(cx, cy, 205 + Math.cos(t * 1.3) * 8);
      return;
    }
    const p = Math.min(1, t / (DURATION / 1000));
    const g = this.fx;
    g.clear();
    const tr = this.tr;

    const [r0, g0, b0] = this.c0;
    const [r1, g1, b1] = this.c1;
    const col = Phaser.Display.Color.GetColor(
      Math.round(r0 + (r1 - r0) * p),
      Math.round(g0 + (g1 - g0) * p),
      Math.round(b0 + (b1 - b0) * p));

    const cx = W / 2, cy = 360;
    for (let i = 0; i < 12; i++) {
      const f = ((i / 12) + t * (tr.forward ? 0.85 : -0.85) + 10) % 1;
      const r = tr.forward ? 520 * (1 - f) + 26 : 40 + f * 500;
      const a = 0.10 + 0.5 * (1 - f);
      g.lineStyle(1.4, col, a);
      g.strokeCircle(cx, cy, r);
      if (tr.kinds.includes('dive') || tr.kinds.includes('climb')) {
        g.lineStyle(1, col, a * 0.5);
        g.strokeEllipse(cx, cy + (tr.forward ? 40 : -40) * f, r * 1.7, r * 0.5);
      }
    }

    if (tr.era) {
      for (let i = 0; i < 7; i++) {
        const yy = 60 + i * 92;
        const off = ((t * 240 + i * 120) % (W + 260)) - 130;
        g.lineStyle(1, col, 0.18 + (i % 2) * 0.1);
        g.lineBetween(off - 120, yy, off + 120, yy);
      }
    }

    if (tr.mode) {
      const n = 8, R = 300 + Math.sin(t * 2) * 20;
      g.lineStyle(1.4, COL.amber, 0.35);
      g.beginPath();
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2 + t * 0.9;
        const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * 0.62;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.strokePath();
    }

    const rise = Math.min(1, Math.max(0, (t - 0.25) / 1.1));
    if (rise > 0) {
      vectorNumber(g, cx - 4 * 9 * 1.6, 480 - rise * 150, String(this.tr.bonus), col, 1.6);
      if (!this.bonusText.visible) this.bonusText.setAlpha(1);
    }

    if (p > 0.86) {
      const f = (p - 0.86) / 0.14;
      g.fillStyle(0x05070a, f);
      g.fillRect(0, 0, W, H);
    }
  }

  finish() {
    if (this.done) return;
    this.done = true;
    const payload = {
      warped: {
        ...this.tr,
        bonus: this.tr.bonus,
        toEra: this.to.baseId,
      },
    };
    if (this.data_.fromDraft) this.scene.stop(SCENES.draft);
    else this.scene.stop(SCENES.play);
    this.scene.start(SCENES.play, payload);
  }
}
