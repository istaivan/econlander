#!/usr/bin/env node
/**
 * tools/malbolge-gen.mjs — compile the final Ledger coda into real Malbolge.
 *
 * The linear generator is adapted from zb3/malbolge-tools (MIT, 2015). The
 * generated artifact is not decoration: EndingScene runs it through
 * live/js/systems/malbolge.js and refuses the cow ending unless it prints the
 * exact coda. The target is composed from the game's own Ledger terms, so the
 * 8,000+ lines are a compression of the plot, not a padding trick.
 *
 * Usage: node tools/malbolge-gen.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { CONCEPTS } from '../live/js/data/concepts.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'live/malbolge/cornered-market.mal');
const DATA = path.join(ROOT, 'live/js/data/malbolgeseal.js');
const MIN_LINES = 8000;

const xlat1 = '+b(29e*j1VMEKLyC})8&m#~W>qxdRp0wkrUo[D7,XTcA"lI.v%{gJh4G\\-=O@5`_3i<?Z\';FNQuY]szf$!BS/|t:Pn6^Ha';
const xlat2 = '5z]&gqtyfr$(we4{WP)H-Zn,[%\\3dL+Q;>U!pJS72FhOA1CB6v^=I_0/8|jsb9m<.TVac`uY*MK\'X~xDl}REokN:#?G"i@';
const legal = 'ji*p</vo';
const space = '\t\r\n\v\f ';
const EXIT = -1;
const WANTS_INPUT = -2;
const opc = { jump: 4, out: 5, in: 23, rot: 39, movd: 40, opr: 62, nop: 68, halt: 81 };
const opcodes = [4, 5, 23, 39, 40, 62, 68, 81];
const p9 = [1, 9, 81, 729, 6561];
const opt = [
  [4, 3, 3, 1, 0, 0, 1, 0, 0], [4, 3, 5, 1, 0, 2, 1, 0, 2], [5, 5, 4, 2, 2, 1, 2, 2, 1],
  [4, 3, 3, 1, 0, 0, 7, 6, 6], [4, 3, 5, 1, 0, 2, 7, 6, 8], [5, 5, 4, 2, 2, 1, 8, 8, 7],
  [7, 6, 6, 7, 6, 6, 4, 3, 3], [7, 6, 8, 7, 6, 8, 4, 3, 5], [8, 8, 7, 8, 8, 7, 5, 5, 4],
];
function op(x, y) {
  let t = 0;
  for (let j = 0; j < 5; j++) t += opt[((y / p9[j]) | 0) % 9][((x / p9[j]) | 0) % 9] * p9[j];
  return t;
}
function rot(m) { return ((m / 3) | 0) + (m % 3) * 19683; }
function encodeInt(code, position) {
  let t = (code - position % 94 + 94) % 94;
  if (t < 33) t += 94;
  return t;
}
function encode(code, position) { return String.fromCharCode(encodeInt(code, position)); }
function load(str, partially = false) {
  const vm = { mem: [], a: 0, c: 0, d: 0 };
  let pos = 0;
  for (let t = 0; t < str.length; t++) {
    if (space.includes(str[t])) continue;
    const tt = str.charCodeAt(t);
    if (tt < 127 && tt > 32 && legal.indexOf(xlat1[(tt - 33 + pos) % 94]) === -1) throw new Error('Illegal character in Malbolge source');
    if (pos === 59049) throw new Error('Code too long');
    vm.mem[pos++] = tt;
  }
  if (!partially) while (pos < 59049) vm.mem[pos] = op(vm.mem[pos - 1], vm.mem[pos - 2]), pos++;
  return vm;
}
function step(vm, input) {
  if (vm.mem[vm.c] < 33 || vm.mem[vm.c] > 126) throw new Error('Would enter an infinite loop');
  let output = null;
  const va = vm.a, vc = vm.c, vd = vm.d, vmd = vm.mem[vd];
  const code = xlat1[(vm.mem[vc] - 33 + vc) % 94];
  switch (code) {
    case 'j': vm.d = vmd; break;
    case 'i': vm.c = vmd; break;
    case '*': vm.a = vm.mem[vd] = ((vmd / 3) | 0) + (vmd % 3) * 19683; break;
    case 'p': vm.a = vm.mem[vd] = op(va, vmd); break;
    case '<': output = va % 256; break;
    case '/':
      if (input !== undefined && input !== null) vm.a = input;
      else throw WANTS_INPUT;
      break;
    case 'v': return EXIT;
  }
  if (vm.mem[vc] < 33 || vm.mem[vc] > 126) throw new Error('Illegal write');
  vm.mem[vc] = xlat2.charCodeAt(vm.mem[vc] - 33);
  vm.c = vm.c === 59048 ? 0 : vm.c + 1;
  vm.d = vm.d === 59048 ? 0 : vm.d + 1;
  return output;
}
function exec(vm) {
  let output = '';
  let guard = 0;
  while (vm.c < vm.mem.length && guard++ < 5000000) {
    const t = step(vm);
    if (t === EXIT) break;
    if (t !== null) output += String.fromCharCode(t);
  }
  return output;
}
function parseTargetString(target) {
  const ret = [];
  let escape = false;
  for (let t = 0; t < target.length; t++) {
    if (escape) {
      if (target[t] === '\\') ret.push(target.charCodeAt(t));
      else if (target[t] === 'p') ret.push(-1);
      else if (target[t] === 'x') ret.push(-2);
      else if (target[t] === 's') ret.push(-3);
      escape = false;
    } else if (target[t] === '\\') escape = true;
    else ret.push(target.charCodeAt(t));
  }
  return ret;
}
const toseed = [opc.nop, opc.rot, opc.opr];
const toseedNorot = [opc.nop, opc.opr];
function boilerplate(pool) {
  const mvm = { mem: 0, str: '' };
  mvm.str += encode(opc.nop, 0);
  mvm.str += encode(opc.movd, mvm.str.length);
  mvm.str += encode(opc.jump, mvm.str.length);
  for (let t = 0; t < 37; t++) mvm.str += encode(pool.shift() || opcodes[(Math.random() * opcodes.length) | 0], mvm.str.length);
  mvm.str += encode(opc.halt, mvm.str.length);
  mvm.str += encode(pool.shift() || opcodes[(Math.random() * opcodes.length) | 0], mvm.str.length);
  mvm.mem = xlat2.charCodeAt(mvm.str[mvm.str.length - 1].charCodeAt(0) - 33);
  return mvm;
}
function perform(mvm, opcode, input) {
  const l = mvm.str.length;
  let t = (opcode - l % 94 + 94) % 94;
  if (t < 33) t += 94;
  mvm.str += String.fromCharCode(t);
  if (opcode === opc.rot) mvm.a = rot(mvm.mem);
  else if (opcode === opc.opr) mvm.a = op(mvm.a, mvm.mem);
  else if (opcode === opc.in) mvm.a = input;
  mvm.mem = xlat2.charCodeAt(t - 33);
}
const clone = (m) => ({ a: m.a, mem: m.mem, str: m.str });
function nextWin(win, prop) {
  let ptr = 0;
  for (;;) {
    if (win.length === ptr) { win[ptr] = 1; break; }
    win[ptr]++;
    if (win[ptr] === prop) { win[ptr] = 0; ptr++; } else break;
  }
}
function generateStaticText(target, randomPool) {
  let gmvm = boilerplate(randomPool.slice());
  let mvm = gmvm;
  const targetCodes = parseTargetString(target);
  const window = [];
  for (let g = 0; g < targetCodes.length; g++) {
    const tc = targetCodes[g];
    if (tc === -1) { perform(mvm, opc.in, targetCodes[++g]); continue; }
    if (tc === -2) { perform(mvm, opc.rot); continue; }
    if (tc === -3) continue;
    outer: for (;;) {
      window.length = 0;
      for (;;) {
        mvm = clone(gmvm);
        nextWin(window, 3);
        if (window.length === 14) {
          for (let t = 0; t < 13; t++) perform(mvm, opc.nop);
          gmvm = mvm;
          continue outer;
        }
        for (let tt = 0; tt < window.length; tt++) {
          if ((mvm.a % 256) !== tc) perform(mvm, toseed[window[tt]]);
          if ((mvm.a % 256) === tc) {
            perform(mvm, opc.out);
            gmvm = mvm;
            break outer;
          }
        }
      }
    }
  }
  perform(mvm, opc.halt);
  return mvm.str;
}

// ── The seal target: the game's own final page ───────────────────────────
const clean = (s) => s.normalize('NFKD').replace(/[^\x20-\x7e]/g, '').toUpperCase();
const head = [
  'THE CORNERED MARKET',
  'SIXTY-FOUR SIGILS. TWENTY-ONE CHAMBERS. ONE QUESTION.',
  'EVERY ERA A CHAMBER. EVERY CHAMBER A CLAIM.',
  'THE LEDGER REMEMBERS WHAT THE MARKET FORGETS.',
  'THE COW IN THE CLOUDS LOOKS BACK.',
  '',
  'LEDGER ROLL',
].join('\n');
const terms = CONCEPTS.map((c) => clean(c.term)).filter(Boolean);
const tail = [
  '',
  'THE TAPE IS NOT OVER. THE LEDGER IS CLOSED.',
  'SEAL: MALBOLGE / EIGHT THOUSAND LINES / THE OLDEST PAGE',
].join('\n');
let target = `${head}\n${terms.join(' / ')}\n${tail}`;

// If the coda is short, add the Ledger definitions until the compiled program
// is comfortably over the minimum. This is real seal text, not whitespace.
if (target.length < 1800) {
  target += '\n\nLEDGER DEFINITIONS\n' + CONCEPTS.map((c) => `${clean(c.term)}: ${clean(c.def)}`).join('\n');
}

const pool = [];
for (let i = 0; i < 400; i++) pool.push(opc.nop, opc.rot, opc.opr);
const code = generateStaticText(target, pool);
if (code.length < MIN_LINES) {
  console.error(`Generated only ${code.length} instructions; target needs a longer coda.`);
  process.exit(1);
}
const vm = load(code, true);
const output = exec(vm);
if (output !== target) {
  console.error('Generated program does not reproduce its target.');
  console.error({ got: output.slice(0, 120), want: target.slice(0, 120) });
  process.exit(1);
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, [...code].join('\n') + '\n');
fs.writeFileSync(DATA, `/** GENERATED by tools/malbolge-gen.mjs. Do not hand-edit. */\nexport const MALBOLGE_SEAL = ${JSON.stringify({ text: target, lines: code.length + 1, bytes: Buffer.byteLength(code), source: code }, null, 2)};\n`);
console.log(`MALBOLGE SEAL ${code.length} instructions / ${Buffer.byteLength(code)} bytes`);
console.log(`target ${target.length} bytes · verified exact output`);
console.log(`wrote ${path.relative(ROOT, OUT)} and ${path.relative(ROOT, DATA)}`);
