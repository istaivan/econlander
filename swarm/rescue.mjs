#!/usr/bin/env node
/**
 * swarm/rescue.mjs — preserve a flood of user asks outside the chat.
 *
 * When one agent is mid-build and the user fires a traffic jam of ideas at it,
 * the other agent can rescue the queue before a compaction eats it. This reads
 * the source CLI's *user prompts* (verbatim when the adapter supports it),
 * filters a time window, and appends each ask to a durable ledger under
 * `swarm/`. It is idempotent: a key per item means a re-run appends only what
 * is new.
 *
 * This is the *secondary* method. `ROADMAP.md` is still the ship owner's
 * commitment; the ledger preserves every ask so nothing is lost between the
 * flood and the roadmap. The rescuer appends; the owner sets status.
 *
 *   node swarm/rescue.mjs --cli freebuff --since 2026-12-05T23:30:00Z
 *   node swarm/rescue.mjs --cli freebuff --since 2026-12-05T23:30:00Z --dry-run
 *   node swarm/rescue.mjs --messages <chat-messages.json> --since <ISO>
 *   node swarm/rescue.mjs --cli list
 *
 * Read-only toward the source CLI. Writes only inside `swarm/` unless
 * `--allow-outside` is passed. Never writes `ROADMAP.md`, `live/`, `docs/` or
 * any other ship-owner path.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as A from './adapters.mjs';

const USAGE = `rescue — capture a user's idea flurry into swarm/BACKLOG.md

  node swarm/rescue.mjs --cli <adapter> --since <ISO> [options]
  node swarm/rescue.mjs --messages <chat-messages.json> --since <ISO>
  node swarm/rescue.mjs --cli list

Options
  --cli <id>        adapter id (default freebuff); "list" prints every adapter
  --messages <file> read a Freebuff-shaped chat-messages.json instead of an adapter
  --since <ISO>     window start (default: 24h before --until)
  --until <ISO>     window end (default: now)
  --out <path>      ledger (default swarm/BACKLOG.md)
  --json <path>     machine-readable sidecar (default: same basename + .json)
  --title <text>    ledger title on first write
  --dry-run         print what would be appended, write nothing
  --allow-outside   permit an --out path outside swarm/ (refused by default)
`;

function die(msg) {
  console.error(`RESCUE REFUSED — ${msg}`);
  process.exit(1);
}

const argv = process.argv.slice(2);
const opt = {
  cli: 'freebuff', messages: null, since: null, until: null,
  out: 'swarm/BACKLOG.md', json: null, title: 'Rescued asks',
  dry: false, allowOutside: false,
};
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  const next = () => {
    const v = argv[++i];
    if (v == null) die(`${a} needs a value`);
    return v;
  };
  if (a === '--help' || a === '-h') { console.log(USAGE); process.exit(0); }
  else if (a === '--cli') opt.cli = next();
  else if (a === '--messages') opt.messages = next();
  else if (a === '--since') opt.since = next();
  else if (a === '--until') opt.until = next();
  else if (a === '--out') opt.out = next();
  else if (a === '--json') opt.json = next();
  else if (a === '--title') opt.title = next();
  else if (a === '--dry-run') opt.dry = true;
  else if (a === '--allow-outside') opt.allowOutside = true;
  else die(`unknown argument: ${a}`);
}

if (opt.cli === 'list') {
  for (const d of A.detectAll()) {
    console.log(`${d.adapter.id.padEnd(12)} ${d.installed ? 'installed' : 'missing'}  ${d.adapter.kind.padEnd(12)} ${d.evidence}`);
  }
  process.exit(0);
}

const parseWhen = (v, fallback) => {
  if (!v) return fallback;
  const n = Date.parse(v);
  if (!Number.isFinite(n)) die(`not a date: ${v}`);
  return n;
};
const until = parseWhen(opt.until, Date.now());
const since = parseWhen(opt.since, until - 24 * 3600_000);
if (since > until) die('--since is later than --until');

const outPath = path.resolve(A.ROOT, opt.out);
const jsonPath = path.resolve(A.ROOT, opt.json || opt.out.replace(/\.md$/i, '') + '.json');
const swarmRoot = path.join(A.ROOT, 'swarm') + path.sep;
if (!opt.allowOutside) {
  for (const p of [outPath, jsonPath]) {
    if (!p.startsWith(swarmRoot)) die(`${p} is outside swarm/; pass --allow-outside if that is deliberate`);
  }
}

// ── the source ──────────────────────────────────────────────────────────────
const readMessagesFile = (file) => {
  const p = path.resolve(file);
  if (!fs.existsSync(p)) die(`no such file: ${p}`);
  const list = JSON.parse(fs.readFileSync(p, 'utf8'));
  if (!Array.isArray(list)) die(`${p} is not a chat-messages.json array`);
  const out = [];
  for (const m of list) {
    if (m.variant !== 'user') continue;
    const id = String(m.id || '');
    const n = Number(id.slice(id.lastIndexOf('-') + 1));
    if (!Number.isFinite(n) || n < 1e12) continue;
    const text = String(m.content ?? '').trim();
    if (text) out.push({ at: n, text });
  }
  return out.sort((a, b) => a.at - b.at);
};

let adapter;
if (opt.messages) {
  adapter = { id: opt.cli || 'messages', fullPrompts: () => readMessagesFile(opt.messages) };
} else {
  adapter = A.ADAPTERS.find((a) => a.id === opt.cli);
  if (!adapter) die(`no adapter "${opt.cli}"; run: node swarm/rescue.mjs --cli list`);
  if (adapter.kind === 'cooperative') {
    die(`${adapter.id} has no passive transcript; the rescuer must copy the asks by hand or use --messages`);
  }
}
const sessions = opt.messages
  ? [{ id: path.basename(opt.messages), messages: opt.messages }]
  : await A.projectSessions(adapter, A.ROOT, 100);

const merged = [];
for (const s of sessions) {
  for (const p of await A.readFullPrompts(adapter, s)) {
    if (!p.text || p.at < since || p.at > until) continue;
    merged.push({ at: p.at, text: p.text.trim(), clipped: !!p.clipped, session: String(s.id || '') });
  }
}
const seenText = new Set();
const prompts = merged
  .sort((a, b) => a.at - b.at)
  .filter((p) => {
    const k = `${p.at}\n${p.text}`;
    if (seenText.has(k)) return false;
    seenText.add(k);
    return true;
  });

if (!prompts.length) {
  console.log(`RESCUE ${adapter.id} · no prompts in ${new Date(since).toISOString()} .. ${new Date(until).toISOString()}`);
  process.exit(0);
}

// ── the ledger ──────────────────────────────────────────────────────────────
const keyOf = (p) => crypto.createHash('sha1').update(`${adapter.id}\n${p.at}\n${p.text}`).digest('hex').slice(0, 12);
const existing = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8') : '';
const known = new Set([...existing.matchAll(/<!--\s*rescue:key=([0-9a-f]{12})\s*-->/g)].map((m) => m[1]));
let jsonDoc = { items: [] };
if (fs.existsSync(jsonPath)) {
  try {
    const d = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    if (Array.isArray(d.items)) jsonDoc = d;
  } catch { /* a corrupt sidecar is rebuilt from the ledger keys, not trusted */ }
}
for (const it of jsonDoc.items) if (it && it.key) known.add(it.key);

const fresh = [];
const ids = new Set([...existing.matchAll(/^### (R-[0-9TZ-]+)/gm)].map((m) => m[1]));
const idFor = (at) => {
  const stamp = new Date(at).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  let id = `R-${stamp}`;
  for (let n = 2; ids.has(id); n++) id = `R-${stamp}-${n}`;
  ids.add(id);
  return id;
};
for (const p of prompts) {
  const key = keyOf(p);
  if (known.has(key)) continue;
  known.add(key);
  fresh.push({ ...p, key, id: idFor(p.at), cli: adapter.id, rescuedAt: new Date().toISOString() });
}

console.log(`RESCUE ${adapter.id} · ${prompts.length} prompt(s) in window · ${fresh.length} new · ${prompts.length - fresh.length} already in ledger`);
console.log(`window ${new Date(since).toISOString()} .. ${new Date(until).toISOString()}`);
if (!fresh.length) {
  console.log(`ledger ${path.relative(A.ROOT, outPath)} unchanged`);
  process.exit(0);
}

const blockOf = (it) => {
  const quoted = it.text.split(/\r?\n/).map((line) => (line ? `> ${line}` : '>')).join('\n');
  const flags = [it.clipped ? 'clipped' : null, it.session ? `session ${it.session}` : null].filter(Boolean).join(' · ');
  return `<!-- rescue:key=${it.key} -->\n### ${it.id} — OPEN\n**Asked:** ${new Date(it.at).toISOString()} · **via:** ${it.cli}${flags ? ` · ${flags}` : ''}\n\n${quoted}\n`;
};

if (opt.dry) {
  for (const it of fresh) console.log(`  ${it.id}  ${it.text.replace(/\s+/g, ' ').slice(0, 100)}`);
  console.log(`dry run — would append ${fresh.length} item(s) to ${path.relative(A.ROOT, outPath)}`);
  process.exit(0);
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
if (!existing) {
  const header = `# BACKLOG — ${opt.title}\n\n**This ledger is a rescue, not the roadmap.** \`ROADMAP.md\` is still the ship\nowner's commitment; this file preserves the asks verbatim so a compaction, a\ncrash or a handoff cannot eat them. The rescuer appends. The ship owner sets\nstatus: \`OPEN\` → \`ROADMAPPED\` → \`BUILDING\` → \`SHIPPED\`, or \`DROPPED\` with a\nreason.\n\n**Rescue:** \`node swarm/rescue.mjs --cli ${adapter.id} --since <ISO>\` (idempotent).\n**Triage:** \`swarm/reports/v062-queue-triage.md\` (family map + risk + slicing).\n**Source:** ${adapter.id} · first rescue ${new Date().toISOString()}\n\n## Queue\n\n`;
  fs.writeFileSync(outPath, header, 'utf8');
}
const prefix = fs.readFileSync(outPath, 'utf8');
fs.appendFileSync(outPath, `${/\n$/.test(prefix) ? '' : '\n'}${fresh.map(blockOf).join('\n')}\n`, 'utf8');

jsonDoc.items.push(...fresh.map((it) => ({
  id: it.id, at: new Date(it.at).toISOString(), key: it.key, cli: it.cli,
  clipped: it.clipped, session: it.session, rescuedAt: it.rescuedAt, text: it.text,
})));
jsonDoc.ledger = path.relative(A.ROOT, outPath).replace(/\\/g, '/');
jsonDoc.updatedAt = new Date().toISOString();
fs.writeFileSync(jsonPath, `${JSON.stringify(jsonDoc, null, 2)}\n`, 'utf8');

for (const it of fresh) console.log(`  ${it.id}  ${it.text.replace(/\s+/g, ' ').slice(0, 100)}`);
console.log(`ledger ${path.relative(A.ROOT, outPath)} · sidecar ${path.relative(A.ROOT, jsonPath)} · ${fresh.length} appended`);
