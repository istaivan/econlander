#!/usr/bin/env node
/**
 * tools/specialtest.mjs — the special-level gate.
 *
 * The Moon is the one level that is not an exchange. It must say so, in data
 * and in the HUD, and its Apollo figures must be the Apollo program
 * appropriations by U.S. fiscal year, not NASA's total budget. This gate pins
 * the exact series from NASA's Apollo Program Budget Appropriations table.
 */
import { STAGES } from '../live/js/data/markets.js';
import { UNITS } from '../live/js/data/subunits.js';

let pass = 0;
const fails = [];
const check = (ok, msg) => { if (ok) pass++; else fails.push(msg); };

const moon = STAGES.find((s) => s.id === 'moon1969');
check(!!moon, 'moon1969 exists');
check(moon?.special === true, 'moon1969 is flagged special');
check(/SPECIAL/.test(moon?.specialLabel || ''), 'special label names SPECIAL');
check(/NON-ECONOMIC/.test(moon?.specialLabel || ''), 'special label names NON-ECONOMIC');
check(/^No exchange/.test(moon?.exchange || ''), 'exchange field says No exchange');
check(/non-economic/.test(moon?.locale || ''), 'locale says non-economic');
check(/special/i.test(moon?.brief || ''), 'brief calls out the special level');
check(/Apollo program appropriations/.test(moon?.brief || ''), 'brief names Apollo appropriations');
check(/not NASA/.test(moon?.brief || ''), 'brief distinguishes Apollo from NASA total');
check(/fiscal year/.test(moon?.unitNote || ''), 'unit note says fiscal year');

// JFK's address to Congress, and Apollo 17's splashdown.
check(moon?.from === '1961-05-25T17:30:00Z', `from ${moon?.from}`);
check(moon?.to === '1972-12-19T19:24:00Z', `to ${moon?.to}`);

// NASA, Apollo Program Budget Appropriations ($000): FY1962..FY1973.
const APOLLO = [
  ['1961-07-01', 0.160], ['1962-07-01', 0.617], ['1963-07-01', 2.273],
  ['1964-07-01', 2.615], ['1965-07-01', 2.967], ['1966-07-01', 2.916],
  ['1967-07-01', 2.556], ['1968-07-01', 2.025], ['1969-07-01', 1.686],
  ['1970-07-01', 0.914], ['1971-07-01', 0.601], ['1972-07-01', 0.077],
];
check(moon?.anchors?.length === 12, `anchors ${moon?.anchors?.length} === 12`);
APOLLO.forEach(([date, value], i) => {
  const a = moon?.anchors?.[i];
  check(a?.[0] === date, `anchor ${i} date ${a?.[0]} === ${date}`);
  check(Math.abs((a?.[1] ?? -1) - value) < 1e-9, `anchor ${i} value ${a?.[1]} === ${value}`);
});
check(moon?.anchors?.every((a, i, all) => i === 0 || a[0] > all[i - 1][0]), 'anchors chronological');
check(moon?.anchors?.[0][1] === 0.160, 'first appropriation 0.160');
check(moon?.anchors?.at(-1)[1] === 0.077, 'last appropriation 0.077');

const specials = STAGES.filter((s) => s.special);
check(specials.length === 1, `exactly one special stage (${specials.map((s) => s.id).join(',')})`);
check(moon?.mode === 'moonpatrol', 'special level uses moonpatrol');

const u = UNITS.moon1969;
check(u && u.lo === 0.05 && u.hi === 3.2, 'units span the Apollo appropriations, 0.05–3.2');
check(/Apollo program appropriations/.test(u?.chain || ''), 'unit chain names Apollo appropriations');
check(/fiscal year/.test(u?.chain || ''), 'unit chain says fiscal year');

console.log(`SPECIAL ${pass} checks · moon1969 · 12 Apollo fiscal-year anchors`);
if (fails.length) {
  for (const f of fails.slice(0, 20)) console.log('FAIL', f);
  console.log(`SPECIAL FAIL ${fails.length}`);
  process.exit(1);
}
console.log('SPECIAL PASS');
