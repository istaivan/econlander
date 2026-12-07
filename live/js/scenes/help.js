/**
 * help.js — the command reference, available wherever a player can get stuck.
 *
 * H opens this from the flight, the pause menu and the splash. It is a scene,
 * not a modal texture, so the scroll surface, the key guard and the return path
 * are the same in every place. Escape and H both close it.
 */
import { G, SCENES } from '../core/game.js';
import { W, H, COL, textStyle, frame, button } from '../core/theme.js';
import { MODE_CONTROL, MODE_NAMES, MODE_OBJECTIVE, SESSIONS_PER_ERA, CAMPAIGN_LENGTH } from '../data/campaign.js';
import { ReadingPanel, Flow } from '../systems/reading.js';
import { bindKeys } from '../core/input.js';

export class HelpScene extends Phaser.Scene {
  constructor() { super(SCENES.help); }

  init(data) {
    this.from = data?.from || 'play';
  }

  create() {
    G.helpOpen = true;
    const bg = this.add.graphics();
    bg.fillStyle(0x030508, 1); bg.fillRect(0, 0, W, H);
    bg.lineStyle(1, COL.grid2, 0.75);
    for (let x = 0; x < W; x += 64) bg.lineBetween(x, 0, x, H);
    for (let y = 0; y < H; y += 64) bg.lineBetween(0, y, W, y);
    frame(bg, 34, 20, W - 68, H - 40, COL.amber, 0.38, 16);

    this.add.text(56, 38, 'COMMAND REFERENCE', textStyle(26, COL.paper, { mono: true, bold: true }));
    this.add.text(56, 72, 'THE KEYS, THE VERBS, AND WHAT EACH GRAMMAR EXPECTS — H OR ESC CLOSES', textStyle(10, COL.amber, { mono: true }));
    button(this, W - 242, 38, 186, 34, 'CLOSE  H / ESC', () => this.close(), { size: 10, color: COL.green });

    this.panel = new ReadingPanel(this, {
      x: 46, y: 112, w: W - 92, h: H - 166, pad: 14, color: COL.amber, depth: 20,
    });
    const f = new Flow(this, this.panel, { x: 62, y: 128, w: W - 150, gap: 9 });

    f.h('THE SIX FLIGHT KEYS', { size: 19, color: COL.teal });
    f.p('Every grammar uses the same spine. The projection changes the movement model, not the language. If you remember these six, you can land in an era you have never seen.', { size: 14, color: COL.paper });
    f.keyRow('← → / A D', 'MOVE / ROTATE', 'Horizontal flight, orbit, steering or walking. On the lander these rotate the craft.', { color: COL.teal });
    f.keyRow('↑ / W', 'THRUST / CLIMB', 'Vertical flight, the lander burn, a jump on foot, or the throttle on a road.', { color: COL.teal });
    f.keyRow('↓ / S', 'DESCEND / BRAKE', 'Downward flight, the rover’s brake, or a crouch where the grammar has one.', { color: COL.teal });
    f.keyRow('SPACE', 'FIRE / ACTION', 'The primary verb. On the lander it fires the attitude jet; on the beach it jumps.', { color: COL.green });
    f.keyRow('B', 'BOMB / CLOAK / ALT-FIRE', 'A drift bomb, a ground shot, or the facility cloak. The HUD says which one is live.', { color: COL.amber });
    f.keyRow('Z / X / C', 'THE THREE INSTRUMENTS', 'Pulse, lance and seeker. They persist across every leg; the upgrade ladder is the run.', { color: COL.violet });
    f.keyRow('R', 'WARP', 'Opens the portal choice after the charge gate. W is thrust, so the rift is R.', { color: COL.pink });
    f.keyRow('P / ESC', 'PAUSE', 'Stops the tape, opens save/load, options, the Ledger and this reference.', { color: COL.dim });

    f.space(6);
    f.h('BETWEEN LEGS', { size: 19, color: COL.teal });
    f.keyRow('J / K', 'SAVE / LOAD JOURNEY', 'J writes the current run locally; K restores it. The save never leaves the machine.', { color: COL.green });
    f.keyRow('M', 'MUSIC', 'Toggles the score. The music HUD still names the track that is actually playing.', { color: COL.amber });
    f.keyRow('N', 'SHUFFLE MUSIC', 'Draws a different track from the curated cabinet. It never picks the track already playing.', { color: COL.amber });
    f.keyRow('L', 'THE LEDGER', 'The encyclopedia, including the term on the current card and the live tape.', { color: COL.teal });
    f.keyRow('X / Z', 'NEXT / BACK', 'Pages the splash manual forward and back. The dots at the foot are live.', { color: COL.dim });
    f.keyRow('H', 'THIS PAGE', 'Opens the command reference from flight or pause. Escape returns to the exact screen you left.', { color: COL.pink });
    f.keyRow('U', 'FLIGHT SCHOOL', 'Opens the live tutorial card over the current leg. It advances only when you actually rotate, burn, fire or survive the tape; U hides it.', { color: COL.green });

    f.space(6);
    f.h('READING A LONG PAGE', { size: 19, color: COL.amber });
    f.p('Every long page in v0.72 is a clipped reading surface with a real scrollbar. Use the mouse wheel, ↑ / ↓, Page Up / Page Down, Home / End, or drag the bar. A second, horizontal bar appears only when a table is genuinely wider than the page.', { size: 13 });
    f.bullet('The splash deck and the Ledger use the same scroll contract.', { color: COL.paper });
    f.bullet('The little "SCROLL" marker at the top-right means there is more below.', { color: COL.paper });
    f.bullet('The page is never cut off silently; if it overflows, the bar is visible.', { color: COL.paper });

    f.space(8);
    f.h(`THE GRAMMARS · ${Object.keys(MODE_NAMES).length} PROJECTIONS`, { size: 19, color: COL.violet });
    f.p('One line per grammar. The left column is the name; the right is the control and the objective the HUD prints. Every era draws all of them once, so this is the complete reference rather than a sample.', { size: 13 });
    for (const [mode, name] of Object.entries(MODE_NAMES)) {
      const control = MODE_CONTROL[mode] || 'ARROWS MOVE · SPACE FIRE';
      const objective = MODE_OBJECTIVE[mode] || 'CLEAR THE TAPE';
      f.row(name, `${objective} · ${control}`, { leftW: 250, size: 11.5, leftColor: COL.teal, rightColor: COL.paper, gap: 7 });
    }

    f.space(8);
    f.h('THE SESSION IN ONE BREATH', { size: 19, color: COL.green });
    f.p(`A campaign is ${CAMPAIGN_LENGTH.toLocaleString('en-US')} sessions (21 eras × ${SESSIONS_PER_ERA} grammars). A session is a dated window, one grammar, one client floor and one par. Clear the objective; then choose a card, take or skip the portal, and fly the next unplayed window. The tape is the level.`, { size: 13, color: COL.paper });
    f.p(`Your progress is the cleared-session count, not a timer${G.run ? ` — currently ${G.run.cleared?.length || 0} cleared` : ''}.`, { size: 12, color: COL.dim });
    f.space(16);
    f.p('END OF REFERENCE · H / ESC CLOSES · P RETURNS TO THE PAUSED TAPE', { size: 10, color: COL.dimmer });

    this.panel.measure().layout();

    this.add.text(56, H - 38, 'WHEEL / ↑↓ / PGUP / PGDN / HOME / END · DRAG THE BAR · H / ESC CLOSE', textStyle(9, COL.dimmer, { mono: true }));
    this.add.text(W - 56, H - 38, `v${G.version} · THE COMMAND REFERENCE IS ALSO IN THE SPLASH DECK`, textStyle(8, COL.dimmer, { mono: true })).setOrigin(1, 0);

    bindKeys(this, {
      KeyH: () => this.close(),
      Escape: () => this.close(),
    });
    this.events.once('shutdown', () => {
      G.helpOpen = false;
      if (this.panel) { this.panel.destroy(); this.panel = null; }
    });
    this.cameras.main.fadeIn(120, 0, 0, 0);
  }

  close() {
    if (!this.scene.isActive()) return;
    G.helpOpen = false;
    this.scene.stop();
    if (this.from === 'play') {
      this.scene.resume(SCENES.play);
      if (G.playRef) G.playRef.resumeFromPause();
    } else if (this.from === 'pause') {
      this.scene.resume(SCENES.pause);
    } else if (this.from === 'splash') {
      this.scene.resume(SCENES.splash);
    } else if (this.from === 'title') {
      this.scene.resume(SCENES.title);
    }
  }
}
