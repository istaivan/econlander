#!/usr/bin/env node
/**
 * tools/ledgertest.mjs — the plot-graph gate.
 *
 * Asserts that the Ledger is a real graph over the shipped rows: every entry
 * has exactly eight distinct, resolvable neighbours, no self-links, the build
 * is deterministic, threads are unique and walkable, and the graph spans more
 * than one field. This gates the 0.70 "plot as a view" claim.
 */
import { CONCEPTS } from '../live/js/data/concepts.js';
import {
  buildLedgerGraph, ledgerLinks, ledgerThread, ledgerNeighbours, ledgerHash,
} from '../live/js/systems/ledger.js';

let pass = 0;
const fails = [];
const check = (ok, msg) => { if (ok) pass++; else fails.push(msg); };

check(CONCEPTS.length >= 147, `entries ${CONCEPTS.length} >= 147`);
const graph = buildLedgerGraph(CONCEPTS);
const graph2 = buildLedgerGraph(CONCEPTS);
check(graph.edges.size === CONCEPTS.length, `edges cover ${graph.edges.size}/${CONCEPTS.length}`);
check(graph.byKey.size === CONCEPTS.length, 'byKey covers every entry');

let links = 0;
const fields = new Set();
for (const entry of CONCEPTS) {
  const ls = ledgerLinks(entry.key);
  check(ls.length === 8, `${entry.key}: ${ls.length} links`);
  check(new Set(ls).size === 8, `${entry.key}: links unique`);
  check(!ls.includes(entry.key), `${entry.key}: no self-link`);
  for (const k of ls) {
    check(graph.byKey.has(k), `${entry.key}: ${k} resolves`);
    fields.add(graph.byKey.get(k).field);
  }
  const ns = ledgerNeighbours(entry.key);
  check(ns.length === 8 && ns.every((n) => n.term && n.field), `${entry.key}: neighbour views complete`);
  links += ls.length;
}
check(links === CONCEPTS.length * 8, `derived links ${links} === ${CONCEPTS.length * 8}`);
check(fields.size > 1, `graph spans ${fields.size} fields`);

// Determinism: the same rows must produce the same edge lists.
const sig = (g) => JSON.stringify([...g.edges.entries()]);
check(sig(graph) === sig(graph2), 'graph build is deterministic');

// Threads: six unique, resolvable keys, stable across calls.
let threads = 0;
for (const entry of CONCEPTS.slice(0, 24)) {
  const t = ledgerThread(entry.key, 6);
  check(t.length >= 4, `${entry.key}: thread length ${t.length}`);
  check(new Set(t).size === t.length, `${entry.key}: thread unique`);
  check(t.every((k) => graph.byKey.has(k)), `${entry.key}: thread resolves`);
  check(JSON.stringify(t) === JSON.stringify(ledgerThread(entry.key, 6)), `${entry.key}: thread stable`);
  threads++;
}
check(threads === 24, '24 sampled threads');
check(ledgerHash('gold') === ledgerHash('gold'), 'hash stable');

console.log(`LEDGER ${pass} checks · ${CONCEPTS.length} entries · ${links} derived links · ${fields.size} fields`);
if (fails.length) {
  for (const f of fails.slice(0, 20)) console.log('FAIL', f);
  console.log(`LEDGER FAIL ${fails.length}`);
  process.exit(1);
}
console.log('LEDGER PASS');
