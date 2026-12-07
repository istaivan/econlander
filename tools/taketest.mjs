#!/usr/bin/env node
/**
 * tools/taketest.mjs — the take has to prove it was played, not staged.
 *
 * Reads the per-take RECORDER_STATE files and checks the telemetry the rider
 * wrote: frames and real-time cadence, scene coverage, progress, warp presses,
 * landings, and the absence of page errors. A take that is only a menu tour
 * fails here even if its MP4 is readable.
 *
 *   node tools/taketest.mjs [short|long]
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version.replace(/\.0$/, '');
const OUT = path.join(ROOT, 'promo', `v${VERSION}`);
const which = (process.argv[2] || 'both').toLowerCase();
const names = which === 'both' ? ['GameplayShort', 'Gameplay'] : [which === 'short' ? 'GameplayShort' : 'Gameplay'];

let failures = 0;
let passes = 0;
const check = (ok, label, extra) => {
  if (ok) { passes++; console.log('PASS', label); }
  else { failures++; console.log('FAIL', label, extra === undefined ? '' : JSON.stringify(extra)); }
};

for (const name of names) {
  const perTake = path.join(OUT, `RECORDER_STATE_${name}.json`);
  const canonical = path.join(OUT, 'RECORDER_STATE.json');
  const f = fs.existsSync(perTake) ? perTake : (name === 'Gameplay' && fs.existsSync(canonical) ? canonical : null);
  if (!f) { check(false, `${name}: receipt exists`); continue; }
  const s = JSON.parse(fs.readFileSync(f, 'utf8'));
  const summary = s.summary || {};
  const isShort = name === 'GameplayShort';
  check(Array.isArray(s.errors) && s.errors.length === 0, `${name}: zero page errors`, s.errors);
  check(s.frames > (isShort ? 1200 : 8000), `${name}: screencast produced real frames`, s.frames);
  const fps = s.frames / Math.max(1, summary.durationSeconds || 1);
  check(fps > 45 && fps < 75, `${name}: capture is real-time cadence`, fps.toFixed(1));
  check((summary.samples || 0) > 15, `${name}: telemetry sampled the run`, summary.samples);
  check((summary.maxProgress || 0) > 0.2, `${name}: the tape was actually flown`, summary.maxProgress);
  check((summary.scenes || []).includes('Play'), `${name}: Play is in the scene coverage`, summary.scenes);
  check((summary.warps || 0) >= 1, `${name}: at least one warp was pressed`, summary.warps);
  if (isShort) check((summary.landings || 0) >= 1, `${name}: a touchdown was flown`, summary.landings);
  check((summary.maxScore || 0) > 0, `${name}: the run scored`, summary.maxScore);
  check((s.beats || []).length > 8, `${name}: beats are recorded`, (s.beats || []).length);
  const flat = (s.beats || []).filter((b) => Number.isNaN(b.score) || Number.isNaN(b.progress));
  check(flat.length === 0, `${name}: no NaN telemetry`, flat.length);
  check(s.takeSeed === s.runSeed, `${name}: take seed and run seed agree`);
}

fs.writeFileSync(path.join(ROOT, '_smoke/taketest.ok'), `${passes} passed / ${failures} failed\n`);
console.log(`\nTAKETEST ${passes} passed / ${failures} failed`);
process.exit(failures ? 1 : 0);
