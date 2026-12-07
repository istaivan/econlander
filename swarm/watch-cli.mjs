#!/usr/bin/env node
/**
 * swarm/watch-cli.mjs — the monitor for every CLI, not only Freebuff.
 *
 * `node swarm/watch.mjs --cli <id>` delegates here. The adapter layer
 * (`swarm/adapters.mjs`) knows where each CLI keeps its transcript and how to
 * normalize it, so this file renders one dashboard for any of them:
 *
 *   node swarm/watch.mjs --cli list
 *   node swarm/watch.mjs --cli claude-code
 *   node swarm/watch.mjs --cli codex --watch
 *   node swarm/watch.mjs --cli copilot --json
 *
 * It is read-only. It writes only `swarm/watch/<cli>.md` and `.log`.
 */
import fs from 'node:fs';
import path from 'node:path';
import * as A from './adapters.mjs';

const ROOT = A.ROOT;
const SWARM = path.join(ROOT, 'swarm');
const OUT = path.join(SWARM, 'watch');

const argv = process.argv.slice(2);
const flag = (name, dflt) => {
  const i = argv.indexOf(`--${name}`);
  if (i === -1) return dflt;
  const v = argv[i + 1];
  return v && !v.startsWith('--') ? v : true;
};

const cli = flag('cli', null);
const wantSession = flag('session', null);
const once = !flag('watch', false);
const asJson = Boolean(flag('json', false));
const interval = Math.max(1, Number(flag('interval', 3)));
const heartbeatSec = Math.max(5, Number(flag('heartbeat', 15)));
const eventLimit = Math.max(1, Number(flag('events', 16)));
const recentLimit = Math.max(1, Number(flag('recent', 10)));
const seconds = flag('seconds', null) ? Math.max(1, Number(flag('seconds'))) : null;
const atArg = flag('at', null);
const now = atArg ? Date.parse(atArg) : Date.now();

const hhmmss = (ms) => new Date(ms).toLocaleTimeString('en-GB', { hour12: false });
const mins = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
};
const clip = (s, n = 72) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);

function lineOf(e) {
  const t = e.text ? ` · ${clip(e.text, 70)}` : '';
  switch (e.kind) {
    case 'prompt': return `prompt :: ${clip(e.text, 90)}`;
    case 'turn_start': return `turn start${e.step ? ` ${e.step}` : ''}`;
    case 'turn_end': return `turn end${e.detail ? ` (${e.detail})` : ''}`;
    case 'tool': return `tool ${e.tool || '?'}${e.file ? ` ${e.file}` : ''}${t}`;
    case 'write': return `write ${e.file || '(unknown)'}`;
    case 'error': return `ERROR${t}`;
    case 'compaction': return 'context compaction';
    case 'note': return `note${t}`;
    case 'session_start': return `session start${e.text ? ` :: ${clip(e.text, 60)}` : ''}`;
    case 'session_end': return 'session end';
    default: return e.kind + t;
  }
}

const detected = A.detectAll();

if (!cli || cli === 'list' || cli === 'true') {
  console.log('CLI adapters on this machine:');
  for (const d of detected) {
    console.log(`  ${d.adapter.id.padEnd(12)} ${(d.installed ? 'installed' : 'missing').padEnd(10)} ${d.adapter.kind.padEnd(12)} ${d.evidence}`);
    if (d.note) console.log(`  ${' '.repeat(12)} ${d.note}`);
  }
  console.log('\nUse: node swarm/watch.mjs --cli <id> [--watch] [--json]');
  process.exit(0);
}

const hit = detected.find((d) => d.adapter.id === cli);
if (!hit) {
  console.error(`watch: unknown CLI '${cli}'. Known: ${detected.map((d) => d.adapter.id).join(', ')}`);
  process.exit(2);
}
if (!hit.installed) {
  console.error(`watch: ${hit.adapter.label} is not installed (${hit.evidence}).`);
  process.exit(2);
}

let sessions = await A.projectSessions(hit.adapter, ROOT, 10);
if (wantSession) {
  sessions = sessions.filter((s) => String(s.id) === wantSession || String(s.id).startsWith(wantSession));
}
const session = sessions[0];
if (!session) {
  console.error(`watch: ${hit.adapter.label} has no transcript for this project.`);
  console.error('       If it is running, it can still join the board cooperatively:');
  console.error(`       node swarm/swarm.mjs join ${hit.adapter.id} --cli ${hit.adapter.id}`);
  process.exit(2);
}

fs.mkdirSync(OUT, { recursive: true });
const mdFile = path.join(OUT, `${hit.adapter.id}.md`);
const logFile = path.join(OUT, `${hit.adapter.id}.log`);

const seen = new Set();
let lastBeat = 0;
const startedAt = Date.now();
const keyOf = (e) => `${e.at}|${e.kind}|${e.step ?? ''}|${e.tool ?? ''}|${e.file ?? ''}|${e.text ?? ''}`;

async function snapshot() {
  const data = await A.readSession(hit.adapter, session);
  const events = data.events.filter((e) => e && e.at && e.at <= now);
  const prompts = data.prompts.filter((e) => e.at && e.at <= now);
  const last = events.at(-1) || null;
  const lastTool = [...events].reverse().find((e) => e.kind === 'tool') || null;
  const lastWrite = [...events].reverse().find((e) => e.kind === 'write') || null;
  const lastError = [...events].reverse().find((e) => e.kind === 'error') || null;
  const lastCompaction = [...events].reverse().find((e) => e.kind === 'compaction') || null;
  const lastStart = [...events].reverse().find((e) => e.kind === 'turn_start') || null;
  const lastEnd = [...events].reverse().find((e) => e.kind === 'turn_end') || null;
  const openTurn = Boolean(lastStart && (!lastEnd || lastStart.at > lastEnd.at));
  const silentMs = last ? now - last.at : 0;
  const active = Boolean(last && (openTurn || silentMs < 120000));
  return {
    data, events, prompts, last, lastTool, lastWrite, lastError, lastCompaction,
    lastStart, lastEnd, openTurn, silentMs, active,
    turns: events.filter((e) => e.kind === 'turn_start').length,
    tools: events.filter((e) => e.kind === 'tool').length,
    writes: events.filter((e) => e.kind === 'write').length,
    errors: events.filter((e) => e.kind === 'error').length,
  };
}

function dashboard(s) {
  const state = s.active ? 'WORKING' : (s.last ? 'IDLE' : 'EMPTY');
  const lines = [];
  lines.push(`CLI WATCH — ${hit.adapter.label} · ${new Date(now).toLocaleString()}`);
  lines.push(`cli ${hit.adapter.id} · session ${clip(session.id, 26)} · ${session.size ? (session.size / 1048576).toFixed(1) + ' MB' : 'sqlite'} · read-only`);
  lines.push('');
  const turnNote = s.openTurn && s.lastStart
    ? `turn ${s.turns} · ${mins(now - s.lastStart.at)} in turn`
    : (s.last ? `last event ${mins(s.silentMs)} ago` : 'no events');
  lines.push(`STATE     ${state.padEnd(9)} ${turnNote}`);
  lines.push(`ACTIVITY  ${s.prompts.length} prompts · ${s.turns} turns · ${s.tools} tools · ${s.writes} writes · ${s.errors} errors`);
  lines.push(`LAST      ${s.last ? `${hhmmss(s.last.at)} ${lineOf(s.last)}` : 'no events'}`);
  if (s.lastWrite) lines.push(`WRITE     ${hhmmss(s.lastWrite.at)} ${s.lastWrite.file || '(unknown)'}`);
  if (s.lastCompaction) lines.push(`CONTEXT   compacted ${mins(now - s.lastCompaction.at)} ago`);
  if (s.errors) lines.push(`ERRORS    ${s.errors} in the transcript`);
  lines.push(`SILENCE   ${mins(s.silentMs)} since the last event`);
  if (hit.adapter.id === 'opencode') lines.push('NOTE      OpenCode commits the live turn to SQLite at turn boundaries; this view can lag one turn.');
  const recent = s.events.slice(-recentLimit);
  if (recent.length) {
    lines.push('', 'RECENT');
    for (const e of recent) lines.push(`  ${hhmmss(e.at)}  ${lineOf(e)}`);
  }
  if (!s.active && s.last && s.silentMs > 15 * 60000) {
    lines.push('', `STALE — no event for ${mins(s.silentMs)}. The lane heartbeat is the authority; check node swarm/swarm.mjs status.`);
  }
  return lines.join('\n');
}

function freshEvents(s) {
  const fresh = [];
  for (const e of s.events) {
    const k = keyOf(e);
    if (!seen.has(k)) { seen.add(k); fresh.push(e); }
  }
  return fresh;
}

function emit(s, dash) {
  fs.writeFileSync(mdFile, dash + '\n');
  const fresh = freshEvents(s);
  if (fresh.length) {
    fs.appendFileSync(logFile, fresh.map((e) => `[${hhmmss(e.at)}] ${lineOf(e)}`).join('\n') + '\n');
  }
  return fresh;
}

async function onceRun() {
  const s = await snapshot();
  if (asJson) {
    console.log(JSON.stringify({
      cli: hit.adapter.id, label: hit.adapter.label, session: session.id,
      state: s.active ? 'WORKING' : 'IDLE', prompts: s.prompts.length, turns: s.turns,
      tools: s.tools, writes: s.writes, errors: s.errors, silentMs: s.silentMs,
      lastEvent: s.last, events: s.events.slice(-eventLimit),
    }, null, 2));
    return;
  }
  const dash = dashboard(s);
  emit(s, dash);
  console.log(dash);
}

if (once) {
  await onceRun();
  process.exit(0);
}

async function tick() {
  const s = await snapshot();
  const dash = dashboard(s);
  const fresh = emit(s, dash);
  if (fresh.length) {
    console.log(fresh.map((e) => `[${hhmmss(e.at)}] ${lineOf(e)}`).join('\n'));
  }
  if (process.stdout.isTTY) process.stdout.write('\x1b[2J\x1b[H');
  console.log(dash);
  if (s.silentMs >= heartbeatSec * 1000 && Date.now() - lastBeat >= heartbeatSec * 1000) {
    lastBeat = Date.now();
    console.log(`[${hhmmss(Date.now())}] heartbeat :: ${s.active ? 'WORKING' : 'IDLE'} · silent ${mins(s.silentMs)} · ${s.tools} tools · ${s.writes} writes`);
  }
}

await tick();
setInterval(async () => {
  await tick();
  if (seconds != null && Date.now() - startedAt >= seconds * 1000) process.exit(0);
}, interval * 1000);

// Keep the importing module (watch.mjs) from continuing into the Freebuff path.
await new Promise(() => {});
