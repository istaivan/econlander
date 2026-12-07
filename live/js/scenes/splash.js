/**
 * Splash / attract deck.
 *
 * House system, as in Riders of the Nine Planes: a cycling deck of full-screen
 * pages, X forward, Z back, dots along the bottom, Space starts the game.
 * The pages are the game's manual, its encyclopedia, its credits and its
 * making-of. Content is drawn only from data the game actually uses.
 */
import { G, SCENES } from '../core/game.js';
import { W, H, COL, textStyle, readablePx, frame, dashed, button, wrapLines, monogram } from '../core/theme.js';
import { STAGES, CURRENCIES, stageCurrency } from '../data/markets.js';
import { buildCampaign, CAMPAIGN_LENGTH, SESSIONS_PER_ERA, MODE_CONTROL, MODE_NAMES } from '../data/campaign.js';
import { sessionBudget } from '../systems/budget.js';
import { CONCEPTS } from '../data/concepts.js';
import { EVENTS } from '../data/events.js';
import { CARDS } from '../data/cards.js';
import { CURIOS } from '../data/curios.js';
import { SCHOOLS, QUIRKS, INTAKE } from '../data/doctrine.js';
import { ADVISORS, CLIENTS } from '../data/npcs.js';
import { MUSIC_CATALOGUE, MUSIC_CONCEPTS } from '../data/allmusic.js';
import { LINECOUNT } from '../data/linecount.js';
import { drawStrokeText } from '../systems/strokefont.js';
import { mulberry32 } from '../core/state.js';
import { MusicHUD } from '../systems/musicdisplay.js';
import { exchangeGlyph, shipLander } from '../systems/vectors.js';
import { bust, advisorSpec } from '../systems/portraits.js';
import { bindKeys } from '../core/input.js';
import { ReadingPanel, Flow } from '../systems/reading.js';
import { SplashPagesV071 } from './splash-pages-v071.js';

const LEDGER_PER_PAGE = 12;

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// Open Catmull-Rom through the control points, so u=1 is the last point the
// lander must leave from before its final descent.
function catmull(points, u) {
  const last = points.length - 1;
  const f = Math.max(0, Math.min(0.999999, u)) * last;
  const i = Math.min(last - 1, Math.floor(f));
  const t = f - i;
  const p0 = points[Math.max(0, i - 1)];
  const p1 = points[i];
  const p2 = points[Math.min(last, i + 1)];
  const p3 = points[Math.min(last, i + 2)];
  const t2 = t * t, t3 = t2 * t;
  const axis = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * t
    + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  return [axis(p0[0], p1[0], p2[0], p3[0]), axis(p0[1], p1[1], p2[1], p3[1])];
}

export class SplashScene extends Phaser.Scene {
  constructor() { super(SCENES.splash); }

  init(data) {
    this.from = data?.from || 'title';
    this.index = data?.index || 0;
  }

  create() {
    this.bg = this.add.graphics();
    this.bg.fillStyle(0x05070a, 1); this.bg.fillRect(0, 0, W, H);
    this.deckG = this.add.graphics();
    frame(this.deckG, 28, 20, W - 56, H - 40, COL.teal, 0.25, 16);
    this.content = this.add.container(0, 0);
    this.pages = this.buildDeck();
    this.index = Math.max(0, Math.min(this.pages.length - 1, this.index));
    this.panel = null;
    this.musicHud = new MusicHUD(this, { compact: true, x: W - 580, y: 26, w: 540, h: 84 });
    this.dotZones = [];
    this.render();

    // Keyboard: the house keys.
    bindKeys(this, {
      KeyX: () => this.next(),
      KeyZ: () => this.prev(),
      ArrowRight: () => this.next(),
      ArrowLeft: () => this.prev(),
      Space: () => this.startGame(),
      Enter: () => this.startGame(),
      Escape: () => this.exit(),
      KeyM: () => { G.audio.unlock(); G.audio.toggle(); },
      KeyN: () => { G.audio.unlock(); G.audio.shuffle(); },
      KeyH: () => this.openHelp(),
    });
    this.input.on('pointerdown', () => { G.audio.unlock(); this.armIdle(); });

    this.armIdle();
    this.events.once('shutdown', () => {
      if (this.panel) { this.panel.destroy(); this.panel = null; }
    });
    this.cameras.main.fadeIn(220, 5, 7, 10);
  }

  armIdle() {
    if (this.idle) this.idle.remove();
    if (G.settings.reduceMotion) return;
    this.idle = this.time.delayedCall(16000, () => this.next(true));
  }

  next(auto = false) {
    if (G.helpOpen) return;
    this.index = (this.index + 1) % this.pages.length;
    G.audio.play('ui');
    this.render();
    this.armIdle();
  }

  prev() {
    if (G.helpOpen) return;
    this.index = (this.index - 1 + this.pages.length) % this.pages.length;
    G.audio.play('ui');
    this.render();
    this.armIdle();
  }

  exit() {
    if (G.helpOpen) return;
    if (this.from === 'pause') {
      this.scene.stop();
      this.scene.resume(SCENES.play);
      if (G.playRef) G.playRef.resumeFromPause();
      return;
    }
    this.scene.start(this.from === 'hangar' ? SCENES.hangar : SCENES.title);
  }

  startGame() {
    if (G.helpOpen) return;
    G.audio.unlock();
    G.audio.play('clear');
    if (this.from === 'pause') this.scene.stop(SCENES.play);
    this.scene.start(SCENES.hangar);
  }

  buildDeck() {
    const deck = [];
    deck.push({ id: 'start', title: 'START HERE · YOUR FIRST TEN MINUTES', build: (c) => this.pageStart(c) });
    deck.push({ id: 'firstleg', title: 'YOUR FIRST LEG · A WORKED EXAMPLE', build: (c) => this.pageFirstLeg(c) });
    deck.push({ id: 'commands', title: 'COMMAND REFERENCE · H', build: (c) => this.pageCommands(c) });
    deck.push({ id: 'trouble', title: 'WHEN THE TAPE FIGHTS BACK', build: (c) => this.pageTrouble(c) });
    deck.push({ id: 'fly', title: 'HOW TO FLY A MARKET', build: (c) => this.pageFly(c) });
    deck.push({ id: 'contents', title: 'CONTENTS', build: (c) => this.pageContents(c) });
    deck.push({ id: 'fieldguide', title: 'THE FIELD KIT', build: (c) => this.pageFieldGuide(c) });
    deck.push({ id: 'tape', title: 'THE TAPE: 424 YEARS IN ONE ZIP', build: (c) => this.pageTape(c) });
    deck.push({ id: 'plot', title: 'THE LONG GAME', build: (c) => this.pagePlot(c) });
    deck.push({ id: 'modes', title: 'THE GRAMMARS I', build: (c) => this.pageModes(c, 0) });
    deck.push({ id: 'modes2', title: 'THE GRAMMARS II', build: (c) => this.pageModes(c, 1) });
    deck.push({ id: 'modes3', title: 'THE GRAMMARS III', build: (c) => this.pageModes(c, 2) });
    deck.push({ id: 'modes4', title: 'THE GRAMMARS IV', build: (c) => this.pageModes(c, 3) });
    deck.push({ id: 'board', title: 'THE EXCHANGE BOARD', build: (c) => this.pageBoard(c) });
    deck.push({ id: 'budget', title: 'THE SESSION BUDGET', build: (c) => this.pageBudget(c) });
    deck.push({ id: 'lives', title: 'LIVES AND THE POINTS LADDER', build: (c) => this.pageLives(c) });
    deck.push({ id: 'cards', title: 'THE ROGUELIKE: CARDS AS CAPITAL', build: (c) => this.pageCards(c) });
    deck.push({ id: 'laws', title: 'SUDDEN LEGISLATION', build: (c) => this.pageLaws(c) });
    deck.push({ id: 'curios', title: 'THE RARE INSTRUMENTS', build: (c) => this.pageCurios(c) });
    deck.push({ id: 'doctrine', title: 'THEORY KARMA', build: (c) => this.pageDoctrine(c) });
    deck.push({ id: 'clients', title: 'THE PEOPLE OUTSIDE THE FIELD', build: (c) => this.pageClients(c) });
    deck.push({ id: 'salon', title: 'THE SALON', build: (c) => this.pageSalon(c) });
    deck.push({ id: 'music', title: 'THE MUSIC SYSTEM', build: (c) => this.pageMusic(c) });
    for (let i = 0; i < Math.ceil(CONCEPTS.length / LEDGER_PER_PAGE); i++) {
      deck.push({ id: `ledger-${i}`, title: `THE LEDGER ${i + 1}/${Math.ceil(CONCEPTS.length / LEDGER_PER_PAGE)}`, build: (c) => this.pageLedger(c, i) });
    }
    deck.push({ id: 'credits', title: 'CREDITS', build: (c) => this.pageCredits(c) });
    deck.push({ id: 'made', title: 'HOW THIS WAS MADE', build: (c) => this.pageMade(c) });
    deck.push({ id: 'linecount', title: 'LINE COUNT', build: (c) => this.pageLineCount(c) });
    return deck;
  }

  // ── Renderer ──────────────────────────────────────────────────────────
  render() {
    if (this.lineArtTimer) { this.lineArtTimer.remove(false); this.lineArtTimer = null; }
    if (this.panel) { this.panel.destroy(); this.panel = null; }
    this.content.removeAll(true);
    const page = this.pages[this.index];
    this.deckG.clear();
    frame(this.deckG, 28, 20, W - 56, H - 40, COL.teal, 0.22, 16);
    this.deckG.lineStyle(1, COL.grid, 0.45);
    this.deckG.lineBetween(56, 106, W - 56, 106);

    this.content.add(this.add.text(56, 38, page.title, textStyle(23, COL.paper, { mono: true, bold: true })));
    this.content.add(this.add.text(56, 70, `${this.index + 1} / ${this.pages.length} · X NEXT · Z BACK · SPACE PLAY · H HELP`, textStyle(9, COL.dim, { mono: true })));
    // The manual is a clipped reading surface, not a single fixed poster. The
    // page builders still draw in absolute canvas coordinates, so the mask and
    // scroll move the finished page while the header and footer stay put.
    this.panel = new ReadingPanel(this, {
      x: 44, y: 112, w: W - 88, h: H - 112 - 96, pad: 10, color: COL.teal, depth: 10,
    });
    // Page builders are allowed to call scene.add directly (monogram plates and
    // table rows read more clearly that way). Reparent whatever they created
    // into the page container so a page change destroys all of it.
    const before = new Set(this.children.list);
    page.build(this.panel.content);
    for (const child of [...this.children.list]) {
      if (!before.has(child) && child !== this.content && child !== this.panel.content && child !== this.panel.viewport) {
        this.panel.content.add(child);
      }
    }
    this.panel.measure();
    this.panel.scrollTo(0, 0);

    this.drawDots();
    this.drawFooter();
  }

  openHelp() {
    if (G.helpOpen) return;
    this.scene.launch(SCENES.help, { from: 'splash' });
    this.scene.pause();
  }

  drawDots() {
    this.dotZones.forEach((z) => z.destroy());
    this.dotZones = [];
    const n = this.pages.length;
    const x0 = 56;
    const y = H - 30;
    // The header already carries "n / total"; the footer carries the dots and
    // the copyright. The dots are bounded left of the copyright so a ledger of
    // any length cannot run under it (the old fixed span did at 31 pages).
    const gap = n > 1 ? Math.min(22, Math.max(10, Math.floor((W - 56 - 420 - x0) / (n - 1)))) : 22;
    const total = (n - 1) * gap;
    const g = this.add.graphics();
    this.content.add(g);
    for (let i = 0; i < n; i++) {
      const active = i === this.index;
      g.fillStyle(active ? 0xffd27a : 0x43535d, active ? 1 : 0.75);
      if (active) g.fillRect(x0 + i * gap - 1, y - 1, 7, 7);
      else g.fillRect(x0 + i * gap, y, 5, 5);
      const z = this.add.zone(x0 + i * gap - 4, y - 6, Math.max(10, gap), 18).setOrigin(0).setInteractive({ useHandCursor: true });
      z.on('pointerup', () => { this.index = i; G.audio.play('ui'); this.render(); this.armIdle(); });
      this.content.add(z);
      this.dotZones.push(z);
    }
  }

  drawFooter() {
    const g = this.add.graphics();
    this.content.add(g);
    g.lineStyle(1, COL.dimmer, 0.7);
    g.lineBetween(W - 470, H - 34, W - 56, H - 34);
    // The full name, left of the pager dots. It must never be shortened to an
    // initial, and it must not run under the opaque PLAY button.
    this.content.add(this.add.text(56, H - 72, '© 2026 Douglas P. Stoothoff · Original code, art & music', textStyle(8, COL.dimmer, { mono: true })));
    this.content.add(this.add.text(W - 56, H - 52, 'SPACE START · ESC BACK · M MUSIC · N SHUFFLE · H HELP', textStyle(9, COL.dim, { mono: true })).setOrigin(1, 0));
    const b = button(this, W - 300, H - 96, 240, 34, 'PLAY  SPACE', () => this.startGame(), { size: 11, color: COL.green });
    this.content.add(b.root);
  }

  // ── Page helpers ──────────────────────────────────────────────────────
  h(c, x, y, t, color = COL.amber, size = 13) {
    c.add(this.add.text(x, y, t, textStyle(size, color, { mono: true, bold: true })));
  }
  p(c, x, y, t, opts = {}) {
    const size = opts.size || 11;
    // A little headroom on the character estimate: manual breaks must be no
    // wider than the Phaser wrap, or the renderer adds a line the layout did
    // not budget for.
    const wrap = opts.wrap || 560;
    // textStyle() enlarges small type for readability. Measure the lines at
    // the size that will actually render, or Phaser wraps the manual breaks a
    // second time and the paragraph grows into the rows beneath it.
    const chars = Math.floor(wrap / (readablePx(size) * 0.64));
    const lines = wrapLines(t, chars);
    const obj = this.add.text(x, y, lines.join('\n'), textStyle(size, opts.color || COL.dim, { mono: true, lineSpacing: opts.lineSpacing ?? 4, wrap }));
    // Phaser computes word-wrap metrics on its own update tick. Dynamic splash
    // layouts read `height` in the same frame they create the paragraph, so
    // without this the next heading lands on a stale three-line height while
    // the renderer is already showing four. Force the measure first.
    obj.updateText?.();
    c.add(obj);
    return obj;
  }
  col(c, x, y, w, title, items) {
    this.h(c, x, y, title);
    let yy = y + 20;
    for (const it of items) {
      const t = typeof it === 'string' ? it : it.t;
      const color = typeof it === 'string' ? COL.dim : it.color || COL.dim;
      const o = this.p(c, x, yy, t, { wrap: w, size: 9.5, lineSpacing: 2, color });
      yy += o.height + 6;
    }
  }

  pageContents(c) {
    this.p(c, 56, 126, 'Every page is part of the manual. Click a line to jump straight to it; X and Z still move one page at a time, and the dots below are live. The deck is scrollable, so a long index never runs off the right edge.', { wrap: 1140, size: 11, color: COL.dim });
    const sections = [
      ['start', 'START HERE', 'The loop, the five things that matter, and the HUD'],
      ['firstleg', 'YOUR FIRST LEG', 'A worked example from the title screen to the first draft'],
      ['commands', 'COMMAND REFERENCE', 'Every key and all 57 grammar control lines'],
      ['trouble', 'WHEN THE TAPE FIGHTS BACK', 'The five common dead ends and the exact answer'],
      ['fly', 'HOW TO FLY A MARKET', 'The controls and the fifty-seven grammars'],
      ['fieldguide', 'THE FIELD KIT', 'Star Exchange, scanner, lens, walkers and variants'],
      ['tape', 'THE TAPE', 'Anchor & Tick, time as scroll speed, currency weight'],
      ['plot', 'THE LONG GAME', 'Why three instruments and a cow matter to the ledger'],
      ['modes', 'THE GRAMMARS I', 'Eight original projections of the same tape'],
      ['modes2', 'THE GRAMMARS II', 'Later readings, each with its own boundary'],
      ['modes3', 'THE GRAMMARS III', 'The nine 0.60 field grammars'],
      ['modes4', 'THE GRAMMARS IV', 'The 0.62 wave and the 0.65 readings'],
      ['board', 'THE EXCHANGE BOARD', `${STAGES.length} eras, ${CAMPAIGN_LENGTH.toLocaleString('en-US')} sessions, and the money each one pays`],
      ['budget', 'THE SESSION BUDGET', 'Par, the exchange fee, the client floor and pressure'],
      ['lives', 'LIVES AND THE POINTS LADDER', 'Three spare ships, then 2,000 / 5,000 / 9,000 ...'],
      ['cards', 'CARDS AS CAPITAL', 'The draft, the counter, and what each idea does'],
      ['laws', 'SUDDEN LEGISLATION', 'Dated acts, panics and the four event kinds'],
      ['curios', 'THE RARE INSTRUMENTS', 'One dated law per era, biased by the build'],
      ['doctrine', 'THEORY KARMA', 'The intake, the four schools, and the wilder deck'],
      ['clients', 'THE PEOPLE OUTSIDE THE FIELD', `${STAGES.length} clients with a mandate on every leg`],
      ['salon', 'THE SALON', 'Generic 8-bit busts, never likenesses'],
      ['music', 'THE MUSIC SYSTEM', `${MUSIC_CATALOGUE.length} tracks and public-domain MIDI scores`],
      ['ledger-0', 'THE LEDGER', 'The game’s encyclopedia, page by page'],
      ['credits', 'CREDITS', 'Who made it and what it is made of'],
      ['made', 'HOW THIS WAS MADE', 'The tools, the rules, and what was deferred'],
    ];
    const COLS = 5;
    // Every card in a row reserves the same two-line title slot, so the little
    // notes start on one baseline across the five columns even when a title
    // wraps. The old note used that title's own height, which made a row of
    // parallel entries start at five different heights.
    const TITLE_SLOT = 32;
    sections.forEach(([id, label, note], i) => {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const x = 56 + col * 228;
      const y = 176 + row * 86;
      const pageNo = this.pages.findIndex((p) => p.id === id);
      this.add.text(x, y, String(pageNo + 1).padStart(2, '0'), textStyle(13, COL.amber, { mono: true, bold: true }));
      this.add.text(x + 34, y - 2, label, textStyle(9, COL.paper, { mono: true, bold: true, wrap: 170 }));
      this.p(c, x + 34, y + TITLE_SLOT, note, { wrap: 166, size: 7.8, color: COL.dim, lineSpacing: 3 });
      const g = this.add.graphics();
      g.lineStyle(1, COL.dimmer, 0.55);
      g.lineBetween(x, y + 80, x + 206, y + 80);
      c.add(g);
      const z = this.add.zone(x - 6, y - 8, 214, 90).setOrigin(0).setInteractive({ useHandCursor: true });
      z.on('pointerup', () => {
        this.index = pageNo;
        G.audio.play('ui');
        this.render();
        this.armIdle();
      });
      c.add(z);
    });
  }

  pagePlot(c) {
    this.h(c, 56, 136, 'WHY THREE INSTRUMENTS, AND WHY A COW IN THE CLOUDS', COL.amber);
    this.p(c, 56, 158, 'The ledger is older than any one exchange. Its first page lists three instruments: a PULSE for liquidity, a LANCE for credit, a SEEKER for reflexivity. Every era rediscovers them under a local name — a tally stick, a bill of exchange, a chartist’s stop — and every rediscovery is a little more powerful and a little more dangerous. Z, X and C fire them in every grammar; the upgrade ladder is the same claim being tranched: SINGLE → TWIN → FAN → FIVE-WAY; BEAM → TWIN → TRIPLE → SUSTAINED; SEEKER → PAIR → CLUSTER → SWARM.', { wrap: 760, size: 9.5, lineSpacing: 3 });
    this.p(c, 56, 282, 'The six entities are the same six in every market: the issuer, the underwriter, the auditor, the courier, the counterparty, and the crowd. The grammars change which one is in front of you. A rare gold counterparty is not a boss; it is the one position that was never in the deck. Shooting it records a sigil, not a victory.', { wrap: 760, size: 9.5, lineSpacing: 3 });
    this.h(c, 56, 392, 'THE GRAND WIN', COL.green);
    this.p(c, 56, 414, `Clear all ${CAMPAIGN_LENGTH.toLocaleString('en-US')} sessions (${STAGES.length} eras × ${SESSIONS_PER_ERA} grammars), keep every client mandate, paint the 64-cell hive mosaic, and find as many of the 64 secret sigils as the run will give you. The ending is chosen by the percentage found: the unread page, the first margin, the full mosaic, or the cow in the clouds. A completed voyage is not the same as a read one.`, { wrap: 760, size: 9.5, lineSpacing: 3 });
    this.p(c, 56, 516, 'The cow is hidden the way 1943 hid its cow: drawn faintly in the field, never announced, and reachable in the grammar’s own movement. The triangular S pennant on a rally road is the other kind of secret: visible, optional, and worth eight flags. Some secrets are rare enemies; some are places the manual never points at.', { wrap: 760, size: 9, color: COL.dim, lineSpacing: 2 });
  }

  pageFly(c) {
    const rows = [
      ['LANDER (Amsterdam, Budapest, Bitcoin)', 'Rotate with ←/→ or A/D. Thrust with ↑/W. Land on the pads: vertical speed under 120, horizontal under 85. Space fires. Fuel is money; every burst is a spend.'],
      ['SCRAMBLE (London, Mexico City)', 'Fly the rising flank. ←/→ and ↑/↓, Space fires forward, B drops a bomb. The curve is floor and ceiling. Do not touch the tape.'],
      ['SECTION Z (Berlin, Moscow)', 'A corridor with two walls. Move in all four directions, aim and fire with Space; B releases a drift bomb. The corridor narrows when the market panics.'],
      ['Gyruss (Paris)', 'You orbit the exchange. ←/→ sweep the ring, ↑/↓ change radius. Space fires inward. Note-issuers spiral in; if they reach the centre, the ring revalues. One session in five becomes THE STAR EXCHANGE: three twelve-section rings, a currency-symbol core, and an outward beam through an aligned tunnel.'],
      ['Vanguard (New York 1929, 2008)', 'The tape runs vertically. The curve is the left and right wall, so a crash is a narrowing corridor. Four-direction flight, fire upward.'],
      ['Zaxxon / Viewpoint (Vienna, Tokyo)', 'Oblique projection: the tape becomes a ridge. Fly over it, hold altitude with ↑, and remember the shadow is where you actually are. Fire forward.'],
    ];
    this.h(c, 56, 136, 'THE CONTROLS ARE THE SAME SIX BUTTONS IN EVERY GRAMMAR.', COL.teal);
    this.p(c, 56, 158, 'Arrow keys or WASD fly. Space fires. B drifts or bombs. R opens the warp (W is thrust, so it cannot also be the warp). J saves a Journey, K loads it, P pauses, H opens the command reference, M toggles music. In the side-scrolling grammars the whole field is flyable: the ceiling and the floor are the tape, and touching either one is lethal. Every objective grammar names its next live target and distance on the HUD and marks it with a pulsing ring; a dim dotted tether runs from the ship to that target, so four relics in a dark room are a route, not a guess.', { wrap: 1140, size: 10, lineSpacing: 2 });
    let y = 240;
    rows.forEach(([k, v], i) => {
      this.h(c, 56, y, k, i % 2 ? COL.amber : COL.teal, 10);
      this.p(c, 410, y - 1, v, { wrap: 760, size: 9.5, color: COL.paper, lineSpacing: 2 });
      y += 58;
    });
    this.h(c, 56, 592, 'ON A PHONE', COL.green);
    this.p(c, 56, 612, 'A thumb-stick appears bottom-left and three buttons bottom-right: FIRE, THRUST, DRIFT. Landscape is recommended because the tape is wide. Nothing in the layout is smaller than a fingertip, and the pause and music buttons live outside the playfield, in the safe area.', { wrap: 720, size: 9.5 });
    this.h(c, 820, 592, 'THE TAPE IS NOT A TICK ARCHIVE', COL.amber);
    this.p(c, 820, 612, 'The path between documented closes is a monotone-cubic reconstruction with a seeded microstructure layer. The HUD calls it a live tape because that is the arcade promise; the manual is where the method is printed. A reconstruction is not a forecast.', { wrap: 400, size: 9.5 });
  }

  pageFieldGuide(c) {
    this.h(c, 56, 134, 'FOUR NEW WAYS TO READ THE TAPE', COL.pink, 14);
    const kitIntro = this.p(c, 56, 156, 'The 0.62 field kit was not enough. These systems now ride on every session: a hostile exchange inside Gyruss, a second time scale, a wider lens, and people where the old build still drew a spacecraft wedge.', { wrap: 500, size: 9.2, color: COL.paper, lineSpacing: 3 });
    let ky = kitIntro.y + kitIntro.height + 18;
    this.h(c, 56, ky, 'THE STAR EXCHANGE', COL.amber, 11);
    const star = this.p(c, 56, ky + 20, 'One Gyruss session in five becomes a Star Castle. Three concentric rings of twelve sections each; every section takes two hits. The inner and outer rings turn one way and the middle turns the other. A live section eats a shot; a destroyed section or a physical gap lets it through. Cut a tunnel through all three and the tower fires outward through that line. The core is the era’s own currency symbol — the scary asterisk is the money itself. The tape will not close while the core still has a bid.', { wrap: 490, size: 8.3, color: COL.dim, lineSpacing: 3 });
    ky = star.y + star.height + 20;
    this.h(c, 56, ky, 'THE SCANNER', COL.teal, 11);
    const scanner = this.p(c, 56, ky + 20, 'The top-right scanner is the whole leg, not a second local chart: the full tape, its dated anchor ticks, and a green cursor for the current price. Use it to read the large trend while the centre of the screen keeps the detail.', { wrap: 490, size: 8.3, color: COL.dim, lineSpacing: 3 });
    ky = scanner.y + scanner.height + 20;
    this.h(c, 56, ky, 'THE CHART LENS', COL.teal, 11);
    this.p(c, 56, ky + 20, 'The wheel — including the middle-button wheel — now spans 0.1× to 40×. That is ten times closer than the old full-leg floor and ten times farther out than the old ceiling. The HUD prints IN or OUT so the scale cannot be mistaken for a price move.', { wrap: 490, size: 8.3, color: COL.dim, lineSpacing: 3 });

    // A small working diagram of the castle. The labels are part of the
    // tutorial; the rings are the same arcs the play scene draws.
    this.h(c, 604, 134, 'THE THREE RINGS', COL.violet, 11);
    const g = this.add.graphics();
    const cx = 650, cy = 258;
    for (let ring = 0; ring < 3; ring++) {
      const r = 42 + ring * 25;
      for (let i = 0; i < 12; i++) {
        const a0 = (i / 12) * Math.PI * 2 + ring * 0.13 + (Math.PI * 2 / 12) * 0.14;
        const a1 = a0 + (Math.PI * 2 / 12) * 0.72;
        g.lineStyle(ring === 1 ? 2 : 1.5, ring === 1 ? COL.pink : COL.violet, 0.9);
        g.beginPath();
        for (let k = 0; k <= 7; k++) {
          const a = a0 + (a1 - a0) * (k / 7);
          const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
          k ? g.lineTo(px, py) : g.moveTo(px, py);
        }
        g.strokePath();
      }
    }
    exchangeGlyph(g, cx, cy, 25, COL.amber);
    this.add.text(cx, cy, stageCurrency(STAGES[2]).symbol, textStyle(25, '#ffb08a', { mono: true, bold: true })).setOrigin(0.5);
    c.add(g);
    this.p(c, 604, 362, '12 SECTIONS PER RING · 2 HITS PER SECTION · OUTER + INNER TURN AGAINST THE MIDDLE', { wrap: 280, size: 7.2, color: COL.dim });
    this.h(c, 604, 404, 'THE QUOTILE LINE', COL.red, 11);
    this.p(c, 604, 424, 'A dashed line is the warning; the beam is the payment. The tower tracks the ship and charges only when the tunnel is actually open. Close the tunnel or move off the line.', { wrap: 280, size: 8.1, color: COL.dim, lineSpacing: 2 });

    let ry = 134;
    this.h(c, 876, ry, 'THE WALKING UNCLE', COL.green, 11);
    const uncle = this.p(c, 876, ry + 20, 'On-foot grammars — tower, keep, island, hive, mazes, vault, facility, intruder and aftermath — draw a running rich uncle with top hat, monocle, watch chain and cane instead of the ship wedge.', { wrap: 330, size: 8.1, color: COL.dim, lineSpacing: 3 });
    ry = uncle.y + uncle.height + 18;
    this.h(c, 876, ry, 'SIXTEEN ENVIRONMENTS', COL.amber, 11);
    const env = this.p(c, 876, ry + 20, 'Every session draws one of sixteen seeded regimes: harbour fog, candlelit arcade, neon rain, dust, paper snow, aurora, canal mist, ticker storm, coal smoke, salt heat, glass towers, monsoon, low orbit, vault light, carnival or magnetic field.', { wrap: 330, size: 8.1, color: COL.dim, lineSpacing: 3 });
    ry = env.y + env.height + 18;
    this.h(c, 876, ry, 'SIXTEEN COUNTERPARTIES', COL.pink, 11);
    const parties = this.p(c, 876, ry + 20, 'Every spawned enemy now carries one of sixteen heraldic mutations — its own colour, geometry and small movement tic. The base grammar still owns the objective; the counterparty is what makes two encounters in the same grammar differ.', { wrap: 330, size: 8.1, color: COL.dim, lineSpacing: 3 });
    ry = parties.y + parties.height + 18;
    this.h(c, 876, ry, 'FACING AUDIT', COL.teal, 11);
    this.p(c, 876, ry + 20, 'Free-aim modes already reverse. Fixed-forward side and room grammars now face and fire left or right with the last horizontal input. Vanguard and the oblique ridge stay forward because their movement model is forward; the rover and road stay vehicle-forward.', { wrap: 330, size: 8.1, color: COL.dim, lineSpacing: 3 });
    this.p(c, 56, H - 100, 'THE STAR EXCHANGE IS A VARIANT, NOT A REPLACEMENT: THE OTHER FOUR GYRUSS SESSIONS IN FIVE REMAIN THE RING YOU KNOW.', { wrap: 900, size: 7, color: COL.dimmer, lineSpacing: 2 });
  }

  pageTape(c) {
    this.h(c, 56, 136, 'THE MOUNTAINS ARE THE MARKET.', COL.teal, 15);
    this.p(c, 56, 160, 'Each leg is a real exchange at a real time. The terrain is that market’s curve, normalised so the whole history fits the screen. The chart is the level; the level is the chart.', { wrap: 700, size: 10 });
    this.h(c, 56, 204, 'ANCHOR & TICK', COL.amber);
    this.p(c, 56, 224, 'Twenty to thirty documented closes per market are joined by a monotone cubic spline in log-price, then a seeded microstructure layer adds the jitter a real tape has. Monotone, not plain cubic: a spline that overshoots a hyperinflation anchor would invent a price nobody printed. Total payload for four centuries: a few hundred numbers.', { wrap: 700, size: 9.5 });
    this.h(c, 56, 320, 'TIME IS THE SCROLL SPEED', COL.amber);
    this.p(c, 56, 340, 'The session clock accelerates with realised volatility. A calm tape crawls; a crash runs at three times the base rate. That is the premise made mechanical: how fast the minutes go is how fast the world moves.', { wrap: 700, size: 9.5 });
    this.h(c, 56, 404, 'CURRENCY IS NOT COSMETIC', COL.amber);
    this.p(c, 56, 424, 'Each market pays in its own money, banked at a purchasing-power weight in 2026 dollars. A 1602 guilder buys real things. A 1946 pengő buys, to twenty-eight decimals, nothing. The score makes the lesson unavoidable — unless you draft Indexation, and fix the unit of account.', { wrap: 700, size: 9.5 });

    // Right column: the thirteen eras as a list with currency weights.
    const x = 800;
    this.h(c, x, 136, 'THE VOYAGE', COL.teal);
    let y = 160;
    STAGES.forEach((s) => {
      const cur = CURRENCIES[s.currency];
      this.add.text(x, y, `${String(s.n).padStart(2, '0')}  ${s.place}`, textStyle(10, COL.paper, { mono: true }));
      this.add.text(x + 166, y, String(s.from).slice(0, 4), textStyle(9, COL.dim, { mono: true }));
      this.add.text(x + 222, y, cur.code, textStyle(9, COL.amber, { mono: true }));
      this.add.text(x + 268, y, `×${cur.power < 1 ? cur.power.toExponential(1) : cur.power}`, textStyle(8, COL.dimmer, { mono: true }));
      this.add.text(x + 360, y, `${SESSIONS_PER_ERA} SESSIONS`, textStyle(8, COL.dim, { mono: true }));
      y += 30;
    });
    const g = this.add.graphics();
    g.lineStyle(1, COL.dimmer, 0.5); g.lineBetween(x, y + 6, W - 56, y + 6);
    this.add.text(x, y + 18, 'WEIGHTS ARE ORDER-OF-MAGNITUDE, NOT TICK DATA.', textStyle(8, COL.dimmer, { mono: true }));
  }

  pageModes(c, part = 0) {
    const items = [
      ['LANDER', 'GRAVITY · PADS · ONE THRUSTER', 'The tape is the ground and the pad is a promise. Gravity is the only price that never closes.', COL.green],
      ['SCRAMBLE', 'FLOOR AND CEILING · FORWARD FIRE', 'The corridor is the price range. Fire forward, bomb the floor, survive the overhang.', COL.amber],
      ['SECTION Z', 'COLLAPSING CORRIDOR · EIGHT-WAY AIM', 'The corridor is a collapsing credit channel; the walls are newly printed notes.', COL.red],
      ['GYRUSS', 'POLAR RING · ORBIT THE EXCHANGE', 'The ring is the market around the issuer. One session in five is THE STAR EXCHANGE: three twelve-section rings, a currency-symbol core, and an outward beam through a cut tunnel.', COL.violet],
      ['VANGUARD', 'VERTICAL TAPE · TWO WALLS · BOSS', 'The crash is a narrowing corridor. Gravity is the business cycle; the Shadow Bank is the climax.', COL.blue],
      ['ZAXXON', 'OBLIQUE RIDGE · SHADOW', 'Altitude is leverage: useful, invisible to the shadow, fatal when the ground rises faster than you.', COL.teal],
      ['VIEWPOINT', 'SECOND ANGLE · SAME RIDGE', 'The same leverage seen from a second angle, where the shadow and the claim disagree.', COL.teal],
      ['MOON PATROL · SPECIAL', 'ROVER · JUMP · LOCAL MARKS', 'The one non-economic level: the Apollo appropriation is the terrain, not a market price. Jump rocks, shoot UFOs, keep the fiscal-year marks under the wheels.', COL.pink],
      ['STATION BREACH', 'HULL · THREE LOCKS · HATCH', 'A station’s hull is the price band; three covenants are the locks. Shoot them out and leave before the tape closes.', COL.amber],
      ['THE HANDOFF', 'FLOOR PLAN · CASES · CLOAK', 'The facility corridor is the tape. Three cases and a door; the cloak buys silence, not safety.', COL.teal],
      ['CAPTURE LOOP', 'DRAWN LASSO · THREE CHARGES', 'Trace a closed claim around the tape’s field line. Everything inside the loop is repriced to you.', COL.violet],
      ['CONTAINMENT', 'DEFLECT PARTICLES · CORE LINE', 'The reactor core is the chart. Particles are unpriced risk; bullets push them away rather than kill them.', COL.red],
      ['DOGFIGHT', 'WRAPPING ARENA · DUEL', 'The horizon is the tape. The arena wraps because a market has no closing edge, only a next session.', COL.cyan || COL.teal],
      ['ARMOR DUEL', 'FLAT SHELF · RICOCHET', 'Two tanks on the price ridge. Shells bounce off the walls that the chart refuses to cross.', COL.amber],
      ['SEA PATROL', 'COASTLINE · DIVE BOMBERS', 'The sea line is the tape’s floor. Bombers are liabilities crossing the coast; keep the waterline intact.', COL.blue],
      ['CIRCUIT', 'ROAD = TAPE · THROTTLE', 'The centreline is the market’s own curve. Throttle is optimism; brake is the bid; the shoulder costs hull.', COL.green],
      ['INTERCEPTOR', 'ROAD · WEAPONS · TRAFFIC', 'The same road with receivables on it. Traffic is other people’s positions; shoot or steer around them.', COL.amber],
      ['CHECKPOINT RUN', 'FIVE FLAGS · RECEIVERS', 'A courier run across the price bands. Flags are letters of credit; the receivers behind you are margin calls.', COL.orange || COL.amber],
      ['THE LABYRINTH', 'PRICE-BAND WALLS · SEALS', 'The maze walls are the range between anchors. Three seals open the ledger; the auditors patrol the gaps.', COL.teal],
      ['ORBITAL WATCH', 'THREE WAVES · SECTOR MAP', 'Waves arrive on dated anchors. The sector map is the tape, and the exchange is what you are watching.', COL.blue],
      ['GRAVITY WELL', 'PLANET · THREE BUNKERS', 'The centre of the tape is a gravity well. Three bunkers hold the orbit; thrust is the only way out.', COL.pink],
      ['THE INTRUDER', 'FOUR RELICS · A HUNTER', 'A vault of four elements, one relic in each chamber. The hunter is the audit that never stops.', COL.red],
      ['THE AFTERMATH', 'SHOOTABLE WALLS · FOUR VAULTS', 'The same vault after the audit. The walls are paper: shoot them, purge the four vaults, leave.', COL.amber],
      ['THE DESCENT', 'FOUR CHAMBERS · ORGANS', 'A cross-section of the tape. Each era shows one excerpt; only all sixteen played together show the mosaic.', COL.violet],
      ['THE INHERITANCE', 'FOUR HEIRLOOMS · ONE DOOR', 'The estate’s four instruments are scattered through the chamber. Collect them and the door is yours.', COL.amber],
      ['THE TOWER', 'THREE FLOORS · LADDERS', 'The exchange’s floors, climbed rather than flown. Three seals, two ladders, one way out at the top.', COL.teal],
      ['THE ISLAND', 'HEAT CLOCK · FRUIT', 'A beach market where the ground is the tape and the heat clock is working capital. Fruit refills it.', COL.green],
      ['CANAL RUN', 'CANAL · THREE LOCKS', 'The canal is the yield curve; the lodges are the locks. Fly the whole waterway and open three claims.', COL.teal],
      ['THE CROSSING', 'RIVERBANK · THREE PRISONERS', 'A river crossing under fire. The banks are the tape; the three prisoners are the only collateral that runs.', COL.amber],
      ['TRACKED COLUMN', 'TANK · THREE BUNKERS', 'A tank drives the whole field, not a shelf. The treads are the bid; the bunkers are the ask.', COL.olive || COL.green],
      ['THE RELIEF', 'RELIEF COLUMN · THREE TAGS', 'A relief column in a dated war. Dog tags are identity; the column is the liquidity that reaches them.', COL.paper],
      ['CLOCKWIND', 'TIME STREAM · THREE ANCHORS', 'The tape is a time stream; the anchors are the three dates the pilot can still change.', COL.violet],
      ['SECOND CENTURY', 'DEEPER STREAM · FOUR ANCHORS', 'The same stream, four decades deeper, with faster traffic and no promise of return.', COL.violet],
      ['ORBITAL ESCORT', 'ORBIT · THREE CONVOY MARKS', 'An orbital escort: the convoy is the collateral, the orbit is the tape, and the escort is the premium.', COL.blue],
      ['DUAL FRONT', 'AIR + GROUND · THREE TARGETS', 'Two markets in one sky: air and ground. Space fires air, B fires ground; neither front is optional.', COL.red],
      ['DECK BATTLE', 'PIRATE DECK · THREE CHESTS', 'A ship’s deck seen from above. The planks are the tape; the chests are the only cargo that matters.', COL.amber],
      ['ROTOR WING', 'ROTOR · THREE RADARS', 'A rotor over the whole field. The radars are the three forecasts; the rotor is the cost of reading them.', COL.green],
      ['THE FORD', 'FIVE HOMES · CROSSING', 'A whole-width ford with five homes. The friendly hand is the only free refill; the current is the tape.', COL.teal],
      ['THE ORCHARD', 'THREE FRUITS · PRICE BANDS', 'The orchard is a banded maze. Fruit is working capital; the auditors patrol the rows, not the gaps.', COL.green],
      ['THE KEEP', 'THREE KEYS · LADDERS', 'A household keep climbed on foot. Three keys and two ladders; the top floor is the only exit.', COL.amber],
      ['THE ROUND', 'THREE POSTS · CLOSE THE ROUND', 'Three posts on a full field. Close the round before the tape closes the position.', COL.violet],
      ['THE MINE CART', 'RAIL · JUMP · CONTOUR', 'A cart on the tape’s own contour. The rail is the bid; the jump is the only way over a rock.', COL.pink],
      ['THE TURNSTILE', 'THREE GATES · BANDS', 'A succession of gates through price bands. The friendly hand is a free pass; the auditors are not.', COL.teal],
      ['THE GRID', 'PAINT FOUR CORNERS', 'A painted grid: four corners are the claim, and the instruments are the only colours that stay.', COL.blue],
      ['THE ASCENT', 'FIVE LEDGES · THREE LAURELS · ALTAR', 'The collateral ladder climbed on foot. Each ledge is marked higher than the last; the haircut arrives at the third. Laurels are collateral, charter and coin; the altar only answers when all three are carried.', COL.green],
      ['THE COLLATERAL WALL', 'PADDLE · BALL · THREE TRANCHES', 'The wall is pledged collateral, the ball is a claim, and the paddle is the clearing line. A dated collateral call returns a row of bricks; the claim that cleared them is still in play.', COL.amber],
      ['THE ARMOURED CLAIM', 'TANK · TURRET · THREE WAVES', 'A leveraged hull with a tracking coupon. The turret fires at the nearest claim; the waves are margin calls, and the third one closes the book.', COL.olive || COL.green],
      ['THE ARMOURED CLAIM · PLUS', 'FIVE WAVES · FORCED CONVERSION', 'The same claim in a higher tranche: five waves, a faster reload, and a forced conversion that taxes the bank and rolls three more hulls onto the field.', COL.red],
      ['THE BEACHHEAD', 'THREE LANDINGS · ONE EXTRACTION', 'Three landing commitments on one contested beach. The cages are the assets; the beach is the clearing line, and the withdrawal is the only close that counts.', COL.green],
      ['THE CLEARING FLEET', 'THREE PLANETS · ONE STARBASE', 'Three planetary clearing members and one central counterparty. Claim the planets, then return to the starbase to net the fleet.', COL.violet],
      ['THE BLACK HOARD', 'THREE RELICS · ONE GATE', 'Bearer relics in a cave, each on a higher ledge. The gate is the redemption window; the dragon keeps the coupons.', COL.amber],
      ['THE FOUR-WAY SPLIT', 'THREE KEYS · FOUR CREDITORS', 'A guild vault split four ways before it opens. Every key is a separate claim, and the guards are paid from the same pot.', COL.violet],
      ['THE SECOND LIEN', 'FOUR KEYS · A SECOND CLAIM', 'The same hoard pledged twice. Four keys, faster guards and a second lien that arrives before the first is cleared.', COL.red],
      ['THE TWO-COLUMN LIFT', 'TWO PENSIONS · THREE CHARGES', 'Two pension columns block the corridor. You raise them by hand — Z for the red column, X for the blue — and carry three charges out before the contribution holiday closes.', COL.green],
      ['THE LIGHT-GUN COLLECTION', 'THREE BAGS · ONE RECEIPT', 'Three collection bags drift through the room. The light gun does not collect the money; it collects the proof that the account was closed.', COL.green],
      ['THE LIQUIDITY MAZE', 'TWELVE DOTS · FOUR GHOSTS', 'Every dot is a claim, every pellet a window. The ghosts are the old creditors: only a power pellet makes them answerable.', COL.blue],
      ['THE DUNGEON CLAIM', 'THREE TREASURES · ONE WARDEN', 'Three treasure rooms and a winged warden. The dungeon is not claimed until the guardian is answered and the receipt is carried out.', COL.amber],
    ];
    // The first two pages carry the original fourteen each. The 0.60 field
    // grammars and the 0.62 first wave get their own pages instead of spilling
    // two 0.62 cards onto a mostly-empty fourth page.
    const slice = part === 0 ? items.slice(0, 14)
      : part === 1 ? items.slice(14, 28)
      : part === 2 ? items.slice(28, 42)
      : items.slice(42);
    // Rows are measured, not assumed. A three-line Gyruss card and a five-line
    // Ascent card used to share the same 88px box; the longer descriptions
    // crossed the border into the next row. Each row now takes the height of
    // its tallest body, and all three cards in that row share it.
    let rowY = 128;
    for (let r = 0; r < slice.length; r += 3) {
      const rowItems = slice.slice(r, r + 3);
      const cards = rowItems.map(([name, where, text, color], col) => {
        const x = 56 + col * 396;
        const body = this.p(c, x + 10, rowY + 35, text, { wrap: 352, size: 7.2, color: COL.paper, lineSpacing: 2 });
        return { x, name, where, color, body };
      });
      const cardH = Math.max(88, 35 + Math.max(...cards.map((c) => c.body.height)) + 8);
      cards.forEach(({ x, name, where, color }) => {
        const g = this.add.graphics();
        g.lineStyle(1, color, 0.35);
        g.strokeRect(x, rowY, 374, cardH);
        g.lineStyle(2, color, 0.9);
        g.lineBetween(x, rowY, x + 30, rowY);
        this.add.text(x + 10, rowY + 7, name, textStyle(10, color, { mono: true, bold: true }));
        this.add.text(x + 10, rowY + 22, where, textStyle(6.6, COL.dim, { mono: true }));
      });
      rowY += cardH + 10;
    }
    const note = part === 0
      ? 'EACH ERA DRAWS ALL FIFTY-SEVEN GRAMMARS ONCE; EVERY GRAMMAR GETS SIXTEEN LEVELS ACROSS THE DECK. THE TAPE IS THE SAME ENGINE; THE PROJECTION IS THE LEVEL.'
      : part === 1
      ? 'INFLUENCES, NOT SOURCES (splash only): Major Havoc, Cloak & Dagger, Quantum, Reactor, Xpilot, Combat, Air Sea Battle, Spy Hunter, Monaco GP, Gravitar, Rally X, Wizard of Wor, Astro Fighter, Berzerk, Frenzy, Swordquest Earthworld/Fireworld/Waterworld and the unreleased Airworld, Legacy of the Wizard, Tower of Druaga, Adventure Island, Metroid II — plus the homebrew and prototype lineage that kept the cabinets alive. Every stage type above is the game’s own.'
      : part === 2
      ? 'MORE INFLUENCES, NEVER LABELS: Gondomania, Ikari Warriors, T.N.K. III, Time Soldiers, Time Pilot and Time Pilot ’84, Alcon/Slap Fight, Pirate Ship Higemaru, Viper Phase 1, Xevious, and the triangular S pennant of Rally-X. Z, X and C are the three shared instruments; secrets are the cow in the clouds, not a checklist.'
      : 'THE 0.62 FIRST WAVE: seven named grammars on the existing families, each a complete session with its own objective, passive scenery, hostile traffic and one friendly guide where the grammar allows it. THE FORD and THE GRID are full-canvas; THE ORCHARD and THE TURNSTILE share the banded-maze grammar; THE KEEP climbs; THE ROUND runs a full-field circuit; THE MINE CART rides the tape contour.';
    // Keep the footnote clear of the PLAY button on the lower right.
    this.p(c, 56, H - 100, note, { wrap: 900, size: 7, color: COL.dimmer, lineSpacing: 2 });
  }

  pageBudget(c) {
    this.h(c, 56, 136, 'EVERY SESSION IS UNDERWRITTEN BEFORE YOU FLY IT.', COL.teal, 15);
    const intro = this.p(c, 56, 160, 'A session is a dated window of one era, one grammar, and a budget. The exchange sets a par score and a fee; the client sets a floor; the tape’s volatility sets the pressure that governs how often hazards and money arrive. The hangar prints all four before launch, and the HUD carries par and fee while you fly.', { wrap: 780, size: 10 });
    let by = intro.y + intro.height + 20;
    this.h(c, 56, by, 'THE FOUR NUMBERS', COL.amber);
    const four = this.p(c, 56, by + 22, 'PAR is the score a competent session should clear. Clear it and the exchange pays a 35% par bonus on the way out. FEE is paid in XDR when the session closes, and it counts toward the client’s portfolio. FLOOR is the client’s target: it starts at roughly half the era’s floor and grows across the block, because every session is re-staked. PRESSURE is the single difficulty dial: deck position, volatility and a boss all push it up.', { wrap: 780, size: 9.5, lineSpacing: 3 });
    by = four.y + four.height + 24;
    this.h(c, 56, by, 'THE LADDER WIDENS', COL.amber);
    this.p(c, 56, by + 22, 'The first sessions of the deck are gentler: fewer hazards, slower money, a lower par. By the last block the pressure is roughly one and a half times the opening and par is more than twice as high. The era’s own volatility is still the dominant term; the deck adds a slope, not a new mountain.', { wrap: 780, size: 9.5, lineSpacing: 3 });
    this.add.text(56, H - 74, `THE BUDGET IS A PURE FUNCTION OF THE STAGE. THE SAME SEED PRINTS THE SAME ${CAMPAIGN_LENGTH.toLocaleString('en-US')} BUDGETS.`, textStyle(8, COL.dimmer, { mono: true }));

    const x = 880;
    this.h(c, x, 136, 'FOUR SESSIONS, ONE SEED', COL.amber);
    let y = 166;
    const cols = [x, x + 44, x + 120, x + 196, x + 244, x + 292];
    ['LEG', 'MODE', 'PAR', 'FEE', 'FLOOR', 'PRESS'].forEach((t, i) => this.add.text(cols[i], y, t, textStyle(8, COL.dimmer, { mono: true })));
    y += 18;
    const deck = buildCampaign(501622107);
    [0, 25, 51, 103].forEach((idx) => {
      const st = deck[idx];
      const b = sessionBudget(st);
      this.add.text(x, y, String(st.deck).padStart(3, '0'), textStyle(8, COL.paper, { mono: true }));
      this.add.text(x + 44, y, st.modeName.slice(0, 8), textStyle(8, COL.teal, { mono: true }));
      this.add.text(x + 120, y, String(b.par), textStyle(8, COL.amber, { mono: true }));
      this.add.text(x + 196, y, String(b.fee), textStyle(8, COL.amber, { mono: true }));
      this.add.text(x + 244, y, String(b.clientGoal), textStyle(8, COL.paper, { mono: true }));
      this.add.text(x + 292, y, `×${b.pressure.toFixed(2)}`, textStyle(8, COL.dim, { mono: true }));
      y += 24;
    });
    this.add.text(x, y + 12, 'PAR AND FLOOR ARE IN POINTS AND XDR; FEE IS XDR.', textStyle(7, COL.dimmer, { mono: true }));
  }

  pageLives(c) {
    this.h(c, 56, 136, 'THREE SPARE SHIPS, THEN A WIDENING LADDER.', COL.teal, 15);
    const livesIntro = this.p(c, 56, 160, 'A run starts with three extra lives. A death costs a hull, a shield, and one of them; the replacement ship re-enters the corridor at its centre rather than on the surface that killed it. When the spare ships are gone, the run goes to the board.', { wrap: 660, size: 10 });
    this.h(c, 56, livesIntro.y + livesIntro.height + 12, 'THE POINTS LADDER', COL.amber);
    const marks = [2000, 5000, 9000, 14000, 20000, 27000, 35000, 44000];
    const ladder = this.p(c, 56, livesIntro.y + livesIntro.height + 34, `An extra life is awarded at ${marks.map((m) => m.toLocaleString('en-US')).join(', ')} points. The first arrives after about three sessions; each interval is a thousand points longer than the last, so the early game is generous and the late game is earned. Nine spare ships is the ceiling.`, { wrap: 660, size: 9.5, lineSpacing: 3 });
    let y = ladder.y + ladder.height + 26;
    marks.forEach((m, i) => {
      const g = this.add.graphics();
      g.lineStyle(1, COL.amber, 0.6);
      g.lineBetween(56, y + 8, 56 + 640 * (m / 44000), y + 8);
      g.fillStyle(COL.amber, 0.9);
      g.fillCircle(56 + 640 * (m / 44000), y + 8, 3);
      this.add.text(56, y - 10, `LIFE ${i + 1} · ${m.toLocaleString('en-US')}`, textStyle(8, COL.paper, { mono: true }));
      y += 22;
    });
    this.h(c, 760, 136, 'THE CONTROL SURFACE', COL.amber);
    this.p(c, 760, 158, 'Scramble and Section Z use the whole field, Gradius-style. There is no small box in the middle: the ship can reach the top and the bottom, and both are the tape. Contact with the floor or the ceiling closes the position. Vanguard’s walls and the oblique ridge have their own contact rules; the lander still needs a soft pad.', { wrap: 460, size: 9.5, lineSpacing: 3 });
    this.h(c, 760, 300, 'THE WARP IS R, NOT W', COL.teal);
    this.p(c, 760, 322, 'W is thrust on the lander and the rover. The warp moved to R so a hard burn can never open a tunnel by accident. After 20% of a session the HUD shows the warp charge; R picks an unplayed session, pays the rising bonus, and the tunnel handles dive, climb, era and mode transitions from data.', { wrap: 460, size: 9.5, lineSpacing: 3 });
  }

  pageBoard(c) {
    this.h(c, 56, 134, `${STAGES.length} ERAS, IN CHRONOLOGICAL ORDER`, COL.teal);
    let y = 160;
    STAGES.forEach((s, i) => {
      const cur = stageCurrency(s);
      const g = this.add.graphics();
      if (i % 2 === 0) { g.fillStyle(0x0a141a, 1); g.fillRect(50, y - 4, 760, 38); }
      this.add.text(56, y, `${String(i + 1).padStart(2, '0')}`, textStyle(11, COL.amber, { mono: true }));
      this.add.text(88, y, `${s.place}`, textStyle(11, COL.paper, { mono: true }));
      this.add.text(196, y, String(s.from).slice(0, 4), textStyle(10, COL.dim, { mono: true }));
      const inst = s.instrument.length > 29 ? s.instrument.slice(0, 28) + '…' : s.instrument;
      this.add.text(248, y, inst, textStyle(8.5, COL.dim, { mono: true }));
      this.add.text(500, y, s.modeName, textStyle(8.5, COL.teal, { mono: true }));
      this.add.text(668, y, `${cur.name}`, textStyle(8.5, COL.amber, { mono: true }));
      y += 38;
    });
    const x = 860;
    this.h(c, x, 134, 'A NOTE ON THE NUMBERS', COL.amber);
    const anchors = this.p(c, x, 156, 'Anchors are documented closes where a close exists: the Dow at 381.17 on 3 September 1929; the Nikkei at 38,915.87 on 29 December 1989; the S&P at 676.53 on 9 March 2009. The path between anchors is a reconstruction, and the game labels it as one. It is history, not a tick archive.', { wrap: 360, size: 9.5, lineSpacing: 3 });
    let ry = anchors.y + anchors.height + 26;
    this.h(c, x, ry, 'WHY 1602?', COL.teal);
    const why = this.p(c, x, ry + 20, 'Because the VOC is the first permanent joint-stock secondary market, and because the bubble is not a modern invention. The premise asked to go as far back as the exchanges go. Amsterdam goes back to the year the company was chartered.', { wrap: 360, size: 9.5, lineSpacing: 3 });
    ry = why.y + why.height + 26;
    this.h(c, x, ry, 'WHY END AT BITCOIN?', COL.teal);
    this.p(c, x, ry + 20, 'Because it is the first monetary asset in the set with no issuer, a fixed issuance schedule, and a price discovered continuously. The same question — what is money? — arrives in a new grammar. The last leg is a lunar lander again.', { wrap: 360, size: 9.5, lineSpacing: 3 });
  }

  pageCards(c) {
    this.h(c, 56, 136, `${CARDS.length} CARDS, EVERY ONE A REAL IDEA`, COL.teal);
    const cardIntro = this.p(c, 56, 158, 'Clear a leg and the exchange deals three cards. Buy more between legs with banked XDR. Rarity is the conditionality of the idea: common cards are always good, rares need a state, epics change the rules of the leg. Nothing is a stat with a finance noun pasted on: each effect is the concept doing what it does.', { wrap: 760, size: 10 });
    const sample = ['margin', 'print', 'indexation', 'carry', 'too_big', 'long_vol', 'multiplier', 'lender_last', 'gold_peg', 'gamma'];
    let y = cardIntro.y + cardIntro.height + 18;
    sample.forEach((id) => {
      const card = CARDS.find((cc) => cc.id === id);
      if (!card) return;
      this.add.text(56, y, card.name.toUpperCase(), textStyle(10, card.rarity === 'epic' ? COL.pink : card.rarity === 'rare' ? COL.amber : COL.teal, { mono: true, bold: true }));
      this.p(c, 240, y - 1, card.text, { wrap: 640, size: 9, color: COL.dim, lineSpacing: 3 });
      y += 38;
    });
    const x = 920;
    this.h(c, x, 136, 'A CARD IN FULL', COL.amber);
    const g = this.add.graphics();
    g.lineStyle(1, COL.pink, 0.6); g.strokeRect(x, 160, 300, 178);
    g.lineStyle(2, COL.pink, 0.9); g.lineBetween(x, 160, x + 46, 160);
    this.add.text(x + 14, 174, 'LONG VOLATILITY', textStyle(13, COL.pink, { mono: true, bold: true }));
    this.add.text(x + 14, 194, 'EPIC · 6 XDR · VOLATILITY', textStyle(8, COL.dim, { mono: true }));
    this.p(c, x + 14, 216, 'Score from each pickup scales with the local scroll speed: +100% at double speed. You are paid to be uncomfortable.', { wrap: 272, size: 9.5, color: COL.paper });
    this.p(c, x + 14, 302, '“Volatility is the price of admission, not the ride.”', { wrap: 272, size: 8.5, color: COL.amber });
    this.p(c, x, 356, 'The draft is seeded, so a Journey replays the same offers. Cards stack multiplicatively where two discounts would otherwise become a free game.', { wrap: 300, size: 9, color: COL.dim });
  }

  pageLaws(c) {
    this.h(c, 56, 136, 'THE LAWS ARRIVE WHILE YOU ARE FLYING', COL.red);
    const lawIntro = this.p(c, 56, 158, 'Legislative events are not a cutscene. A law flashes the screen, changes the tape’s rate, taxes the leg, opens a corridor or spawns a wave — and then the leg continues under the new rule. The list below is the game’s actual event table, filtered to the acts.', { wrap: 760, size: 10 });
    const laws = EVENTS.filter((e) => e.kind === 'law').slice(0, 18);
    let y = lawIntro.y + lawIntro.height + 16;
    laws.forEach((e) => {
      this.add.text(56, y, e.date, textStyle(8, COL.dimmer, { mono: true }));
      this.add.text(136, y, e.headline, textStyle(9, COL.amber, { mono: true, bold: true }));
      this.add.text(420, y, e.concept.replace(/_/g, ' '), textStyle(8, COL.dim, { mono: true }));
      y += 22;
    });
    this.p(c, 56, y + 12, `ALL ${EVENTS.length} EVENTS ARE DATED AND SOURCED IN THE GAME DATA. THE LAWS ABOVE ARE A SAMPLE, NOT A MODEL OF THE WORLD; THE GAME PRINTS THE CONSEQUENCE IT APPLIES.`, { wrap: 740, size: 8, color: COL.dimmer });
    const x = 900;
    this.h(c, x, 136, 'THE FOUR MOVES', COL.teal);
    const kinds = [
      ['LAW', 'A statute, a decree, a central-bank act. Flashes the frame and changes the rules for the rest of the leg.'],
      ['CRISIS', 'A panic, a default, a collapse. Injects hazards and moves the tape’s tempo.'],
      ['CUSTOM', 'The exchange reprices. Currency weight and client portfolio move.'],
      ['QUIET', 'A date with no event. The tape is the only thing happening.'],
    ];
    let yy = 160;
    kinds.forEach(([k, v]) => {
      this.h(c, x, yy, k, COL.amber, 10);
      this.p(c, x, yy + 16, v, { wrap: 320, size: 9, color: COL.dim });
      yy += 84;
    });
    const g = this.add.graphics();
    g.lineStyle(2, COL.red, 0.8);
    g.strokeCircle(x + 60, 520, 34);
    g.lineStyle(1, COL.red, 0.4);
    g.strokeCircle(x + 60, 520, 48);
    this.add.text(x + 20, 566, 'ALL CAPS IS THE HOUSE VOICE', textStyle(8, COL.dimmer, { mono: true }));
  }

  pageCurios(c) {
    this.h(c, 56, 136, 'RARE INSTRUMENTS, DATED TO THE LEG', COL.amber);
    this.p(c, 56, 158, 'Each era hides one legal artifact in the field: a charter, a decree, a treaty, a lending ceiling. It is not a hazard. It pays a large nominal reward and prints the rule that was actually in force at that moment, with the corollary the game is teaching. Meeting one is rare; its odds and payout rise with the cards and weapon ladders you have already taken, so the build you drafted is answered by the law that finds it.', { wrap: 1060, size: 9.5 });
    const rows = Object.entries(CURIOS);
    rows.forEach(([era, cur], i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 56 + col * 590;
      const y = 218 + row * 54;
      this.add.text(x, y, cur.law.date, textStyle(7.5, COL.dimmer, { mono: true }));
      this.add.text(x + 78, y, cur.name, textStyle(9.5, COL.amber, { mono: true, bold: true }));
      this.add.text(x + 470, y, cur.bias.toUpperCase(), textStyle(7, COL.teal, { mono: true }));
      this.p(c, x, y + 13, cur.law.corollary, { wrap: 520, size: 7.8, color: COL.dim, lineSpacing: 1 });
    });
    this.add.text(56, H - 44, 'SOURCES: THE CITED ACT, DECREE OR TREATY, DATED TO THE TAPE. NO INSTRUMENT IS INVENTED FOR THE GAME.', textStyle(8, COL.dimmer, { mono: true }));
  }

  pageDoctrine(c) {
    this.h(c, 56, 136, 'THEORY KARMA · THE RUN IS AN ARGUMENT', COL.pink);
    this.p(c, 56, 158, `The intake asks ${INTAKE.length} situations before the first launch. Each answer seeds one of four schools. Every card already taken cites a concept and belongs to one school too, weighted so an early decision is sticky: later cards argue with the run, they do not erase it. The aggregate is a continuous alignment with a visible tier (I, II, III) and a real score dividend. It never filters the draft — every card stays in the pool.`, { wrap: 1120, size: 9.5 });
    Object.values(SCHOOLS).forEach((s, i) => {
      const x = 56 + i * 291, y = 226, w = 272, h = 286;
      const g = this.add.graphics();
      c.add(g);
      g.fillStyle(0x081016, 0.95); g.fillRect(x, y, w, h);
      frame(g, x, y, w, h, s.color, 0.45, 10);
      g.fillStyle(s.color, 0.9); g.fillRect(x, y, 4, h);
      this.add.text(x + 18, y + 16, s.name, textStyle(13, s.color, { mono: true, bold: true }));
      this.p(c, x + 18, y + 42, s.premise, { wrap: w - 36, size: 8.5, color: COL.paper, lineSpacing: 2 });
      this.p(c, x + 18, y + 98, s.corollary, { wrap: w - 36, size: 8, color: COL.dim, lineSpacing: 2 });
      this.add.text(x + 18, y + 150, `WEAPON  ${s.weapon.toUpperCase()}`, textStyle(8, COL.amber, { mono: true }));
      this.add.text(x + 18, y + 166, `WEATHER  ${s.weather}`, textStyle(8, COL.teal, { mono: true }));
      this.p(c, x + 18, y + 182, `${QUIRKS[s.id].name}: ${QUIRKS[s.id].note}.`, { wrap: w - 36, size: 8, color: s.color, lineSpacing: 2 });
      this.p(c, x + 18, y + 232, s.quote, { wrap: w - 36, size: 7.5, color: COL.dimmer, lineSpacing: 1 });
    });
    this.h(c, 56, 532, 'THE DECK GETS WILDER THE FARTHER YOU GO', COL.amber, 11);
    this.p(c, 56, 552, 'A settled school sends its own hazards: the market sends a faster arbitrageur, credit a leveraged position that detonates, the state an auditor whose shot taxes the bank, the commons a mutual that shields its neighbours. The odds and the magnitudes rise with deck position. At Conviction III, after five cleared legs, the Llama Run may cross the tape: an original vector menagerie, a friendly stampede, and the game’s homage to the woolly arcade cabinets of the 1980s. The counter-thesis pamphlet is the hidden side quest: when a doctrine settles, the opposing school leaves one in the field. Collecting it records the argument and pays; it changes no card offer.', { wrap: 1120, size: 8.5, lineSpacing: 3 });
  }

  pageClients(c) {
    this.h(c, 56, 136, 'YOU ARE NOT ONLY FLYING FOR A SCORE.', COL.teal, 15);
    this.p(c, 56, 160, 'Each leg has a client outside the field. Their portfolio is marked by your performance: banked coins raise it, damage lowers it. Clear the floor and they are saved; miss it and the campaign report says so. There is no dialog choice — the side quest is how you fly.', { wrap: 780, size: 10 });
    let y = 214;
    CLIENTS.forEach((cl, i) => {
      const col = i % 2;
      if (col === 0 && i) y += 68;
      const x = 56 + col * 600;
      monogram(this, x, y, cl.monogram, cl.tint, 34);
      this.add.text(x + 46, y, cl.name, textStyle(10, COL.paper, { mono: true, bold: true }));
      this.add.text(x + 46, y + 16, `${cl.calling} · floor ${cl.goal} XDR`, textStyle(8, COL.dim, { mono: true }));
      this.p(c, x + 46, y + 30, cl.ask, { wrap: 500, size: 8, color: COL.dim, lineSpacing: 1 });
    });
    this.add.text(56, H - 64, `THE CAMPAIGN IS ${CAMPAIGN_LENGTH.toLocaleString('en-US')} SESSIONS IN ${STAGES.length} ERAS. THE ERAS ARRIVE IN A SEEDED ORDER; EACH DRAWS ALL ${SESSIONS_PER_ERA} GRAMMARS. THE REPORT PRINTS YOUR SCORE, YOUR SECRETS AND WHO SURVIVED IT.`, textStyle(8, COL.dimmer, { mono: true }));
  }

  pageSalon(c) {
    this.h(c, 56, 136, 'REAL PEOPLE, REAL IDEAS, NO LIKENESSES', COL.teal);
    this.p(c, 56, 158, 'The Salon is a cast of investors and economists whose actual work the game uses. Each is a generic Famicom-era bit-raster bust: hat, collar and a typed 8-bit face, never a measured likeness. The idea is cited; the face is a type. Choose one per run; their idea becomes a passive.', { wrap: 760, size: 10 });
    let y = 252;
    ADVISORS.forEach((a, i) => {
      const x = 56 + (i % 3) * 400;
      if (i % 3 === 0 && i) y += 108;
      bust(this, x, y, advisorSpec(a), 2.4, `salon_${a.id}`);
      this.add.text(x + 70, y, a.name, textStyle(9.5, a.tint, { mono: true, bold: true }));
      this.add.text(x + 70, y + 14, `${a.years} · ${a.role}`, textStyle(7.5, COL.dim, { mono: true }));
      this.p(c, x + 70, y + 28, a.effectText, { wrap: 304, size: 7.5, color: COL.dim, lineSpacing: 1 });
    });
    this.add.text(56, H - 62, 'Quotes in the Ledger are attested where a source exists; paraphrases are labelled.', textStyle(8, COL.dimmer, { mono: true }));
  }

  pageMusic(c) {
    this.h(c, 56, 136, 'MUSIC BY DOUGLAS P. STOOTHoff'.toUpperCase(), COL.teal);
    this.p(c, 56, 158, `${MUSIC_CATALOGUE.length} tracks in all: ${MUSIC_CATALOGUE.filter((t) => !t.midi).length} from Doug Stoothoff’s own catalogue (Ogg Vorbis on the web, Opus on the desktop), plus ${MUSIC_CATALOGUE.filter((t) => t.midi).length} real public-domain or CC-licensed scores rendered live by the house Moog. The generated filler is gone. Each score is tied to specific market ids — Baroque for 1720, Viennese romanticism for 1873, Sousa and Joplin piano rolls for 1893, Russian repertoire for 1998. No track is matched by a loose year test; the HUD prints composer, year and credit. N shuffles the cabinet; M toggles it.`, { wrap: 1080, size: 9.5 });
    const byConcept = {};
    for (const t of MUSIC_CATALOGUE) (byConcept[t.concept] ||= []).push(t);
    let y = 248;
    Object.entries(byConcept).slice(0, 15).forEach(([k, list]) => {
      const label = MUSIC_CONCEPTS[k]?.label || k;
      this.add.text(56, y, label.toUpperCase(), textStyle(9, COL.amber, { mono: true }));
      let picks = `${list.length} tracks · ${list.slice(0, 2).map((t) => t.title).join(' / ')}`;
      if (picks.length > 96) picks = picks.slice(0, 95) + '…';
      this.p(c, 390, y - 1, picks, { wrap: 800, size: 8, color: COL.dim, lineSpacing: 1 });
      y += 25;
    });
    this.add.text(56, H - 76, 'The HUD shows title, catalogue serial or MIDI composer, album, year, release letter, credit and the concept cue.', textStyle(8, COL.dim, { mono: true }));
    this.add.text(56, H - 58, 'Streaming buttons open the service in a new tab; public-domain MIDI shows a no-stream credit instead. The run auto-pauses and resumes on return.', textStyle(8, COL.dim, { mono: true }));
  }

  pageLedger(c, page) {
    const slice = CONCEPTS.slice(page * LEDGER_PER_PAGE, page * LEDGER_PER_PAGE + LEDGER_PER_PAGE);
    this.p(c, 56, 132, 'The game’s encyclopedia. Every term the playfield uses is defined here, at college level and then sharpened toward the graduate version. The “in play” line says what it does in this game.', { wrap: 1160, size: 9, color: COL.dim });
    // Two columns, six rows a page. Each row is as tall as its taller cell:
    // definitions vary, and a fixed 84px row cut the long ones into the next.
    let y = 186;
    for (let row = 0; row < LEDGER_PER_PAGE / 2; row++) {
      let rowH = 0;
      for (let col = 0; col < 2; col++) {
        const entry = slice[row * 2 + col];
        if (!entry) continue;
        const x = 56 + col * 600;
        this.add.text(x, y, entry.term, textStyle(11, COL.teal, { mono: true, bold: true }));
        const field = this.p(c, x, y + 16, entry.field.toUpperCase() + ' · ' + entry.src, { wrap: 520, size: 7, color: COL.dimmer, lineSpacing: 1 });
        const def = this.p(c, x, field.y + field.height + 2, entry.def, { wrap: 520, size: 7.6, color: COL.dim, lineSpacing: 1.5 });
        const play = this.p(c, x, def.y + def.height + 2, 'IN PLAY: ' + entry.play, { wrap: 520, size: 7.2, color: COL.amber, lineSpacing: 1 });
        rowH = Math.max(rowH, play.y + play.height - y);
      }
      y += rowH + 12;
    }
  }

  pageCredits(c) {
    this.h(c, 56, 140, 'ECONLANDER', COL.paper, 22);
    this.p(c, 56, 172, `A 2D vector arcade through four centuries of market history. ${STAGES.length} exchanges, ${SESSIONS_PER_ERA} grammars, one question: what is money, and who bears the paper?`, { wrap: 740, size: 11, color: COL.paper });
    const rows = [
      ['Design, code, art, music', 'Douglas P. Stoothoff'],
      ['Jam', 'Cozy AI 2D Sandbox ($0 Tools), December 2026'],
      ['Engine', 'Phaser 4.2.1 (MIT)'],
      ['Assets', 'Original. Every glyph is drawn in code; the music is the author’s catalogue.'],
      ['Data', 'Documented historical closes; interpolated paths are labelled reconstructions.'],
      ['AI tools', 'Free-tier assistants used for drafting, code review and prose. No paid asset generation.'],
      ['Copyright', '© 2026 Douglas P. Stoothoff'],
    ];
    let y = 250;
    rows.forEach(([k, v]) => {
      this.add.text(56, y, k.toUpperCase(), textStyle(8, COL.dim, { mono: true }));
      this.p(c, 340, y - 2, v, { wrap: 760, size: 10, color: COL.paper, lineSpacing: 2 });
      y += 40;
    });
    this.add.text(56, H - 92, 'The copyright line on the title screen settles as candlesticks. That is this game’s cascade, not a reused one.', textStyle(8, COL.dimmer, { mono: true }));
    this.add.text(56, H - 74, 'Thank you for playing. The tape is not over.', textStyle(9, COL.amber, { mono: true }));
  }

  lineCountArt(c) {
    const g = this.add.graphics();
    c.add(g);
    this.lineArt = g;
    const rnd = mulberry32(0x51ce0de);
    const pads = [
      { x: 950, y: 568, w: 104, n: 1 },
      { x: 1122, y: 474, w: 88, n: 2 },
      { x: 640, y: 592, w: 82, n: 3 },
    ];
    const seeds = [
      [[1190, 286], [1040, 208], [810, 270], [744, 424], [856, 526], [1080, 566]],
      [[720, 174], [560, 250], [472, 418], [620, 566], [904, 478], [1186, 612]],
      [[196, 292], [344, 172], [528, 212], [714, 350], [506, 538], [214, 500]],
    ];
    this.linePads = pads;
    this.lineLanders = seeds.map((points, i) => ({
      pad: pads[i], points,
      offset: rnd(),
      period: 10.5 + i * 1.7,
      color: i === 0 ? COL.amber : i === 1 ? COL.teal : COL.violet,
    }));
    this.lineT = 0;
    this.lineArtTimer = this.time.addEvent({
      delay: 33, loop: true,
      callback: () => { this.lineT += 0.033; this.drawLineArt(); },
    });
    this.drawLineArt();
  }

  drawLineArt() {
    const g = this.lineArt;
    if (!g || !g.active) return;
    const t = this.lineT;
    g.clear();
    // The pads are the only fixed promises on the page.
    for (const p of this.linePads) {
      g.lineStyle(1, COL.teal, 0.35);
      g.lineBetween(p.x - p.w / 2, p.y, p.x + p.w / 2, p.y);
      g.lineBetween(p.x - p.w / 2, p.y, p.x - p.w / 2 + 8, p.y - 9);
      g.lineBetween(p.x + p.w / 2, p.y, p.x + p.w / 2 - 8, p.y - 9);
      for (let i = 0; i < 5; i++) {
        const on = (Math.floor(t * 2 + i + p.n) % 5) === 0;
        g.fillStyle(on ? COL.amber : COL.dimmer, on ? 0.9 : 0.35);
        g.fillRect(p.x - p.w / 2 + 10 + i * (p.w - 20) / 4, p.y + 4, 2, 2);
      }
      drawStrokeText(g, `PAD 0${p.n}`, p.x - p.w / 2, p.y + 12, { size: 6.5, color: COL.dimmer, alpha: 0.8, tracking: 0.6 });
    }
    for (const l of this.lineLanders) {
      const cycle = (t / l.period + l.offset) % 1;
      let x, y, angle = 0, thrust = 0, landed = false;
      if (cycle < 0.64) {
        const u = cycle / 0.64;
        [x, y] = catmull(l.points, u);
        const [x2, y2] = catmull(l.points, Math.min(1, u + 0.01));
        angle = Math.atan2(-(x2 - x), -(y2 - y));
        thrust = 0.65 + 0.35 * Math.sin(t * 5 + l.offset * 9);
        // A faint flight line is the elaborate path, not a teleport.
        g.lineStyle(1, l.color, 0.08);
        let prev = null;
        for (let k = 0; k <= 32; k++) {
          const q = catmull(l.points, k / 32);
          if (prev) g.lineBetween(prev[0], prev[1], q[0], q[1]);
          prev = q;
        }
      } else if (cycle < 0.76) {
        const u = easeInOut((cycle - 0.64) / 0.12);
        const [px, py] = l.points[l.points.length - 1];
        x = px + (l.pad.x - px) * u;
        y = py + (l.pad.y - 42 - py) * u;
        angle = (1 - u) * 0.35;
        thrust = 1 - u * 0.7;
      } else if (cycle < 0.86) {
        const u = easeInOut((cycle - 0.76) / 0.10);
        x = l.pad.x;
        y = l.pad.y - 42 + 42 * u;
        thrust = Math.max(0, 0.35 * (1 - u));
        landed = u > 0.97;
      } else if (cycle < 0.93) {
        x = l.pad.x; y = l.pad.y; landed = true;
        g.lineStyle(1, l.color, 0.35 * (1 - (cycle - 0.86) / 0.07));
        g.strokeCircle(l.pad.x, l.pad.y, 8 + 26 * ((cycle - 0.86) / 0.07));
      } else {
        const u = (cycle - 0.93) / 0.07;
        x = l.pad.x + Math.sin(u * 6) * 20;
        y = l.pad.y - 120 * u;
        thrust = 0.8;
      }
      if (landed) {
        g.fillStyle(l.color, 0.8);
        g.fillRect(l.pad.x - l.pad.w / 2, l.pad.y - 2, l.pad.w, 2);
      }
      shipLander(g, x, y, angle, thrust, 0.62, landed ? l.color : COL.paper);
    }
  }

  pageLineCount(c) {
    this.lineCountArt(c);
    const g = this.add.graphics();
    c.add(g);
    drawStrokeText(g, 'LINE COUNT', 56, 128, { size: 30, color: COL.paper, weight: 1.8, tracking: 2.4 });
    drawStrokeText(g, 'ONE TABLE · TWO READERS · ROADMAP.MD AND THIS PAGE', 56, 172, { size: 8.5, color: COL.teal, tracking: 1.2 });

    g.fillStyle(0x081016, 0.82);
    g.fillRect(56, 194, 760, 286);
    frame(g, 56, 194, 760, 286, COL.teal, 0.45, 10);
    g.fillStyle(COL.teal, 0.9); g.fillRect(56, 194, 3, 286);

    const cols = { label: 76, files: 520, lines: 646, bytes: 792 };
    const row = (y, label, files, lines, bytes, color = COL.paper, alpha = 1) => {
      drawStrokeText(g, label, cols.label, y, { size: 9.2, color, alpha, tracking: 0.7 });
      drawStrokeText(g, String(files), cols.files, y, { size: 9.2, color, alpha, align: 'right', tracking: 0.4 });
      drawStrokeText(g, String(lines), cols.lines, y, { size: 9.2, color, alpha, align: 'right', tracking: 0.4 });
      drawStrokeText(g, String(bytes), cols.bytes, y, { size: 9.2, color, alpha, align: 'right', tracking: 0.2 });
    };
    row(210, 'LANGUAGE / LAYER', 'FILES', 'LINES', 'BYTES', COL.dimmer, 0.9);
    g.lineStyle(1, COL.grid, 0.65); g.lineBetween(70, 228, 802, 228);
    let y = 244;
    for (const r of LINECOUNT.rows) {
      row(y, r.label, r.files.toLocaleString('en-US'), r.lines.toLocaleString('en-US'), r.bytes.toLocaleString('en-US'), COL.dim, 0.94);
      g.lineStyle(1, COL.dimmer, 0.28); g.lineBetween(70, y + 20, 802, y + 20);
      y += 38;
    }
    g.lineStyle(1, COL.amber, 0.55); g.lineBetween(70, y + 2, 802, y + 2);
    row(y + 16, 'TOTAL (AUTHORED)', LINECOUNT.total.files.toLocaleString('en-US'), LINECOUNT.total.lines.toLocaleString('en-US'), LINECOUNT.total.bytes.toLocaleString('en-US'), COL.amber, 1);

    // The right column states the tandem explicitly, then leaves the pads room.
    drawStrokeText(g, 'TANDEM', 858, 132, { size: 13, color: COL.amber, tracking: 1.4 });
    const lines = [
      'THE ROADMAP BLOCK AND THIS',
      'SPLASH PAGE READ THE SAME',
      'GENERATED ROWS:',
      'LIVE/JS/DATA/LINECOUNT.JS.',
      'REGENERATE WITH',
      'NODE TOOLS/LINECOUNT.MJS.',
      'THE NUMBERS CANNOT DRIFT.',
    ];
    lines.forEach((line, i) => drawStrokeText(g, line, 858, 158 + i * 17, { size: 7.4, color: i < 3 ? COL.dim : COL.dimmer, tracking: 0.6 }));
    drawStrokeText(g, 'THE SAME CONTRACT AS RIDERS:', 858, 294, { size: 7.2, color: COL.teal, tracking: 0.5 });
    drawStrokeText(g, 'COUNT ONCE, READ TWICE.', 858, 310, { size: 7.2, color: COL.teal, tracking: 0.5 });

    drawStrokeText(g, 'GENERATED SOURCE · VENDORED PHASER, MUSIC CATALOGUE, SCREENSHOTS AND BUILDS EXCLUDED', 56, 524, { size: 6.8, color: COL.dimmer, tracking: 0.35 });
  }

  pageMade(c) {
    this.h(c, 56, 136, 'HOW THIS WAS MADE', COL.teal);
    const intro = this.p(c, 56, 158, 'Made in the jam window with free tools only. The browser build is JavaScript; the extra languages do real work, and each has a JavaScript twin so the zip always plays. The 0.72 cut is a constraint pass: the financial graph is solid in every grammar that draws it, hit i-frames no longer buy a free ride through it, the ninth extra ship is the last of the session, Moon craters are pits for their whole footprint, and a live tutorial teaches the first landing.', { wrap: 760, size: 10 });
    const langs = [
      ['JavaScript', 'the game, the projections, the HUD, the market tape and every vector glyph'],
      ['Node.js', 'the dev server, the build and packaging pipeline, and every test harness'],
      ['Python', 'PKZIP archive writing, icon generation and checksum manifests'],
      ['HTML/CSS', 'the shell, the touch surface and safe-area layout'],
      ['Electron', 'the Windows wrap; Opus twins are unpacked from the asar'],
    ];
    let y = intro.y + intro.height + 14;
        langs.forEach(([k, v]) => {
      c.add(this.add.text(56, y, k, textStyle(10.5, COL.amber, { mono: true, bold: true })));
      const d = this.p(c, 300, y + 1, v, { wrap: 520, size: 9, color: COL.dim, lineSpacing: 3 });
      y += d.height + 10;
    });
    y += 4;
    this.h(c, 56, y, 'WHAT IS DEFERRED', COL.amber);
    const deferred = this.p(c, 56, y + 20, `The WebAssembly market kernel now ships with a JavaScript twin. The web build loads the kernel and reads its tape through it; a file:// build that cannot fetch the module keeps the JavaScript path authoritative, so the desktop still plays. The ${CAMPAIGN_LENGTH.toLocaleString('en-US')}-session deck is shipped, not catalogued: ${STAGES.length} eras, ${SESSIONS_PER_ERA} grammars, one of every grammar in every era. No decorative language graft ships; the kernel has one job and a parity test that can fail it.`, { wrap: 760, size: 9 });
    y = deferred.y + deferred.height + 42;
    this.h(c, 56, y, 'THE BUILD', COL.amber);
    const build = this.p(c, 56, y + 20, 'Four archives — playable HTML for itch, FULL source, ARCHIVE_FULL, and a Steam-shaped depot — plus a portable Electron Windows executable. The itch build carries Ogg Vorbis twins; the executable carries Opus. Masters are untouched.', { wrap: 760, size: 9 });
    y = build.y + build.height + 42;
    this.h(c, 56, y, 'THE RULES WE KEPT', COL.green);
    this.p(c, 56, y + 20, 'Zero-cost tools. Two dimensions. Every track is the author’s own work; every glyph is generated; every historical claim is sourced or labelled a reconstruction. No paid asset packs, no licensed likenesses, no third-party recordings.', { wrap: 760, size: 9 });
    const g = this.add.graphics();
    g.lineStyle(1, COL.teal, 0.4);
    g.strokeRect(860, 150, 360, 442);
    exchangeGlyph(g, 1040, 208, 34, COL.teal);
    this.add.text(884, 260, 'THE PROMPT THAT MADE IT', textStyle(9, COL.amber, { mono: true }));
    this.p(c, 884, 278, '“The mountains are all the financial markets in the world’s historical graphs… the raster-skin depicts historical events… key the music to the academic economic concepts.”', { wrap: 312, size: 8.5, color: COL.dim, lineSpacing: 2 });
    this.add.text(884, 380, 'THE HALLUCINATION WE KEPT', textStyle(9, COL.amber, { mono: true }));
    this.p(c, 884, 398, 'An early draft insisted a “1801 Amsterdam futures exchange” existed. It did not. The anchor table now carries a sourcing note, and the game says “reconstruction” on the placard instead of pretending to a tick archive.', { wrap: 312, size: 8.5, color: COL.dim, lineSpacing: 2 });
    this.add.text(884, 512, '— Douglas P. Stoothoff, December 2026', textStyle(9, COL.amber, { mono: true }));
  }
}

Object.assign(SplashScene.prototype, SplashPagesV071);
