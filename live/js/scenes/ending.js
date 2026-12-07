/**
 * Ending — the campaign report.
 *
 * v0.57 ended with thirteen rows, one per exchange. The 912-session deck cannot
 * be sixteen rows and should not be 912 rows of eye chart: the report
 * aggregates by era, which is also the honest unit of the fiction. Each era
 * shows how many of its fifty-seven sessions were cleared and how many of its
 * client mandates were saved; the totals are the campaign's actual win
 * condition. The hive mosaic and the sixty-four secret sigils are the two
 * stats larger than the deck: they decide which epilogue the cast gets.
 */
import { G, SCENES } from '../core/game.js';
import { W, H, COL, textStyle, frame, button } from '../core/theme.js';
import { STAGES } from '../data/markets.js';
import { CAMPAIGN_LENGTH, SESSIONS_PER_ERA } from '../data/campaign.js';
import { clientForStage } from '../data/npcs.js';
import { bindKeys } from '../core/input.js';
import { writeSave } from '../core/state.js';
import { MusicHUD } from '../systems/musicdisplay.js';
import { ReadingPanel } from '../systems/reading.js';
import { runMalbolge } from '../systems/malbolge.js';
import { MALBOLGE_SEAL } from '../data/malbolgeseal.js';

export class EndingScene extends Phaser.Scene {
  constructor() { super(SCENES.ending); }

  init(data) { this.run = data?.run || G.run; }

  create() {
    const run = this.run;
    if (!run) { this.scene.start(SCENES.title); return; }
    const deck = run.stages || [];
    const total = deck.length;
    const cleared = run.cleared?.length || 0;
    const won = cleared >= total;

    // Aggregate by era. The deck is 13 contiguous blocks, so grouping by
    // baseId keeps the historical order even though the blocks arrived in a
    // seeded order.
    const eras = STAGES.map((base, i) => {
      const sessions = deck.filter((s) => (s.baseId || s.id) === base.id);
      const done = sessions.filter((s) => run.cleared?.includes(s.id));
      const recs = done
        .map((s) => run.clientResults?.[s.id])
        .filter(Boolean);
      const saved = recs.filter((r) => r.won).length
        + done.filter((s) => !run.clientResults?.[s.id]).length;
      return {
        base, i, sessions, done: done.length, saved,
        client: clientForStage(base.id),
        reached: sessions.some((s) => run.cleared?.includes(s.id)),
      };
    });
    const saved = eras.reduce((a, e) => a + e.saved, 0);
    const mosaic = Object.values(run.hiveSeen || {}).reduce((a, r) => a + r.filter(Boolean).length, 0);
    const secrets = run.secrets?.length || 0;
    const secretPct = Math.round(100 * Math.min(1, secrets / 64));
    // The cow is not a percentage. It is the Malbolge seal: all 64 sigils, the
    // full deck, and an artifact that actually prints the Ledger's last page.
    let seal = null;
    if (won && secrets >= 64) {
      try {
        const out = runMalbolge(MALBOLGE_SEAL.source);
        seal = { ok: out === MALBOLGE_SEAL.text, out };
      } catch (err) {
        seal = { ok: false, error: err.message };
      }
    }
    const tier = seal?.ok ? 3 : secretPct >= 45 ? 2 : secretPct >= 20 ? 1 : 0;
    const cast = eras.filter((e) => e.reached).map((e) => e.client.name);
    const names = cast.length >= 3 ? cast.slice(0, 3) : ['The client', 'The clerk', 'The porter'];
    const epilogues = [
      { title: 'THE UNREAD PAGE', color: COL.dimmer, lines: [
        `${names[0]} closes the ledger without finding the cow in the clouds.`, 
        `${names[1]} keeps the branch open anyway, because a market is a promise to return.`,
        `The voyage is complete. The secrets are still in the margins.`] },
      { title: 'THE FIRST MARGIN', color: COL.amber, lines: [
        `${names[0]} finds one impossible entry and reads it twice.`,
        `${names[1]} files it under “weather.” The cow remains unbothered.`,
        `A quarter of the hidden ledger is legible; the rest is still a rumour.`] },
      { title: 'THE FULL MOSAIC', color: COL.teal, lines: [
        `${names[0]} sees the sixteen eras line up at once and stops calling them separate markets.`,
        `${names[1]} turns the pennant over; the S was a signature, not a flag.`,
        `Half the secrets are yours. The epilogue starts speaking in the characters' own voices.`] },
      { title: 'THE COW IN THE CLOUDS', color: COL.green, lines: [
        `${names[0]} looks up from the tape and sees the whole pattern: every era a chamber, every chamber a claim.`,
        `${names[1]} laughs first; ${names[2]} pretends not to. The cow looks back, unimpressed.`,
        `All sixty-four sigils. The ledger is not a record of the market; it is the market's memory of you.`] },
    ];
    const epi = epilogues[tier];

    const bg = this.add.graphics();
    bg.fillStyle(0x05070a, 1); bg.fillRect(0, 0, W, H);
    bg.lineStyle(1, COL.grid2, 0.7);
    for (let x = 0; x < W; x += 64) bg.lineBetween(x, 0, x, H);
    for (let y = 0; y < H; y += 64) bg.lineBetween(0, y, W, y);
    frame(bg, 28, 20, W - 56, H - 40, won ? COL.green : COL.teal, 0.34, 16);

    this.add.text(56, 38, won ? 'THE VOYAGE IS COMPLETE' : 'THE TAPE IS NOT OVER',
      textStyle(30, won ? COL.green : COL.paper, { mono: true, bold: true }));
    this.add.text(56, 78, won
      ? `${STAGES.length} ERAS · ${total} SESSIONS · EVERY CLIENT’S MONEY, ONE QUESTION AT A TIME`
      : `A CAMPAIGN REPORT · ${STAGES.length} ERAS · ${total} SESSIONS · ONE QUESTION`,
    textStyle(9, COL.dim, { mono: true }));

    // The win condition, in the deck's own terms.
    const band = this.add.graphics();
    band.fillStyle(won ? 0x0a1a12 : 0x081016, 0.95);
    band.fillRect(56, 104, 440, 118);
    frame(band, 56, 104, 440, 118, won ? COL.green : COL.amber, 0.45, 10);
    this.add.text(78, 118, won ? 'WIN CONDITION MET' : 'WIN CONDITION NOT MET', textStyle(9, won ? COL.green : COL.amber, { mono: true }));
    this.add.text(78, 136, `${cleared} OF ${total} SESSIONS CLEARED`, textStyle(16, COL.paper, { mono: true, bold: true }));
    this.add.text(78, 160, `${saved} OF ${total} CLIENT MANDATES SAVED`, textStyle(11, saved === total ? COL.green : COL.paper, { mono: true }));
    this.add.text(78, 182, won
      ? 'THE TAPE ENDS. THE LEDGER DOES NOT.'
      : 'THE LEDGER IS THE ONLY THING THAT DOES NOT DEPRECIATE.',
    textStyle(8, COL.dimmer, { mono: true }));
    this.add.text(78, 200, `${SESSIONS_PER_ERA} PER ERA · MOSAIC ${mosaic}/${STAGES.length * 4} · SECRETS ${secrets}/64 (${secretPct}%)`, textStyle(7, COL.dimmer, { mono: true }));

    // Score panel.
    const g = this.add.graphics();
    g.fillStyle(0x081016, 0.95); g.fillRect(56, 236, 440, 166);
    frame(g, 56, 236, 440, 166, COL.amber, 0.35, 12);
    this.add.text(78, 250, 'FINAL SCORE', textStyle(9, COL.dim, { mono: true }));
    this.add.text(78, 266, String(Math.round(run.score)).padStart(7, '0'), textStyle(40, COL.amber, { mono: true, bold: true }));
    this.add.text(78, 320, `${run.xdr.toFixed(1)} XDR BANKED · ${run.cards.length} CARDS HELD · ${run.cleared.length} SESSIONS`, textStyle(10, COL.paper, { mono: true }));
    this.add.text(78, 340, `${run.stats.kills} KILLS · ${run.stats.pickups} PICKUPS · ${run.stats.landed} TOUCHDOWNS · ${run.stats.laws} SHOCKS`, textStyle(9, COL.dim, { mono: true }));
    this.add.text(78, 360, `BEST ${String(G.save.best || 0).padStart(7, '0')}`, textStyle(9, COL.dim, { mono: true }));
    this.add.text(78, 380, '© 2026 Douglas P. Stoothoff · Original code, art & music', textStyle(7, COL.dimmer, { mono: true }));

    // The secret epilogue. Four tiers, chosen by the percentage of the 64
    // sigils the run actually found; the characters speak in their own names.
    const epiPanel = this.add.graphics();
    epiPanel.fillStyle(0x081016, 0.95); epiPanel.fillRect(56, 414, 440, 190);
    frame(epiPanel, 56, 414, 440, 190, epi.color, 0.5, 12);
    this.add.text(78, 428, `EPILOGUE · ${epi.title}`, textStyle(9, epi.color, { mono: true, bold: true }));
    this.add.text(78, 446, `${secrets}/64 SECRET SIGILS · ${secretPct}%`, textStyle(8, COL.dim, { mono: true }));
    epi.lines.forEach((line, i) => {
      this.add.text(78, 468 + i * 32, line, { ...textStyle(8.5, i === 2 ? epi.color : COL.paper, { mono: true }), wordWrap: { width: 396 } });
    });
    if (won && secrets >= 64) {
      this.add.text(78, 566,
        seal?.ok
          ? `MALBOLGE SEAL VERIFIED · ${MALBOLGE_SEAL.lines.toLocaleString('en-US')} LINES · THE OLDEST PAGE`
          : 'MALBOLGE SEAL FAILED · THE COW WILL NOT LOOK BACK',
        textStyle(7.5, seal?.ok ? COL.green : COL.red, { mono: true }));
    }

    // The eras, aggregated. Twenty-one rows do not fit at the readable scale,
    // and shrinking the type back to six-point would defeat the point of the
    // sweep. The era column is therefore a real scrolled reading surface.
    this.add.text(520, 112, 'THE PEOPLE OUTSIDE THE FIELD', textStyle(11, COL.teal, { mono: true }));
    this.add.text(520, 130, 'ERA · SESSIONS CLEARED · MANDATES SAVED', textStyle(8, COL.dimmer, { mono: true }));
    const eraPanel = new ReadingPanel(this, {
      x: 504, y: 148, w: 744, h: H - 148 - 116, pad: 8, color: COL.teal, depth: 5,
    });
    let y = 158;
    eras.forEach((e, i) => {
      const color = !e.reached ? COL.dimmer : e.done === SESSIONS_PER_ERA ? COL.green : COL.amber;
      const label = !e.reached ? 'NOT REACHED' : `${e.done}/${SESSIONS_PER_ERA} · ${e.saved}/${SESSIONS_PER_ERA}`;
      eraPanel.content.add(this.add.text(520, y, `${String(i + 1).padStart(2, '0')} ${e.base.place}`, textStyle(9, e.reached ? COL.paper : COL.dimmer, { mono: true })));
      eraPanel.content.add(this.add.text(716, y, String(e.base.from).slice(0, 4), textStyle(8, COL.dim, { mono: true })));
      eraPanel.content.add(this.add.text(772, y, e.client.name, textStyle(8, COL.dim, { mono: true })));
      eraPanel.content.add(this.add.text(1040, y, label, textStyle(8, color, { mono: true })));
      y += 27;
    });
    eraPanel.content.add(this.add.text(520, y + 8, `${saved} OF ${total} MANDATES SAVED. THE SCORE IS YOURS; THE OUTCOME IS THEIRS.`, textStyle(9, COL.amber, { mono: true })));
    if (won) {
      eraPanel.content.add(this.add.text(520, y + 36,
        `FOUR CENTURIES, ${CAMPAIGN_LENGTH} SESSIONS, ONE LESSON: THE TAPE IS A RECORD OF OTHER PEOPLE’S CONFIDENCE, AND CONFIDENCE IS THE ONLY ASSET THAT CANNOT BE AUDITED.`,
        textStyle(9, COL.dim, { mono: true, wrap: 700, lineSpacing: 4 })));
    }
    eraPanel.measure().layout();

    // The way out.
    this.add.text(56, H - 114, won
      ? 'PUT IT IN THE LEDGER. THREE CHARACTERS IS ALL THE VOYAGE WANTS BACK.'
      : 'THE BOARD TAKES WHAT THE VOYAGE EARNED.', textStyle(8.5, COL.dim, { mono: true }));
    button(this, 56, H - 96, 300, 46, won ? 'STAMP THE VOYAGE  →' : 'SUBMIT TO THE BOARD', () => this.toBoard(), { size: 13, color: COL.green });
    button(this, 374, H - 96, 170, 46, 'FLY AGAIN', () => { G.run = null; this.scene.start(SCENES.hangar); }, { size: 11 });
    button(this, 562, H - 96, 150, 46, 'TITLE', () => this.scene.start(SCENES.title), { size: 11 });
    button(this, 730, H - 96, 200, 46, 'THE LEDGER  L', () => this.scene.start(SCENES.library, { from: 'title' }), { size: 11 });

    this.musicHud = new MusicHUD(this, { compact: true, x: W - 580, y: 26, w: 540, h: 84 });
    bindKeys(this, {
      Enter: () => this.toBoard(),
      Escape: () => this.scene.start(SCENES.title),
      KeyL: () => this.scene.start(SCENES.library, { from: 'title' }),
    });
    G.audio.playRole('crisis');
    this.cameras.main.fadeIn(300, 5, 7, 10);
  }

  toBoard() {
    const run = this.run;
    const won = (run.cleared?.length || 0) >= (run.stages?.length || CAMPAIGN_LENGTH);
    G.save.best = Math.max(G.save.best || 0, Math.round(run.score));
    if (won) {
      G.run = null;
      G.save.journey = null;
    }
    writeSave(G.save);
    this.scene.start(SCENES.scores, {
      entry: { kind: won ? 'victory' : 'campaign', score: Math.round(run.score), stages: run.cleared?.length || 0 },
      run,
    });
  }
}
