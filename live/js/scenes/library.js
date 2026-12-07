/**
 * The Ledger — the encyclopedia, browsable from the pause menu, the hangar,
 * the draft and the score table.
 *
 * v0.71 replaces the fixed eight-entry eye chart with a measured reading page:
 * six entries at a readable size, each block sized by its own wrapped text,
 * inside the same scroll surface as the splash. The focus page is a Flow too,
 * so a long definition can never run into the next one.
 */
import { G, SCENES } from '../core/game.js';
import { W, H, COL, textStyle, frame, button } from '../core/theme.js';
import { CONCEPTS } from '../data/concepts.js';
import { ledgerNeighbours, ledgerThread, ledgerEntry } from '../systems/ledger.js';
import { ReadingPanel, Flow } from '../systems/reading.js';
import { bindKeys } from '../core/input.js';

const PER_PAGE = 6;

export class LibraryScene extends Phaser.Scene {
  constructor() { super(SCENES.library); }

  init(data) {
    this.from = data?.from || 'title';
    this.page = data?.page || 0;
    this.focusKey = data?.focus || null;
  }

  create() {
    this.pages = Math.ceil(CONCEPTS.length / PER_PAGE);
    this.g = this.add.graphics();
    this.content = this.add.container(0, 0);
    this.panel = null;
    this.render();
    bindKeys(this, {
      Escape: () => this.exit(),
      KeyL: () => this.exit(),
      ArrowRight: () => this.turn(1),
      ArrowLeft: () => this.turn(-1),
      KeyX: () => this.turn(1),
      KeyZ: () => (this.focusKey ? (this.focusKey = null, this.render()) : this.turn(-1)),
    });
    this.events.once('shutdown', () => { if (this.panel) { this.panel.destroy(); this.panel = null; } });
    this.cameras.main.fadeIn(200, 5, 7, 10);
  }

  turn(dir) {
    this.page = (this.page + dir + this.pages) % this.pages;
    G.audio.play('ui');
    this.render();
  }

  render() {
    if (this.panel) { this.panel.destroy(); this.panel = null; }
    this.content.removeAll(true);
    const g = this.g;
    g.clear();
    g.fillStyle(0x05070a, 1); g.fillRect(0, 0, W, H);
    g.lineStyle(1, COL.grid2, 0.7);
    for (let x = 0; x < W; x += 64) g.lineBetween(x, 0, x, H);
    frame(g, 28, 20, W - 56, H - 40, COL.teal, 0.28, 14);

    this.content.add(this.add.text(56, 38, 'THE LEDGER', textStyle(27, COL.paper, { mono: true, bold: true })));
    this.content.add(this.add.text(56, 76, `PAGE ${this.page + 1} / ${this.pages} · ${CONCEPTS.length} IDEAS · X NEXT · Z BACK · ESC RETURN`, textStyle(9, COL.dim, { mono: true })));

    this.panel = new ReadingPanel(this, {
      x: 44, y: 96, w: W - 88, h: H - 96 - 92, pad: 12, color: COL.teal, depth: 10,
    });

    if (this.focusKey) this.renderFocus();
    else this.renderList();

    this.panel.measure().layout();

    // Page dots.
    const n = this.pages;
    for (let i = 0; i < n; i++) {
      g.fillStyle(i === this.page ? 0xffd27a : 0x43535d, 1);
      g.fillRect(56 + i * 14, H - 44, i === this.page ? 8 : 5, 5);
    }
    this.content.add(this.add.text(56, H - 70, 'WHEEL / ↑↓ / PGUP / PGDN · DRAG THE BAR · HOME / END', textStyle(8, COL.dimmer, { mono: true })));
    this.content.add(this.add.text(W - 56, H - 70, `v${G.version}`, textStyle(8, COL.dimmer, { mono: true })).setOrigin(1, 0));

    const back = button(this, W - 300, 38, 240, 32, 'RETURN  ESC', () => this.exit(), { size: 10 });
    this.content.add(back.root);
  }

  renderList() {
    const slice = CONCEPTS.slice(this.page * PER_PAGE, this.page * PER_PAGE + PER_PAGE);
    const x0 = this.panel.left + 10;
    const colW = 566;
    let y = this.panel.top + 16;
    for (let row = 0; row < Math.ceil(slice.length / 2); row++) {
      let rowH = 0;
      for (let col = 0; col < 2; col++) {
        const entry = slice[row * 2 + col];
        if (!entry) continue;
        const h = this.drawEntry(x0 + col * 580, y, entry);
        rowH = Math.max(rowH, h);
      }
      // A measured minimum, not a measured maximum: one long "IN PLAY" line
      // must not let the next row start inside this one. The extra 230 px row
      // is still inside the scrolling panel, so a longer entry is read, not
      // cropped.
      y += Math.max(230, rowH) + 20;
    }
  }

  drawEntry(x, y, entry) {
    const wrap = 548;
    const term = this.add.text(x, y, entry.term, textStyle(14, COL.teal, { mono: true, bold: true, wrap }))
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => { this.focusKey = entry.key; G.audio.play('ui'); this.render(); });
    this.panel.content.add(term);
    const field = this.add.text(x + wrap, y + 2, entry.field.toUpperCase(), textStyle(8, COL.dimmer, { mono: true }))
      .setOrigin(1, 0);
    this.panel.content.add(field);
    const src = this.add.text(x, y + term.height + 4, entry.src, textStyle(8.5, COL.dimmer, { mono: true, wrap }));
    this.panel.content.add(src);
    const def = this.add.text(x, y + term.height + 22, entry.def, textStyle(10.2, COL.paper, { mono: true, wrap, lineSpacing: 2.4 }));
    this.panel.content.add(def);
    const deep = this.add.text(x, y + term.height + 28 + def.height, entry.deep, textStyle(9.4, COL.dim, { mono: true, wrap, lineSpacing: 2 }));
    this.panel.content.add(deep);
    const play = this.add.text(x, y + term.height + 34 + def.height + deep.height, 'IN PLAY: ' + entry.play, textStyle(9.4, COL.amber, { mono: true, wrap, lineSpacing: 2 }));
    this.panel.content.add(play);
    return play.y + play.height - y;
  }

  renderFocus() {
    const entry = ledgerEntry(this.focusKey);
    if (!entry) { this.focusKey = null; this.render(); return; }
    const neighbours = ledgerNeighbours(entry.key);
    const thread = ledgerThread(entry.key, 6);
    const f = new Flow(this, this.panel, { x: this.panel.left + 12, y: this.panel.top + 12, w: this.panel.viewW - 30, gap: 10 });

    f.p(`${entry.field.toUpperCase()} · ${entry.src}`, { size: 9, color: COL.dimmer });
    f.h(entry.term, { size: 25, color: COL.teal });
    f.p(entry.def, { size: 13.5, color: COL.paper, lineSpacing: 4 });
    f.p(entry.deep, { size: 11.5, color: COL.dim, lineSpacing: 3 });
    f.p('IN PLAY: ' + entry.play, { size: 11.5, color: COL.amber, lineSpacing: 3 });

    f.space(6);
    f.h('SEE ALSO · derived from shared field, source and language', { size: 13, color: COL.dim });
    for (const n of neighbours) {
      const t = this.add.text(f.x, f.y, `↗ ${n.term}`, textStyle(11, n.ring ? COL.dimmer : COL.teal, { mono: true }))
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => { this.focusKey = n.key; G.audio.play('ui'); this.render(); });
      this.panel.content.add(t);
      const field = this.add.text(f.x + f.w - 10, f.y + 1, n.field.toUpperCase(), textStyle(8, COL.dimmer, { mono: true })).setOrigin(1, 0);
      this.panel.content.add(field);
      f.y += t.height + 7;
    }

    f.space(6);
    f.h('THREAD · each step is the best unvisited neighbour', { size: 13, color: COL.dim });
    // One wrapped paragraph, not a chain of absolute-width chips: the old
    // layout overflowed horizontally on long terms and needed a scrollbar for
    // a route that should simply read as a sentence.
    const chain = thread.map((key, i) => `${i ? ' → ' : ''}${ledgerEntry(key)?.term || key}`).join('');
    const t = this.add.text(f.x, f.y, chain, textStyle(10, COL.paper, { mono: true, wrap: f.w, lineSpacing: 3 }));
    this.panel.content.add(t);
    f.y += t.height + 10;

    const back = button(this, W - 570, 38, 248, 32, 'BACK TO THE LIST  Z', () => { this.focusKey = null; this.render(); }, { size: 10 });
    this.content.add(back.root);
  }

  exit() {
    if (this.focusKey) { this.focusKey = null; this.render(); return; }
    if (this.from === 'pause') {
      this.scene.stop();
      this.scene.resume(SCENES.play);
      if (G.playRef) G.playRef.resumeFromPause();
      return;
    }
    const target = { hangar: SCENES.hangar, scores: SCENES.scores, draft: SCENES.draft, title: SCENES.title }[this.from] || SCENES.title;
    this.scene.start(target);
  }
}
