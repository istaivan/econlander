#!/usr/bin/env node
/**
 * tools/boundsaudit.mjs — every positional clear gate must sit inside the
 * movement rectangle of the grammar that owns it.
 *
 * The v0.60 lander report was a range failure, not a bad pad table: a go-around
 * gave +30 fuel for a pad up to 952 px away. This audit cannot measure fuel,
 * but it does stop the other half of the class — an objective or exit drawn
 * outside the x/y clamp — from ever shipping. Fuel range for the lander is
 * checked separately by tools/rangecheck.mjs.
 *
 *   node tools/boundsaudit.mjs
 */
import { buildCampaign } from '../live/js/data/campaign.js';

const W = 1280, TOP = 96, BOT = 604;
const X = (min, max) => ({ min, max });
const Y = (min, max) => ({ min, max });

// Mirrors the clamp() calls in live/js/scenes/play.js updateShip(). Only the
// grammars with a positional objective or exit need a row.
const BOUNDS = {
  breach:       { x: X(60, W - 70),  y: Y(TOP + 40, BOT - 40) },
  facility:     { x: X(50, W - 50),  y: Y(TOP + 40, BOT - 40) },
  intruder:     { x: X(70, W - 70),  y: Y(TOP + 40, BOT - 40) },
  aftermath:    { x: X(70, W - 70),  y: Y(TOP + 40, BOT - 40) },
  labyrinth:    { x: X(70, W - 70),  y: Y(TOP + 40, BOT - 40) },
  orchard:      { x: X(70, W - 70),  y: Y(TOP + 40, BOT - 40) },
  turnstile:    { x: X(70, W - 70),  y: Y(TOP + 40, BOT - 40) },
  hive:         { x: X(70, W - 70),  y: Y(TOP, BOT - 20) },
  orbitwatch:   { x: X(60, W - 60),  y: Y(TOP + 80, BOT - 40) },
  vault:        { x: X(70, W - 70),  y: Y(TOP + 60, BOT - 50) },
  tower:        { x: X(90, W - 90),  y: Y(170, 480) },
  keep:         { x: X(90, W - 90),  y: Y(170, 480) },
  minecart:     { x: X(120, W - 120), y: Y(TOP, BOT) },
  gravitywell:  { x: X(60, W - 60),  y: Y(TOP + 40, BOT - 40) },
  lander:       { x: X(18, W - 18),  y: Y(TOP + 10, BOT + 40) },
  field:        { x: X(46, W - 46),  y: Y(TOP + 26, BOT - 26) },
};

const rows = [];
function check(mode, label, x, y, marginX = 0, marginY = 0) {
  const b = BOUNDS[mode];
  const passX = x - marginX >= b.x.min && x + marginX <= b.x.max;
  const passY = y == null || (y - marginY >= b.y.min && y + marginY <= b.y.max);
  rows.push({ mode, label, x: Math.round(x), y: y == null ? null : Math.round(y), pass: passX && passY,
    detail: `${mode} x ${b.x.min}..${b.x.max}${y == null ? '' : ` y ${b.y.min}..${b.y.max}`}` });
}

// Static objective tables, exactly as buildObjectives() places them.
const cases = {
  breach: [['lock', W * 0.3, null], ['lock', W * 0.55, null], ['lock', W * 0.8, null], ['hatch', W - 100, null]],
  facility: [['case', W * 0.28, null], ['case', W * 0.52, null], ['case', W * 0.76, null], ['door', W - 90, null]],
  labyrinth: [['seal', W - 190, 190], ['seal', W - 190, 340], ['seal', W - 190, 490], ['door', W - 100, null]],
  orchard: [['fruit', W - 190, 190], ['fruit', W - 190, 340], ['fruit', W - 190, 490], ['door', W - 100, null]],
  turnstile: [['gate', W - 190, 190], ['gate', W - 190, 340], ['gate', W - 190, 490], ['door', W - 100, null]],
  intruder: [['relic', 220, 180], ['relic', 1060, 305], ['relic', 220, 435], ['relic', 1060, 555], ['door', W - 100, null]],
  aftermath: [['relic', 220, 180], ['relic', 1060, 305], ['relic', 220, 435], ['relic', 1060, 555], ['door', W - 100, null]],
  vault: [['heirloom', 230, 210], ['heirloom', 470, 330], ['heirloom', 790, 230], ['heirloom', 1040, 420], ['door', W - 100, null]],
  tower: [['seal', 240, 450], ['seal', 720, 310], ['seal', 1040, 170], ['exit', W - 110, 186]],
  keep: [['key', 240, 450], ['key', 720, 310], ['key', 1040, 170], ['exit', W - 110, 186]],
  hive: [['organ', 300, 200], ['organ', 660, 330], ['organ', 980, 460], ['core', 640, BOT - 40]],
  gravitywell: [['bunker', 640 - 150, 360 - 120], ['bunker', 640 + 150, 360], ['bunker', 640 - 75, 360 + 104]],
  orbitwatch: [['wave gate', 640, null]],
};
for (const [mode, list] of Object.entries(cases)) {
  for (const [label, x, y] of list) check(mode, label, x, y, 0, 0);
}

// Field marks are shared by ten grammars; century84 adds a fourth.
for (const [mode, marks] of Object.entries({
  canalrun: [[210, 200], [640, 470], [1050, 240]],
  century84: [[210, 210], [640, 180], [1050, 300], [640, 470]],
  ford: [[180, 150], [410, 150], [640, 150], [870, 150], [1100, 150]],
  grid: [[210, 200], [1070, 200], [210, 500], [1070, 500]],
  round: [[400, 250], [880, 250], [640, 470]],
})) {
  for (const [x, y] of marks) check('field', `${mode} mark`, x, y, 0, 0);
}

// Every lander pad in every session has to be reachable by the ship and wide
// enough for padAt()'s 34 px capture band.
let landerPads = 0, landerWorst = 0;
for (const st of buildCampaign(1)) {
  if (st.mode !== 'lander') continue;
  for (const f of st.pads) {
    landerPads++;
    const x = f * W;
    const margin = Math.min(x - 18, W - 18 - x);
    landerWorst = Math.max(landerWorst, Math.abs(x - W / 2));
    check('lander', `${st.id} pad ${f}`, x, null, 34, 0);
    if (margin < 34) rows.push({ mode: 'lander', label: `${st.id} pad capture`, x: Math.round(x), y: null, pass: false,
      detail: `only ${margin.toFixed(0)} px to the clamp; padAt needs 34` });
  }
}

const failed = rows.filter((r) => !r.pass);
console.log(`BOUNDS AUDIT · ${rows.length} positional gates · ${failed.length} outside movement bounds`);
console.log(`lander pads scanned: ${landerPads}, worst distance from centre: ${landerWorst.toFixed(0)} px`);
for (const r of failed) console.log(`FAIL ${r.label.padEnd(22)} ${r.detail}`);
const summary = { rows: rows.length, failed: failed.length, landerPads, failures: failed };
await import('node:fs').then(({ default: fs }) => {
  fs.mkdirSync('_smoke', { recursive: true });
  fs.writeFileSync('_smoke/bounds.json', JSON.stringify(summary, null, 2));
  fs.writeFileSync('_smoke/bounds.ok', `${rows.length - failed.length}/${rows.length} inside bounds\n`);
});
process.exit(failed.length ? 1 : 0);
