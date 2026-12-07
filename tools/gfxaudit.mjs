/**
 * tools/gfxaudit.mjs — no enemy may render as a hitbox.
 *
 * Enumerates every `e.kind` the spawn path can stamp on a hazard and checks
 * that `drawModeEnemy` has a branch for it (or is the documented drone
 * fallback). This is the gate the 0.63 placeholder purge lacked: a new grammar
 * can add a kind, draw nothing, and every old test still passes.
 *
 * Static by design: it reads the same source the browser loads, needs no
 * server, and fails a missing glyph even if the mode is never reached in a
 * short rider pass.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const FILE = path.join(ROOT, 'live/js/scenes/play.js');
const src = fs.readFileSync(FILE, 'utf8');

function slice(from, to) {
  const a = src.indexOf(from);
  if (a < 0) throw new Error(`missing marker: ${from}`);
  const b = src.indexOf(to, a + from.length);
  if (b < 0) throw new Error(`missing end marker: ${to}`);
  return src.slice(a, b);
}

// The spawn path is the only place allowed to name a hazard kind.
const spawnSrc = slice('spawnEnemy(type) {', 'updateModeEnemy(');
const kinds = new Set();
for (const m of spawnSrc.matchAll(/e\.kind\s*=\s*'([a-z]+)'/g)) kinds.add(m[1]);
for (const m of spawnSrc.matchAll(/e\.kind\s*=\s*[^;\n]*?\?\s*'([a-z]+)'\s*:\s*'([a-z]+)'/g)) {
  kinds.add(m[1]); kinds.add(m[2]);
}
for (const m of spawnSrc.matchAll(/kind:\s*'([a-z]+)'/g)) kinds.add(m[1]);

// The drawing registry: take the method to the next class method at 2 spaces.
const drawStart = src.indexOf('  drawModeEnemy(g, e) {');
if (drawStart < 0) throw new Error('missing drawModeEnemy');
let i = src.indexOf('{', drawStart);
let depth = 0, end = -1;
for (; i < src.length; i++) {
  if (src[i] === '{') depth++;
  else if (src[i] === '}') { depth--; if (depth === 0) { end = i + 1; break; } }
}
const drawSrc = src.slice(drawStart, end);

// The documented fallback is the final `else` branch: four rotors, a hub and a
// hull. `drone` has no explicit case because that branch is its glyph.
const FALLBACK = new Set(['drone']);
const rows = [];
let bad = 0;
for (const kind of [...kinds].sort()) {
  const explicit = new RegExp(`'${kind}'`).test(drawSrc);
  const ok = explicit || FALLBACK.has(kind);
  if (!ok) bad++;
  rows.push({ kind, explicit, fallback: !explicit && FALLBACK.has(kind), ok });
}
const hasElse = /\}\s*else\s*\{/.test(drawSrc);

console.log('kind            explicit  fallback  status');
for (const r of rows) {
  console.log(`${r.kind.padEnd(15)} ${String(r.explicit).padEnd(9)} ${String(r.fallback).padEnd(9)} ${r.ok ? 'ok' : 'MISSING'}`);
}
console.log(`${rows.length} kinds · ${rows.filter((r) => r.explicit).length} explicit · ${rows.filter((r) => r.fallback).length} documented fallback · drone else-branch=${hasElse}`);
if (!hasElse) { console.log('FAIL: drawModeEnemy has no final else fallback'); bad++; }
if (bad) {
  console.log(`GFXAUDIT FAIL ${bad}`);
  process.exit(1);
}
fs.writeFileSync(path.join(ROOT, '_smoke/gfxaudit.ok'), new Date().toISOString() + '\n');
console.log('GFXAUDIT PASS');
