/**
 * tutorial.js — the in-flight flight school.
 *
 * The splash deck explains the game in prose. This is the demonstrative half:
 * a compact panel that sits over a live leg, names one verb at a time, lights
 * the real keys as the player uses them, and advances only when the verb has
 * actually happened. It never pauses or rewrites the run, so the lesson is
 * learned on the same physics the session will use.
 *
 * U opens or hides it at any time. The title screen starts a fresh tutorial
 * leg; the first thing it shows is that the drawn tape is a hard surface.
 */
import { W, COL, textStyle } from '../core/theme.js';
import { shipLander, shipDart } from './vectors.js';

const PANEL = { x: 18, y: 132, w: 452, h: 158 };

function keyList(mode) {
  if (mode === 'lander') return [['←', '→'], ['↑', 'W'], ['SPACE'], ['P', 'H']];
  if (mode === 'scramble' || mode === 'sectionz' || mode === 'vanguard' || mode === 'zaxxon' || mode === 'viewpoint') {
    return [['←', '→', '↑', '↓'], ['SPACE'], ['B'], ['P', 'H']];
  }
  return [['←', '→', '↑', '↓'], ['SPACE'], ['P', 'H'], ['U']];
}

function makeSteps(scene) {
  const mode = scene.stage.mode;
  const lander = mode === 'lander';
  const x0 = scene.ship.x, y0 = scene.ship.y, angle0 = scene.ship.angle;
  const shots0 = scene.shotsFired || 0;
  const keys = keyList(mode);
  const steps = [];
  steps.push(lander ? {
    label: 'ROTATE THE LANDER',
    hint: 'The nose is the thrust vector. Turn it before you burn.',
    keys: keys[0],
    check: (s) => Math.abs(s.ship.angle - angle0) > 0.2,
  } : {
    label: 'MOVE THE SHIP',
    hint: 'Both axes are live. The field is the whole screen, not a rail.',
    keys: keys[0],
    check: (s) => Math.hypot(s.ship.x - x0, s.ship.y - y0) > 26 || Math.abs(s.ship.vx) + Math.abs(s.ship.vy) > 30,
  });
  steps.push(lander ? {
    label: 'BURN — THRUST',
    hint: 'Fuel is money. A short burn is a spend, not a free action.',
    keys: keys[1],
    check: (s) => s.ship.thrust > 0,
  } : {
    label: 'FIRE THE PRIMARY',
    hint: 'Space is the verb every grammar shares. The HUD names the target.',
    keys: keys[1],
    check: (s) => (s.shotsFired || 0) > shots0,
  });
  if (lander) {
    steps.push({
      label: 'FIRE THE ATTITUDE JET',
      hint: 'Space clears the pad approach. Do not arrive shooting the ground.',
      keys: keys[2],
      check: (s) => (s.shotsFired || 0) > shots0,
    });
  }
  steps.push({
    label: 'THE TAPE IS SOLID',
    hint: lander
      ? 'The price line is the ground. A pad is the only safe touchdown; anywhere else costs a ship, not a hull slice.'
      : 'The drawn curve is a constraint, not scenery. Floor, wall, ridge, coastline and field horizon all cost a ship on contact.',
    keys: keys[keys.length - 1],
    check: (s, tut) => (lander && s.landedPads > 0) || tut.t > 9,
  });
  return steps;
}

export class Tutorial {
  constructor(scene) {
    this.scene = scene;
    this.steps = makeSteps(scene);
    this.step = 0;
    this.t = 0;
    this.flash = 0;
    this.done = false;
    this.hidden = false;
    this.hold = 0;
    this.g = scene.add.graphics().setDepth(70);
    this.head = scene.add.text(PANEL.x + 14, PANEL.y + 10, '', textStyle(9, COL.amber, { mono: true, bold: true })).setDepth(71);
    this.label = scene.add.text(PANEL.x + 14, PANEL.y + 30, '', textStyle(13, COL.paper, { mono: true, bold: true })).setDepth(71);
    this.hint = scene.add.text(PANEL.x + 14, PANEL.y + 54, '', textStyle(9, COL.dim, { mono: true, wrap: 292, lineSpacing: 2 })).setDepth(71);
    this.skip = scene.add.text(PANEL.x + PANEL.w - 14, PANEL.y + PANEL.h - 18, 'U  HIDE', textStyle(8, COL.dimmer, { mono: true })).setOrigin(1, 0).setDepth(71);
    // Key labels are Text objects, not part of the Graphics pass: a blank cap
    // teaches nothing. Five covers every step in the deck.
    this.keyTexts = Array.from({ length: 5 }, () => scene.add.text(0, 0, '', textStyle(7, COL.paper, { mono: true, bold: true }))
      .setOrigin(0.5, 0.5).setDepth(71));
    this.refresh();
    scene.tutorial = this;
  }

  get current() { return this.steps[this.step] || null; }

  refresh() {
    const s = this.current;
    if (!s) {
      this.head.setText('FLIGHT SCHOOL · COMPLETE');
      this.label.setText('THE TAPE IS THE MARKET');
      this.hint.setText('Every grammar is in H. The splash deck has the worked first leg, the command table and the five dead ends.');
      return;
    }
    this.head.setText(`FLIGHT SCHOOL · ${this.step + 1}/${this.steps.length} · ${this.scene.stage.place}`);
    this.label.setText(s.label);
    this.hint.setText(s.hint);
    this.keyTexts.forEach((t, i) => {
      const label = s.keys[i];
      t.setText(label || '').setVisible(!!label);
    });
  }

  update(dt) {
    this.t += dt;
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt);
    if (this.done) {
      this.hold -= dt;
      if (this.hold <= 0) this.hide();
      this.draw();
      return;
    }
    const s = this.scene;
    if (this.hidden || !s.ship || s.dead) return;
    const step = this.current;
    if (step?.check(s, this)) {
      this.step++;
      this.flash = 0.65;
      this.t = 0;
      if (this.step >= this.steps.length) {
        this.done = true;
        this.hold = 3.2;
        s.tutorialDone = true;
        s.showToast?.('FLIGHT SCHOOL COMPLETE · U REOPENS THE CARD');
        this.refresh();
      } else this.refresh();
    }
    this.draw();
  }

  draw() {
    const g = this.g;
    g.clear();
    if (this.hidden) return;
    const p = PANEL;
    g.fillStyle(0x05070a, 0.9);
    g.fillRect(p.x, p.y, p.w, p.h);
    const lit = this.flash > 0 ? COL.green : COL.teal;
    g.lineStyle(this.flash > 0 ? 2 : 1, lit, this.flash > 0 ? 1 : 0.7);
    g.strokeRect(p.x, p.y, p.w, p.h);
    // The demonstrating half: the real ship performing the verb, not a
    // pictogram of a different game.
    const demX = p.x + p.w - 74;
    const demY = p.y + 42;
    const phase = this.t * 2.2;
    g.lineStyle(1, COL.dimmer, 0.4);
    g.strokeRect(demX - 48, p.y + 16, 96, 72);
    if (this.step === 0) {
      const dx = demX + Math.sin(phase) * 26;
      shipLander(g, dx, demY + 6, Math.sin(phase) * 0.5, 0, 0.7);
      g.lineStyle(1, COL.amber, 0.5);
      g.lineBetween(demX - 34, demY + 30, demX + 34, demY + 30);
    } else if (this.step === 1) {
      shipLander(g, demX, demY + 4, 0, (Math.sin(phase) + 1) / 2, 0.7);
      g.lineStyle(1, COL.amber, 0.6);
      g.lineBetween(demX - 20, demY + 30, demX + 20, demY + 30);
    } else if (this.step === 2) {
      shipLander(g, demX, demY + 4, 0, 0, 0.7);
      g.lineStyle(2, COL.teal, 0.9);
      g.lineBetween(demX + 10, demY - 4 + (phase * 12) % 26, demX + 38, demY - 4 + (phase * 12) % 26);
    } else {
      // The warning the card exists for: a curve, and a ship that must not
      // cross it.
      g.lineStyle(2, COL.teal, 0.9);
      g.beginPath();
      for (let i = 0; i <= 32; i++) {
        const x = demX - 42 + i * 2.6;
        const y = demY + 22 - Math.sin(i / 5 + phase) * 10;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.strokePath();
      g.lineStyle(1, COL.red, 0.75);
      g.lineBetween(demX - 8, demY - 12, demX + 8, demY + 4);
      g.lineBetween(demX + 8, demY - 12, demX - 8, demY + 4);
    }
    // Key caps. The active one lights as the player presses it.
    const ax = Math.abs(this.scene.axes?.().x || 0) + Math.abs(this.scene.axes?.().y || 0);
    let kx = p.x + 14;
    const ky = p.y + p.h - 48;
    (this.current?.keys || []).forEach((k, i) => {
      const active = (k === 'SPACE' && this.scene.fireHeld?.()) || (['←', '→', '↑', '↓'].includes(k) && ax > 0.15);
      const w = Math.max(30, k.length * 7 + 12);
      g.fillStyle(active ? COL.green : 0x0b1820, active ? 0.28 : 0.9);
      g.fillRect(kx, ky, w, 22);
      g.lineStyle(1, active ? COL.green : COL.dimmer, active ? 1 : 0.6);
      g.strokeRect(kx, ky, w, 22);
      const t = this.keyTexts[i];
      if (t) { t.setVisible(true).setPosition(kx + w / 2, ky + 11).setColor(active ? COL.green : COL.paper); }
      kx += w + 6;
    });
    for (let i = (this.current?.keys || []).length; i < this.keyTexts.length; i++) this.keyTexts[i].setVisible(false);
    // Progress dots.
    for (let i = 0; i < this.steps.length; i++) {
      g.fillStyle(i < this.step ? COL.green : i === this.step ? COL.amber : COL.dimmer, 0.9);
      g.fillCircle(p.x + p.w - 16 - (this.steps.length - 1 - i) * 10, ky + 11, 2.4);
    }
  }

  hide() {
    this.hidden = true;
    this.g.clear();
    for (const t of [this.head, this.label, this.hint, this.skip, ...this.keyTexts]) t.setVisible(false);
  }

  show() {
    this.hidden = false;
    for (const t of [this.head, this.label, this.hint, this.skip]) t.setVisible(true);
    this.keyTexts.forEach((t, i) => t.setVisible(!!this.current?.keys[i]));
    this.refresh();
  }

  toggle() {
    if (this.hidden) this.show();
    else this.hide();
  }

  destroy() {
    this.g.destroy();
    for (const t of [this.head, this.label, this.hint, this.skip, ...this.keyTexts]) t.destroy();
  }
}
