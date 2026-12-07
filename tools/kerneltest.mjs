#!/usr/bin/env node
/**
 * tools/kerneltest.mjs — the WebAssembly tape kernel, against its JS twin.
 *
 * The kernel is only worth shipping if it is indistinguishable from terrain.js.
 * This test loads the compiled module, binds every era's tape, and compares the
 * kernel's height and sample series against the JavaScript implementation over
 * the whole [0,1] domain. A missing module is a failure here; the browser is
 * allowed to fall back, the release is not allowed to lie about parity.
 */
import fs from 'node:fs';
import path from 'node:path';
import { buildCampaign } from '../live/js/data/campaign.js';
import { Tape } from '../live/js/systems/terrain.js';
import { adoptTapeKernel, tapeKernel } from '../live/js/systems/tapekernel.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const WASM = path.join(ROOT, 'live/js/vendor/tape.wasm');
let failures = 0;
const check = (ok, label, extra) => {
  console.log(ok ? 'PASS' : 'FAIL', label, extra === undefined ? '' : JSON.stringify(extra));
  if (!ok) failures++;
};

check(fs.existsSync(WASM), 'compiled kernel is present', fs.existsSync(WASM) ? fs.statSync(WASM).size : 0);
const bytes = fs.readFileSync(WASM);
const { instance } = await WebAssembly.instantiate(bytes, { env: { sin: Math.sin } });
adoptTapeKernel(instance);
check(tapeKernel.status === 'wasm', 'kernel adopted', tapeKernel.status);
check(tapeKernel.version === 1, 'kernel version', tapeKernel.version);

const deck = buildCampaign(20261205);
const eras = [...new Set(deck.map((s) => s.baseId))];
let worst = 0;
let worstAt = null;
for (const era of eras) {
  const stage = deck.find((s) => s.baseId === era);
  const tape = new Tape(stage);
  for (let i = 0; i <= 200; i++) {
    const p = i / 200;
    // terrain's at() now uses the kernel; reproduce the JS formula by asking
    // the module and the JS evaluator through a kernel-disabled twin.
    const wasm = tape.at(p);
    tapeKernel.lastTape = null;
    const js = tape.at(p);
    tapeKernel.lastTape = tape;
    const d = Math.abs(wasm - js);
    if (d > worst) { worst = d; worstAt = { era, p }; }
  }
  const out = [];
  check(kernelSamplesParity(tape, out), `sample series parity: ${era}`, { max: worst });
}
check(worst < 1e-9, 'height parity under 1e-9', { worst, worstAt });
check(tapeKernel.wasm && typeof tapeKernel.wasm.tape_at === 'function', 'tape_at exported');

function kernelSamplesParity(tape, out) {
  // The JS samples are already the kernel's after adoption; compare the stored
  // series with a direct JS evaluation at the same points instead.
  const series = tape.samples(220);
  for (let i = 0; i <= 220; i++) {
    tapeKernel.lastTape = null;
    const js = tape.at(i / 220);
    tapeKernel.lastTape = tape;
    if (Math.abs(series[i] - js) > 1e-9) { out.push([i, series[i], js]); return false; }
  }
  return true;
}

fs.writeFileSync(path.join(ROOT, '_smoke/kerneltest.ok'), `${eras.length} eras · ${failures ? 'FAIL' : 'parity'}\n`);
console.log(`\nKERNEL ${eras.length} eras · ${failures} failed · worst ${worst.toExponential(2)}`);
process.exit(failures ? 1 : 0);
