/**
 * malbolge.js — a real Malbolge virtual machine.
 *
 * Adapted from zb3/malbolge-tools (MIT, 2015). The game uses it for exactly one
 * load-bearing object: the win seal compiled by tools/malbolge-gen.mjs. The
 * interpreter is deliberately small and bounded, because a malformed seal must
 * fail the ending rather than hang it.
 */

const XLAT1 = '+b(29e*j1VMEKLyC})8&m#~W>qxdRp0wkrUo[D7,XTcA"lI.v%{gJh4G\\-=O@5`_3i<?Z\';FNQuY]szf$!BS/|t:Pn6^Ha';
const XLAT2 = '5z]&gqtyfr$(we4{WP)H-Zn,[%\\3dL+Q;>U!pJS72FhOA1CB6v^=I_0/8|jsb9m<.TVac`uY*MK\'X~xDl}REokN:#?G"i@';
const LEGAL = 'ji*p</vo';
const SPACE = '\t\r\n\v\f ';
const P9 = [1, 9, 81, 729, 6561];
const OPS = [
  [4, 3, 3, 1, 0, 0, 1, 0, 0], [4, 3, 5, 1, 0, 2, 1, 0, 2], [5, 5, 4, 2, 2, 1, 2, 2, 1],
  [4, 3, 3, 1, 0, 0, 7, 6, 6], [4, 3, 5, 1, 0, 2, 7, 6, 8], [5, 5, 4, 2, 2, 1, 8, 8, 7],
  [7, 6, 6, 7, 6, 6, 4, 3, 3], [7, 6, 8, 7, 6, 8, 4, 3, 5], [8, 8, 7, 8, 8, 7, 5, 5, 4],
];

function crazy(x, y) {
  let t = 0;
  for (let j = 0; j < 5; j++) t += OPS[((y / P9[j]) | 0) % 9][((x / P9[j]) | 0) % 9] * P9[j];
  return t;
}

function load(source) {
  const mem = new Array(59049);
  let pos = 0;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (SPACE.includes(ch)) continue;
    const code = source.charCodeAt(i);
    if (code < 33 || code > 126 || !LEGAL.includes(XLAT1[(code - 33 + pos) % 94])) {
      throw new Error(`illegal Malbolge character at source index ${i}`);
    }
    if (pos === mem.length) throw new Error('Malbolge source exceeds 59,049 cells');
    mem[pos++] = code;
  }
  if (!pos) throw new Error('empty Malbolge source');
  while (pos < mem.length) { mem[pos] = crazy(mem[pos - 1], mem[pos - 2]); pos++; }
  return { mem, a: 0, c: 0, d: 0 };
}

function step(vm, input) {
  if (vm.mem[vm.c] < 33 || vm.mem[vm.c] > 126) throw new Error('Malbolge instruction left the printable range');
  const va = vm.a, vc = vm.c, vd = vm.d, vmd = vm.mem[vd];
  const op = XLAT1[(vm.mem[vc] - 33 + vc) % 94];
  let out = null;
  switch (op) {
    case 'j': vm.d = vmd; break;
    case 'i': vm.c = vmd; break;
    case '*': vm.a = vm.mem[vd] = ((vmd / 3) | 0) + (vmd % 3) * 19683; break;
    case 'p': vm.a = vm.mem[vd] = crazy(va, vmd); break;
    case '<': out = va % 256; break;
    case '/':
      if (input === null || input === undefined) throw new Error('Malbolge seal requested input');
      vm.a = input;
      break;
    case 'v': return { halted: true, out };
  }
  if (vm.mem[vc] < 33 || vm.mem[vc] > 126) throw new Error('Malbolge wrote outside the printable range');
  vm.mem[vc] = XLAT2.charCodeAt(vm.mem[vc] - 33);
  vm.c = vm.c === 59048 ? 0 : vm.c + 1;
  vm.d = vm.d === 59048 ? 0 : vm.d + 1;
  return { halted: false, out };
}

/**
 * Execute a Malbolge source and return its byte-string output. The program is
 * expected to halt; a step bound keeps a broken seal from freezing the ending.
 */
export function runMalbolge(source, { maxSteps = 2000000, input = null } = {}) {
  const vm = load(source);
  let output = '';
  let steps = 0;
  while (steps++ < maxSteps) {
    const r = step(vm, input);
    if (r.out !== null) output += String.fromCharCode(r.out);
    if (r.halted) return output;
  }
  throw new Error(`Malbolge seal exceeded ${maxSteps} steps`);
}
