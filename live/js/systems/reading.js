/**
 * reading.js — in-canvas reading surfaces.
 *
 * A Phaser canvas cannot use a browser scrollbar. These panels provide the
 * same contract in the game's own language: a clipped viewport, a visible
 * track and thumb, wheel / keyboard / drag scrolling, and a horizontal bar
 * only when the content is actually wider than the page.
 *
 * The splash deck uses the panel for its manual pages; the help scene and the
 * Ledger use it for long reference text. The panel never guesses sizes: the
 * owner calls measure() after building content, and the bar appears only when
 * the measured content exceeds the viewport.
 */
import { COL, textStyle, clamp } from '../core/theme.js';
import { bindKeys } from '../core/input.js';

const TRACK = 9;
const MIN_THUMB = 34;

export class ReadingPanel {
  constructor(scene, opts = {}) {
    this.scene = scene;
    this.x = opts.x ?? 44;
    this.y = opts.y ?? 124;
    this.w = opts.w ?? 1192;
    this.h = opts.h ?? 500;
    this.pad = opts.pad ?? 14;
    this.color = opts.color || COL.teal;
    this.scrollY = 0;
    this.scrollX = 0;
    this.contentW = 0;
    this.contentH = 0;
    this.alive = true;
    this.dragging = null;

    this.viewport = scene.add.container(0, 0);
    this.content = scene.add.container(0, 0);
    this.viewport.add(this.content);

    // Phaser 4's WebGL renderer does not support the old setMask() path:
    // geometry masks are Canvas-only. The v4 contract is a mask filter. The
    // external context uses screen space, which is what this clipped page
    // needs (the content itself scrolls underneath it).
    this.maskG = scene.make.graphics({ add: false });
    this.maskG.fillStyle(0xffffff, 1);
    this.maskG.fillRect(this.left, this.top, this.viewW, this.viewH);
    this.viewport.enableFilters();
    this.mask = this.viewport.filters.external.addMask(this.maskG);

    this.chrome = scene.add.graphics().setDepth(opts.depth ?? 80);
    this.zone = scene.add.zone(this.x, this.y, this.w, this.h).setOrigin(0).setDepth((opts.depth ?? 80) + 1);
    this.vZone = scene.add.zone(this.left + this.viewW, this.y + this.pad, TRACK + 8, this.viewH)
      .setOrigin(0).setDepth((opts.depth ?? 80) + 2).setInteractive({ useHandCursor: true });
    this.hZone = scene.add.zone(this.left, this.top + this.viewH, this.viewW, TRACK + 8)
      .setOrigin(0).setDepth((opts.depth ?? 80) + 2).setInteractive({ useHandCursor: true });

    this.onWheel = (pointer, over, dx, dy) => {
      if (!this.alive) return;
      const p = pointer || scene.input.activePointer;
      if (p.x < this.left || p.x > this.left + this.viewW || p.y < this.top || p.y > this.top + this.viewH) return;
      if (Math.abs(dx) > Math.abs(dy) || (p.event && p.event.shiftKey)) this.scrollBy(dx, 0);
      else this.scrollBy(0, dy);
    };
    this.onPointerMove = (p) => {
      if (!this.alive || !this.dragging) return;
      if (this.dragging === 'v') {
        const f = clamp((p.y - this.vTrackY - this.vThumbH / 2) / Math.max(1, this.vTrackH - this.vThumbH), 0, 1);
        this.scrollTo(this.scrollX, f * this.maxY);
      } else {
        const f = clamp((p.x - this.hTrackX - this.hThumbW / 2) / Math.max(1, this.hTrackW - this.hThumbW), 0, 1);
        this.scrollTo(f * this.maxX, this.scrollY);
      }
    };
    this.onPointerUp = () => { this.dragging = null; };

    scene.input.on('wheel', this.onWheel);
    scene.input.on('pointermove', this.onPointerMove);
    scene.input.on('pointerup', this.onPointerUp);
    this.vZone.on('pointerdown', (p) => {
      this.dragging = 'v';
      this.onPointerMove(p);
    });
    this.hZone.on('pointerdown', (p) => {
      this.dragging = 'h';
      this.onPointerMove(p);
    });
    this.keys = bindKeys(scene, {
      ArrowUp: () => this.scrollBy(0, -48),
      ArrowDown: () => this.scrollBy(0, 48),
      PageUp: () => this.scrollBy(0, -this.viewH * 0.82),
      PageDown: () => this.scrollBy(0, this.viewH * 0.82),
      Home: () => this.scrollTo(0, 0),
      End: () => this.scrollTo(this.maxX, this.maxY),
    });
    this.layout();
  }

  get left() { return this.x + this.pad; }
  get top() { return this.y + this.pad; }
  // Reserve only the thin border, not a second vertical track: the vertical
  // bar is drawn in the margin outside the text column. Reserving TRACK here
  // made every full-width page 10px "too wide" and popped a horizontal bar
  // over the last row of text.
  get viewW() { return this.w - this.pad * 2 - 2; }
  get viewH() { return this.h - this.pad * 2 - TRACK - 3; }
  get maxY() { return Math.max(0, this.contentH - this.viewH); }
  get maxX() { return Math.max(0, this.contentW - this.viewW); }

  /** Builders add text and graphics with this scene's normal coordinates. */
  add(obj) { this.content.add(obj); return obj; }

  measure() {
    const b = this.content.getBounds();
    if (b && Number.isFinite(b.right)) {
      this.contentH = Math.max(0, b.bottom - this.top + 18);
      // Right-edge text may sit flush with the column; +18 here manufactured a
      // horizontal overflow on pages whose content already fitted.
      this.contentW = Math.max(0, b.right - this.left);
    }
    this.scrollY = clamp(this.scrollY, 0, this.maxY);
    this.scrollX = clamp(this.scrollX, 0, this.maxX);
    return this;
  }

  scrollBy(dx, dy) {
    this.scrollTo(this.scrollX + dx, this.scrollY + dy);
  }

  scrollTo(x, y) {
    this.scrollX = clamp(x, 0, this.maxX);
    this.scrollY = clamp(y, 0, this.maxY);
    this.content.setPosition(-this.scrollX, -this.scrollY);
    this.drawChrome();
  }

  layout() {
    this.content.setPosition(-this.scrollX, -this.scrollY);
    this.drawChrome();
  }

  drawChrome() {
    const g = this.chrome;
    if (!g || !g.active) return;
    g.clear();
    g.lineStyle(1, this.color, 0.18);
    g.strokeRect(this.left - 1, this.top - 1, this.viewW + 2, this.viewH + 2);

    // Vertical bar.
    this.vTrackX = this.left + this.viewW + 4;
    this.vTrackY = this.top;
    this.vTrackH = this.viewH;
    this.vThumbH = 0;
    if (this.maxY > 0.5) {
      this.vThumbH = Math.max(MIN_THUMB, this.viewH * (this.viewH / Math.max(1, this.contentH)));
      const ty = this.vTrackY + (this.scrollY / this.maxY) * (this.vTrackH - this.vThumbH);
      g.fillStyle(COL.grid, 0.55); g.fillRect(this.vTrackX, this.vTrackY, 4, this.vTrackH);
      g.fillStyle(this.color, 0.75); g.fillRect(this.vTrackX - 1, ty, 6, this.vThumbH);
      g.lineStyle(1, this.color, 0.45); g.strokeRect(this.vTrackX - 1.5, ty - 0.5, 7, this.vThumbH + 1);
      this.vZone.setVisible(true).setPosition(this.vTrackX - 3, this.vTrackY).setSize(TRACK + 6, this.vTrackH);
      this.vZone.input.hitArea.setTo(0, 0, TRACK + 6, this.vTrackH);
    } else {
      this.vZone.setVisible(false);
    }

    // Horizontal bar, only when the content is genuinely wider than the page.
    this.hTrackX = this.left;
    this.hTrackY = this.top + this.viewH + 4;
    this.hTrackW = this.viewW;
    this.hThumbW = 0;
    if (this.maxX > 0.5) {
      this.hThumbW = Math.max(MIN_THUMB, this.viewW * (this.viewW / Math.max(1, this.contentW)));
      const tx = this.hTrackX + (this.scrollX / this.maxX) * (this.hTrackW - this.hThumbW);
      g.fillStyle(COL.grid, 0.55); g.fillRect(this.hTrackX, this.hTrackY, this.hTrackW, 4);
      g.fillStyle(this.color, 0.75); g.fillRect(tx, this.hTrackY - 1, this.hThumbW, 6);
      this.hZone.setVisible(true).setPosition(this.hTrackX, this.hTrackY - 3).setSize(this.hTrackW, TRACK + 6);
      this.hZone.input.hitArea.setTo(0, 0, this.hTrackW, TRACK + 6);
    } else {
      this.hZone.setVisible(false);
    }

    // A quiet marker in the corner: the reader always knows whether there is
    // more page, even before touching the wheel.
    if (this.maxY > 0.5) {
      const label = this.scene.add.text(this.vTrackX - 5, this.top - 14,
        this.scrollY < this.maxY - 1 ? '▼ SCROLL' : '▲ TOP', textStyle(8, this.color, { mono: true }))
        .setOrigin(1, 0).setDepth((this.chrome.depth || 80) + 3);
      if (this.scrollTag) this.scrollTag.destroy();
      this.scrollTag = label;
    } else if (this.scrollTag) {
      this.scrollTag.destroy();
      this.scrollTag = null;
    }
  }

  destroy() {
    if (!this.alive) return;
    this.alive = false;
    const scene = this.scene;
    try { scene.input.off('wheel', this.onWheel); } catch { /* scene closing */ }
    try { scene.input.off('pointermove', this.onPointerMove); } catch { /* scene closing */ }
    try { scene.input.off('pointerup', this.onPointerUp); } catch { /* scene closing */ }
    try { this.keys && this.keys(); } catch { /* already removed */ }
    if (this.scrollTag) { this.scrollTag.destroy(); this.scrollTag = null; }
    if (this.chrome) this.chrome.destroy();
    if (this.zone) this.zone.destroy();
    if (this.vZone) this.vZone.destroy();
    if (this.hZone) this.hZone.destroy();
    if (this.viewport) this.viewport.destroy(true);
    if (this.maskG) this.maskG.destroy();
    this.mask = null;
    this.maskFilter = null;
  }
}

/**
 * A vertical flow inside a ReadingPanel. Coordinates are absolute canvas
 * coordinates; the panel's scroll offset moves the finished text, so callers
 * can lay out naturally and never think about the mask.
 */
export class Flow {
  constructor(scene, panel, opts = {}) {
    this.scene = scene;
    this.panel = panel;
    this.x = opts.x ?? panel.left + 8;
    this.y = opts.y ?? panel.top + 8;
    this.w = opts.w ?? panel.viewW - 16;
    this.color = opts.color || COL.dim;
    this.gap = opts.gap ?? 10;
  }

  add(obj) { this.panel.content.add(obj); return obj; }

  space(n = 12) { this.y += n; return this; }

  h(text, opts = {}) {
    const t = this.add(this.scene.add.text(this.x, this.y, text, textStyle(opts.size || 16, opts.color || COL.amber, { mono: true, bold: true })));
    this.y += t.height + (opts.gap ?? 8);
    return t;
  }

  p(text, opts = {}) {
    const t = this.add(this.scene.add.text(this.x, this.y, text, textStyle(opts.size || 13, opts.color || this.color, {
      mono: true,
      wrap: opts.w || this.w,
      lineSpacing: opts.lineSpacing ?? 4,
    })));
    this.y += t.height + (opts.gap ?? this.gap);
    return t;
  }

  bullet(text, opts = {}) {
    const color = opts.color || COL.teal;
    const dot = this.add(this.scene.add.graphics());
    dot.fillStyle(color, 0.95);
    dot.fillRect(this.x, this.y + 7, 5, 5);
    const t = this.add(this.scene.add.text(this.x + 18, this.y, text, textStyle(opts.size || 13, opts.color || COL.paper, {
      mono: true,
      wrap: opts.w || (this.w - 18),
      lineSpacing: opts.lineSpacing ?? 3,
    })));
    this.y += t.height + (opts.gap ?? 7);
    return t;
  }

  rule(alpha = 0.4) {
    const g = this.add(this.scene.add.graphics());
    g.lineStyle(1, this.color, alpha);
    g.lineBetween(this.x, this.y, this.x + this.w, this.y);
    this.y += 14;
  }

  keyRow(key, title, body, opts = {}) {
    const color = opts.color || COL.teal;
    const boxW = opts.boxW || 118;
    const g = this.add(this.scene.add.graphics());
    g.fillStyle(0x0b151a, 0.95);
    g.fillRect(this.x, this.y, boxW, 34);
    g.lineStyle(1, color, 0.55);
    g.strokeRect(this.x + 0.5, this.y + 0.5, boxW - 1, 33);
    g.lineStyle(2, color, 0.8);
    g.lineBetween(this.x, this.y, this.x + 18, this.y);
    this.add(this.scene.add.text(this.x + boxW / 2, this.y + 17, key, textStyle(12, color, { mono: true, bold: true })).setOrigin(0.5));
    const tx = this.x + boxW + 16;
    const tw = this.w - boxW - 16;
    const head = this.add(this.scene.add.text(tx, this.y - 1, title, textStyle(13, COL.paper, { mono: true, bold: true })));
    const desc = this.add(this.scene.add.text(tx, this.y + 17, body, textStyle(11, this.color, {
      mono: true, wrap: tw, lineSpacing: 2,
    })));
    const h = Math.max(34, 17 + desc.height);
    this.y += h + (opts.gap ?? 9);
    return { head, desc };
  }

  /** A labelled two-column row, used by the tutorial and the reference. */
  row(left, right, opts = {}) {
    const c1 = opts.leftW || 280;
    const a = this.add(this.scene.add.text(this.x, this.y, left, textStyle(opts.size || 12, opts.leftColor || COL.amber, {
      mono: true, bold: true, wrap: c1 - 18, lineSpacing: 2,
    })));
    const b = this.add(this.scene.add.text(this.x + c1, this.y, right, textStyle(opts.size || 12, opts.rightColor || COL.paper, {
      mono: true, wrap: this.w - c1, lineSpacing: 2,
    })));
    this.y += Math.max(a.height, b.height) + (opts.gap ?? 8);
    return { a, b };
  }
}

export function panelHint(panel) {
  return panel.maxY > 0.5
    ? 'WHEEL / ↑↓ / PGUP / PGDN / DRAG THE BAR · HOME / END'
    : 'THE WHOLE PAGE IS VISIBLE';
}
