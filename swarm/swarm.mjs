#!/usr/bin/env node
/**
 * swarm/swarm.mjs — cross-runtime agent tandem board.
 *
 * Two different agent runtimes (OpenCode, FreeBuff, or any future CLI) can share
 * one working tree without trampling each other. There is no shared API, so the
 * contract is the filesystem:
 *
 *   - one writer per path            (a lane claims the paths it may write)
 *   - claims are atomic              (mkdir is the compare-and-swap)
 *   - packaging freezes the tree     (no edits under the frozen paths)
 *   - messages live in a mailbox     (compaction cannot eat a file)
 *   - every lane has a heartbeat     (a dead owner's claim goes stale)
 *
 * This file lives outside `tools/` on purpose: it is safe to write while a
 * release is packaging, and it is not copied into the FULL archive.
 *
 * Usage:
 *   node swarm/swarm.mjs init
 *   node swarm/swarm.mjs status
 *   node swarm/swarm.mjs roster
 *   node swarm/swarm.mjs join <name> [--cli <adapter>] [--role "..."]
 *   node swarm/swarm.mjs leave <name> [--force]
 *   node swarm/swarm.mjs claim <lane> --owner <name> [--writes a,b] [--task "..."]
 *   node swarm/swarm.mjs handoff <lane> --to <agent> [--note "..."]
 *   node swarm/swarm.mjs release <lane>
 *   node swarm/swarm.mjs beat <owner> [--task <lane>] [--cli <adapter>] [--state "..."]
 *   node swarm/swarm.mjs post <to> "<message>"
 *   node swarm/swarm.mjs inbox <owner> [--all]
 *   node swarm/swarm.mjs freeze on|off [--reason "..."] [--paths a,b]
 *   node swarm/swarm.mjs check <path>
 *   node swarm/swarm.mjs log
 *
 * Exit codes: 0 ok, 1 refusal (claim/freeze conflict), 2 usage.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIR = path.join(ROOT, 'swarm');
const BOARD = path.join(DIR, 'board.json');
const CLAIMS = path.join(DIR, 'claims');
const MAIL = path.join(DIR, 'mail');
const REPORTS = path.join(DIR, 'reports');
const LOCK = path.join(DIR, '.lock');
const LOG = path.join(DIR, 'log.jsonl');
const STALE_MS = 15 * 60 * 1000; // a claim with no heartbeat for 15 min is reclaimable

const now = () => Date.now();
const iso = (ms = now()) => new Date(ms).toISOString();
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const norm = (p) => String(p || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '');

function die(msg, code = 1) {
  // A refusal can happen inside withLock(); process.exit() would skip the
  // finally block and leave swarm/.lock behind, blocking every other agent.
  try {
    const held = JSON.parse(fs.readFileSync(LOCK, 'utf8'));
    if (held.pid === process.pid) fs.rmSync(LOCK, { force: true });
  } catch {}
  console.error(msg);
  process.exit(code);
}

function ensure() {
  for (const d of [DIR, CLAIMS, MAIL, REPORTS]) fs.mkdirSync(d, { recursive: true });
}

/** Inter-process lock: create with wx; stale after 20 s. */
function withLock(fn) {
  ensure();
  const deadline = now() + 10000;
  for (;;) {
    try {
      const fd = fs.openSync(LOCK, 'wx');
      fs.writeFileSync(fd, JSON.stringify({ pid: process.pid, at: iso() }));
      fs.closeSync(fd);
      break;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      let stale = false;
      try {
        const st = fs.statSync(LOCK);
        stale = now() - st.mtimeMs > 20000;
      } catch { stale = true; }
      if (stale) { try { fs.rmSync(LOCK, { force: true }); } catch {} continue; }
      if (now() > deadline) die('swarm: board lock held too long; inspect swarm/.lock');
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 40);
    }
  }
  try {
    return fn();
  } finally {
    try { fs.rmSync(LOCK, { force: true }); } catch {}
  }
}

function readBoard() {
  ensure();
  if (!fs.existsSync(BOARD)) {
    return {
      created: iso(),
      project: path.basename(ROOT),
      freeze: { on: false, reason: '', paths: [], at: null },
      lanes: {},
      agents: {},
    };
  }
  const b = JSON.parse(fs.readFileSync(BOARD, 'utf8'));
  if (!b.project) b.project = path.basename(ROOT); // repair boards created before 2026-12-06
  return b;
}

function writeBoard(b) {
  const tmp = BOARD + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(b, null, 2) + '\n');
  fs.renameSync(tmp, BOARD);
}

function appendLog(entry) {
  fs.appendFileSync(LOG, JSON.stringify({ at: iso(), pid: process.pid, ...entry }) + '\n');
}

function intersects(a, b) {
  const A = norm(a), B = norm(b);
  if (!A || !B) return false;
  return A === B || A.startsWith(B + '/') || B.startsWith(A + '/');
}

function args() {
  const argv = process.argv.slice(2);
  const cmd = argv.shift();
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      flags[key] = val;
    } else {
      positional.push(a);
    }
  }
  return { cmd, positional, flags };
}

function printStatus(b) {
  const age = (ms) => (ms ? Math.round((now() - ms) / 1000) + 's' : 'never');
  console.log(`# SWARM BOARD — ${b.project}`);
  console.log(`board: ${rel(BOARD)}   now: ${iso()}`);
  if (b.freeze.on) {
    console.log(`FREEZE: ON (${b.freeze.reason || 'no reason'}) since ${b.freeze.at}`);
    console.log(`        protected: ${b.freeze.paths.join(', ') || '(none listed)'}`);
  } else {
    console.log('FREEZE: off');
  }
  const lanes = Object.entries(b.lanes);
  if (!lanes.length) console.log('lanes: (none)');
  for (const [id, l] of lanes) {
    const stale = now() - (l.heartbeat || l.claimedAt || 0) > STALE_MS;
    console.log(`lane ${id}  [${l.status}]${stale ? ' STALE' : ''}`);
    console.log(`     owner: ${l.owner}${l.pid ? ` (pid ${l.pid})` : ''}   beat: ${age(l.heartbeat)} ago`);
    console.log(`     writes: ${(l.writes || []).join(', ') || '(none)'}`);
    if (l.task) console.log(`     task: ${l.task}`);
    if (l.note) console.log(`     note: ${l.note}`);
  }
  const agents = Object.entries(b.agents);
  if (agents.length) {
    console.log('agents:');
    for (const [name, a] of agents) {
      console.log(`  ${name}: pid ${a.pid || '?'}  beat ${age(a.heartbeat)} ago  task ${a.task || '-'}`);
      if (a.cli || a.role) console.log(`     cli: ${a.cli || '-'}${a.role ? `  role: ${a.role}` : ''}`);
      if (a.state) console.log(`     state: ${a.state}`);
    }
  }
  const unread = countUnread(b);
  if (unread) console.log(`mail: ${unread} unread message(s) — node swarm/swarm.mjs inbox <owner>`);
}

function countUnread(b) {
  let n = 0;
  for (const owner of Object.keys(b.agents)) {
    const box = path.join(MAIL, owner);
    if (!fs.existsSync(box)) continue;
    const seen = readSeen(owner);
    n += fs.readdirSync(box).filter((f) => f.endsWith('.md') && !seen[f]).length;
  }
  return n;
}

function seenPath(owner) { return path.join(MAIL, owner, '.seen.json'); }
function readSeen(owner) {
  try { return JSON.parse(fs.readFileSync(seenPath(owner), 'utf8')); } catch { return {}; }
}
function writeSeen(owner, seen) {
  fs.mkdirSync(path.join(MAIL, owner), { recursive: true });
  fs.writeFileSync(seenPath(owner), JSON.stringify(seen, null, 2));
}

const { cmd, positional, flags } = args();

if (!cmd || cmd === 'help' || cmd === '--help') {
  console.log(fs.readFileSync(import.meta.filename, 'utf8').split('*/')[0].replace(/^\/\*\*?/, ''));
  process.exit(cmd ? 0 : 2);
}

if (cmd === 'init') {
  withLock(() => {
    const b = readBoard();
    b.project = path.basename(ROOT);
    if (!b.created) b.created = iso();
    for (const name of ['opencode', 'freebuff']) {
      b.agents[name] ||= { pid: null, task: '', state: 'registered', heartbeat: null };
    }
    writeBoard(b);
    console.log(`swarm initialised at ${rel(BOARD)}`);
    printStatus(b);
  });
  process.exit(0);
}

if (cmd === 'status') {
  printStatus(readBoard());
  process.exit(0);
}

if (cmd === 'roster') {
  const { detectAll } = await import('./adapters.mjs');
  const b = readBoard();
  const detected = detectAll();
  const joined = new Map();
  for (const [name, a] of Object.entries(b.agents)) {
    const key = a.cli || name;
    if (!joined.has(key)) joined.set(key, []);
    joined.get(key).push(name);
  }
  console.log(`# SWARM ROSTER — ${b.project}`);
  console.log('CLI            INSTALLED  MODE          BOARD NAME');
  for (const d of detected) {
    const who = joined.get(d.adapter.id);
    console.log(`  ${d.adapter.id.padEnd(12)} ${(d.installed ? 'yes' : 'no').padEnd(10)} ${d.adapter.kind.padEnd(12)} ${who ? who.join(',') : '-'}`);
  }
  const extra = Object.keys(b.agents).filter((name) => !detected.some((d) => d.adapter.id === (b.agents[name].cli || name)));
  if (extra.length) console.log(`  ${'(cooperative)'.padEnd(12)} ${''.padEnd(10)} ${''.padEnd(12)} ${extra.join(',')}`);
  console.log(`\njoined: ${Object.keys(b.agents).join(', ') || '(none)'}`);
  console.log('join a CLI: node swarm/swarm.mjs join <name> --cli <adapter> --role "verifier"');
  process.exit(0);
}

if (cmd === 'join') {
  const name = positional[0];
  if (!name) die('usage: join <name> [--cli <adapter>] [--role "..."] [--note "..."]', 2);
  withLock(() => {
    const b = readBoard();
    const cli = flags.cli || name;
    b.agents[name] ||= { pid: null, task: '', state: '', heartbeat: null };
    b.agents[name].cli = cli;
    if (flags.role) b.agents[name].role = flags.role;
    if (flags.note) b.agents[name].note = flags.note;
    b.agents[name].joinedAt ||= iso();
    b.agents[name].heartbeat = now();
    writeBoard(b);
    appendLog({ op: 'join', agent: name, cli });
    console.log(`joined ${name} (cli ${cli}${b.agents[name].role ? `, role ${b.agents[name].role}` : ''})`);
  });
  process.exit(0);
}

if (cmd === 'leave') {
  const name = positional[0];
  if (!name) die('usage: leave <name> [--force]', 2);
  const force = flags.force === 'true';
  withLock(() => {
    const b = readBoard();
    const held = Object.entries(b.lanes).filter(([, l]) => l.owner === name);
    if (held.length && !force) {
      die(`REFUSED: ${name} owns ${held.map(([id]) => id).join(', ')}. Release or hand off first (--force removes them).`);
    }
    for (const [id] of held) {
      delete b.lanes[id];
      fs.rmSync(path.join(CLAIMS, id), { recursive: true, force: true });
    }
    delete b.agents[name];
    writeBoard(b);
    appendLog({ op: 'leave', agent: name, forced: force });
    console.log(`left ${name}${held.length ? ` (removed lanes ${held.map(([id]) => id).join(', ')})` : ''}`);
  });
  process.exit(0);
}

if (cmd === 'handoff') {
  const lane = positional[0];
  const to = flags.to;
  if (!lane || !to) die('usage: handoff <lane> --to <agent> [--note "..."]', 2);
  withLock(() => {
    const b = readBoard();
    const l = b.lanes[lane];
    if (!l) die(`REFUSED: lane '${lane}' is not held by anyone.`);
    const from = l.owner;
    if (from === to) { console.log(`lane '${lane}' is already owned by ${to}`); return; }
    l.owner = to;
    l.claimedAt = now();
    l.heartbeat = now();
    if (flags.note) l.note = flags.note;
    b.agents[to] ||= { pid: null, task: '', state: '', heartbeat: null };
    b.agents[to].heartbeat = now();
    b.agents[to].task ||= lane;
    fs.mkdirSync(path.join(CLAIMS, lane), { recursive: true });
    fs.writeFileSync(path.join(CLAIMS, lane, 'OWNER.json'), JSON.stringify(l, null, 2) + '\n');
    writeBoard(b);
    appendLog({ op: 'handoff', lane, from, to });
    const box = path.join(MAIL, to);
    fs.mkdirSync(box, { recursive: true });
    const file = path.join(box, `${iso().replace(/[:.]/g, '-')}-handoff.md`);
    fs.writeFileSync(file, `---\nfrom: ${from}\nto: ${to}\nat: ${iso()}\nlane: ${lane}\n---\n\nLane \`${lane}\` handed from ${from} to ${to}.\n\n- writes: ${(l.writes || []).join(', ') || '(none)'}\n- task: ${l.task || '-'}\n${flags.note ? `\n${flags.note}\n` : ''}`);
    console.log(`lane '${lane}' handed ${from} -> ${to}; mailed ${rel(file)}`);
  });
  process.exit(0);
}

if (cmd === 'log') {
  if (!fs.existsSync(LOG)) die('swarm: no log yet');
  const lines = fs.readFileSync(LOG, 'utf8').trim().split('\n').slice(-Number(flags.n || 20));
  console.log(lines.join('\n'));
  process.exit(0);
}

if (cmd === 'claim') {
  const lane = positional[0];
  if (!lane) die('usage: claim <lane> --owner <name> [--writes a,b] [--task "..."]', 2);
  const owner = flags.owner;
  if (!owner) die('claim needs --owner', 2);
  const writes = (flags.writes || '').split(',').map(norm).filter(Boolean);
  const task = flags.task || '';
  const force = flags.force === 'true';
  withLock(() => {
    const b = readBoard();
    const held = b.lanes[lane];
    if (held) {
      const ageMs = now() - (held.heartbeat || held.claimedAt || 0);
      if (!force && held.owner === owner) {
        held.heartbeat = now();
        held.writes = writes.length ? writes : held.writes;
        if (task) held.task = task;
        writeBoard(b);
        appendLog({ op: 'renew', lane, owner });
        console.log(`lane '${lane}' renewed for ${owner}`);
        return;
      }
      if (!force) {
        const stale = ageMs > STALE_MS ? ' STALE' : '';
        die(`REFUSED: lane '${lane}' is owned by ${held.owner}${stale} (beat ${Math.round(ageMs / 1000)}s ago).\n` +
            `A stale heartbeat never transfers a lane by itself. Run \`node swarm/doctor.mjs\`, then use --force only after mailing the owner.`);
      }
    }
    for (const [id, l] of Object.entries(b.lanes)) {
      if (id === lane) continue;
      const clash = writes.find((w) => (l.writes || []).some((x) => intersects(w, x)));
      if (clash) die(`REFUSED: lane '${lane}' writes '${clash}' which overlaps lane '${id}' (${l.owner}).`);
    }
    if (b.freeze.on) {
      const bad = writes.find((w) => b.freeze.paths.some((p) => intersects(w, p)));
      if (bad) die(`REFUSED: '${bad}' is inside the packaging freeze (${b.freeze.reason || 'ship'}). Wait for SHIP DONE or claim a read-only lane.`);
    }
    const claimDir = path.join(CLAIMS, lane);
    try {
      fs.mkdirSync(claimDir);
    } catch (e) {
      if (e.code === 'EEXIST') {
        const ownerFile = path.join(claimDir, 'OWNER.json');
        const prev = fs.existsSync(ownerFile) ? JSON.parse(fs.readFileSync(ownerFile, 'utf8')) : {};
        if (prev.owner && prev.owner !== owner && !force) die(`REFUSED: claim dir '${lane}' is owned by ${prev.owner}.`);
      } else throw e;
    }
    const claim = { lane, owner, pid: flags.pid ? Number(flags.pid) : null, writes, task, claimedAt: now(), heartbeat: now(), status: 'working' };
    fs.writeFileSync(path.join(claimDir, 'OWNER.json'), JSON.stringify(claim, null, 2) + '\n');
    b.lanes[lane] = claim;
    b.agents[owner] ||= { pid: null, task: '', state: '', heartbeat: null };
    if (task) b.agents[owner].task = lane;
    b.agents[owner].heartbeat = now();
    writeBoard(b);
    appendLog({ op: 'claim', lane, owner, writes });
    console.log(`lane '${lane}' claimed by ${owner}`);
    if (writes.length) console.log(`  writes: ${writes.join(', ')}`);
    if (task) console.log(`  task: ${task}`);
  });
  process.exit(0);
}

if (cmd === 'release') {
  const lane = positional[0];
  if (!lane) die('usage: release <lane>', 2);
  withLock(() => {
    const b = readBoard();
    if (!b.lanes[lane]) { console.log(`lane '${lane}' not held`); return; }
    delete b.lanes[lane];
    fs.rmSync(path.join(CLAIMS, lane), { recursive: true, force: true });
    writeBoard(b);
    appendLog({ op: 'release', lane });
    console.log(`lane '${lane}' released`);
  });
  process.exit(0);
}

if (cmd === 'beat') {
  const owner = positional[0] || flags.owner;
  if (!owner) die('usage: beat <owner> [--task <lane>] [--state "..."]', 2);
  withLock(() => {
    const b = readBoard();
    b.agents[owner] ||= { pid: null, task: '', state: '', heartbeat: null };
    b.agents[owner].pid = flags.pid ? Number(flags.pid) : b.agents[owner].pid;
    if (flags.cli) b.agents[owner].cli = flags.cli;
    b.agents[owner].heartbeat = now();
    if (flags.task) b.agents[owner].task = flags.task;
    if (flags.state) b.agents[owner].state = flags.state;
    if (flags.task && b.lanes[flags.task] && b.lanes[flags.task].owner === owner) {
      b.lanes[flags.task].heartbeat = now();
    }
    for (const l of Object.values(b.lanes)) if (l.owner === owner) l.heartbeat = now();
    writeBoard(b);
    console.log(`beat ${owner}${flags.task ? ` (${flags.task})` : ''} at ${iso()}`);
  });
  process.exit(0);
}

if (cmd === 'post') {
  const to = positional[0];
  const message = positional.slice(1).join(' ') || flags.message;
  if (!to || !message) die('usage: post <to> "<message>"', 2);
  const from = flags.from || process.env.SWARM_AGENT || 'unknown';
  ensure();
  const box = path.join(MAIL, to);
  fs.mkdirSync(box, { recursive: true });
  const stamp = iso().replace(/[:.]/g, '-');
  const file = path.join(box, `${stamp}-${from}.md`);
  const body = `---\nfrom: ${from}\nto: ${to}\nat: ${iso()}\n---\n\n${message}\n`;
  fs.writeFileSync(file, body);
  appendLog({ op: 'post', to, from, file: rel(file) });
  console.log(`posted to ${to}: ${rel(file)}`);
  process.exit(0);
}

if (cmd === 'inbox') {
  const owner = positional[0];
  if (!owner) die('usage: inbox <owner> [--all]', 2);
  const box = path.join(MAIL, owner);
  if (!fs.existsSync(box)) { console.log(`inbox ${owner}: empty`); process.exit(0); }
  const seen = readSeen(owner);
  const all = flags.all === 'true';
  const files = fs.readdirSync(box).filter((f) => f.endsWith('.md')).sort();
  const show = all ? files : files.filter((f) => !seen[f]);
  if (!show.length) { console.log(`inbox ${owner}: no unread`); process.exit(0); }
  for (const f of show) {
    console.log(`\n=== ${f} ===`);
    console.log(fs.readFileSync(path.join(box, f), 'utf8').replace(/^---\n[\s\S]*?\n---\n\n?/, ''));
    seen[f] = iso();
  }
  writeSeen(owner, seen);
  process.exit(0);
}

if (cmd === 'freeze') {
  const state = positional[0];
  if (!['on', 'off'].includes(state)) die('usage: freeze on|off [--reason "..."] [--paths a,b]', 2);
  withLock(() => {
    const b = readBoard();
    if (state === 'on') {
      b.freeze = {
        on: true,
        reason: flags.reason || 'release packaging',
        paths: (flags.paths || 'live,tools,docs,promo,dist-desktop,package.json,package-lock.json,README.md,ROADMAP.md,HANDOFF.md,RELEASE_*.md').split(',').map(norm).filter(Boolean),
        at: iso(),
      };
      console.log('FREEZE ON — no writes under: ' + b.freeze.paths.join(', '));
    } else {
      b.freeze = { on: false, reason: flags.reason || '', paths: [], at: iso() };
      console.log('FREEZE OFF');
    }
    writeBoard(b);
    appendLog({ op: 'freeze', state, reason: b.freeze.reason });
  });
  process.exit(0);
}

if (cmd === 'check') {
  const p = norm(positional[0]);
  if (!p) die('usage: check <path>', 2);
  const b = readBoard();
  const hit = b.freeze.on && b.freeze.paths.find((x) => intersects(p, x));
  if (hit) die(`FROZEN: '${p}' is inside the packaging freeze (${b.freeze.reason}). Wait for SHIP DONE.`);
  const lane = Object.entries(b.lanes).find(([, l]) => (l.writes || []).some((x) => intersects(p, x)));
  if (lane) console.log(`NOTE: '${p}' is claimed by lane '${lane[0]}' (${lane[1].owner}).`);
  else console.log(`'${p}' is free.`);
  process.exit(0);
}

die(`unknown command '${cmd}' — run: node swarm/swarm.mjs help`, 2);
