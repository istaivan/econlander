/**
 * live/js/systems/ledger.js — the Ledger as a graph, not a list.
 *
 * The encyclopedia ships 187 entries as flat rows. This module derives the
 * plot edges at load time: every entry gets eight neighbours chosen from
 * shared field, shared source and shared language, with a deterministic ring
 * fallback so the count is always eight. Nothing is stored twice; the graph is
 * a view over the same rows the Library already reads.
 *
 * The thread walk is what the player feels as "the plot": a path from an idea
 * to its neighbours, stable for a given key and seed-free across reloads.
 */
import { CONCEPTS } from '../data/concepts.js';

const STOP = new Set([
  'the', 'and', 'of', 'a', 'an', 'to', 'in', 'on', 'for', 'with', 'as', 'by',
  'from', 'at', 'is', 'are', 'its', 'this', 'that', 'into', 'than', 'then',
  '&', '—', '–', 'vs', 'per', 'not', 'no', 'or', 'be', 'it', 'their', 'you',
]);

const words = (s) => String(s || '')
  .toLowerCase()
  .replace(/[^a-z0-9 ]+/g, ' ')
  .split(/\s+/)
  .filter((w) => w.length > 3 && !STOP.has(w));

const srcWords = (s) => words(String(s || '').replace(/[()]/g, ' '));

/** Stable string hash; used only for the ring fallback and thread choice. */
export function ledgerHash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Build the graph over any array of CONCEPTS-shaped rows. Pure: the same rows
 * always produce the same edges.
 */
export function buildLedgerGraph(entries = CONCEPTS) {
  const rows = entries.map((entry, index) => ({
    entry,
    index,
    tokens: new Set(words(`${entry.term} ${entry.field} ${entry.src}`)),
  }));
  const byKey = new Map(rows.map((r) => [r.entry.key, r]));
  const edges = new Map();

  for (const row of rows) {
    const scored = [];
    for (const other of rows) {
      if (other.entry.key === row.entry.key) continue;
      let score = 0;
      if (other.entry.field === row.entry.field) score += 6;
      for (const w of row.tokens) if (other.tokens.has(w)) score += 1;
      if (score > 0) scored.push({ key: other.entry.key, score });
    }
    scored.sort((a, b) => b.score - a.score || a.key.localeCompare(b.key));

    const picked = scored.slice(0, 8);
    // The ring fallback is deliberately boring: it guarantees eight without
    // inventing a false intellectual connection. The UI can say "nearby".
    let step = 1 + (ledgerHash(row.entry.key) % (rows.length - 1));
    while (picked.length < 8) {
      const key = rows[(row.index + step) % rows.length]?.entry.key;
      if (key && key !== row.entry.key && !picked.some((p) => p.key === key)) {
        picked.push({ key, score: 0, ring: true });
      }
      step++;
    }
    edges.set(row.entry.key, picked);
  }

  return {
    entries,
    byKey: new Map(entries.map((e) => [e.key, e])),
    edges,
    length: entries.length,
  };
}

export const LEDGER_GRAPH = buildLedgerGraph(CONCEPTS);

/** Eight key strings, best connection first. */
export function ledgerLinks(key) {
  return (LEDGER_GRAPH.edges.get(key) || []).map((e) => e.key);
}

/** Eight { key, term, field, score } views for the UI. */
export function ledgerNeighbours(key) {
  return (LEDGER_GRAPH.edges.get(key) || []).map((e) => {
    const entry = LEDGER_GRAPH.byKey.get(e.key);
    return {
      key: e.key,
      term: entry?.term || e.key,
      field: entry?.field || '',
      score: e.score,
      ring: !!e.ring,
    };
  });
}

export function ledgerEntry(key) {
  return LEDGER_GRAPH.byKey.get(key) || null;
}

/**
 * A stable walk. Each step takes the best unvisited neighbour; if the best
 * closes a dead end, the ring tail is already there, so the walk continues.
 */
export function ledgerThread(key, steps = 6) {
  const out = [];
  let cur = key;
  for (let i = 0; i < steps; i++) {
    if (!LEDGER_GRAPH.byKey.has(cur)) return out;
    if (!out.includes(cur)) out.push(cur);
    const next = (LEDGER_GRAPH.edges.get(cur) || [])
      .map((e) => e.key)
      .find((k) => !out.includes(k) && LEDGER_GRAPH.byKey.has(k));
    if (!next) break;
    cur = next;
  }
  return out;
}

export function ledgerSearch(query) {
  const q = String(query || '').toLowerCase().trim();
  if (!q) return [];
  return CONCEPTS.filter((e) =>
    `${e.term} ${e.field} ${e.key} ${e.src}`.toLowerCase().includes(q));
}
