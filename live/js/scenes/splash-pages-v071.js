/**
 * The v0.71 tutorial insert for the splash deck.
 *
 * This file is imported as a mixin by splash.js so the four new pages do not
 * turn an already large scene into a second file of one thousand lines. The
 * pages use the same ReadingPanel/Flow contract as the command reference:
 * large type, measured wrapping, a visible scrollbar when the page runs long.
 */
import { COL, textStyle } from '../core/theme.js';
import { Flow } from '../systems/reading.js';
import { buildCampaign, CAMPAIGN_LENGTH, SESSIONS_PER_ERA, MODE_CONTROL, MODE_NAMES } from '../data/campaign.js';
import { sessionBudget } from '../systems/budget.js';
import { clientForStage } from '../data/npcs.js';
import { shipLander, shipDart } from '../systems/vectors.js';

function fmtDate(s) {
  return String(s || '').slice(0, 10);
}

export const SplashPagesV071 = {
  pageStart(c) {
    const f = new Flow(this, this.panel, { x: 62, y: 128, w: 1120, gap: 10 });
    f.h('A RUN IS A LOOP, NOT A MENU.', { size: 20, color: COL.teal });
    f.p('You will make four decisions between every flight: which advisor, which card, which portal, and whether to save. Everything else is flying. The game never asks you to memorise a spreadsheet; it asks you to read the tape in front of you.', { size: 14, color: COL.paper });

    // A real diagram of the loop: five stations on a line, not another table.
    const dy = f.y + 6;
    const g = this.add.graphics();
    c.add(g);
    g.lineStyle(1, COL.teal, 0.45);
    g.lineBetween(170, dy + 42, 1070, dy + 42);
    const stops = [
      ['01', 'HANGAR', 'choose one advisor'],
      ['02', 'FLY', 'read the HUD, clear the objective'],
      ['03', 'LAND / CLEAR', 'bank the money, close the leg'],
      ['04', 'DRAFT', 'take one card or fly on'],
      ['05', 'PORTAL / NEXT', 'choose the next unplayed window'],
    ];
    stops.forEach(([n, title, note], i) => {
      const x = 170 + i * 225;
      g.fillStyle(0x0a141a, 0.98); g.fillCircle(x, dy + 42, 18);
      g.lineStyle(2, i === 0 ? COL.green : COL.teal, 0.9); g.strokeCircle(x, dy + 42, 18);
      this.add.text(x, dy + 42, n, textStyle(10, i === 0 ? COL.green : COL.teal, { mono: true, bold: true })).setOrigin(0.5);
      this.add.text(x, dy + 70, title, textStyle(12, COL.paper, { mono: true, bold: true })).setOrigin(0.5);
      this.add.text(x, dy + 88, note, textStyle(10, COL.dim, { mono: true, wrap: 180, align: 'center' })).setOrigin(0.5, 0);
    });
    f.y = dy + 130;

    f.h('THE FIVE THINGS THAT ACTUALLY MATTER', { size: 18, color: COL.amber });
    f.bullet('READ THE TOP LINE. It names the place, the year, the grammar, and the objective. If you only read one thing, read this.', { color: COL.paper });
    f.bullet('THE OBJECTIVE IS THE LEVEL. Every grammar has one; the HUD prints it in amber and marks the nearest live target with a ring. You do not have to discover the win condition.', { color: COL.paper });
    f.bullet('PAR AND FEE ARE THE SESSION’S BUSINESS. Par is the score the exchange expects; the fee is paid in XDR at the close. Clear the objective first, then chase the par.', { color: COL.paper });
    f.bullet('PAUSE IS P. The tape stops, and the command reference is one key away: H. You can save a Journey with J and load it with K. Nothing is lost by looking.', { color: COL.paper });
    f.bullet('THE WARP IS R. It opens after 20% of the leg, or immediately if a rare target drops a portal. It never skips a session; it reorders the deck.', { color: COL.paper });

    f.space(8);
    f.h('THE HUD, TOP TO BOTTOM', { size: 18, color: COL.teal });
    f.p('This is the same information the flight screen carries. The top rail is orientation; the left stack is survival; the bottom rail is the business of the leg. The chart itself is the level.', { size: 13 });
    const hud = this.add.graphics();
    c.add(hud);
    const hx = f.x, hy = f.y + 6, hw = 1000, hh = 230;
    hud.fillStyle(0x081016, 0.92); hud.fillRect(hx, hy, hw, hh);
    hud.lineStyle(1, COL.teal, 0.45); hud.strokeRect(hx, hy, hw, hh);
    hud.lineStyle(1, COL.grid, 0.6); hud.lineBetween(hx, hy + 34, hx + hw, hy + 34);
    hud.lineBetween(hx, hy + 178, hx + hw, hy + 178);
    hud.lineStyle(1, COL.amber, 0.35); hud.lineBetween(hx + 118, hy + 34, hx + 118, hy + 178);
    this.add.text(hx + 14, hy + 8, 'PLACE · YEAR', textStyle(12, COL.paper, { mono: true })).setDepth(2); c.add(this.children.list[this.children.list.length - 1]);
    this.add.text(hx + 14, hy + 22, 'EXCHANGE · INSTRUMENT', textStyle(8, COL.dim, { mono: true })); c.add(this.children.list[this.children.list.length - 1]);
    this.add.text(hx + 510, hy + 8, 'DATE', textStyle(12, COL.paper, { mono: true })); c.add(this.children.list[this.children.list.length - 1]);
    this.add.text(hx + 510, hy + 22, 'SESSION CLOCK · 15-MIN MARKS', textStyle(8, COL.dim, { mono: true })); c.add(this.children.list[this.children.list.length - 1]);
    this.add.text(hx + hw - 14, hy + 8, 'SCORE', textStyle(12, COL.paper, { mono: true })).setOrigin(1, 0); c.add(this.children.list[this.children.list.length - 1]);
    this.add.text(hx + 14, hy + 44, 'OBJECTIVE', textStyle(10, COL.amber, { mono: true })); c.add(this.children.list[this.children.list.length - 1]);
    this.add.text(hx + 14, hy + 60, 'CONDITIONS', textStyle(8, COL.dimmer, { mono: true })); c.add(this.children.list[this.children.list.length - 1]);
    this.add.text(hx + 14, hy + 188, 'HULL / SHIELD / FUEL', textStyle(9, COL.red, { mono: true })); c.add(this.children.list[this.children.list.length - 1]);
    this.add.text(hx + 14, hy + 202, 'CLIENT PORTFOLIO', textStyle(9, COL.paper, { mono: true })); c.add(this.children.list[this.children.list.length - 1]);
    this.add.text(hx + 510, hy + 188, 'PAR · FEE · PRESSURE · WARP CHARGE', textStyle(9, COL.amber, { mono: true })).setOrigin(0.5, 0); c.add(this.children.list[this.children.list.length - 1]);
    this.add.text(hx + hw - 14, hy + 188, 'TAPE % · RATE', textStyle(9, COL.dim, { mono: true })).setOrigin(1, 0); c.add(this.children.list[this.children.list.length - 1]);
    this.add.text(hx + 14, hy + 128, 'THE CHART IS THE LEVEL. THE CURVE IS THE HISTORY; THE OBJECTS ARE THE SESSION.', textStyle(8, COL.dimmer, { mono: true })); c.add(this.children.list[this.children.list.length - 1]);
    // Mini ship + target, so the diagram is demonstrative rather than a label.
    shipDart(hud, hx + 270, hy + 120, 0, 0, 1.2, COL.green);
    hud.lineStyle(1, COL.amber, 0.7); hud.strokeCircle(hx + 340, hy + 120, 20);
    hud.lineStyle(1, COL.amber, 0.35); hud.lineBetween(hx + 292, hy + 120, hx + 320, hy + 120);
    this.add.text(hx + 270, hy + 144, 'YOU', textStyle(8, COL.green, { mono: true })).setOrigin(0.5); c.add(this.children.list[this.children.list.length - 1]);
    this.add.text(hx + 340, hy + 144, 'NEXT TARGET', textStyle(8, COL.amber, { mono: true })).setOrigin(0.5); c.add(this.children.list[this.children.list.length - 1]);
    f.y = hy + hh + 16;

    f.h('WHAT “CLEAR” MEANS', { size: 17, color: COL.green });
    f.p('The exact verb is different in every grammar — land the pads, shoot the locks, take the relics, hold the beach — but the contract is the same: the objective counter reaches its target, the stage closes, and the client’s floor is marked. A cleared leg is a paying line. A missed floor is still a flown leg, but the report remembers it.', { size: 13 });
  },

  pageFirstLeg(c) {
    const f = new Flow(this, this.panel, { x: 62, y: 128, w: 1120, gap: 10 });
    const deck = buildCampaign(501622107);
    const sample = deck.find((s) => s.mode === 'lander') || deck[0];
    const budget = sessionBudget(sample);
    const client = clientForStage(sample.baseId);

    f.h('WORKED EXAMPLE · ONE LEG FROM THE TITLE SCREEN', { size: 20, color: COL.teal });
    f.p(`The deck below is a real first stop from seed 501622107: ${sample.place}, ${String(sample.from).slice(0, 4)}, ${sample.modeName}. Your own seed may start elsewhere; the sequence is identical.`, { size: 14, color: COL.paper });
    const card = this.add.graphics(); c.add(card);
    const cy = f.y + 8;
    card.fillStyle(0x081016, 0.96); card.fillRect(62, cy, 1080, 116);
    card.lineStyle(1, COL.amber, 0.45); card.strokeRect(62, cy, 1080, 116);
    card.lineStyle(2, COL.amber, 0.85); card.lineBetween(62, cy, 122, cy);
    this.add.text(82, cy + 14, `${sample.place} · ${String(sample.from).slice(0, 4)} · ${sample.modeName}`, textStyle(17, COL.paper, { mono: true, bold: true })); c.add(this.children.list[this.children.list.length - 1]);
    this.add.text(82, cy + 42, `OBJECTIVE  ${sample.objective}`, textStyle(12, COL.amber, { mono: true })); c.add(this.children.list[this.children.list.length - 1]);
    this.add.text(82, cy + 62, `CLIENT  ${client.name} · FLOOR ${budget.clientGoal} XDR`, textStyle(11, COL.teal, { mono: true })); c.add(this.children.list[this.children.list.length - 1]);
    this.add.text(82, cy + 82, `BUDGET  PAR ${budget.par} · FEE ${budget.fee} XDR · PRESSURE ×${budget.pressure.toFixed(2)} · CONDITIONS ${budget.conditionLabel}`, textStyle(10, COL.dim, { mono: true })); c.add(this.children.list[this.children.list.length - 1]);
    this.add.text(82, cy + 98, `SESSION ${sample.session}/${SESSIONS_PER_ERA} · LEG ${sample.n} OF ${CAMPAIGN_LENGTH.toLocaleString('en-US')}`, textStyle(9, COL.dimmer, { mono: true })); c.add(this.children.list[this.children.list.length - 1]);
    f.y = cy + 134;

    f.h('THE FIRST SIXTY SECONDS', { size: 18, color: COL.amber });
    f.keyRow('1 · SPACE', 'START', 'The title screen is the attract mode. SPACE starts a run; X opens this manual without starting.', { color: COL.green });
    f.keyRow('2 · CLICK', 'CHOOSE AN ADVISOR', 'The hangar deals three advisors. Click one, then SPACE / ENTER. Their idea becomes a passive for the whole run.', { color: COL.teal });
    f.keyRow('3 · 1 / 2', 'ANSWER OR SKIP THE INTAKE', 'The intake asks eight situations. 1 and 2 answer, S skips the whole battery. There are no right answers; the aggregate becomes Theory Karma.', { color: COL.amber });
    f.keyRow('4 · READ', 'THE HUD', 'Place and year, exchange and instrument, objective and conditions, hull/shield/fuel, par/fee/pressure, tape percentage and rate. The controls line is at the foot.', { color: COL.paper });
    f.keyRow('5 · FLY', 'CLEAR THE OBJECTIVE', 'Arrow keys or WASD move; SPACE fires; B is the grammar’s secondary verb; Z/X/C are the instruments. The golden ring and dotted tether mark the next objective.', { color: COL.teal });
    f.keyRow('6 · LAND', 'TAKE THE MONEY', 'Coins and notes bank when you touch them. On the lander, touch down under 120 vertical / 85 lateral speed. A cleared leg opens the draft.', { color: COL.green });
    f.keyRow('7 · CLICK', 'TAKE ONE CARD', 'Three offers. Take one, buy one from the counter, or press SPACE to fly the next leg with the cards you already hold. L opens the Ledger.', { color: COL.violet });
    f.keyRow('8 · R', 'CHOOSE A PORTAL', 'After 20% of the leg — or with a rare portal — R opens three destinations. The first is a different era whenever one remains. The bonus is paid on selection.', { color: COL.pink });
    f.keyRow('9 · P / H', 'PAUSE OR ASK FOR HELP', 'P holds the tape. H opens the command reference from pause or from the flight itself. ESC is the way back; it never leaves the game.', { color: COL.dim });

    f.space(8);
    f.h('THE LANDER CHECKLIST', { size: 18, color: COL.green });
    f.p('The lander is the only grammar where the table is also the runway. The safe envelope is deliberately generous: vertical speed under 120 and horizontal under 85. Hold ↑/W to burn, tap ←/→ to rotate, and let the pad come to you rather than chasing it sideways at speed.', { size: 13 });
    f.bullet('The fuel bar is money. Every burn is a spend, but a missed pad costs the whole leg.', { color: COL.paper });
    f.bullet('The landing pads are the only fixed promises on the page; the chart between them is not a target.', { color: COL.paper });
    f.bullet('A go-around is legal. Ballast slows the chart; the next approach is wider.', { color: COL.amber });
    f.p(`THIS EXAMPLE: ${sample.objective} · ${MODE_CONTROL[sample.mode] || 'ARROWS FLY · SPACE FIRE'}`, { size: 12, color: COL.teal });
    shipLander(this.add.graphics(), 1120, f.y + 22, 0, 0.6, 1.5, COL.paper);
  },

  pageCommands(c) {
    const f = new Flow(this, this.panel, { x: 62, y: 128, w: 1120, gap: 8 });
    f.h('THE COMMAND REFERENCE IS ALSO AN OVERLAY.', { size: 20, color: COL.amber });
    f.p('Press H from the flight or from the pause menu and this reference opens over the exact screen you left. H or ESC closes it. The version here is the same table; it is duplicated because a manual you cannot open while flying is not a manual.', { size: 14, color: COL.paper });
    f.keyRow('H', 'OPEN / CLOSE THE REFERENCE', 'From flight, pause or this deck. It is modal, scrollable and leaves the run exactly where it was.', { color: COL.pink });
    f.keyRow('P / ESC', 'PAUSE THE FLIGHT', 'Stops the tape and opens RESUME, SAVE, LOAD, OPTIONS, LEDGER, COMMAND REFERENCE, this deck, and TITLE.', { color: COL.dim });
    f.keyRow('J / K', 'SAVE / LOAD', 'Journey save is local. A load restarts the current leg from the saved stage index.', { color: COL.green });
    f.keyRow('R', 'WARP', 'Opens the portal choice. The charge gate is 20%, cut by par and by a settled doctrine.', { color: COL.pink });
    f.keyRow('Z / X / C', 'PULSE / LANCE / SEEKER', 'The three instruments. Upgrade cores drop in every grammar and persist for the run.', { color: COL.violet });
    f.keyRow('M / N', 'MUSIC / SHUFFLE MUSIC', 'M toggles the score; N draws a different track from the curated cabinet and never repeats the one playing.', { color: COL.teal });
    f.keyRow('U', 'FLIGHT SCHOOL', 'Opens the live tutorial card in flight. It waits for a real rotate, burn or shot before it advances. The title screen starts the same lesson on the Amsterdam lander.', { color: COL.green });
    f.keyRow('L / X / T', 'LEDGER / SPLASH / TITLE', 'The between-leg keys. They work from pause and from the hangar where the screen says so.', { color: COL.teal });

    f.space(8);
    f.h(`ALL ${Object.keys(MODE_NAMES).length} GRAMMARS · WHAT THE HUD WILL ASK`, { size: 18, color: COL.teal });
    f.p('The left column is the grammar’s name. The right column is the objective and the exact control line the HUD prints in that session. This is the full table, not a sampler.', { size: 13 });
    for (const [mode, name] of Object.entries(MODE_NAMES)) {
      f.row(name, `${MODE_CONTROL[mode] || 'ARROWS MOVE · SPACE FIRE'}`, {
        leftW: 230, size: 11.5, leftColor: COL.teal, rightColor: COL.paper, gap: 6,
      });
    }
    f.space(14);
    f.p('THE TAPE IS THE SAME IN EVERY GRAMMAR. THE PROJECTION IS THE LEVEL. WHEN IN DOUBT, READ THE OBJECTIVE LINE AND PRESS H.', { size: 11, color: COL.dimmer });
  },

  pageTrouble(c) {
    const f = new Flow(this, this.panel, { x: 62, y: 128, w: 1120, gap: 10 });
    f.h('THE FIVE MOST COMMON DEAD ENDS', { size: 20, color: COL.red });
    f.p('None of these is a bug in the tape. They are the five places a new pilot stops, and the exact answer for each.', { size: 14, color: COL.paper });

    f.h('1 · “I DON’T KNOW WHAT TO DO.”', { size: 17, color: COL.amber });
    f.p('Look at the amber objective line under the top rail. It names the verb and the live counter. The nearest target has a pulsing ring and a dotted tether from your ship. Press H for the full command reference; it opens over the flight without ending the leg.', { size: 13 });
    f.h('2 · “I HAVE NO ENEMIES.”', { size: 17, color: COL.amber });
    f.p('Some grammars are about the terrain, a lock, a beach or a tower, not a kill count. Check the objective: if it says TAKE, LAND, HOLD, CLIMB or CLEAR, the target is an object, not a body. If the grammar is a vertical shooter and the sky is empty, wait for the next formation; the spawner is paced by the session’s pressure, and the first wave is deliberately late enough to read the HUD.', { size: 13 });
    f.h('3 · “I CANNOT LAND.”', { size: 17, color: COL.amber });
    f.p('The lander wants vertical speed under 120 and lateral under 85. Rotate with ←/→ or A/D, burn with ↑/W, and do not chase the pad sideways at full speed. The fuel bar is money; a go-around is cheaper than a crash. The pad’s promise is the only fixed line on the chart.', { size: 13 });
    f.h('4 · “THE WARP IS LOCKED.”', { size: 17, color: COL.amber });
    f.p('Warp opens after 20% of the leg. Beating par cuts the gate, and a settled doctrine cuts it further. A rare target can drop a portal token; that token opens the screen before the gate and is spent only when you choose a destination. R is the key; W is thrust.', { size: 13 });
    f.h('5 · “THE TEXT IS CUT OFF.”', { size: 17, color: COL.amber });
    f.p('v0.71 makes every long page a clipped reading surface. A vertical bar appears at the right when there is more page, and a horizontal bar appears only when a table is wider than the frame. Use the wheel, ↑/↓, Page Up/Page Down, Home/End, or drag the bar. The splash and the Ledger use the same contract.', { size: 13 });

    f.space(10);
    f.h('ON A PHONE', { size: 18, color: COL.green });
    f.p('Landscape is recommended. The thumb-stick appears bottom-left; FIRE, THRUST and DRIFT are bottom-right. The DOM buttons honour the safe area and are never smaller than a fingertip. Pause and music sit in the top bar, outside the playfield.', { size: 13 });
    f.h('IF YOU ARE STILL STUCK', { size: 18, color: COL.teal });
    f.p('Press P, then L. The Ledger defines every term the HUD prints, and the same pause panel opens this manual. The game never hides the answer behind a choice you already made.', { size: 13 });
  },
};
