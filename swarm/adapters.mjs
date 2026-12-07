#!/usr/bin/env node
/**
 * swarm/adapters.mjs — one discovery layer for every agent CLI on this box.
 *
 * The swarm board is the contract; this file is the reading glasses. Each
 * adapter knows three things:
 *
 *   detect()                is the CLI installed, and where does it live?
 *   sessions(root)          which of its session files belong to THIS project?
 *   activity(session, root) a normalized event stream + the user's prompts
 *
 * Normalized events are deliberately small:
 *
 *   { at, kind, text?, tool?, file?, role?, step?, detail? }
 *
 * kind ∈ prompt | turn_start | turn_end | note | tool | write | error |
 *        session_start | session_end | compaction | presence
 *
 * Add a CLI by adding one object to ADAPTERS. Do not patch watch.mjs or
 * doctor.mjs; they only consume this shape. A CLI whose transcript is a
 * proprietary binary can still join the board in cooperative mode — it calls
 * `node swarm/swarm.mjs beat/claim/post` itself, and `kind: 'cooperative'`
 * tells the doctor that passive tailing is not available.
 *
 * Read-only: nothing here writes into another CLI's tree.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export const ROOT = path.resolve(import.meta.dirname, '..');
const HOME = os.homedir();
const T = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
const clip = (s, n = 120) => T(s).slice(0, n);
const norm = (p) => String(p || '').replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();
const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const expand = (p) => String(p || '').replace(/^~(?=$|[\\/])/, HOME);
const exists = (p) => { try { fs.accessSync(expand(p)); return true; } catch { return false; } };
const stat = (p) => { try { return fs.statSync(expand(p)); } catch { return null; } };

export function readHead(file, bytes = 16384) {
  try {
    const fd = fs.openSync(file, 'r');
    const buf = Buffer.alloc(bytes);
    const n = fs.readSync(fd, buf, 0, bytes, 0);
    fs.closeSync(fd);
    return buf.subarray(0, n).toString('utf8');
  } catch { return ''; }
}

export function readTail(file, bytes = 2_000_000) {
  try {
    const st = fs.statSync(file);
    const start = Math.max(0, st.size - bytes);
    const fd = fs.openSync(file, 'r');
    const buf = Buffer.alloc(st.size - start);
    fs.readSync(fd, buf, 0, buf.length, start);
    fs.closeSync(fd);
    let s = buf.toString('utf8');
    if (start > 0) s = s.slice(s.indexOf('\n') + 1);
    return s.split(/\r?\n/).filter(Boolean);
  } catch { return []; }
}

const lines = (file, bytes) => readTail(file, bytes);
const at = (v) => {
  if (typeof v === 'number') return v > 1e12 ? v : (v > 1e9 ? v * 1000 : v);
  const d = Date.parse(v);
  return Number.isNaN(d) ? 0 : d;
};

function walk(dir, filter, out = []) {
  if (!exists(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    let st;
    try { st = fs.statSync(p); } catch { continue; }
    if (st.isDirectory()) walk(p, filter, out);
    else if (filter(name, p)) out.push({ file: p, mtime: st.mtimeMs, size: st.size });
  }
  return out;
}

function projectMatch(cwd, root) {
  if (!cwd) return false;
  return norm(cwd) === norm(root);
}

function pickNewest(list) {
  return list.sort((a, b) => b.mtime - a.mtime);
}

// ── Claude Code ──────────────────────────────────────────────────────────────
function claudeContentText(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content.filter((b) => b && b.type === 'text').map((b) => b.text).join(' ');
}

function parseClaude(o) {
  const t = o.type;
  const stamp = at(o.timestamp || o.message?.timestamp);
  const out = [];
  if (t === 'user' && o.message) {
    const text = claudeContentText(o.message.content);
    if (text) out.push({ at: stamp, kind: 'prompt', role: 'user', text: clip(text, 200) });
  } else if (t === 'assistant' && o.message) {
    const blocks = Array.isArray(o.message.content) ? o.message.content : [];
    for (const b of blocks) {
      if (!b || typeof b !== 'object') continue;
      if (b.type === 'text' && b.text) out.push({ at: stamp, kind: 'note', role: 'assistant', text: clip(b.text, 200) });
      if (b.type === 'tool_use') {
        const i = b.input || {};
        out.push({
          at: stamp, kind: /write|edit/i.test(b.name || '') ? 'write' : 'tool',
          tool: b.name, file: i.file_path || i.path || i.notebook_path || null,
          text: clip(i.command || i.pattern || i.query || i.description || '', 140),
        });
      }
    }
    if (o.message.stop_reason && !['tool_use', 'tool_calls'].includes(o.message.stop_reason)) {
      out.push({ at: stamp, kind: 'turn_end', role: 'assistant', detail: o.message.stop_reason });
    }
  } else if (t === 'summary') {
    out.push({ at: stamp, kind: 'compaction', text: clip(o.summary, 140) });
  } else if (t === 'system' && /error/i.test(o.subtype || '')) {
    out.push({ at: stamp, kind: 'error', text: clip(o.content || o.subtype, 140) });
  }
  return out;
}

const claude = {
  id: 'claude-code', label: 'Claude Code', kind: 'jsonl', bin: 'claude', home: '~/.claude',
  detect() {
    const dir = expand('~/.claude');
    return { installed: exists(dir), evidence: exists(dir) ? dir : 'no ~/.claude' };
  },
  sessions(root) {
    const base = expand('~/.claude/projects');
    if (!exists(base)) return [];
    const want = slug(path.basename(root));
    const dirs = fs.readdirSync(base).filter((d) => slug(d).includes(want));
    const files = [];
    for (const d of dirs) {
      for (const name of fs.readdirSync(path.join(base, d))) {
        if (!name.endsWith('.jsonl')) continue;
        const p = path.join(base, d, name);
        const st = stat(p);
        if (st) files.push({ id: name.replace(/\.jsonl$/, ''), file: p, mtime: st.mtimeMs, size: st.size, project: root, format: 'claude' });
      }
    }
    return pickNewest(files);
  },
  activity(s) {
    const events = [];
    let step = 0;
    for (const line of lines(s.file)) {
      let o;
      try { o = JSON.parse(line); } catch { continue; }
      const evs = parseClaude(o);
      if (evs.some((e) => e.kind === 'note' || e.kind === 'tool')) step += 1;
      for (const e of evs) { if (e.kind === 'tool' || e.kind === 'write') e.step = step; events.push(e); }
    }
    return { events, prompts: events.filter((e) => e.kind === 'prompt') };
  },
};

// ── OpenAI Codex CLI ─────────────────────────────────────────────────────────
function parseCodex(o) {
  const stamp = at(o.timestamp);
  const p = o.payload || {};
  const out = [];
  if (o.type === 'session_meta') {
    out.push({ at: stamp, kind: 'session_start', text: clip(p.cwd, 160) });
  } else if (o.type === 'event_msg') {
    if (p.type === 'task_started') out.push({ at: stamp, kind: 'turn_start' });
    else if (p.type === 'task_complete') {
      if (p.error) out.push({ at: stamp, kind: 'error', text: clip(p.error.message || p.error.codex_error_info, 160) });
      out.push({ at: stamp, kind: 'turn_end' });
    } else if (p.type === 'turn_aborted') out.push({ at: stamp, kind: 'error', text: clip(p.reason, 140) });
    else if (p.type === 'item_completed') {
      const item = p.item || {};
      if (item.type === 'command_execution') out.push({ at: stamp, kind: 'tool', tool: 'exec', text: clip(item.command, 140) });
      else if (item.type === 'file_change') out.push({ at: stamp, kind: 'write', file: (item.changes || [])[0]?.path || null, text: clip(item.status, 80) });
      else if (item.type === 'assistant_message') out.push({ at: stamp, kind: 'note', role: 'assistant', text: clip(item.text, 200) });
      else if (item.type === 'reasoning') out.push({ at: stamp, kind: 'note', role: 'reasoning', text: clip(item.text, 140) });
    } else if (p.type === 'context_compacted') {
      out.push({ at: stamp, kind: 'compaction' });
    }
  } else if (o.type === 'response_item') {
    if (p.type === 'function_call') out.push({ at: stamp, kind: 'tool', tool: p.name, text: clip(p.arguments, 120) });
    else if (p.type === 'message') {
      const text = Array.isArray(p.content) ? p.content.map((c) => c.text || '').join(' ') : p.content;
      if (text && p.role === 'user' && !/^(# AGENTS\.md|<environment_context>|<user_instructions>|<INSTRUCTIONS>)/.test(text)) {
        out.push({ at: stamp, kind: 'prompt', role: 'user', text: clip(text, 200) });
      } else if (text && p.role === 'assistant') {
        out.push({ at: stamp, kind: 'note', role: 'assistant', text: clip(text, 180) });
      }
    }
  }
  return out;
}

const codex = {
  id: 'codex', label: 'OpenAI Codex CLI', kind: 'jsonl', bin: 'codex', home: '~/.codex',
  detect() {
    const dir = expand('~/.codex');
    return { installed: exists(dir), evidence: exists(dir) ? dir : 'no ~/.codex' };
  },
  sessions(root) {
    const base = expand('~/.codex/sessions');
    if (!exists(base)) return [];
    const files = walk(base, (n) => /^rollout-.*\.jsonl$/.test(n));
    const out = [];
    for (const f of files) {
      const head = readHead(f.file, 8192);
      if (!projectMatch((head.match(/"cwd":\s*"([^"]+)"/) || [])[1]?.replace(/\\\\/g, '\\'), root)) continue;
      out.push({ id: path.basename(f.file, '.jsonl'), file: f.file, mtime: f.mtime, size: f.size, project: root, format: 'codex' });
    }
    return pickNewest(out);
  },
  activity(s) {
    const events = [];
    for (const line of lines(s.file)) {
      let o;
      try { o = JSON.parse(line); } catch { continue; }
      events.push(...parseCodex(o));
    }
    return { events, prompts: events.filter((e) => e.kind === 'prompt') };
  },
};

// ── GitHub Copilot CLI ───────────────────────────────────────────────────────
function parseCopilot(o) {
  const stamp = at(o.timestamp);
  const d = o.data || {};
  const out = [];
  const t = o.type || '';
  if (t === 'session.start') out.push({ at: stamp, kind: 'session_start', text: clip(d.context?.cwd, 160) });
  else if (t === 'session.shutdown' || t === 'session.end') out.push({ at: stamp, kind: 'session_end' });
  else if (t === 'user.message') out.push({ at: stamp, kind: 'prompt', role: 'user', text: clip(d.content, 200) });
  else if (t === 'assistant.turn_start') out.push({ at: stamp, kind: 'turn_start' });
  else if (t === 'assistant.turn_end') out.push({ at: stamp, kind: 'turn_end' });
  else if (t === 'assistant.message') out.push({ at: stamp, kind: 'note', role: 'assistant', text: clip(d.content, 200) });
  else if (t === 'tool.execution_start') {
    const args = d.arguments || {};
    out.push({ at: stamp, kind: 'tool', tool: d.toolName, file: args.path || args.file_path || null, text: clip(args.command || args.pattern || args.query || '', 140) });
  } else if (t === 'tool.execution_error' || t === 'session.error') {
    out.push({ at: stamp, kind: 'error', text: clip(d.message || d.error || t, 160) });
  } else if (t === 'session.compaction' || t === 'conversation.compaction') {
    out.push({ at: stamp, kind: 'compaction' });
  }
  return out;
}

const copilot = {
  id: 'copilot', label: 'GitHub Copilot CLI', kind: 'jsonl', bin: 'copilot', home: '~/.copilot',
  detect() {
    const dir = expand('~/.copilot');
    return { installed: exists(dir), evidence: exists(dir) ? dir : 'no ~/.copilot' };
  },
  sessions(root) {
    const base = expand('~/.copilot/session-state');
    if (!exists(base)) return [];
    const out = [];
    for (const d of fs.readdirSync(base)) {
      const f = path.join(base, d, 'events.jsonl');
      if (!exists(f)) continue;
      const head = readHead(f, 8192);
      if (!projectMatch((head.match(/"cwd":\s*"([^"]+)"/) || [])[1]?.replace(/\\\\/g, '\\'), root)) continue;
      const st = stat(f);
      out.push({ id: d, file: f, mtime: st.mtimeMs, size: st.size, project: root, format: 'copilot' });
    }
    return pickNewest(out);
  },
  activity(s) {
    const events = [];
    for (const line of lines(s.file)) {
      let o;
      try { o = JSON.parse(line); } catch { continue; }
      events.push(...parseCopilot(o));
    }
    return { events, prompts: events.filter((e) => e.kind === 'prompt') };
  },
};

// ── Qwen Code (Claude-shaped JSONL) ──────────────────────────────────────────
function qwenText(message) {
  if (!message) return '';
  if (typeof message.content === 'string') return message.content;
  if (Array.isArray(message.parts)) return message.parts.map((p) => p.text || '').join(' ');
  if (Array.isArray(message.content)) return message.content.map((p) => p.text || '').join(' ');
  return '';
}

function parseQwen(o) {
  const stamp = at(o.timestamp);
  const out = [];
  if (o.type === 'user') {
    const text = qwenText(o.message);
    if (text && (o.provenance === 'real_user' || o.message?.role === 'user')) out.push({ at: stamp, kind: 'prompt', role: 'user', text: clip(text, 200) });
  } else if (o.type === 'assistant') {
    const parts = o.message?.parts || [];
    for (const p of parts) {
      if (p.text) out.push({ at: stamp, kind: 'note', role: 'assistant', text: clip(p.text, 200) });
      if (p.functionCall) out.push({ at: stamp, kind: 'tool', tool: p.functionCall.name, text: clip(JSON.stringify(p.functionCall.args), 140) });
    }
  } else if (o.type === 'tool_result') {
    out.push({ at: stamp, kind: 'tool', tool: o.toolName || 'result', text: 'tool result' });
  } else if (o.subtype === 'chat_compression' || o.subtype === 'compaction') {
    out.push({ at: stamp, kind: 'compaction' });
  }
  return out;
}

const qwen = {
  id: 'qwen', label: 'Qwen Code', kind: 'jsonl', bin: 'qwen', home: '~/.qwen',
  detect() {
    const dir = expand('~/.qwen');
    return { installed: exists(dir), evidence: exists(dir) ? dir : 'no ~/.qwen' };
  },
  sessions(root) {
    const base = expand('~/.qwen/projects');
    if (!exists(base)) return [];
    const want = slug(path.basename(root));
    const out = [];
    for (const d of fs.readdirSync(base)) {
      if (!slug(d).includes(want)) continue;
      const chats = path.join(base, d, 'chats');
      if (!exists(chats)) continue;
      for (const name of fs.readdirSync(chats)) {
        if (!name.endsWith('.jsonl')) continue;
        const f = path.join(chats, name);
        const st = stat(f);
        if (st) out.push({ id: name.replace(/\.jsonl$/, ''), file: f, mtime: st.mtimeMs, size: st.size, project: root, format: 'qwen' });
      }
    }
    return pickNewest(out);
  },
  activity(s) {
    const events = [];
    for (const line of lines(s.file)) {
      let o;
      try { o = JSON.parse(line); } catch { continue; }
      events.push(...parseQwen(o));
    }
    return { events, prompts: events.filter((e) => e.kind === 'prompt') };
  },
};

// ── Gemini / Antigravity CLI (prompt history only) ───────────────────────────
const gemini = {
  id: 'gemini', label: 'Gemini / Antigravity', kind: 'jsonl', bin: 'gemini', home: '~/.gemini',
  detect() {
    const hist = expand('~/.gemini/antigravity-cli/history.jsonl');
    const conv = expand('~/.gemini/antigravity-cli/conversations');
    return {
      installed: exists(hist) || exists(conv),
      evidence: exists(hist) ? hist : (exists(conv) ? conv : 'no ~/.gemini'),
      note: 'conversation transcripts are protobuf SQLite; only prompt history is tailable',
    };
  },
  sessions(root) {
    const hist = expand('~/.gemini/antigravity-cli/history.jsonl');
    if (!exists(hist)) return [];
    const st = stat(hist);
    return [{ id: 'history', file: hist, mtime: st.mtimeMs, size: st.size, project: root, format: 'gemini-history' }];
  },
  activity(s) {
    const events = [];
    for (const line of lines(s.file, 1_000_000)) {
      let o;
      try { o = JSON.parse(line); } catch { continue; }
      if (o.type === 'slash_command') continue;
      if (!projectMatch(o.workspace, s.project || ROOT)) continue;
      events.push({ at: at(o.timestamp), kind: 'prompt', role: 'user', text: clip(o.display, 200) });
    }
    return { events, prompts: events.filter((e) => e.kind === 'prompt') };
  },
};

// ── OpenCode (SQLite storage) ────────────────────────────────────────────────
// Loaded lazily: a CLI that only wants detection (doctor, roster) must not pay
// the experimental-SQLite warning or the module cost.
let DatabaseSync;
async function sqlite() {
  if (DatabaseSync !== undefined) return DatabaseSync;
  try { ({ DatabaseSync } = await import('node:sqlite')); } catch { DatabaseSync = null; }
  return DatabaseSync;
}

async function openDb(file) {
  if (!(await sqlite())) return null;
  try { return new DatabaseSync(file, { readOnly: true }); } catch { return null; }
}

const opencode = {
  id: 'opencode', label: 'OpenCode', kind: 'sqlite', bin: 'opencode', home: '~/.local/share/opencode',
  detect() {
    const db = expand('~/.local/share/opencode/opencode.db');
    return { installed: exists(db), evidence: exists(db) ? db : 'no opencode.db', note: 'transcript is SQLite; a live turn is committed at boundaries' };
  },
  async sessions(root) {
    const db = await openDb(expand('~/.local/share/opencode/opencode.db'));
    if (!db) return [];
    try {
      const st = db.prepare('select id, title, directory, time_created, time_updated, time_busy, time_idle from session_v2 order by time_updated desc limit 40');
      const rows = st.all().filter((r) => projectMatch(r.directory, root)).slice(0, 5);
      return rows.map((r) => ({
        id: r.id, file: '(sqlite)', mtime: Number(r.time_updated) || 0, size: 0,
        project: root, format: 'opencode', title: r.title,
        busy: Number(r.time_busy) || 0, idle: Number(r.time_idle) || 0,
      }));
    } catch { return []; } finally { try { db.close(); } catch {} }
  },
  async activity(s) {
    const db = await openDb(expand('~/.local/share/opencode/opencode.db'));
    if (!db) return { events: [], prompts: [] };
    try {
      const msg = db.prepare('select id, type, seq, time_created, data from session_message where session_id = ? and type = \'assistant\' order by seq desc limit 80');
      const users = db.prepare('select id, type, seq, time_created, data from session_message where session_id = ? and type = \'user\' order by seq desc limit 20');
      const part = db.prepare('select type, data from session_part where message_id = ? order by ordinal asc');
      const events = [];
      const seen = new Set();
      const messages = [...msg.all(s.id), ...users.all(s.id)]
        .filter((m) => (seen.has(m.id) ? false : (seen.add(m.id), true)))
        .sort((a, b) => Number(a.seq) - Number(b.seq));
      for (const m of messages) {
        const stamp = Number(m.time_created) || 0;
        if (m.type === 'user') {
          let text = '';
          try {
            const d = JSON.parse(m.data);
            text = d.text || d.content || '';
            if (text && typeof text === 'object') text = JSON.stringify(text);
          } catch {}
          if (text) events.push({ at: stamp, kind: 'prompt', role: 'user', text: clip(text, 200) });
        } else if (m.type === 'assistant') {
          let finish = null;
          let end = stamp;
          try {
            const d = JSON.parse(m.data);
            finish = d.finish || null;
            end = Number(d.time?.completed) || Number(d.time?.streamed) || stamp;
          } catch {}
          events.push({ at: stamp, kind: 'turn_start' });
          for (const p of part.all(m.id)) {
            let d;
            try { d = JSON.parse(p.data); } catch { continue; }
            if (p.type === 'tool') {
              const input = d.state?.input || {};
              events.push({ at: Number(d.time?.created) || stamp, kind: /write|edit/i.test(d.name || '') ? 'write' : 'tool', tool: d.name, file: input.filePath || input.path || null, text: clip(input.command || input.description || '', 140) });
            } else if (p.type === 'text' && d.text) {
              events.push({ at: Number(d.time?.created) || stamp, kind: 'note', role: 'assistant', text: clip(d.text, 200) });
            }
          }
          events.push({ at: Math.max(stamp, end), kind: 'turn_end', detail: finish || 'message' });
        }
      }
      events.sort((a, b) => a.at - b.at);
      return { events, prompts: events.filter((e) => e.kind === 'prompt') };
    } catch { return { events: [], prompts: [] }; } finally { try { db.close(); } catch {} }
  },
};

// ── FreeBuff / manicode ─────────────────────────────────────────────────────
function parseFreebuff(o) {
  const stamp = at(o.timestamp);
  const d = o.data || {};
  const msg = String(o.msg || '');
  const out = [];
  let m;
  if ((m = msg.match(/^Start agent .*?step (\d+)/))) out.push({ at: stamp, kind: 'turn_start', step: Number(m[1]) });
  else if ((m = msg.match(/^End agent .*?step (\d+)/))) {
    const tools = (d.toolCalls || []).map((t) => t.toolName).filter(Boolean);
    if (tools.length) out.push({ at: stamp, kind: 'tool', step: Number(m[1]), tool: tools.join('+') || null });
    out.push({ at: stamp, kind: 'turn_end', step: Number(m[1]), detail: d.outputType || null });
  } else if (msg.startsWith('[send-message]')) out.push({ at: stamp, kind: 'turn_start' });
  else if (msg === 'Main prompt finished') out.push({ at: stamp, kind: 'turn_end', detail: d.outputType || null });
  else if (msg.startsWith('[chat-runtime]')) out.push({ at: stamp, kind: 'session_end', text: clip(msg, 120) });
  else if (msg === 'Context compaction completed' || msg === 'Compaction follow-up') out.push({ at: stamp, kind: 'compaction' });
  else if ((m = msg.match(/^(?:processStrReplace|processFileBlock|write_file): (?:Updated|Created new) file (.+)$/))) out.push({ at: stamp, kind: 'write', file: m[1] });
  else if (msg.startsWith('Tool error') || msg === 'Agent execution failed') out.push({ at: stamp, kind: 'error', text: clip(msg, 140) });
  return out;
}

const freebuff = {
  id: 'freebuff', label: 'FreeBuff / manicode', kind: 'jsonl', bin: 'freebuff', home: '~/.config/manicode',
  detect() {
    const dir = expand('~/.config/manicode');
    return { installed: exists(dir), evidence: exists(dir) ? dir : 'no ~/.config/manicode' };
  },
  sessions(root) {
    const base = expand('~/.config/manicode/projects');
    if (!exists(base)) return [];
    const wanted = path.basename(root).toLowerCase();
    const out = [];
    for (const proj of fs.readdirSync(base)) {
      if (!proj.toLowerCase().includes(wanted)) continue;
      const chats = path.join(base, proj, 'chats');
      if (!exists(chats)) continue;
      for (const d of fs.readdirSync(chats)) {
        const f = path.join(chats, d, 'log.jsonl');
        if (!exists(f)) continue;
        const st = stat(f);
        out.push({ id: d, file: f, mtime: st.mtimeMs, size: st.size, project: root, format: 'freebuff', messages: path.join(chats, d, 'chat-messages.json') });
      }
    }
    return pickNewest(out);
  },
  activity(s) {
    const events = [];
    for (const line of lines(s.file, 4_000_000)) {
      let o;
      try { o = JSON.parse(line); } catch { continue; }
      events.push(...parseFreebuff(o));
    }
    if (s.messages && exists(s.messages)) {
      try {
        const list = JSON.parse(fs.readFileSync(s.messages, 'utf8'));
        for (const m of list) {
          if (m.variant !== 'user') continue;
          const id = String(m.id || '');
          const n = Number(id.slice(id.lastIndexOf('-') + 1));
          if (!Number.isFinite(n) || n < 1e12) continue;
          events.push({ at: n, kind: 'prompt', role: 'user', text: clip(m.content, 200) });
        }
      } catch {}
    }
    events.sort((a, b) => a.at - b.at);
    return { events, prompts: events.filter((e) => e.kind === 'prompt') };
  },
  // Rescue needs the ask verbatim, not the 200-char dashboard clip.
  fullPrompts(s) {
    if (!s.messages || !exists(s.messages)) return [];
    const out = [];
    try {
      const list = JSON.parse(fs.readFileSync(s.messages, 'utf8'));
      for (const m of list) {
        if (m.variant !== 'user') continue;
        const id = String(m.id || '');
        const n = Number(id.slice(id.lastIndexOf('-') + 1));
        if (!Number.isFinite(n) || n < 1e12) continue;
        const text = String(m.content ?? '').trim();
        if (text) out.push({ at: n, text });
      }
    } catch {}
    return out.sort((a, b) => a.at - b.at);
  },
};

// ── cooperative / runtime entries ───────────────────────────────────────────
const cooperative = (id, label, bin, home, note) => ({
  id, label, kind: 'cooperative', bin, home,
  detect() {
    const dir = expand(home);
    return { installed: exists(dir), evidence: exists(dir) ? dir : `no ${home}`, note };
  },
  sessions() { return []; },
  activity() { return { events: [], prompts: [] }; },
});

const cursor = cooperative('cursor', 'Cursor', 'cursor', '~/AppData/Roaming/Cursor', 'GUI transcript lives in state.vscdb; join the board with beat/claim/post');
const ollama = cooperative('ollama', 'Ollama (runtime)', 'ollama', '~/.ollama', 'model runtime, not an agent; served models are used by other CLIs');

export const ADAPTERS = [freebuff, claude, codex, copilot, qwen, gemini, opencode, cursor, ollama];

export function detectAll() {
  return ADAPTERS.map((a) => {
    let d;
    try { d = a.detect(); } catch (e) { d = { installed: false, evidence: `error: ${e.message}` }; }
    return { adapter: a, ...d };
  });
}

export async function projectSessions(adapter, root = ROOT, limit = 3) {
  try { return (await adapter.sessions(root)).slice(0, limit); } catch { return []; }
}

export async function readSession(adapter, session) {
  try { return await adapter.activity(session); } catch { return { events: [], prompts: [] }; }
}

/** Verbatim user prompts when the adapter can supply them; clipped fallback otherwise. */
export async function readFullPrompts(adapter, session) {
  if (typeof adapter.fullPrompts === 'function') {
    try {
      const full = adapter.fullPrompts(session);
      if (full && full.length) return full.map((p) => ({ at: p.at, text: String(p.text || ''), clipped: false }));
    } catch {}
  }
  const data = await readSession(adapter, session);
  return data.prompts.map((p) => ({ at: p.at, text: String(p.text || ''), clipped: true }));
}

export function summarize(events) {
  const last = events.at(-1) || null;
  const turns = events.filter((e) => e.kind === 'turn_start').length;
  const tools = events.filter((e) => e.kind === 'tool').length;
  const writes = events.filter((e) => e.kind === 'write').length;
  const errors = events.filter((e) => e.kind === 'error').length;
  const prompts = events.filter((e) => e.kind === 'prompt').length;
  return { last, turns, tools, writes, errors, prompts };
}
