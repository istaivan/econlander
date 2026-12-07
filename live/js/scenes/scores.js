/**
 * Scores — the high-score list and the initials flow.
 *
 * The board has its own cue (MUSIC_ROLES.highScore), as the house convention
 * requires. Entry works by keyboard (letters, arrows, Enter) and by touch
 * (chevrons and a stamp button). A Journey can be resumed from here without
 * losing the run that just ended.
 */
import { G, SCENES } from '../core/game.js';
import { W, H, COL, textStyle, frame, button, dashed, monogram } from '../core/theme.js';
import { insertScore, qualifies, writeSave, journeyAgeText, SCORE_LIMIT } from '../core/state.js';
import { campaignLength, CAMPAIGN_LENGTH } from '../data/campaign.js';
import { karmaState, SCHOOLS } from '../data/doctrine.js';
import { bindKeys } from '../core/input.js';
import { MusicHUD } from '../systems/musicdisplay.js';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export class ScoresScene extends Phaser.Scene {
  constructor() { super(SCENES.scores); }

  init(data) {
    this.data_ = data || {};
    this.entry = this.data_.entry || null;
    this.run = this.data_.run || G.run;
    // A victory keeps its banner after the initials are stamped, so the table
    // still reads as the end of the voyage and not as a mid-run score.
    this.victory = !!this.data_.victory || this.entry?.kind === 'victory';
    this.mode = this.entry && !this.data_.tableOnly ? 'enter' : 'table';
    this.slots = ['A', 'A', 'A'];
    this.cursor = 0;
    this.submitted = false;
    this.page = Math.max(0, this.data_.page || 0);
  }

  create() {
    if (G.settings.music) G.audio.playRole('highScore');
    this.bg = this.add.graphics();
    this.bg.fillStyle(0x05070a, 1); this.bg.fillRect(0, 0, W, H);
    this.bg.lineStyle(1, COL.grid2, 0.8);
    for (let y = 0; y < H; y += 40) this.bg.lineBetween(0, y, W, y);
    frame(this.bg, 34, 26, W - 68, H - 52, COL.teal, 0.28, 16);
    this.add.text(58, 44, this.victory ? 'THE VOYAGE IS COMPLETE · THE LEDGER TAKES IT FROM HERE' : "THE TAPE'S HONOUR ROLL",
      textStyle(9, this.victory ? COL.green : COL.dim, { mono: true }));

    if (this.mode === 'enter') this.drawEntry();
    else this.drawTable();

    this.musicHud = new MusicHUD(this, { compact: true, x: W - 580, y: 26, w: 540, h: 84 });
    bindKeys(this, {
      Escape: () => this.scene.start(SCENES.title),
      KeyK: () => this.resumeJourney(),
      KeyX: () => { if (this.mode === 'table') this.scene.start(SCENES.hangar); },
      Enter: () => { if (this.mode === 'enter') this.submit(); },
    });
    if (this.mode === 'enter') this.bindEntryKeys();
    if (this.mode === 'table') bindKeys(this, {
      ArrowLeft: () => this.goPage(-1),
      ArrowRight: () => this.goPage(1),
    });
    this.cameras.main.fadeIn(240, 5, 7, 10);
  }

  // ── Entry ───────────────────────────────────────────────────────────────
  drawEntry() {
    this.add.text(58, 66, this.victory ? 'STAMP THE VOYAGE' : 'SUBMIT TO THE BOARD',
      textStyle(28, this.victory ? COL.green : COL.paper, { mono: true, bold: true }));
    this.add.text(58, 104, this.victory
      ? 'The whole deck cleared. Three characters is all the voyage wants back.'
      : 'Three characters. This is the only unearned income in the game.',
    textStyle(10, COL.dim, { mono: true }));

    const run = this.run || {};
    const card = this.add.graphics();
    card.fillStyle(0x081016, 0.95); card.fillRect(58, 140, 520, 260);
    frame(card, 58, 140, 520, 260, COL.amber, 0.4, 12);
    this.add.text(80, 158, `SCORE ${String(Math.round(run.score || this.entry.score || 0)).padStart(7, '0')}`, textStyle(26, COL.amber, { mono: true, bold: true }));
    this.add.text(80, 196, `LEGS CLEARED ${run.cleared?.length || this.entry.stages || 0} / ${this.run ? campaignLength(this.run) : CAMPAIGN_LENGTH}`, textStyle(10, COL.paper, { mono: true }));
    this.add.text(80, 216, `KILLS ${run.stats?.kills || 0} · PICKUPS ${run.stats?.pickups || 0} · LAWS ${run.stats?.laws || 0} · CURIOS ${run.stats?.curios || 0}`, textStyle(9, COL.dim, { mono: true }));
    this.add.text(80, 236, `BANK ${(run.xdr || 0).toFixed(1)} XDR · CARDS ${run.cards?.length || 0}`, textStyle(9, COL.dim, { mono: true }));
    const k = karmaState(run);
    this.add.text(80, 256, `DOCTRINE ${k.tier ? `${SCHOOLS[k.school].name} · ${'I'.repeat(k.tier)} · ${Math.round(k.conviction * 100)}%` : 'ECLECTIC'}${run.karmaThesis ? ` · THESIS ${SCHOOLS[run.karmaThesis].short}` : ''}`, textStyle(9, k.color, { mono: true }));
    if (run.npc) {
      this.add.text(80, 278, `CLIENT ${run.npc.name}: ${run.npc.won ? 'SAVED' : 'LOST'}`, textStyle(9, run.npc.won ? COL.green : COL.red, { mono: true }));
    }

    this.slotTexts = [];
    for (let i = 0; i < 3; i++) {
      const x = 840 + i * 84;
      this.add.text(x, 168, '▲', textStyle(14, COL.dim, { mono: true })).setOrigin(0.5);
      const t = this.add.text(x, 200, 'A', textStyle(54, COL.paper, { mono: true, bold: true })).setOrigin(0.5);
      this.add.text(x, 246, '▼', textStyle(14, COL.dim, { mono: true })).setOrigin(0.5);
      this.slotTexts.push(t);
      const up = this.add.zone(x - 32, 160, 64, 34).setOrigin(0.5).setInteractive({ useHandCursor: true });
      up.on('pointerup', () => { this.cursor = i; this.cycle(1); });
      const down = this.add.zone(x - 32, 238, 64, 34).setOrigin(0.5).setInteractive({ useHandCursor: true });
      down.on('pointerup', () => { this.cursor = i; this.cycle(-1); });
    }
    this.add.text(840, 132, 'INITIALS', textStyle(9, COL.dim, { mono: true }));
    this.add.text(840, 290, '↑↓ CHANGE · ←→ MOVE · ENTER STAMP', textStyle(8, COL.dim, { mono: true }));
    this.stamp = button(this, 840, 320, 240, 40, 'STAMP THE LEDGER', () => this.submit(), { size: 12, color: COL.green });
    this.refreshSlots();
  }

  refreshSlots() {
    this.slotTexts.forEach((t, i) => {
      t.setText(this.slots[i]);
      t.setColor(i === this.cursor ? COL.amber : COL.paper);
    });
  }

  cycle(dir) {
    const cur = this.slots[this.cursor];
    let idx = ALPHABET.indexOf(cur);
    idx = (idx + dir + ALPHABET.length) % ALPHABET.length;
    this.slots[this.cursor] = ALPHABET[idx];
    this.refreshSlots();
    G.audio.play('ui');
  }

  bindEntryKeys() {
    // The game's own window listener, not Phaser's keyboard plugin, so the
    // initials field behaves the same as every other key in the game.
    const handler = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || this.mode !== 'enter') return;
      if (e.code === 'ArrowUp') { this.cycle(1); return; }
      if (e.code === 'ArrowDown') { this.cycle(-1); return; }
      if (e.code === 'ArrowLeft') { this.cursor = (this.cursor + 2) % 3; this.refreshSlots(); return; }
      if (e.code === 'ArrowRight') { this.cursor = (this.cursor + 1) % 3; this.refreshSlots(); return; }
      if (e.code === 'Backspace') { this.slots[this.cursor] = 'A'; this.refreshSlots(); return; }
      if (/^Key[A-Z]$/.test(e.code)) {
        this.slots[this.cursor] = e.code.slice(3);
        this.cursor = Math.min(2, this.cursor + 1);
        this.refreshSlots();
        G.audio.play('ui');
      }
    };
    window.addEventListener('keydown', handler);
    this.events.once('shutdown', () => window.removeEventListener('keydown', handler));
  }

  submit() {
    if (this.submitted) return;
    this.submitted = true;
    const initials = this.slots.join('');
    const score = Math.round(this.entry?.score ?? this.run?.score ?? 0);
    const entry = {
      initials,
      score,
      stages: this.run?.cleared?.length ?? this.entry?.stages ?? 0,
      date: new Date().toISOString().slice(0, 10),
      kind: this.entry?.kind || 'run',
    };
    G.save.highscores = insertScore(G.save.highscores, entry);
    G.save.best = Math.max(G.save.best || 0, score);
    writeSave(G.save);
    G.audio.play('clear');
    this.mode = 'table';
    this.scene.restart({ tableOnly: true, victory: this.victory, run: this.run });
  }

  // ── Table ───────────────────────────────────────────────────────────────
  drawTable() {
    this.add.text(58, 66, this.victory ? 'THE VOYAGE, ON THE LEDGER' : 'HIGH SCORES',
      textStyle(30, this.victory ? COL.green : COL.paper, { mono: true, bold: true }));
    this.add.text(58, 106, this.victory
      ? 'THE WHOLE DECK CLEARED. EVERY ENTRY BELOW IS A RUN THAT FINISHED.'
      : 'THE SURVIVORS, BY DEFINITION. SURVIVORSHIP BIAS WITH INITIALS.',
    textStyle(9, COL.dim, { mono: true }));
    if (this.victory) {
      this.add.text(58, 124, 'THE LEDGER IS CLOSED. THE TAPE IS YOURS.', textStyle(9, COL.amber, { mono: true }));
    }
    const scores = G.save.highscores.length ? G.save.highscores : [];
    const PAGE_SIZE = 8;
    const pages = Math.max(1, Math.ceil(scores.length / PAGE_SIZE));
    this.page = Math.min(this.page, pages - 1);
    const from = this.page * PAGE_SIZE;
    const visible = scores.slice(from, from + PAGE_SIZE);
    const x = 58, y = 142, w = 700;
    const g = this.add.graphics();
    g.fillStyle(0x081016, 0.9); g.fillRect(x, y, w, 380);
    frame(g, x, y, w, 380, COL.teal, 0.35, 12);
    g.lineStyle(1, COL.dimmer, 0.5); g.lineBetween(x + 16, y + 38, x + w - 16, y + 38);
    ['#', 'INITIALS', 'SCORE', 'LEGS', 'DATE'].forEach((h, i) => {
      this.add.text(x + 22 + [0, 70, 250, 400, 500][i], y + 16, h, textStyle(9, COL.dim, { mono: true }));
    });
    this.add.text(x + w - 16, y + 16, `PAGE ${this.page + 1} / ${pages}`, textStyle(9, COL.amber, { mono: true })).setOrigin(1, 0);
    if (!scores.length) {
      this.add.text(x + 22, y + 70, 'NO ENTRIES. THE BOARD IS A BLANK LEDGER, WHICH IS AN OPPORTUNITY.', textStyle(10, COL.dimmer, { mono: true }));
    }
    visible.forEach((s, i) => {
      const rank = from + i + 1;
      const yy = y + 58 + i * 38;
      const color = rank === 1 ? COL.amber : COL.paper;
      this.add.text(x + 22, yy, String(rank).padStart(2, '0'), textStyle(11, COL.dim, { mono: true }));
      this.add.text(x + 70, yy - 4, s.initials, textStyle(18, color, { mono: true, bold: true }));
      this.add.text(x + 250, yy, String(s.score).padStart(7, '0'), textStyle(16, color, { mono: true }));
      this.add.text(x + 400, yy, `${s.stages}/${CAMPAIGN_LENGTH}`, textStyle(11, COL.dim, { mono: true }));
      this.add.text(x + 500, yy, s.date || '', textStyle(9, COL.dimmer, { mono: true }));
    });

    // Right column: the last run's report, and the Journey.
    const rx = 800;
    this.add.text(rx, 142, 'LAST RUN', textStyle(9, COL.dim, { mono: true }));
    const run = this.run;
    if (run) {
      this.add.text(rx, 162, `${Math.round(run.score)} PTS · ${run.cleared?.length || 0} LEGS`, textStyle(13, COL.amber, { mono: true }));
      this.add.text(rx, 184, `${run.stats?.kills || 0} KILLS · ${run.stats?.laws || 0} LAWS`, textStyle(9, COL.dim, { mono: true }));
      if (run.npc) this.add.text(rx, 202, `CLIENT: ${run.npc.won ? 'SAVED' : 'LOST'}`, textStyle(9, run.npc.won ? COL.green : COL.red, { mono: true }));
    }
    const j = G.save.journey;
    this.add.text(rx, 250, 'JOURNEY', textStyle(9, COL.dim, { mono: true }));
    this.add.text(rx, 268, j ? `LEG ${j.stageIndex + 1} · ${Math.round(j.score)} PTS` : 'NONE ON FILE', textStyle(11, j ? COL.green : COL.dimmer, { mono: true }));
    if (j) this.add.text(rx, 286, journeyAgeText(j), textStyle(8, COL.dim, { mono: true }));

    if (pages > 1) {
      button(this, x, y + 394, 118, 28, '◀ PREV', () => this.goPage(-1), { size: 10, color: this.page > 0 ? COL.teal : COL.dimmer });
      button(this, x + 130, y + 394, 118, 28, 'NEXT ▶', () => this.goPage(1), { size: 10, color: this.page < pages - 1 ? COL.teal : COL.dimmer });
      this.add.text(x + 270, y + 401, `PAGE ${this.page + 1} OF ${pages} · ← →`, textStyle(9, COL.dim, { mono: true }));
    }

    button(this, 58, H - 96, 240, 44, 'FLY AGAIN', () => { G.run = null; this.scene.start(SCENES.hangar); }, { size: 12, color: COL.green });
    button(this, 314, H - 96, 240, 44, j ? 'RESUME JOURNEY  K' : 'NO JOURNEY', () => this.resumeJourney(), { size: 11, color: j ? COL.amber : COL.dimmer });
    if (this.victory) {
      // The end of the flow the win screen promised: the initials are on the
      // board, so the next stop is the title, with a new voyage behind it.
      button(this, 570, H - 96, 260, 44, 'RETURN TO TITLE  ESC', () => { G.run = null; this.scene.start(SCENES.title); }, { size: 11, color: COL.green });
    } else {
      button(this, 570, H - 96, 200, 44, 'TITLE  ESC', () => this.scene.start(SCENES.title), { size: 11 });
    }
    button(this, 786, H - 96, 220, 44, 'THE LEDGER  L', () => this.scene.start(SCENES.library, { from: 'scores' }), { size: 11 });
    this.input.keyboard.on('keydown-L', () => this.scene.start(SCENES.library, { from: 'scores' }));
  }

  goPage(dir) {
    const pages = Math.max(1, Math.ceil(G.save.highscores.length / 8));
    const next = Math.max(0, Math.min(pages - 1, this.page + dir));
    if (next === this.page) return;
    G.audio.play('ui');
    this.scene.restart({ tableOnly: true, victory: this.victory, run: this.run, page: next });
  }

  resumeJourney() {
    if (!G.save.journey) return;
    this.scene.start(SCENES.play, { resume: G.save.journey });
  }
}
