#!/usr/bin/env node
/**
 * swarm/watch.mjs — narrate the primary CLI's backlog while it works.
 *
 * The primary (Freebuff) can be busy for an hour and say almost nothing. This
 * read-only monitor reconstructs what it is doing from the two files it already
 * writes — `chat-messages.json` (the prompts the user queued) and `log.jsonl`
 * (the steps, tools, batches and compactions) — and prints a chatty (X/Y)
 * status stream plus a live dashboard.
 *
 * It never writes into the primary's tree. It writes only:
 *   swarm/PRIMARY_WATCH.md    the latest dashboard (human view)
 *   swarm/PRIMARY_WATCH.log   the narration, append-only
 *
 * Usage:
 *   node swarm/watch.mjs                     one dashboard + recent narration
 *   node swarm/watch.mjs --watch             live narration, 3 s refresh
 *   node swarm/watch.mjs --watch --seconds 20
 *   node swarm/watch.mjs --at 2026-12-06T00:20:00Z
 *   node swarm/watch.mjs --json
 *   node swarm/watch.mjs --cli list          every CLI adapter on this machine
 *   node swarm/watch.mjs --cli codex         any CLI, read-only (see adapters.mjs)
 *
 * Flags:
 *   --interval N   seconds between samples (default 3)
 *   --heartbeat N  seconds of silence before a heartbeat (default 15)
 *   --events N     narration lines to show in --once (default 16)
 *   --chat NAME    pin a chat folder (default: newest log.jsonl)
 *   --at ISO       evaluate the log as of a past instant (demo/forensics)
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const ROOT = path.resolve(import.meta.dirname, '..');
const SWARM = path.join(ROOT, 'swarm');
const MD = path.join(SWARM, 'PRIMARY_WATCH.md');
const LOG = path.join(SWARM, 'PRIMARY_WATCH.log');
fs.mkdirSync(SWARM, { recursive: true });

const argv = process.argv.slice(2);
const flag = (name, dflt) => {
  const i = argv.indexOf(`--${name}`);
  if (i === -1) return dflt;
  const v = argv[i + 1];
  return v && !v.startsWith('--') ? v : true;
};
const once = !flag('watch', false);
const asJson = Boolean(flag('json', false));
const interval = Math.max(1, Number(flag('interval', 3)));
const heartbeatSec = Math.max(5, Number(flag('heartbeat', 15)));
const eventLimit = Math.max(1, Number(flag('events', 16)));
const seconds = flag('seconds', null) ? Math.max(1, Number(flag('seconds'))) : null;
const atArg = flag('at', null);
const pinnedChat = flag('chat', null);
const sourceArg = flag('source', null);
const cliArg = flag('cli', null);
const sessionArg = flag('session', null);
const logArg = flag('log', null);
const msgArg = flag('messages', null);
const listArg = Boolean(flag('list', false));

// Any-CLI mode: delegate to the adapter monitor. It never reaches the
// Freebuff source-resolution path below and never writes the primary's files.
if (cliArg) {
  await import('./watch-cli.mjs');
  process.exit(0);
}

const now = atArg ? Date.parse(atArg) : Date.now();
if (Number.isNaN(now)) {
  console.error(`watch: bad --at '${atArg}'`);
  process.exit(2);
}

const hhmmss = (ms) => new Date(ms).toLocaleTimeString('en-GB', { hour12: false });
const mins = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
};
const clip = (s, n = 72) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
const bar = (frac, width = 20) => {
  const n = Math.max(0, Math.min(width, Math.round(frac * width)));
  return '[' + '#'.repeat(n) + '-'.repeat(width - n) + ']';
};

// ── source resolution ────────────────────────────────────────────────────────
// The monitor is not Freebuff-specific. A source is any CLI that leaves a log
// (JSONL) and, optionally, a prompt transcript. `swarm/agents.json` can name
// several; `--source` picks one. Freebuff is the built-in zero-config adapter.
const expandHome = (p) => String(p || '').replace(/^~(?=$|[\\/])/, os.homedir());

function loadConfig() {
  const f = path.join(SWARM, 'agents.json');
  if (!fs.existsSync(f)) return { sources: [] };
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) {
    console.error(`watch: swarm/agents.json is unreadable (${e.message}); using the Freebuff adapter`);
    return { sources: [] };
  }
}

function freebuffSource() {
  const projects = path.join(os.homedir(), '.config', 'manicode', 'projects');
  if (!fs.existsSync(projects)) return null;
  const want = path.basename(ROOT).toLowerCase();
  const names = fs.readdirSync(projects);
  const project = names.find((d) => d.toLowerCase() === want)
    || names.find((d) => d.toLowerCase().includes('bitcoin lunar lander'));
  if (!project) return null;
  const chats = path.join(projects, project, 'chats');
  if (!fs.existsSync(chats)) return null;
  const dirs = fs.readdirSync(chats)
    .map((d) => path.join(chats, d))
    .filter((d) => fs.existsSync(path.join(d, 'log.jsonl')))
    .sort((a, b) => fs.statSync(path.join(b, 'log.jsonl')).mtimeMs - fs.statSync(path.join(a, 'log.jsonl')).mtimeMs);
  const chatDir = pinnedChat ? path.join(chats, String(pinnedChat)) : dirs[0];
  if (!chatDir || !fs.existsSync(path.join(chatDir, 'log.jsonl'))) return null;
  return {
    name: 'freebuff', kind: 'freebuff', chatDir,
    logFile: path.join(chatDir, 'log.jsonl'),
    msgFile: path.join(chatDir, 'chat-messages.json'),
  };
}

function sourceCandidates() {
  const cfg = loadConfig();
  const list = Array.isArray(cfg.sources) ? cfg.sources.slice() : [];
  if (!list.some((s) => s.kind === 'freebuff')) list.push({ name: 'freebuff', kind: 'freebuff' });
  return list;
}

function resolveSource() {
  if (logArg) {
    const logFile = path.resolve(expandHome(logArg));
    const msgFile = msgArg ? path.resolve(expandHome(msgArg)) : null;
    return { name: sourceArg || 'custom', kind: 'generic', chatDir: path.dirname(logFile), logFile, msgFile };
  }
  const list = sourceCandidates();
  const chosen = sourceArg
    ? list.find((s) => s.name === sourceArg)
    : list.find((s) => s.kind === 'freebuff') || list[0];
  if (!chosen) return null;
  if (chosen.kind === 'freebuff') {
    const src = freebuffSource();
    return src ? { ...src, name: chosen.name || 'freebuff' } : null;
  }
  if (chosen.kind === 'jsonl' || chosen.kind === 'generic') {
    const logFile = path.resolve(expandHome(chosen.log || chosen.logFile));
    if (!fs.existsSync(logFile)) return null;
    const mf = chosen.messages || chosen.messagesFile;
    const msgFile = mf ? path.resolve(expandHome(mf)) : null;
    return {
      name: chosen.name || 'agent', kind: 'generic', chatDir: path.dirname(logFile),
      logFile, msgFile: msgFile && fs.existsSync(msgFile) ? msgFile : null,
    };
  }
  return null;
}

if (listArg) {
  const list = sourceCandidates();
  console.log('configured sources (swarm/agents.json + built-in freebuff):');
  for (const s of list) {
    if (s.kind === 'freebuff') {
      const found = freebuffSource();
      console.log(`  ${s.name || 'freebuff'}  [freebuff]  ${found ? found.logFile : 'not found'}`);
    } else {
      const lf = path.resolve(expandHome(s.log || s.logFile || ''));
      console.log(`  ${s.name || 'agent'}  [${s.kind}]  ${lf}${fs.existsSync(lf) ? '' : '  (missing)'}`);
    }
  }
  process.exit(0);
}

const SOURCE = resolveSource();
if (!SOURCE) {
  console.error('watch: no source found. Run with --log <file> [--messages <file>] or add a source to swarm/agents.json.');
  process.exit(2);
}
const logFile = SOURCE.logFile;
const msgFile = SOURCE.msgFile;

function toolLabel(t) {
  const n = t.toolName || 'tool';
  const i = t.input || {};
  if (n === 'run_terminal_command') return `$ ${clip(i.command, 80)}`;
  if (n === 'suggest_followups') return `suggest_followups (${(i.followups || []).length})`;
  if (i.path) return `${n} ${i.path}`;
  if (i.pattern) return `${n} ${clip(i.pattern, 48)}`;
  return n;
}

function parseLine(line) {
  let o;
  try { o = JSON.parse(line); } catch { return null; }
  const at = Date.parse(o.timestamp ?? o.time ?? o.ts ?? o.at ?? o.date);
  if (!at) return null;
  const data = o.data || {};
  const msg = String(o.msg ?? o.message ?? o.event ?? o.type ?? o.kind ?? '');
  const low = msg.toLowerCase();
  let kind = 'other';
  let step = null, duration = null, tools = [], outputType = null, file = null;
  let m;

  // An adapter can speak the monitor's own vocabulary directly.
  if (['start', 'end', 'send', 'main', 'pick', 'lock', 'hold', 'compaction', 'summary', 'write', 'error'].includes(low)) {
    kind = low;
  }

  // Freebuff / DeepSeek log grammar.
  if ((m = msg.match(/^Start agent .*?step (\d+)/))) {
    kind = 'start'; step = Number(m[1]);
  } else if ((m = msg.match(/^End agent .*?step (\d+)/))) {
    kind = 'end'; step = Number(m[1]); duration = data.duration ?? null;
    tools = (data.toolCalls || []).map(toolLabel);
  } else if (msg.startsWith('[send-message]')) {
    kind = 'send';
  } else if (msg === 'Main prompt finished') {
    kind = 'main'; outputType = data.outputType || '?';
  } else if (msg.startsWith('[message-queue] Processing next message')) {
    kind = 'pick';
  } else if (msg.startsWith('[message-queue] Processing lock released')) {
    kind = 'lock';
  } else if (msg.startsWith('[chat-runtime]')) {
    kind = 'hold';
  } else if (msg === 'Context compaction completed' || msg === 'Compaction follow-up') {
    kind = 'compaction';
  } else if (msg === 'Conversation summary completed') {
    kind = 'summary';
  } else if ((m = msg.match(/^(?:processStrReplace|processFileBlock): (?:Updated|Created new) file (.+)$/))) {
    kind = 'write'; file = m[1];
  } else if ((m = msg.match(/^write_file (.+)$/))) {
    kind = 'write'; file = m[1];
  } else if (msg.startsWith('Tool error') || msg === 'Agent execution failed' || msg === 'Conversation summary failed') {
    kind = 'error';
  }

  // Generic fields win only where the adapter did not already say something.
  if (step == null) {
    const n = Number(o.step ?? data.step ?? o.iteration ?? data.iteration);
    if (Number.isFinite(n)) step = n;
  }
  if (duration == null) {
    const n = Number(o.duration ?? data.duration ?? o.durationMs ?? data.durationMs);
    if (Number.isFinite(n)) duration = n;
  }
  if (!tools.length) {
    const t = o.tool ?? data.tool ?? data.toolName;
    if (t) tools = [typeof t === 'string' ? t : toolLabel(t)];
    else if (Array.isArray(data.toolCalls)) tools = data.toolCalls.map(toolLabel);
  }
  if (outputType == null) outputType = o.outputType ?? data.outputType ?? o.status ?? null;
  if (!file) file = o.file ?? data.file ?? data.path ?? null;
  return { at, kind, step, duration, tools, outputType, file, text: clip(msg, 120) };
}

function readEvents() {
  const text = fs.readFileSync(logFile, 'utf8');
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const e = parseLine(line);
    if (e && e.at <= now) out.push(e);
  }
  out.sort((a, b) => a.at - b.at);
  return out;
}

function promptAt(m) {
  const id = String(m.id || '');
  const n = Number(id.slice(id.lastIndexOf('-') + 1));
  if (Number.isFinite(n) && n > 1e12) return n;
  const t = m.timestamp ?? m.time ?? m.ts ?? m.at ?? m.sentAt;
  if (typeof t === 'number') return t > 1e12 ? t : t * 1000;
  const d = Date.parse(t);
  return Number.isNaN(d) ? null : d;
}

function promptText(m) {
  let c = m.content ?? m.text ?? m.message ?? m.prompt ?? '';
  if (Array.isArray(c)) c = c.map((b) => b?.text ?? b?.content ?? '').join(' ');
  if (c && typeof c === 'object') c = JSON.stringify(c);
  return clip(c, 90);
}

function readPrompts() {
  if (!msgFile || !fs.existsSync(msgFile)) return [];
  const raw = fs.readFileSync(msgFile, 'utf8');
  let list = null;
  try {
    const parsed = JSON.parse(raw);
    list = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.messages) ? parsed.messages : null);
  } catch {}
  if (!list) {
    list = raw.split(/\r?\n/).filter(Boolean).map((l) => {
      try { return JSON.parse(l); } catch { return null; }
    }).filter(Boolean);
  }
  const out = [];
  for (const m of list) {
    const role = String(m.variant ?? m.role ?? m.type ?? '');
    if (!/^(user|human)$/i.test(role)) continue;
    const at = promptAt(m);
    if (!at || at > now) continue;
    out.push({ at, text: promptText(m) });
  }
  out.sort((a, b) => a.at - b.at);
  return out;
}

function snapshot() {
  const events = readEvents();
  const prompts = readPrompts();
  const sends = events.filter((e) => e.kind === 'send');
  const mains = events.filter((e) => e.kind === 'main');
  const lastSend = sends.at(-1) || null;
  const lastMain = mains.at(-1) || null;
  const sent = lastSend ? prompts.filter((p) => p.at <= lastSend.at + 1000).length : 0;
  const pending = prompts.slice(sent);
  const batchTotal = sends.length;
  const batchDone = mains.length;
  const batchEvents = lastSend ? events.filter((e) => e.at >= lastSend.at) : [];
  const steps = batchEvents.filter((e) => e.kind === 'end');
  const starts = batchEvents.filter((e) => e.kind === 'start');
  const currentStep = [...batchEvents].reverse().find((e) => e.step != null)?.step ?? null;
  const lastEnd = steps.at(-1) || null;
  const lastStart = starts.at(-1) || null;
  const active = Boolean(
    (lastSend || lastStart)
    && (!lastMain || Math.max(lastSend?.at || 0, lastStart?.at || 0) > lastMain.at)
  );
  const batchNo = active ? batchTotal : Math.min(batchTotal, batchDone);
  const lastEvent = events.at(-1) || null;
  const lastWrite = [...events].reverse().find((e) => e.kind === 'write') || null;
  const lastCompaction = [...events].reverse().find((e) => e.kind === 'compaction') || null;
  const errors = events.filter((e) => e.kind === 'error').length;
  const silentMs = lastEvent ? now - lastEvent.at : 0;
  const stepElapsed = active && lastStart ? now - lastStart.at : (lastEnd && lastStart ? lastEnd.at - lastStart.at : null);
  const batchElapsed = lastSend ? (active ? now - lastSend.at : (lastMain ? lastMain.at - lastSend.at : null)) : null;
  const oldestWait = pending.length ? now - pending[0].at : 0;
  const total = prompts.length;
  const frac = total ? sent / total : 0;
  const state = active ? 'WORKING' : (pending.length ? 'BACKLOG' : 'IDLE');
  return {
    chat: SOURCE.name, source: SOURCE.name, now, events, prompts, sends, mains,
    lastSend, lastMain, lastEvent, lastEnd, lastStart, lastWrite, lastCompaction,
    sent, pending, active, batchTotal, batchDone, batchNo, batchElapsed,
    currentStep, stepElapsed, silentMs, oldestWait, total, frac, state, errors,
  };
}

function dashboard(s) {
  const lines = [];
  lines.push(`PRIMARY WATCH — ${s.chat} · ${new Date(s.now).toLocaleString()}`);
  lines.push(`chat ${s.chat} · log ${(fs.statSync(logFile).size / 1048576).toFixed(1)} MB · read-only`);
  lines.push('');
  const stateNote = s.active
    ? `batch ${s.batchNo}/${s.batchTotal} · step ${s.currentStep ?? '?'} · ${s.stepElapsed != null ? mins(s.stepElapsed) + ' in step' : 'starting'}`
    : (s.pending.length
      ? `batch ${s.batchNo}/${s.batchTotal} · ${s.pending.length} prompt(s) waiting · no active run`
      : `batch ${s.batchNo}/${s.batchTotal} · caught up`);
  lines.push(`STATE     ${s.state.padEnd(9)} ${stateNote}`);
  lines.push(`BACKLOG   ${s.total} prompts · ${s.sent} sent · ${s.pending.length} pending · ${(s.frac * 100).toFixed(0)}%`);
  lines.push(`          ${bar(s.frac)}  ${s.pending.length ? `behind ${s.pending.length} · oldest ${mins(s.oldestWait)}` : 'caught up'}`);
  if (s.pending.length) {
    lines.push('QUEUE');
    for (const p of s.pending.slice(0, 6)) {
      lines.push(`  ${hhmmss(p.at)}  ${p.text}  (waiting ${mins(s.now - p.at)})`);
    }
    if (s.pending.length > 6) lines.push(`  … ${s.pending.length - 6} more`);
  }
  lines.push(`LAST      ${s.lastEvent ? `${hhmmss(s.lastEvent.at)} ${s.lastEvent.kind}${s.lastEvent.step ? ` step ${s.lastEvent.step}` : ''}${s.lastEvent.outputType ? ` (${s.lastEvent.outputType})` : ''}` : 'no events'}`);
  lines.push(`SILENCE   ${mins(s.silentMs)} since the last log line${s.lastWrite ? ` · last write ${s.lastWrite.file}` : ''}`);
  if (s.lastEnd) {
    lines.push(`STEP      ${s.lastEnd.step} · ${s.lastEnd.tools.join(' · ') || '(no tool)'} · ${s.lastEnd.duration != null ? (s.lastEnd.duration / 1000).toFixed(1) + 's' : '?'}`);
  }
  if (s.lastCompaction) lines.push(`CONTEXT   compacted ${mins(s.now - s.lastCompaction.at)} ago`);
  if (s.errors) lines.push(`ERRORS    ${s.errors} in the log`);
  if (s.state === 'BACKLOG') {
    lines.push('');
    lines.push(`BACKLOG STUCK — ${s.pending.length} prompt(s) queued, no active run. The primary is not working; it is waiting to be rejoined.`);
  }
  return lines.join('\n');
}

function narration(s, limit = eventLimit) {
  const out = [];
  const since = s.pending.length ? s.pending[0].at : s.lastSend?.at ?? 0;
  const pool = s.events.filter((e) => e.at >= since).slice(-limit);
  for (const e of pool) {
    const q = s.pending.length;
    const tag = `(batch ${s.batchNo}/${s.batchTotal} · queue ${q})`;
    if (e.kind === 'send') out.push(`[${hhmmss(e.at)}] picked up a run ${tag}`);
    else if (e.kind === 'pick') out.push(`[${hhmmss(e.at)}] draining the queue ${tag}`);
    else if (e.kind === 'start') out.push(`[${hhmmss(e.at)}] step ${e.step} start ${tag}`);
    else if (e.kind === 'end') out.push(`[${hhmmss(e.at)}] step ${e.step} done :: ${e.tools.join(' · ') || '(no tool)'} · ${e.duration != null ? (e.duration / 1000).toFixed(1) + 's' : '?'} ${tag}`);
    else if (e.kind === 'main') out.push(`[${hhmmss(e.at)}] run finished :: ${e.outputType} ${tag}`);
    else if (e.kind === 'compaction') out.push(`[${hhmmss(e.at)}] context compaction ${tag}`);
    else if (e.kind === 'write') out.push(`[${hhmmss(e.at)}] wrote ${e.file} ${tag}`);
    else if (e.kind === 'hold') out.push(`[${hhmmss(e.at)}] session held; queued messages wait for rejoin ${tag}`);
    else if (e.kind === 'error') out.push(`[${hhmmss(e.at)}] ERROR :: ${e.text} ${tag}`);
  }
  return out;
}

function writeArtifacts(text, lines) {
  fs.writeFileSync(MD, text + '\n');
  if (lines.length) fs.appendFileSync(LOG, lines.join('\n') + '\n');
}

function printOnce() {
  const s = snapshot();
  const dash = dashboard(s);
  const lines = narration(s);
  if (asJson) {
    console.log(JSON.stringify({
      chat: s.chat, now: s.now, state: s.state, active: s.active,
      prompts: s.total, sent: s.sent, pending: s.pending.map((p) => ({ at: p.at, text: p.text })),
      batches: { done: s.batchDone, total: s.batchTotal, current: s.batchNo },
      step: s.currentStep, silentMs: s.silentMs, lastEvent: s.lastEvent,
    }, null, 2));
    return;
  }
  console.log(dash);
  if (lines.length) {
    console.log('\n## Narration');
    console.log(lines.join('\n'));
  }
  writeArtifacts(dash, lines);
}

if (once) {
  printOnce();
  process.exit(0);
}

// ── watch mode ───────────────────────────────────────────────────────────────
const tty = Boolean(process.stdout.isTTY);
let seen = new Set();
let lastBeat = 0;
const started = Date.now();
let lastText = '';

function key(e) {
  return `${e.at}|${e.kind}|${e.step ?? ''}|${e.file ?? ''}|${e.outputType ?? ''}`;
}

function tick() {
  const s = snapshot();
  const lines = narration(s, 40);
  const fresh = [];
  for (const e of s.events) {
    const k = key(e);
    if (!seen.has(k)) { seen.add(k); fresh.push(e); }
  }
  // First tick: seed without dumping the whole history.
  if (seen.size === fresh.length && Date.now() - started < 1000) {
    for (const e of fresh) seen.add(key(e));
    lastText = s.events.length ? `[${hhmmss(s.now)}] watching ${s.total} prompts · ${s.batchTotal} runs · ${s.pending.length} pending` : 'watching';
    console.log(lastText);
    return;
  }
  const freshLines = fresh
    .filter((e) => ['send', 'pick', 'start', 'end', 'main', 'compaction', 'write', 'hold', 'error'].includes(e.kind))
    .map((e) => {
      const tag = `(batch ${s.batchNo}/${s.batchTotal} · queue ${s.pending.length})`;
      if (e.kind === 'end') return `[${hhmmss(e.at)}] step ${e.step} done :: ${e.tools.join(' · ') || '(no tool)'} · ${e.duration != null ? (e.duration / 1000).toFixed(1) + 's' : '?'} ${tag}`;
      if (e.kind === 'start') return `[${hhmmss(e.at)}] step ${e.step} start ${tag}`;
      if (e.kind === 'send') return `[${hhmmss(e.at)}] picked up a run ${tag}`;
      if (e.kind === 'main') return `[${hhmmss(e.at)}] run finished :: ${e.outputType} ${tag}`;
      if (e.kind === 'pick') return `[${hhmmss(e.at)}] draining the queue ${tag}`;
      if (e.kind === 'compaction') return `[${hhmmss(e.at)}] context compaction ${tag}`;
      if (e.kind === 'write') return `[${hhmmss(e.at)}] wrote ${e.file} ${tag}`;
      if (e.kind === 'hold') return `[${hhmmss(e.at)}] session held; queued messages wait for rejoin ${tag}`;
      return `[${hhmmss(e.at)}] ERROR :: ${e.text} ${tag}`;
    });
  for (const line of freshLines) console.log(line);
  if (freshLines.length) writeArtifacts(dashboard(s), freshLines);

  const silent = s.silentMs;
  if (silent >= heartbeatSec * 1000 && Date.now() - lastBeat >= heartbeatSec * 1000) {
    lastBeat = Date.now();
    const q = s.pending.length;
    const head = s.state === 'BACKLOG'
      ? `BACKLOG STUCK :: ${q} prompt(s) queued; no active run; oldest ${mins(s.oldestWait)}`
      : `${s.state} · step ${s.currentStep ?? '?'} · batch ${s.batchNo}/${s.batchTotal} · queue ${q}${q ? ` (oldest ${mins(s.oldestWait)})` : ''} · silent ${mins(silent)}`;
    const line = `[${hhmmss(s.now)}] heartbeat :: ${head}`;
    console.log(line);
    writeArtifacts(dashboard(s), [line]);
  } else if (freshLines.length) {
    lastBeat = Date.now();
  }

  if (tty) {
    process.stdout.write('\x1b[2J\x1b[H');
    console.log(dashboard(s));
    if (narration(s, 8).length) console.log('\n' + narration(s, 8).join('\n'));
  }
}

tick();
const timer = setInterval(() => {
  tick();
  if (seconds != null && Date.now() - started >= seconds * 1000) {
    clearInterval(timer);
    const s = snapshot();
    console.log('\n' + dashboard(s));
    writeArtifacts(dashboard(s), []);
    process.exit(0);
  }
}, interval * 1000);
