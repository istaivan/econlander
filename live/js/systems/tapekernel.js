/**
 * tapekernel.js — the WebAssembly market kernel.
 *
 * terrain.js remains the authoritative definition of the tape. This module
 * mirrors its evaluator in WebAssembly and borrows the Fritsch–Carlson
 * tangents the JavaScript computed. The kernel is deliberately one job: given
 * a progress value, return the same unit height, faster and without allocating.
 *
 * If the module cannot be fetched (a file:// build, a broken archive, an old
 * browser), status flips to js-fallback and Tape.at() keeps using the
 * JavaScript path. Nothing about the release depends on the kernel loading.
 */
export const tapeKernel = {
  status: 'js',
  version: 0,
  error: null,
  wasm: null,
  loading: false,
  lastTape: null,
};

const YS_F64 = 0;
const TAN_F64 = 8192;
const NOISE_F64 = 16384;

/** Adopt an instantiated module. Split out so the node test can use fs bytes. */
export function adoptTapeKernel(instance) {
  const ex = instance?.exports || instance;
  if (!ex || typeof ex.tape_at !== 'function' || !ex.memory) {
    throw new Error('tape kernel: missing tape_at or memory');
  }
  tapeKernel.wasm = ex;
  tapeKernel.version = typeof ex.version === 'function' ? ex.version() : 1;
  tapeKernel.status = 'wasm';
  tapeKernel.error = null;
  if (tapeKernel.lastTape) bindTape(tapeKernel.lastTape);
  return tapeKernel;
}

export async function loadTapeKernel(url = 'js/vendor/tape.wasm') {
  if (tapeKernel.wasm || tapeKernel.loading) return tapeKernel;
  tapeKernel.loading = true;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const bytes = await res.arrayBuffer();
    const { instance } = await WebAssembly.instantiate(bytes, { env: { sin: Math.sin } });
    adoptTapeKernel(instance);
  } catch (e) {
    tapeKernel.status = 'js-fallback';
    tapeKernel.error = e?.message || String(e);
  } finally {
    tapeKernel.loading = false;
  }
  return tapeKernel;
}

/** Copy one tape's arrays into the kernel's shared memory. */
export function bindTape(tape) {
  tapeKernel.lastTape = tape;
  if (!tapeKernel.wasm || !tape) return false;
  const f = new Float64Array(tapeKernel.wasm.memory.buffer);
  f.set(tape.ys, YS_F64);
  f.set(tape.tangents, TAN_F64);
  for (let i = 0; i < tape.noise.length; i++) {
    const o = NOISE_F64 + i * 3;
    f[o] = tape.noise[i].freq;
    f[o + 1] = tape.noise[i].phase;
    f[o + 2] = tape.noise[i].amp;
  }
  return true;
}

/** Kernel height for a tape, or null when the JS twin must answer. */
export function kernelAt(tape, p) {
  if (!tapeKernel.wasm || tapeKernel.lastTape !== tape) return null;
  return tapeKernel.wasm.tape_at(p, tape.n);
}

/** Kernel sample series; caller supplies a Float64Array of length count+1. */
export function kernelSamples(tape, count, out) {
  if (!tapeKernel.wasm || tapeKernel.lastTape !== tape) return null;
  if ((count + 1) * 8 > 16384) return null;
  const ptr = 262144 - (count + 1) * 8;
  tapeKernel.wasm.tape_samples(count, tape.n, ptr);
  const f = new Float64Array(tapeKernel.wasm.memory.buffer);
  const start = ptr / 8;
  for (let i = 0; i <= count; i++) out[i] = f[start + i];
  return out;
}
