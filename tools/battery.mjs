#!/usr/bin/env node
/**
 * tools/battery.mjs — the game's own X/Y battery, in the house style.
 *
 * Every line is printed with its ordinal and the whole log is kept under
 * _out/battery-v<version>/. A step is green only when its exit status is 0.
 * No suite is skipped because an earlier one failed; the summary is the truth.
 *
 *   node tools/battery.mjs [out-dir]
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version.replace(/\.0$/, '');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, '_out', `battery-v${VERSION}`));
fs.mkdirSync(OUT, { recursive: true });
const summary = [];

const steps = [
  { name: 'syntax', args: ['--check', 'tools/record_take.mjs'] },
  { name: 'campaign', args: ['tools/campaigntest.mjs'], timeout: 60000 },
  { name: 'budget', args: ['tools/budgettest.mjs'], timeout: 60000 },
  { name: 'kernel', args: ['tools/kerneltest.mjs'], timeout: 60000 },
  { name: 'cards', args: ['tools/cardtest.mjs'], timeout: 60000 },
  { name: 'karma', args: ['tools/karmatest.mjs'], timeout: 60000 },
  { name: 'streetvariety', args: ['tools/streetvarietytest.mjs'], timeout: 60000 },
  // Eight seconds per plane plus the lander's 40 s approach window and the
  // warp; six seconds left several grammars flagged before their first beat.
  { name: 'riders', args: ['tools/riderprobe.mjs'], timeout: 600000, slow: true, env: { RIDER_SECONDS: '8', TAKE_SEED: '501622107' } },
  { name: 'playtest', args: ['tools/playtest.mjs'], timeout: 180000, slow: true },
  { name: 'flowtest', args: ['tools/flowtest.mjs'], timeout: 180000, slow: true },
  { name: 'wintest', args: ['tools/wintest.mjs'], timeout: 180000, slow: true },
  { name: 'uxtest', args: ['tools/uxtest.mjs'], timeout: 180000, slow: true },
  { name: 'constrainttest', args: ['tools/constrainttest.mjs'], timeout: 120000, slow: true },
  { name: 'zoomtest', args: ['tools/zoomtest.mjs'], timeout: 180000, slow: true },
  { name: 'holotest', args: ['tools/holotest.mjs'], timeout: 120000, slow: true },
  { name: 'moneytest', args: ['tools/moneytest.mjs'], timeout: 180000, slow: true },
  { name: 'perftest', args: ['tools/perftest.mjs'], timeout: 180000, slow: true },
  // 48 isolated pages. Each page now also builds the street textures; the
  // ceiling is still generous, but a loaded host can reach it.
  { name: 'modetest', args: ['tools/modetest.mjs'], timeout: 480000, slow: true },
  { name: 'laddertest', args: ['tools/laddertest.mjs'], timeout: 120000, slow: true },
  { name: 'objectivetest', args: ['tools/objectivetest.mjs'], timeout: 120000, slow: true },
  { name: 'gfxaudit', args: ['tools/gfxaudit.mjs'], timeout: 60000 },
  { name: 'moontest', args: ['tools/moontest.mjs'], timeout: 120000, slow: true },
  { name: 'anomalytest', args: ['tools/anomalytest.mjs'], timeout: 120000, slow: true },
  { name: 'landtest', args: ['tools/landtest.mjs'], timeout: 120000, slow: true },
  { name: 'warptest', args: ['tools/warptest.mjs'], timeout: 120000, slow: true },
  { name: 'commerce', args: ['tools/commercetest.mjs'], timeout: 120000, slow: true },
  { name: 'beacon', args: ['tools/beacontest.mjs'], timeout: 300000, slow: true },
  { name: 'polybudget', args: ['tools/polybudget.mjs'], timeout: 60000 },
  { name: 'cube', args: ['tools/cubetest.mjs'], timeout: 30000 },
  { name: 'levelcontract', args: ['tools/levelcontract.mjs'], timeout: 60000 },
  { name: 'midi', args: ['tools/midi.mjs', '--check'], timeout: 60000 },
  { name: 'midimatch', args: ['tools/midimatchtest.mjs'], timeout: 30000 },
  { name: 'eraplay', args: ['tools/eraplaytest.mjs'], timeout: 180000, slow: true },
  { name: 'longtape', args: ['tools/longtapetest.mjs'], timeout: 120000, slow: true },
  { name: 'special', args: ['tools/specialtest.mjs'], timeout: 30000 },
  { name: 'ledger', args: ['tools/ledgertest.mjs'], timeout: 30000 },
  { name: 'portal', args: ['tools/portaltest.mjs'], timeout: 60000 },
  { name: 'crouch', args: ['tools/crouchtest.mjs'], timeout: 120000, slow: true },
  { name: 'malbolge', args: ['tools/malbolgetest.mjs'], timeout: 120000 },
  { name: 'linecount', args: ['tools/linecounttest.mjs'], timeout: 120000, slow: true },
  { name: 'endseal', args: ['tools/endsealtest.mjs'], timeout: 120000, slow: true },
  { name: 'status', args: ['tools/status.mjs'], timeout: 120000 },
];

for (let i = 0; i < steps.length; i++) {
  const step = steps[i];
  if (step.slow) console.log(`(${i + 1}/${steps.length}) PRE-NOTE: TIME-INTENSIVE · ${step.name} · allow up to ${Math.round((step.timeout || 120000) / 1000)} s`);
  const started = Date.now();
  const r = spawnSync(process.execPath, step.args, {
    cwd: ROOT, encoding: 'utf8', timeout: step.timeout || 120000,
    env: { ...process.env, ...(step.env || {}), FORCE_COLOR: '0' },
  });
  const log = `$ node ${step.args.join(' ')}\n${r.stdout || ''}\n${r.stderr || ''}`;
  fs.writeFileSync(path.join(OUT, `${step.name}.log`), log);
  const ok = r.status === 0;
  const line = `(${i + 1}/${steps.length}) ${step.name} exit=${r.status} :: ${ok ? 'ok' : 'FAIL'} (${((Date.now() - started) / 1000).toFixed(1)}s)`;
  summary.push(line);
  console.log(line);
}

const failed = summary.filter((s) => !s.includes('exit=0')).length;
const done = `BATTERY DONE ${summary.length - failed} ok / ${failed} not`;
summary.push(done);
fs.writeFileSync(path.join(OUT, 'SUMMARY'), summary.join('\n') + '\n');
console.log(done);
process.exit(failed ? 1 : 0);
