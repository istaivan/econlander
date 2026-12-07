#!/usr/bin/env node
/**
 * tools/malbolgetest.mjs — the win-seal gate.
 *
 * The seal is load-bearing: EndingScene only grants the cow ending when this
 * exact artifact prints this exact coda. The test checks the line minimum,
 * validates the source through the runtime VM, and confirms the embedded copy
 * matches the .mal artifact.
 */
import fs from 'node:fs';
import { runMalbolge } from '../live/js/systems/malbolge.js';
import { MALBOLGE_SEAL } from '../live/js/data/malbolgeseal.js';

const fails = [];
const check = (ok, name, detail) => {
  console.log((ok ? 'PASS ' : 'FAIL ') + name, detail === undefined ? '' : JSON.stringify(detail));
  if (!ok) fails.push(name);
};

const source = fs.readFileSync('live/malbolge/cornered-market.mal', 'utf8');
const lines = source.split('\n').filter((l) => l.trim().length).length;
check(lines >= 8000, 'Malbolge seal is at least 8,000 executed lines', lines);
check(MALBOLGE_SEAL.lines >= 8000, 'generated seal records the minimum', MALBOLGE_SEAL.lines);
check(source.replace(/\s+/g, '') === MALBOLGE_SEAL.source.replace(/\s+/g, ''), 'embedded source matches the .mal artifact');

const out = runMalbolge(source);
check(out === MALBOLGE_SEAL.text, 'seal reproduces the Ledger coda exactly', {
  got: out.length, want: MALBOLGE_SEAL.text.length,
});
check(out.startsWith('THE CORNERED MARKET'), 'seal opens on the final page', out.slice(0, 24));
check(out.includes('THE COW IN THE CLOUDS LOOKS BACK.'), 'seal names the cow ending');
check(out.includes('SEAL: MALBOLGE / EIGHT THOUSAND LINES / THE OLDEST PAGE'), 'seal records its own provenance');

console.log(`MALBOLGE ${lines} lines / ${Buffer.byteLength(source)} bytes / ${out.length} output bytes`);
console.log('FAILURES:', fails.length ? fails : 'none');
if (fails.length) process.exit(1);
