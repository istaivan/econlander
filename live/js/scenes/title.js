/**
 * Title — a 1980s attract screen with the house copyright cascade.
 *
 * The cascade is this game's own: every character of the copyright line is a
 * listed security. It falls as a candlestick, lands, flashes a session colour
 * and settles into a ticker rule. It is not a generic type-on or a bounce.
 */
import { G, SCENES } from '../core/game.js';
import { W, H, COL, FONT, textStyle, frame, dashed, ticks, button, bgField } from '../core/theme.js';
import { STAGES, CURRENCIES } from '../data/markets.js';
import { SESSIONS_PER_ERA } from '../data/campaign.js';
import { MusicHUD } from '../systems/musicdisplay.js';
import { shipLander, candles } from '../systems/vectors.js';
import { mulberry32 } from '../core/state.js';
import { bindKeys } from '../core/input.js';

const COPY = '© 2026 Douglas P. Stoothoff';

export class TitleScene extends Phaser.Scene {
  constructor() { super(SCENES.title); }

  create() {
    this.t = 0;
    this.curveShift = 0;
    this.rng = mulberry32(20261204);
    this.bg = this.add.graphics();
    this.candleField = this.add.graphics();
    this.stars = this.add.graphics();
    bgField(this.stars, this.rng, W, H, 110, COL.grid2);

    // ── The title type ────────────────────────────────────────────────────
    this.add.text(64, 92, 'ECON', {
      ...textStyle(74, COL.paper, { mono: true, bold: true }),
    }).setAlpha(0.97);
    this.add.text(66, 168, 'LANDER', {
      ...textStyle(40, COL.amber, { mono: true, bold: true }),
    });
    this.add.text(68, 222, 'A VECTOR HISTORY OF EVERYBODY’S MONEY · 1602 → 2026', {
      ...textStyle(12, COL.teal, { mono: true }),
    });
    this.add.text(68, 242, 'THE MOUNTAINS ARE THE MARKET. THE MARKET IS THE MOUNTAINS.', {
      ...textStyle(10, COL.dim, { mono: true }),
    });

    this.prompt = this.add.text(68, 376, 'SPACE  START', {
      ...textStyle(20, COL.green, { mono: true, bold: true }),
    });
    this.add.text(68, 408, 'X  ATTRACT   M  MUSIC   N  SHUFFLE   U  TUTORIAL   K  RESUME', {
      ...textStyle(11, COL.dim, { mono: true }),
    });

    const journey = G.save.journey;
    if (journey) {
      this.add.text(68, 430, `JOURNEY ON FILE: STAGE ${journey.stageIndex + 1} · ${Math.round(journey.score)} PTS · ${journey.cards.length} CARDS`, {
        ...textStyle(10, COL.amber, { mono: true }),
      });
    }

    // Click / tap start; a real button for touch, an invisible hit zone for
    // mouse, and the keyboard path above.
    this.startBtn = button(this, 68, 470, 190, 40, 'START THE VOYAGE', () => this.startGame(), { size: 13, color: COL.green });
    this.attractBtn = button(this, 266, 470, 150, 40, 'ATTRACT', () => this.openAttract(), { size: 12 });
    this.musicBtn = button(this, 424, 470, 120, 40, 'MUSIC', () => this.toggleMusic(), { size: 12, color: COL.amber });
    this.tapeBtn = button(this, 562, 470, 150, 40, 'LONG TAPE  T', () => this.openLongTape(), { size: 10, color: COL.teal });

    // ── The voyage strip: twenty-one eras, twenty-one curves, 1,197 sessions ──
    this.stripG = this.add.graphics();
    this.drawStrip();
    this.add.text(704, 86, `THE VOYAGE · ${STAGES.length} ERAS · ${STAGES.length * SESSIONS_PER_ERA} SESSIONS · FIFTY-SEVEN GRAMMARS`, textStyle(10, COL.dim, { mono: true }));

    // ── Copyright cascade ─────────────────────────────────────────────────
    this.cascadeDone = false;
    // A dark plate keeps the legal line readable while candlesticks fall
    // across the market silhouette.
    const plate = this.add.graphics();
    plate.fillStyle(0x05070a, 0.78);
    plate.fillRect(330, 518, 620, 64);
    plate.lineStyle(1, COL.dimmer, 0.35);
    plate.lineBetween(330, 518, 950, 518);
    this.buildCascade();

    // ── Bottom furniture ─────────────────────────────────────────────────
    this.musicHud = new MusicHUD(this, { compact: true, x: 20, y: 612, w: 560, h: 84 });

    this.bestText = this.add.text(W - 24, 600, `BEST  ${String(G.save.best || 0).padStart(7, '0')}`, {
      ...textStyle(16, COL.amber, { mono: true }),
    }).setOrigin(1, 0);
    this.add.text(W - 24, 626, `v${G.version}`, textStyle(13, COL.dim, { mono: true })).setOrigin(1, 0);
    this.add.text(W - 24, 646, 'MADE FOR COZY AI 2D SANDBOX · $0 TOOLS', textStyle(8, COL.dimmer, { mono: true })).setOrigin(1, 0);
    this.add.text(W - 24, 660, 'COZY AI 2D SANDBOX · DEC 2026', textStyle(8, COL.dimmer, { mono: true })).setOrigin(1, 0);

    // ── Input ────────────────────────────────────────────────────────────
    bindKeys(this, {
      Space: () => this.startGame(),
      Enter: () => this.startGame(),
      KeyX: () => this.openAttract(),
      KeyM: () => this.toggleMusic(),
      KeyN: () => { G.audio.unlock(); G.audio.shuffle(); },
      KeyU: () => this.startTutorial(),
      KeyK: () => this.resumeJourney(),
      KeyT: () => this.openLongTape(),
    });
    this.input.on('pointerdown', () => this.armAudio());

    this.cameras.main.fadeIn(500, 5, 7, 10);
  }

  armAudio() {
    G.audio.unlock();
    if (G.settings.music && !G.audio.playing) G.audio.playRole('title');
  }

  buildCascade() {
    const reduce = G.settings.reduceMotion;
    const targetY = 552;
    const cell = 21;
    const total = COPY.length * cell;
    const startX = W / 2 - total / 2 + cell / 2;
    this.letters = [];
    [...COPY].forEach((ch, i) => {
      if (ch === ' ') return;
      const up = i % 3 !== 0;
      const color = up ? COL.green : COL.red;
      const root = this.add.container(startX + i * cell, targetY).setAlpha(0);
      const g = this.add.graphics();
      // A candle whose body is the character's own cell.
      g.lineStyle(1, color, 0.85);
      g.lineBetween(0, -26, 0, 30);
      g.fillStyle(color, 0.18);
      g.fillRect(-5, -9, 10, 26);
      g.lineStyle(1.4, color, 0.95);
      g.strokeRect(-5, -9, 10, 26);
      const txt = this.add.text(0, 3, ch, {
        ...textStyle(21, COL.paper, { mono: true, bold: true }), align: 'center',
      }).setOrigin(0.5);
      root.add([g, txt]);
      this.letters.push({ root, g, txt, color, baseX: startX + i * cell });

      if (reduce) {
        root.setAlpha(1).setPosition(startX + i * cell, targetY);
        return;
      }

      root.y = targetY - 300 - (i % 4) * 22;
      root.alpha = 1;
      this.tweens.add({
        targets: root,
        y: targetY,
        duration: 640 + (i % 6) * 40,
        delay: 360 + i * 48,
        ease: 'Cubic.easeOut',
        onStart: () => {
          // The wick trails above the falling body; it is redrawn on land.
        },
        onComplete: () => {
          if (i % 4 === 0) G.audio.play('coin');
          // Land flash: a short-lived ring in the session colour.
          const ring = this.add.graphics();
          ring.lineStyle(1, color, 0.9);
          ring.strokeCircle(root.x, targetY, 4);
          this.tweens.add({
            targets: ring, alpha: 0, scaleX: 3.2, scaleY: 3.2, duration: 420,
            onComplete: () => ring.destroy(),
          });
          g.clear();
          g.lineStyle(1, COL.dimmer, 0.7);
          g.lineBetween(0, 20, 0, 30);
          g.fillStyle(color, 0.22);
          g.fillRect(-5, -9, 10, 20);
          g.lineStyle(1.2, color, 0.9);
          g.strokeRect(-5, -9, 10, 20);
        },
      });
    });

    // Rule under the settled line, plus the legal junction.
    this.rule = this.add.graphics();
    if (reduce) this.onCascadeDone();
    else this.time.delayedCall(360 + this.letters.length * 48 + 420, () => this.onCascadeDone());
  }

  onCascadeDone() {
    if (this.cascadeDone) return;
    this.cascadeDone = true;
    const y = 578;
    this.rule.clear();
    this.rule.lineStyle(1, COL.dimmer, 0.9);
    this.rule.lineBetween(410, y, W - 410, y);
    dashed(this.rule, 442, y + 8, W - 442, COL.dimmer);
    this.add.text(W / 2, 508, 'LISTED · DECEMBER 2026 · ALL RIGHTS RESERVED', {
      ...textStyle(8, COL.dimmer, { mono: true }), align: 'center',
    }).setOrigin(0.5);
    G.audio.play('clear');
  }

  drawStrip() {
    const g = this.stripG;
    g.clear();
    const x0 = 704, x1 = W - 40, y0 = 112, y1 = 286;
    frame(g, x0 - 10, y0 - 16, (x1 - x0) + 20, (y1 - y0) + 78, COL.teal, 0.28, 8);
    const n = STAGES.length;
    const colW = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const st = STAGES[i];
      const tape = G.getTape ? G.getTape(st) : null;
      if (!tape) continue;
      const x = x0 + i * colW;
      const base = y1 + 8;
      const samples = tape.samples(26);
      g.lineStyle(1.2, i % 2 ? COL.teal : COL.amber, 0.85);
      g.beginPath();
      samples.forEach((v, k) => {
        const px = x + (k / (samples.length - 1)) * (colW - 8) + 4;
        const py = base - v * 136;
        k ? g.lineTo(px, py) : g.moveTo(px, py);
      });
      g.strokePath();
      g.lineStyle(1, COL.dimmer, 0.45);
      g.lineBetween(x + 4, base + 2, x + colW - 4, base + 2);
      // Twenty-one columns do not fit twenty-one year labels on one line, so
      // alternate the rows. Every era keeps its date.
      const raw = String(st.from);
      const year = raw.startsWith('-') ? -Number(raw.slice(1, 7)) : Number(raw.slice(0, 4));
      const date = year < 0 ? `${Math.abs(year)}BC` : String(year);
      this.add.text(x + colW / 2, base + (i % 2 ? 17 : 8), date, textStyle(7, COL.dim, { mono: true })).setOrigin(0.5, 0);
    }
    // A sample quote line under the strip.
    const stage = STAGES[(Math.floor(this.curveShift / 260) % STAGES.length + STAGES.length) % STAGES.length];
    const c = CURRENCIES[stage.currency];
    this.add.text(x0 - 6, y1 + 40, `${stage.place} · ${stage.terrainLabel} · QUOTED IN ${c.name.toUpperCase()}`, {
      ...textStyle(8, COL.dim, { mono: true }),
    });
  }

  startGame() {
    G.audio.unlock();
    if (G.settings.music && !G.audio.playing) G.audio.playRole('title');
    G.audio.play('ui');
    this.cameras.main.fadeOut(260, 5, 7, 10);
    this.time.delayedCall(270, () => this.scene.start(SCENES.hangar));
  }

  openAttract() {
    G.audio.unlock();
    G.audio.play('ui');
    this.scene.start(SCENES.splash, { index: 0, from: 'title' });
  }

  startTutorial() {
    G.audio.unlock();
    G.audio.play('ui');
    this.cameras.main.fadeOut(220, 5, 7, 10);
    this.time.delayedCall(230, () => this.scene.start(SCENES.play, { tutorial: true, fresh: true }));
  }

  toggleMusic() {
    G.audio.unlock();
    G.audio.toggle();
  }

  openLongTape() {
    G.audio.unlock();
    G.audio.play('ui');
    this.scene.start(SCENES.longtape);
  }

  resumeJourney() {
    const j = G.save.journey;
    if (!j) {
      G.audio.play('alarm');
      return;
    }
    G.audio.unlock();
    this.scene.start(SCENES.play, { resume: j });
  }

  update(time, delta) {
    this.t += delta / 1000;
    this.curveShift += delta * 0.012;

    // Background: the whole voyage's tape as a slow parallax horizon.
    const g = this.bg;
    g.clear();
    const base = 540;
    for (let layer = 0; layer < 3; layer++) {
      const stage = STAGES[(layer * 4 + 2) % STAGES.length];
      const tape = G.getTape ? G.getTape(stage) : null;
      if (!tape) continue;
      const alpha = 0.22 - layer * 0.05;
      const amp = 120 - layer * 26;
      const speed = 40 + layer * 26;
      g.lineStyle(1, layer === 0 ? COL.teal : COL.dimmer, alpha);
      g.beginPath();
      for (let x = 0; x <= W; x += 8) {
        const p = ((x + this.curveShift * speed) / W) % 1;
        const y = base - tape.at(p) * amp + layer * 40;
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.strokePath();
    }
    g.lineStyle(1, COL.grid, 0.55);
    for (let y = 300; y < H; y += 42) g.lineBetween(0, y, W, y);

    // A lander descending in the attract, forever, toward a pad it will reach.
    const shipX = 1084 + Math.sin(this.t * 0.7) * 16;
    const shipY = 366 + Math.sin(this.t * 1.4) * 10;
    shipLander(g, shipX, shipY, Math.sin(this.t * 0.9) * 0.12, 0.55, 1.05);

    // The prompt breathes; no motion if the player asked for less.
    if (this.prompt && !G.settings.reduceMotion) {
      this.prompt.setAlpha(0.65 + Math.sin(this.t * 3) * 0.3);
    }

    this.candleField.clear();
    for (let i = 0; i < 26; i++) {
      const x = ((i * 173 + this.curveShift * 22) % (W + 40)) - 20;
      const y = 320 + ((i * 53) % 260);
      const up = i % 3 !== 0;
      candles(this.candleField, x, y, 8, 20, up, up ? COL.green : COL.red);
      this.candleField.lineStyle(1, COL.dimmer, 0.15);
    }
  }
}
