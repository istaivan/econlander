/**
 * longtape.js — the in-game version of the 1500–2050 equity poster.
 *
 * The curve is not a hand-sketched decoration. It is extracted from the
 * original Kieron Nutbrown vector PDF (479 printed high-low bars), sampled
 * annually, and paired with a modern Shiller/Yale real-price overlay. The
 * scene names its sources and its caveats (price-only, nominal, survivor
 * bias) instead of presenting the line as a forecast.
 */
import { G, SCENES, openExternal } from '../core/game.js';
import { W, H, COL, textStyle, frame, button } from '../core/theme.js';
import { bindKeys } from '../core/input.js';
import { LONG_TAPE as D } from '../data/longtape.js';

const X0 = 64, X1 = 846, Y0 = 152, Y1 = 592;
const YEAR0 = 1500, YEAR1 = 2050;
const LOG_MIN = Math.log10(0.012);
const LOG_MAX = Math.log10(2194);
const KEY_YEARS = new Set([1509, 1602, 1618, 1720, 1768, 1800, 1837, 1857, 1881, 1929, 1949, 1968, 1987, 2000, 2009, 2016]);

const xAt = (year) => X0 + ((year - YEAR0) / (YEAR1 - YEAR0)) * (X1 - X0);
const yAt = (level) => Y1 - level * (Y1 - Y0);
const valueAt = (level) => Math.pow(10, LOG_MIN + level * (LOG_MAX - LOG_MIN));

export class LongTapeScene extends Phaser.Scene {
  constructor() { super('LongTape'); }

  create() {
    this.focus = 0;
    this.focusYear = 1720;
    this.bg = this.add.graphics();
    this.bg.fillStyle(0x05070a, 1); this.bg.fillRect(0, 0, W, H);
    this.bg.lineStyle(1, COL.grid2, 0.55);
    for (let x = 0; x < W; x += 64) this.bg.lineBetween(x, 0, x, H);
    for (let y = 0; y < H; y += 64) this.bg.lineBetween(0, y, W, y);
    frame(this.bg, 28, 20, W - 56, H - 40, COL.teal, 0.3, 16);

    this.add.text(56, 38, 'THE LONG TAPE', textStyle(28, COL.paper, { mono: true, bold: true }));
    this.add.text(56, 76, 'A COMPOSITE EQUITY INDEX · 1509 → 2016 · THE THIN CURVE, NO FORECAST ARROWS', textStyle(9, COL.teal, { mono: true }));
    this.add.text(56, 94, 'POSTER CURVE TO 1920 · SHILLER REAL PRICE 1921–2016 · THICK ARROWS EXCLUDED', textStyle(8, COL.dimmer, { mono: true }));

    this.chart = this.add.graphics();
    this.chartText = this.add.container(0, 0);
    this.drawChart();

    // The guide is separate so moving through the printed marks does not
    // rebuild the chart.
    this.guide = this.add.graphics();
    this.focusLabel = this.add.text(56, 618, '', textStyle(9, COL.amber, { mono: true }));
    this.drawGuide();

    this.drawSources();
    this.add.text(880, H - 48, 'X / Z CYCLE MARKS · T / ESC TITLE · SPACE PLAY', textStyle(8.5, COL.dimmer, { mono: true }));

    bindKeys(this, {
      Escape: () => this.scene.start(SCENES.title),
      KeyT: () => this.scene.start(SCENES.title),
      Space: () => this.scene.start(SCENES.hangar),
      KeyX: () => this.move(1),
      KeyZ: () => this.move(-1),
      ArrowRight: () => this.move(1),
      ArrowLeft: () => this.move(-1),
    });
    this.cameras.main.fadeIn(220, 5, 7, 10);
  }

  drawChart() {
    const g = this.chart;
    g.clear();
    g.fillStyle(0x081016, 0.82); g.fillRect(X0 - 12, Y0 - 12, X1 - X0 + 24, Y1 - Y0 + 24);
    frame(g, X0 - 12, Y0 - 12, X1 - X0 + 24, Y1 - Y0 + 24, COL.teal, 0.35, 8);

    // Year grid.
    for (let year = 1500; year <= 2050; year += 50) {
      const x = xAt(year);
      g.lineStyle(1, COL.grid, year === 1500 || year === 2000 ? 0.55 : 0.22);
      g.lineBetween(x, Y0, x, Y1);
      this.chartText.add(this.add.text(x, Y1 + 10, String(year), textStyle(7.5, COL.dim, { mono: true })).setOrigin(0.5, 0));
    }
    // Log-value grid: the labels are the printed index, not a second axis.
    [0.02, 0.25, 0.5, 0.75, 0.98].forEach((level) => {
      const y = yAt(level);
      g.lineStyle(1, COL.grid, 0.22); g.lineBetween(X0, y, X1, y);
      const v = valueAt(level);
      this.chartText.add(this.add.text(X0 - 18, y - 5, v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v >= 1 ? v.toFixed(0) : v.toFixed(2), textStyle(7, COL.dimmer, { mono: true })).setOrigin(1, 0));
    });

    // Composite area and curve.
    g.fillStyle(0x0d2a2c, 0.55);
    g.beginPath();
    g.moveTo(xAt(D.years[0]), Y1);
    for (let i = 0; i < D.years.length; i++) g.lineTo(xAt(D.years[i]), yAt(D.levels[i]));
    g.lineTo(xAt(D.years[D.years.length - 1]), Y1);
    g.closePath(); g.fillPath();
    g.lineStyle(1.6, COL.amber, 0.92);
    g.beginPath();
    for (let i = 0; i < D.years.length; i++) {
      const x = xAt(D.years[i]), y = yAt(D.levels[i]);
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.strokePath();

    // Modern S&P real price, normalized to its own first year. It is a
    // comparison series, not a continuation of the composite.
    const logs = D.modern.values.map((v) => Math.log10(v));
    const lo = Math.min(...logs), hi = Math.max(...logs);
    // A continuous faint line plus a darker dash every fourth segment. The
    // annual x step is under two pixels, so a naive alternating stroke reads
    // as isolated vertical bars rather than a series.
    g.lineStyle(1.1, COL.violet, 0.32);
    for (let i = 1; i < D.modern.years.length; i++) {
      const a = (logs[i - 1] - lo) / (hi - lo);
      const b = (logs[i] - lo) / (hi - lo);
      g.lineBetween(xAt(D.modern.years[i - 1]), yAt(a), xAt(D.modern.years[i]), yAt(b));
    }
    g.lineStyle(1.35, COL.violet, 0.9);
    for (let i = 1; i < D.modern.years.length; i += 4) {
      const a = (logs[i - 1] - lo) / (hi - lo);
      const b = (logs[i] - lo) / (hi - lo);
      g.lineBetween(xAt(D.modern.years[i - 1]), yAt(a), xAt(D.modern.years[i]), yAt(b));
    }

    // Printed marks. Only the annotated years, because the source is a
    // poster, not a tick feed.
    for (const a of D.annotations) {
      if (!KEY_YEARS.has(a.year)) continue;
      const i = D.years.indexOf(a.year);
      if (i < 0) continue;
      const x = xAt(a.year), y = yAt(D.levels[i]);
      g.fillStyle(COL.amber, 0.95); g.fillCircle(x, y, 2.4);
      g.lineStyle(1, COL.amber, 0.35); g.lineBetween(x, y, x, y - 9);
      const left = x > X1 - 90;
      this.chartText.add(this.add.text(x + (left ? -4 : 4), y - 22, a.label, textStyle(6.2, COL.dim, { mono: true })).setOrigin(left ? 1 : 0, 0));
    }

    // Legend.
    g.lineStyle(2, COL.amber, 0.9); g.lineBetween(76, 128, 112, 128);
    this.chartText.add(this.add.text(120, 121, 'COMPOSITE · LOG PRICE', textStyle(7.5, COL.amber, { mono: true })));
    g.lineStyle(2, COL.violet, 0.85); g.lineBetween(316, 128, 352, 128);
    this.chartText.add(this.add.text(360, 121, 'S&P REAL PRICE · 1871 = 1', textStyle(7.5, COL.violet, { mono: true })));
    this.chartText.add(this.add.text(X1 - 4, Y0 - 26, `${D.extraction.vectorBars} PRINTED BARS · ${D.years.length} ANNUAL SAMPLES`, textStyle(6.5, COL.dimmer, { mono: true })).setOrigin(1, 0));
  }

  /** The right column is a flowing note, not four fixed y anchors. At v0.71's
   *  readable scale a fixed 7.6 px anchor stack would overlap as soon as a
   *  source title wrapped, so each block pushes the next one down. */
  drawSources() {
    const x = 880, wrap = 330;
    let y = 142;
    const add = (text, size, color, opts = {}) => {
      const t = this.add.text(x, y, text, textStyle(size, color, { mono: true, wrap, lineSpacing: opts.lineSpacing ?? 2 }));
      y += t.height + (opts.gap ?? 8);
      return t;
    };
    add('THE SOURCE, AND THE BETTER ONES', 9.5, COL.teal, { gap: 6 });
    add('The poster is Kieron Nutbrown’s 2016 composite: Genoa 1509–1601, Holland 1602–1692, Great Britain 1693–1788, the United States 1789–2016. It is nominal, price-only, and excludes dividends; long indices also survive because failed companies drop out.', 8.6, COL.dim, { gap: 14 });
    add('BETTER / DEEPER VERSIONS', 9, COL.amber, { gap: 5 });
    const titles = [
      ['Kieron Nutbrown · 2016', 'PRIMARY VECTOR CHART'],
      ['Shiller / Yale S&P 500', 'MODERN REAL-PRICE OVERLAY'],
      ['Jordà et al. · Rate of Return on Everything', 'BETTER LONG-RUN DATASET'],
      ['Dimson, Marsh & Staunton · Yearbook', '35-MARKET LONG-RUN RETURNS'],
    ];
    titles.forEach(([title, role], i) => {
      const label = add(title, 9, COL.paper, { gap: 2 });
      const s = D.sources[i];
      label.setInteractive({ useHandCursor: true });
      label.on('pointerup', () => openExternal(s.url));
      add(role, 7.6, COL.dimmer, { gap: 8 });
    });
    add('THE COMPOSITE USES THE POSTER’S THIN CURVE TO 1920 AND SHILLER AFTER; ITS THICK FORECAST ARROWS ARE EXCLUDED. THE VIOLET LINE IS A COMPARISON, NOT A MECHANIC.', 8, COL.dimmer, { gap: 8 });
    add(`THE VECTOR PDF IS THE PRIMARY SOURCE; THE RASTER POSTER IS THE VISUAL CHECK. EXTRACTED ${D.extraction.raster}`, 7.4, COL.dimmer, { gap: 0 });
  }

  drawGuide() {
    this.guide.clear();
    const year = this.focusYear;
    const i = D.years.indexOf(year);
    if (i < 0) return;
    const x = xAt(year), y = yAt(D.levels[i]);
    this.guide.lineStyle(1, COL.paper, 0.42); this.guide.lineBetween(x, Y0, x, Y1);
    this.guide.fillStyle(COL.paper, 0.9); this.guide.fillCircle(x, y, 4);
    const a = D.annotations.find((q) => q.year === year);
    const value = a ? a.value : valueAt(D.levels[i]);
    this.focusLabel.setText(`${year} · ${a ? a.label : 'PRINTED HIGH-LOW BAR'} · INDEX ${value >= 1000 ? value.toLocaleString('en-US') : value}`);
  }

  move(dir) {
    const marks = D.annotations.filter((a) => KEY_YEARS.has(a.year));
    const current = marks.findIndex((a) => a.year === this.focusYear);
    const next = (current + dir + marks.length) % marks.length;
    this.focusYear = marks[next].year;
    G.audio.play('ui');
    this.drawGuide();
  }
}
