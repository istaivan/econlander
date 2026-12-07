/**
 * Hangar — the exchange board between legs.
 *
 * At run start it offers three advisors (seeded), the first client, and the
 * stage brief. After a leg it shows what the last session did to the client's
 * book and sends you on. The roguelike decisions live here and in the Draft;
 * the flying never stops to read a spreadsheet.
 */
import { G, SCENES } from '../core/game.js';
import { W, H, COL, textStyle, frame, dashed, button, monogram, ticks } from '../core/theme.js';
import { stageCurrency } from '../data/markets.js';
import { buildCampaign, stageFor, campaignLength, SESSIONS_PER_ERA } from '../data/campaign.js';
import { advisorById, clientForStage } from '../data/npcs.js';
import { createRun, advisorChoices, modifiers, syncClient } from '../core/run.js';
import { MusicHUD } from '../systems/musicdisplay.js';
import { exchangeGlyph, candles } from '../systems/vectors.js';
import { bust, advisorSpec } from '../systems/portraits.js';
import { hashString } from '../core/state.js';
import { sessionBudget } from '../systems/budget.js';
import { bindKeys } from '../core/input.js';
import { INTAKE, MIDRUN_QUESTIONS, intakeScores, karmaState, SCHOOLS } from '../data/doctrine.js';

export class HangarScene extends Phaser.Scene {
  constructor() { super(SCENES.hangar); }

  init(data) {
    this.data_ = data || {};
    // A take sets G.takeSeed, so the recorded run's 104-session deck is
    // reproducible from the seed printed in RECORDER_STATE.json. Without it the
    // hangar hashes the clock and every take deals a different campaign.
    this.seed = this.data_.seed
      || (G.takeSeed ? hashString('take:' + G.takeSeed) : hashString('hangar' + Date.now()));
  }

  create() {
    this.stageBoardBuilt = false;
    this.intakeActive = false;
    const run = G.run;
    if (!run) {
      this.advisorPick = this.data_.advisor || null;
      this.choices = advisorChoices(this.seed);
      this.buildNewRun();
    } else {
      this.buildStageBoard();
      // Between legs the deck sometimes asks a question, and most of the time
      // it does not. The check is deterministic per run and cleared-leg count,
      // so a reload does not reroll the interview.
      this.maybeKarmaCheck(G.run);
    }
    bindKeys(this, {
      Enter: () => this.begin(),
      Space: () => this.begin(),
      Digit1: () => this.intakeActive && this.answerIntake(this.intake.list[this.intake.i].a),
      Digit2: () => this.intakeActive && this.answerIntake(this.intake.list[this.intake.i].b),
      KeyS: () => { if (!this.intakeActive) return; this.intake.answers = []; this.finishIntake(); },
      Escape: () => { if (!this.intakeActive) this.scene.start(SCENES.title); },
      KeyL: () => this.scene.start(SCENES.library),
      KeyX: () => this.scene.start(SCENES.splash, { index: 0, from: 'hangar' }),
    });
    this.cameras.main.fadeIn(240, 5, 7, 10);
  }

  base() {
    const bg = this.add.graphics();
    bg.fillStyle(0x05070a, 1); bg.fillRect(0, 0, W, H);
    bg.lineStyle(1, COL.grid2, 0.9);
    for (let x = 0; x < W; x += 64) bg.lineBetween(x, 0, x, H);
    for (let y = 0; y < H; y += 64) bg.lineBetween(0, y, W, y);
    frame(bg, 40, 32, W - 80, H - 64, COL.teal, 0.3, 16);
    this.add.text(64, 52, 'THE EXCHANGE BOARD', textStyle(24, COL.paper, { mono: true, bold: true }));
    this.add.text(64, 84, 'THE HANGAR · BETWEEN SESSIONS', textStyle(10, COL.dim, { mono: true }));
    // Top-right, like the pause/scores/ending HUDs. The old bottom-left box
    // overlapped the advisor screen's TITLE button at its own edge.
    this.musicHud = new MusicHUD(this, { compact: true, x: W - 580, y: 26, w: 540, h: 84 });
  }

  buildNewRun() {
    this.base();
    this.add.text(64, 126, 'CHOOSE A MEMBER OF THE SALON', textStyle(12, COL.amber, { mono: true }));
    this.add.text(64, 144, 'One advisor per run. Their idea becomes a passive. The bust is a bit-raster type, not a likeness.', textStyle(9, COL.dim, { mono: true }));

    this.choiceCards = this.choices.map((a, i) => {
      const x = 64 + i * 384, y = 176;
      const root = this.add.container(0, 0);
      const g = this.add.graphics();
      const draw = (hover) => {
        g.clear();
        g.fillStyle(hover ? 0x0e1a20 : 0x0a1218, 0.95);
        g.fillRect(x, y, 356, 260);
        frame(g, x, y, 356, 260, a.tint, hover ? 0.8 : 0.35, 12);
      };
      draw(false);
      root.add(g);
      root.add(bust(this, x + 24, y + 22, advisorSpec(a), 2.6, `hangar_${a.id}`));
      root.add(this.add.text(x + 96, y + 24, a.name, textStyle(15, COL.paper, { mono: true, bold: true })));
      root.add(this.add.text(x + 96, y + 44, `${a.years} · ${a.role}`, textStyle(9, COL.dim, { mono: true })));
      root.add(this.add.text(x + 24, y + 96, a.note, textStyle(10, COL.dim, { mono: true, wrap: 308, lineSpacing: 2 })));
      root.add(this.add.text(x + 24, y + 160, `PASSIVE: ${a.effectText}`, textStyle(9.5, a.tint, { mono: true, wrap: 308, lineSpacing: 2 })));
      const b = button(this, x + 24, y + 226, 140, 26, 'SELECT', () => {
        this.advisorPick = a.id;
        this.refreshSelect();
        G.audio.play('ui');
      }, { size: 10, color: a.tint });
      root.add(b.root);
      const zone = this.add.zone(x, y, 356, 260).setOrigin(0).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => draw(true));
      zone.on('pointerout', () => draw(false));
      zone.on('pointerup', () => { this.advisorPick = a.id; this.refreshSelect(); });
      root.add(zone);
      this.stage = this.add.container(0, 0);
      return { a, root, draw, x, y };
    });

    // First session of the deck this seed will actually deal, so the card and
    // the flight cannot disagree about where the voyage begins.
    const stage = buildCampaign(this.seed)[0];
    const x = 64, y = 460;
    const g = this.add.graphics();
    g.fillStyle(0x080e12, 0.95); g.fillRect(x, y, 1150, 140);
    frame(g, x, y, 1150, 140, COL.amber, 0.35, 12);
    exchangeGlyph(g, x + 40, y + 58, 26, COL.amber);
    this.add.text(x + 84, y + 18, `LEG 1 · ${stage.place} · ${String(stage.from).slice(0, 4)} · ${stage.modeName}`, textStyle(14, COL.amber, { mono: true, bold: true }));
    this.add.text(x + 84, y + 40, `${stage.exchange} · ${stage.instrument} · ERA ${stage.eraIndex + 1}/${stage.eraCount}`, textStyle(10, COL.dim, { mono: true }));
    this.add.text(x + 84, y + 60, stage.brief, textStyle(10, COL.paper, { mono: true, wrap: 760, lineSpacing: 3 }));
    this.add.text(x + 84, y + 104, `CLIENT: ${clientForStage(stage.baseId).name} — ${clientForStage(stage.baseId).ask}`, textStyle(9, COL.teal, { mono: true, wrap: 780, lineSpacing: 2 }));
    this.add.text(x + 1046, y + 18, 'v' + G.version, textStyle(10, COL.dim, { mono: true })).setOrigin(1, 0);

    // The advisor line sits between the cards and the leg panel. It used to be
    // inside the panel and printed straight through the leg brief.
    this.status = this.add.text(x, y - 22, '', textStyle(9, COL.amber, { mono: true, wrap: 1150 }));
    this.advisorPick = this.advisorPick || this.choices[0].id;
    this.refreshSelect();

    button(this, W - 320, H - 96, 240, 44, 'BEGIN THE VOYAGE', () => this.begin(), { size: 13, color: COL.green });
    button(this, W - 620, H - 96, 140, 44, 'LIBRARY L', () => this.scene.start(SCENES.library), { size: 11 });
    button(this, W - 790, H - 96, 150, 44, 'TITLE ESC', () => this.scene.start(SCENES.title), { size: 11 });
    // The footer's right side is the button row; the hint belongs in the space
    // the music HUD used to occupy, or it runs through LIBRARY and TITLE.
    this.add.text(64, H - 82, 'SPACE / ENTER — BEGIN', textStyle(12, COL.dim, { mono: true }));
    this.add.text(64, H - 64, 'Deaths are permanent. J saves a Journey between waves.', textStyle(9, COL.dimmer, { mono: true }));
  }

  refreshSelect() {
    if (!this.choiceCards) return;
    for (const c of this.choiceCards) c.draw(this.advisorPick === c.a.id);
    const chosen = advisorById(this.advisorPick);
    this.status.setText(`ADVISOR: ${chosen.name.toUpperCase()} · ${chosen.effectText}`);
  }

  buildNewRunState() {
    G.run = createRun(this.advisorPick, this.seed);
    syncClient(G.run);
    this.buildStageBoard();
  }

  buildStageBoard() {
    if (this.stageBoardBuilt) return;
    this.stageBoardBuilt = true;
    const run = G.run;
    const total = campaignLength(run);
    const stage = stageFor(run);
    const cur = stageCurrency(stage);
    const m = modifiers(run);
    const budget = sessionBudget(stage);
    this.base();

    const cleared = run.cleared?.length || 0;
    const finalLeg = cleared >= total - 1;
    this.add.text(64, 126, `LEG ${stage.n} OF ${total} · SESSION ${stage.session}/${SESSIONS_PER_ERA} · ERA ${stage.eraIndex + 1}/${stage.eraCount}${finalLeg ? ' · THE LAST EXCHANGE' : ''}`,
    textStyle(11, finalLeg ? COL.green : COL.amber, { mono: true }));
    this.add.text(64, 152, `${stage.place} · ${String(stage.from).slice(0, 4)}`, textStyle(30, COL.paper, { mono: true, bold: true }));
    this.add.text(64, 190, `${stage.exchange}`, textStyle(12, COL.teal, { mono: true }));
    this.add.text(64, 208, `${stage.instrument} · ${stage.locale} · ${cur.name} (${cur.symbol})`, textStyle(10, COL.dim, { mono: true }));
    this.add.text(64, 236, stage.objective, textStyle(11, COL.paper, { mono: true, wrap: 720, lineSpacing: 3 }));
    this.add.text(64, 270, stage.brief, textStyle(10, COL.dim, { mono: true, wrap: 720, lineSpacing: 3 }));
    // The session's own identity: which window of the era this is, which way
    // it moved, and what the exchange will pay for closing it.
    this.add.text(64, 304, stage.sessionBrief || '', textStyle(9, COL.amber, { mono: true }));
    this.add.text(64, 320, `BUDGET · ${budget.label}`, textStyle(8, COL.dim, { mono: true }));

    // The way out is built before the client panel and the book. A leg the
    // player cannot launch is worse than a leg with a missing forecast.
    button(this, W - 340, H - 186, 260, 48, finalLeg ? 'FLY THE LAST LEG' : `FLY LEG ${stage.n}`, () => this.begin(), { size: 14, color: COL.green });
    this.add.text(W - 340, H - 130, 'SPACE / ENTER', textStyle(8, COL.dim, { mono: true }));

    // Client panel.
    const g = this.add.graphics();
    g.fillStyle(0x081016, 0.9); g.fillRect(820, 128, 394, 222);
    frame(g, 820, 128, 394, 222, COL.teal, 0.35, 10);
    const client = run.npc || (syncClient(run), run.npc);
    monogram(this, 844, 152, client.monogram, client.tint, 54);
    this.add.text(912, 152, client.name, textStyle(15, COL.paper, { mono: true }));
    this.add.text(912, 174, clientForStage(stage.baseId).calling, textStyle(9, COL.dim, { mono: true }));
    this.add.text(844, 218, `PORTFOLIO  ${client.portfolio.toFixed(1)} XDR`, textStyle(14, COL.amber, { mono: true }));
    this.add.text(844, 240, `FLOOR      ${client.goal.toFixed(1)} XDR  ·  stake ${client.stake}`, textStyle(9, COL.dim, { mono: true }));
    const ratio = Math.min(1, client.portfolio / client.goal);
    g.lineStyle(1, COL.dimmer, 0.8); g.lineBetween(844, 262, 1188, 262);
    g.lineStyle(3, ratio >= 1 ? COL.green : COL.amber, 0.9); g.lineBetween(844, 262, 844 + 344 * ratio, 262);
    ticks(g, 844, 266, 344, 8, COL.dimmer, 3);
    this.add.text(844, 276, clientForStage(stage.baseId).ask, textStyle(9, COL.dim, { mono: true, wrap: 340, lineSpacing: 2 }));

    // Run ledger.
    const y0 = 372;
    this.add.text(64, y0, 'YOUR BOOK', textStyle(11, COL.amber, { mono: true }));
    const rows = [
      ['BANKED', `${run.xdr.toFixed(2)} XDR`],
      ['SCORE', `${Math.round(run.score)}`],
      ['CARDS', `${run.cards.length} held`],
      ['HULL / SHIELD', `${Math.round(run.hull)} / ${Math.round(m.shieldMax)}`],
      ['ADVISOR', advisorById(run.advisor).name],
      ['DOCTRINE', (() => { const k = karmaState(run); return k.tier ? `${SCHOOLS[k.school].short} ${'I'.repeat(k.tier)}` : 'ECLECTIC'; })()],
    ];
    rows.forEach(([k, v], i) => {
      this.add.text(64 + (i % 3) * 300, y0 + 24 + Math.floor(i / 3) * 34, k, textStyle(9, COL.dim, { mono: true }));
      this.add.text(64 + (i % 3) * 300, y0 + 38 + Math.floor(i / 3) * 34, v, textStyle(13, COL.paper, { mono: true }));
    });
    if (run.cards.length) {
      this.add.text(64, y0 + 112, 'HELD: ' + run.cards.map((id) => id.replace(/_/g, ' ').toUpperCase()).join(' · '), textStyle(8, COL.dim, { mono: true, wrap: 1120 }));
    }

    button(this, W - 620, H - 186, 260, 48, 'LEDGER  L', () => this.scene.start(SCENES.library), { size: 12 });
    button(this, W - 900, H - 186, 260, 48, 'SALON / SPLASH  X', () => this.scene.start(SCENES.splash, { index: 0, from: 'hangar' }), { size: 11, color: COL.amber });
    button(this, W - 1180, H - 186, 260, 48, 'ABANDON TO TITLE', () => { G.run = null; this.scene.start(SCENES.title); }, { size: 11, color: COL.red });
  }

  begin() {
    if (this.intakeActive) return;
    if (!G.run) { this.showIntake(); return; }
    G.audio.unlock();
    this.scene.start(SCENES.play, {});
  }

  // ── THE INTAKE ─────────────────────────────────────────────────────────
  /** The opening battery, in the old role-playing lineage: eight situations,
   *  two answers each. Answers seed Theory Karma, which then accumulates from
   *  the draft. No answer or card ever removes a card from the draft pool. */
  showIntake(list = INTAKE, mode = 'open') {
    this.intakeActive = true;
    this.intake = { i: 0, answers: [], list, mode };
    this.intakeRoot = this.add.container(0, 0).setDepth(60);
    const bg = this.add.graphics();
    bg.fillStyle(0x05070a, 0.985); bg.fillRect(0, 0, W, H);
    frame(bg, 40, 32, W - 80, H - 64, COL.amber, 0.4, 16);
    this.intakeRoot.add(bg);
    const mid = mode === 'mid';
    this.intakeRoot.add(this.add.text(64, 52, mid ? 'THE KARMA CHECK' : 'THE INTAKE', textStyle(26, COL.paper, { mono: true, bold: true })));
    this.intakeRoot.add(this.add.text(64, 88, mid
      ? `${list.length} QUESTION${list.length === 1 ? '' : 'S'} BETWEEN SESSIONS · NO RIGHT ANSWERS · THE LEDGER ASKS ON ITS OWN SCHEDULE`
      : 'EIGHT SITUATIONS · NO RIGHT ANSWERS · YOUR AGGREGATE BECOMES THEORY KARMA', textStyle(9, COL.dim, { mono: true })));
    this.intakeRoot.add(this.add.text(64, 104, mid
      ? 'The answer seeds the same four schools at half an early card. It can argue with the run; it cannot narrow the draft.'
      : 'The answers seed the run the way an early card would. Later picks can argue with them; nothing here narrows the draft.', textStyle(9, COL.amber, { mono: true, wrap: 1120 })));
    this.intakeBody = this.add.container(0, 0);
    this.intakeRoot.add(this.intakeBody);
    this.intakeRoot.add(this.add.text(64, H - 100, mid ? '1 / 2 ANSWER · S SKIP THIS CHECK' : '1 / 2 ANSWER · S SKIP · THE INTAKE IS THE RUN’S FIRST CARD', textStyle(9, COL.dim, { mono: true })));
    this.addIntakeSkip();
    this.renderIntake();
  }

  addIntakeSkip() {
    const b = button(this, W - 300, H - 92, 220, 34, 'SKIP · LET THE LEDGER DECIDE', () => {
      if (!this.intakeActive) return;
      this.intake.answers = [];
      this.finishIntake();
    }, { size: 9, color: COL.dim });
    this.intakeRoot.add(b.root);
  }

  renderIntake() {
    this.intakeBody.removeAll(true);
    const q = this.intake.list[this.intake.i];
    const n = this.intake.list.length;
    this.intakeBody.add(this.add.text(64, 146, `QUESTION ${this.intake.i + 1} / ${n}`, textStyle(10, COL.amber, { mono: true })));
    const bar = this.add.graphics();
    bar.lineStyle(1, COL.dimmer, 0.6); bar.lineBetween(240, 152, 1210, 152);
    bar.lineStyle(3, COL.amber, 0.85); bar.lineBetween(240, 152, 240 + (970 * this.intake.i) / n, 152);
    this.intakeBody.add(bar);
    this.intakeBody.add(this.add.text(64, 196, q.q, textStyle(19, COL.paper, { mono: true, wrap: 1080, lineSpacing: 5 })));
    const opts = [['1', q.a, 120, COL.teal], ['2', q.b, 680, COL.violet]];
    for (const [num, opt, x, color] of opts) {
      const y = 310, w = 480, h = 190;
      const g = this.add.graphics();
      g.fillStyle(0x0a1218, 0.95); g.fillRect(x, y, w, h);
      frame(g, x, y, w, h, color, 0.5, 10);
      g.fillStyle(color, 0.9); g.fillRect(x, y, 4, h);
      this.intakeBody.add(g);
      this.intakeBody.add(this.add.text(x + 24, y + 22, num, textStyle(22, color, { mono: true, bold: true })));
      this.intakeBody.add(this.add.text(x + 64, y + 24, opt.text, textStyle(13, COL.paper, { mono: true, wrap: w - 96, lineSpacing: 4 })));
      this.intakeBody.add(this.add.text(x + 24, y + h - 32, `SEEDS ${opt.school.toUpperCase()}`, textStyle(8, color, { mono: true })));
      const z = this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
      z.on('pointerup', () => this.answerIntake(opt));
      this.intakeBody.add(z);
    }
  }

  answerIntake(opt) {
    if (!this.intakeActive || this.intakeLock) return;
    this.intakeLock = true;
    this.intake.answers.push(opt.school);
    G.audio.play('ui');
    const reply = this.add.text(W / 2, 552, `“${opt.reply}”`, textStyle(12, COL.amber, { mono: true, wrap: 900, align: 'center' }))
      .setOrigin(0.5, 0).setDepth(61).setAlpha(1);
    this.intakeRoot.add(reply);
    this.time.delayedCall(650, () => {
      reply.destroy();
      this.intakeLock = false;
      this.intake.i++;
      if (this.intake.i >= this.intake.list.length) this.finishIntake();
      else this.renderIntake();
    });
  }

  finishIntake() {
    if (!this.intakeActive) return;
    const { answers, mode } = this.intake;
    this.intakeActive = false;
    this.intakeRoot.destroy(true);
    if (mode === 'mid') {
      // Half an early card each. The seed is a plain school→score map, so a
      // Journey save carries the mid-run answers with no new schema.
      if (!G.run.karmaSeed) G.run.karmaSeed = { market: 0, credit: 0, state: 0, commons: 0 };
      for (const school of answers) G.run.karmaSeed[school] = (G.run.karmaSeed[school] || 0) + 0.5;
      G.run.karmaMidDone = G.run.cleared?.length || 0;
      G.audio.play('ui');
      return;
    }
    G.run = createRun(this.advisorPick || this.choices[0].id, this.seed);
    G.run.karmaSeed = intakeScores(answers);
    G.run.karmaMidDone = 0;
    syncClient(G.run);
    G.audio.unlock();
    this.scene.start(SCENES.play, {});
  }

  /** 0–3 between-session questions, most often 0. The draw is hashed from the
   *  run seed and the number of cleared legs, so reloading the hangar cannot
   *  reroll it into a better interview. Unasked questions are preferred. */
  maybeKarmaCheck(run) {
    if (!run || this.intakeActive) return;
    const cleared = run.cleared?.length || 0;
    if (!cleared || (run.karmaMidDone ?? -1) >= cleared) return;
    // The check must survive a reload and replay identically from a Journey.
    // The Hangar's presentation seed is clock-based on a normal boot; using it
    // here made the same run roll a different interview on every visit.
    let h = hashString(`karma:${run.seed}:${cleared}`);
    const roll = ((h >>> 0) % 1000) / 1000;
    const n = roll < 0.5 ? 0 : roll < 0.82 ? 1 : roll < 0.95 ? 2 : 3;
    if (!n) { run.karmaMidDone = cleared; return; }
    const asked = new Set(run.karmaAsked || []);
    const deck = MIDRUN_QUESTIONS.filter((q) => !asked.has(q.id));
    const pick = [];
    for (let i = 0; i < n && deck.length; i++) {
      h = (h * 1664525 + 1013904223) >>> 0;
      pick.push(deck.splice(h % deck.length, 1)[0]);
    }
    if (!pick.length) { run.karmaMidDone = cleared; return; }
    run.karmaAsked = [...asked, ...pick.map((q) => q.id)];
    // Mark the check as done before the overlay opens, so closing or skipping
    // the deck cannot make the same check reappear on the next hangar visit.
    run.karmaMidDone = cleared;
    this.showIntake(pick, 'mid');
  }
}
