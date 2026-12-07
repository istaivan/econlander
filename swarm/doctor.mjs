#!/usr/bin/env node
/**
 * swarm/doctor.mjs — can this machine team up, and who is on the board?
 *
 * One read-only command answers the question every CLI asks on arrival:
 *
 *   which agent CLIs are installed?
 *   which of them can be tailed passively, and which must join cooperatively?
 *   who is already on the board, and is their heartbeat / transcript alive?
 *   which lanes are held, what do they write, and is the tree frozen?
 *
 * It never claims, beats, posts or writes. It is the front door for
 * `SWARM_TANDEM_PLAYBOOK.md`.
 *
 * Usage:
 *   node swarm/doctor.mjs
 *   node swarm/doctor.mjs --json
 */
import fs from 'node:fs';
import path from 'node:path';
import * as A from './adapters.mjs';

const ROOT = A.ROOT;
const SWARM = path.join(ROOT, 'swarm');
const BOARD = path.join(SWARM, 'board.json');
const CLAIMS = path.join(SWARM, 'claims');
const STALE_MS = 15 * 60 * 1000;
const argv = process.argv.slice(2);
const asJson = argv.includes('--json');

const iso = (ms = Date.now()) => new Date(ms).toISOString();
const mins = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
};
const mb = (n) => (n ? `${(n / 1048576).toFixed(1)} MB` : '-');
const clip = (s, n = 60) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);

function readBoard() {
  try { return JSON.parse(fs.readFileSync(BOARD, 'utf8')); }
  catch { return null; }
}

const detected = A.detectAll();
const board = readBoard();
const checks = [];
const check = (ok, label, detail = '') => checks.push({ ok, label, detail });

check(Boolean(board), 'board readable', board ? 'swarm/board.json' : 'missing — run node swarm/swarm.mjs init');
check(detected.some((d) => d.installed), 'at least one CLI installed', `${detected.filter((d) => d.installed).length} detected`);

const b = board || { freeze: { on: false, paths: [] }, lanes: {}, agents: {} };
const agents = Object.entries(b.agents || {});
const lanes = Object.entries(b.lanes || {});

const stale = [];
const lanesOut = [];
for (const [id, l] of lanes) {
  const beatAge = Date.now() - (l.heartbeat || l.claimedAt || 0);
  const agent = b.agents[l.owner];
  const adapterId = agent?.cli || l.owner;
  const d = detected.find((x) => x.adapter.id === adapterId && x.installed);
  let last = null;
  let source = null;
  if (d) {
    try {
      const s = (await A.projectSessions(d.adapter, ROOT, 1))[0];
      if (s) {
        const data = await A.readSession(d.adapter, s);
        last = data.events.at(-1) || null;
        source = `${d.adapter.id}:${clip(s.id, 18)}`;
      }
    } catch {}
  }
  const liveAge = last ? Date.now() - last.at : null;
  const heartbeatFresh = beatAge <= STALE_MS;
  const transcriptFresh = liveAge != null && liveAge <= STALE_MS;
  const ok = heartbeatFresh || transcriptFresh;
  if (!ok) stale.push(id);
  lanesOut.push({
    id, owner: l.owner, beatAge, liveAge, ok, heartbeatFresh, transcriptFresh,
    writes: l.writes || [], task: l.task || '', source,
    note: l.note || '', status: l.status || 'working',
  });
}
check(stale.length === 0, 'every held lane is alive',
  stale.length ? `stale: ${stale.join(', ')} (heartbeat NOR transcript within ${STALE_MS / 60000}m)` : `${lanes.length} lane(s)`);

const ownersMissing = lanes.filter(([, l]) => !b.agents?.[l.owner]).map(([id]) => id);
check(ownersMissing.length === 0, 'every lane owner is registered',
  ownersMissing.length ? `unregistered owner on: ${ownersMissing.join(', ')}` : `${agents.length} agent(s)`);

let orphanClaims = [];
try {
  const dirs = fs.readdirSync(CLAIMS).filter((n) => fs.statSync(path.join(CLAIMS, n)).isDirectory());
  orphanClaims = dirs.filter((n) => !b.lanes?.[n]);
} catch {}
check(orphanClaims.length === 0, 'no orphan claim directories',
  orphanClaims.length ? `orphan: ${orphanClaims.join(', ')}` : 'claims/ matches board.json');

const freezeOk = !b.freeze?.on || (b.freeze.paths || []).length > 0;
check(freezeOk, 'freeze state is coherent',
  b.freeze?.on ? `ON · ${(b.freeze.paths || []).length} protected path(s)` : 'off');

// Which installed CLIs are joined, by adapter id.
const joinedAdapters = new Set(agents.map(([name, a]) => a.cli || name));
const installed = detected.filter((d) => d.installed);
const notJoined = installed.filter((d) => !joinedAdapters.has(d.adapter.id));
const passive = installed.filter((d) => d.adapter.kind !== 'cooperative');
const cooperative = installed.filter((d) => d.adapter.kind === 'cooperative');

const okCount = checks.filter((c) => c.ok).length;
const verdict = okCount === checks.length ? 'OK' : 'ATTENTION';

if (asJson) {
  console.log(JSON.stringify({
    at: iso(), project: board?.project || path.basename(ROOT), verdict,
    checks, lanes: lanesOut, freeze: b.freeze || { on: false },
    agents: agents.map(([name, a]) => ({ name, cli: a.cli || name, role: a.role || '', heartbeat: a.heartbeat, task: a.task || '', state: a.state || '' })),
    adapters: detected.map((d) => ({ id: d.adapter.id, label: d.adapter.label, installed: d.installed, mode: d.adapter.kind, evidence: d.evidence, joined: joinedAdapters.has(d.adapter.id) })),
    summary: { installed: installed.length, passive: passive.length, cooperative: cooperative.length, joined: joinedAdapters.size, notJoined: notJoined.length },
  }, null, 2));
  process.exit(verdict === 'OK' ? 0 : 1);
}

console.log(`SWARM DOCTOR — ${board?.project || path.basename(ROOT)} · ${new Date().toLocaleString()}`);
console.log(`board ${path.relative(ROOT, BOARD).replace(/\\/g, '/')} · freeze ${b.freeze?.on ? 'ON' : 'off'} · ${lanes.length} lane(s) · ${agents.length} agent(s)`);
console.log('');
console.log('CLI            INSTALLED  MODE          ON BOARD   TRANSCRIPT');
for (const d of detected) {
  const names = agents.filter(([name, a]) => (a.cli || name) === d.adapter.id).map(([name]) => name);
  let session = '-';
  if (d.installed) {
    try {
      const s = (await A.projectSessions(d.adapter, ROOT, 1))[0];
      session = s ? `${clip(s.id, 20)} ${mb(s.size)}`.trim() : (d.adapter.kind === 'cooperative' ? 'cooperative' : 'no session here');
    } catch { session = 'unreadable'; }
  }
  console.log(`  ${d.adapter.id.padEnd(12)} ${(d.installed ? 'yes' : 'no').padEnd(10)} ${d.adapter.kind.padEnd(12)} ${(names.join(',') || '-').padEnd(10)} ${session}`);
  if (d.note) console.log(`  ${' '.repeat(12)} ${d.note}`);
}
console.log('');
console.log('BOARD LANES');
if (!lanesOut.length) console.log('  (none)');
for (const l of lanesOut) {
  const beat = l.heartbeatFresh ? `beat ${mins(l.beatAge)}` : `beat STALE ${mins(l.beatAge)}`;
  const live = l.liveAge != null ? `transcript ${mins(l.liveAge)}` : 'no transcript';
  console.log(`  ${l.id.padEnd(18)} ${l.owner.padEnd(10)} ${l.ok ? 'ALIVE' : 'STALE'}  ${beat} · ${live}`);
  console.log(`  ${' '.repeat(18)} writes: ${l.writes.join(', ') || '(read-only)'}`);
  if (l.task) console.log(`  ${' '.repeat(18)} task: ${clip(l.task, 90)}`);
}
console.log('');
console.log('AGENTS');
if (!agents.length) console.log('  (none)');
for (const [name, a] of agents) {
  const age = a.heartbeat ? mins(Date.now() - a.heartbeat) : 'never';
  console.log(`  ${name.padEnd(12)} cli ${(a.cli || name).padEnd(12)} role ${(a.role || '-').padEnd(10)} beat ${age}`);
  if (a.state) console.log(`  ${' '.repeat(12)} state: ${clip(a.state, 90)}`);
}
console.log('');
console.log('CHECKS');
for (const c of checks) console.log(`  ${c.ok ? 'ok  ' : 'FAIL'}  ${c.label}${c.detail ? ` :: ${c.detail}` : ''}`);
console.log('');
console.log(`CAPABILITY  ${installed.length} installed · ${passive.length} passive · ${cooperative.length} cooperative · ${joinedAdapters.size} joined · ${notJoined.length} not joined`);
if (notJoined.length) {
  console.log('JOIN        one command each (add --role "verifier|builder|narrator"):');
  for (const d of notJoined) {
    console.log(`  node swarm/swarm.mjs join ${d.adapter.id} --cli ${d.adapter.id}`);
    if (d.adapter.kind !== 'cooperative') console.log(`  node swarm/watch.mjs --cli ${d.adapter.id}`);
    else console.log(`  (cooperative: no transcript — beat/claim/post keep it on the board)`);
  }
} else {
  console.log('JOIN        every installed CLI is already on the board');
}
console.log('');
console.log(`VERDICT     ${verdict} — ${okCount}/${checks.length} checks ok`);
if (stale.length) console.log(`STALE       ${stale.join(', ')} — a takeover needs \`handoff --to\` or \`claim --force\` after checking`);
if (b.freeze?.on) console.log('FREEZE      no writes under ' + (b.freeze.paths || []).join(', '));
process.exit(verdict === 'OK' ? 0 : 1);
