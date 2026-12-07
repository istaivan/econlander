#!/usr/bin/env node
/**
 * swarm/tandem.mjs — the cross-runtime verification battery, in the house
 * (X/Y) style. Read-only: it never edits the release tree.
 *
 *   node swarm/tandem.mjs
 *
 * Every line: [HH:MM:SS] <step> exit=<rc> :: <summary> (X/Y)
 * Slow steps get a red [PRE-NOTE: TIME-INTENSIVE] line BEFORE they start.
 * Final: TANDEM DONE <ok> ok / <not> not, plus the distance-to-ship line.
 *
 * Artifacts:
 *   swarm/SWARM_STATUS.txt   the status stream (same lines, plain)
 *   swarm/CHECKLIST.md       verbose active checklist + weighted ship distance
 *   swarm/logs/<lane>.log    one log per check
 *   swarm/reports/<lane>.md  the finding, one file per lane
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIR = path.join(ROOT, 'swarm');
const LOGS = path.join(DIR, 'logs');
const REPORTS = path.join(DIR, 'reports');
const STATUS = path.join(DIR, 'SWARM_STATUS.txt');
const CHECK = path.join(DIR, 'CHECKLIST.md');
fs.mkdirSync(LOGS, { recursive: true });
fs.mkdirSync(REPORTS, { recursive: true });

const BLUE = '\x1b[1;34m', RED = '\x1b[1;31m', OFF = '\x1b[0m';
const stamp = () => new Date().toTimeString().slice(0, 8);
const say = (text, color = BLUE) => {
  const line = `[${stamp()}] ${text}`;
  fs.appendFileSync(STATUS, line + '\n');
  console.log(color + line + OFF);
};
const prenote = (next, why, upcoming, total) => {
  const line = `[PRE-NOTE: TIME-INTENSIVE] ${next} starting next (${why}) ... (upcoming ${upcoming}/${total})`;
  fs.appendFileSync(STATUS, line + '\n');
  console.log(RED + line + OFF);
};

const total = 8;
let done = 0, ok = 0, not = 0;
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const VERSION = PKG.version;
const VD = VERSION.replace(/\.0$/, '');            // 0.60
const UV = VD.replace('.', '_');                    // 0_60
const SHIP_DIR = path.join(ROOT, `_out/ship-v${UV}/SHIP_STATUS.txt`);
const NOTES = path.join(ROOT, `RELEASE_v${VD}.md`);
fs.writeFileSync(STATUS, `TANDEM v${VERSION} — ${new Date().toISOString()}\n`);

function finish(name, rc, summary) {
  done++;
  if (rc === 0) ok++; else not++;
  say(`${name} exit=${rc} :: ${summary} (${done}/${total})`);
}

function lane(name, args, summarize) {
  const log = path.join(LOGS, `${name}.log`);
  const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8' });
  fs.writeFileSync(log, (r.stdout || '') + (r.stderr || ''));
  const summary = summarize(r);
  finish(name, r.status ?? 1, summary);
  return r.status;
}

// ── 1. preflight ─────────────────────────────────────────────────────────────
{
  const uv = UV;
  const need = [
    `EconLander-v${uv}-itch.zip`, `EconLander-v${uv}.zip`,
    `EconLander-v${uv}_ARCHIVE_FULL.zip`, `EconLander-v${uv}-win-unpacked.zip`,
    `dist-desktop/EconLander-v${uv}-win-portable.exe`,
  ];
  const missing = need.filter((f) => !fs.existsSync(path.join(ROOT, f)));
  const board = fs.existsSync(path.join(DIR, 'board.json'))
    ? JSON.parse(fs.readFileSync(path.join(DIR, 'board.json'), 'utf8')) : null;
  const lanes = board ? Object.keys(board.lanes).length : 0;
  const agents = board ? Object.keys(board.agents).length : 0;
  const r = spawnSync('tasklist', ['/FI', 'IMAGENAME eq 7za.exe'], { encoding: 'utf8' }).stdout || '';
  const packing = /7za\.exe/.test(r);
  finish('preflight', missing.length || packing ? 1 : 0,
    `v${VERSION} · ${need.length - missing.length}/${need.length} artifacts · ${lanes} lanes · ${agents} agents · packager ${packing ? 'RUNNING' : 'idle'}` +
    (missing.length ? ` · missing ${missing.join(', ')}` : ''));
}

// ── 2. doc-truth ─────────────────────────────────────────────────────────────
lane('doc-truth', ['swarm/audit.mjs', 'doc-truth'], (r) => {
  const out = (r.stdout || '').split('\n');
  const hits = out.find((l) => /^## Current-state hits:/.test(l)) || 'no header';
  return hits.replace(/^## /, '');
});

// ── 3. promo ─────────────────────────────────────────────────────────────────
prenote('promo', '52-image ffprobe pixel audit + cross-version hash scan', 3, total);
lane('promo', ['swarm/audit.mjs', 'promo'], (r) => {
  const out = (r.stdout || '').split('\n');
  if (out.some((l) => /does not exist yet/.test(l))) return 'deck not exported yet';
  const gate = out.find((l) => /^Gate:/.test(l)) || 'gate ?';
  const reuse = out.find((l) => /^## Cross-version reuse/.test(l)) || 'reuse ?';
  return `${gate.replace(/`/g, '')} · ${reuse.replace(/^## /, '')}`;
});

// ── 4. artifacts ─────────────────────────────────────────────────────────────
prenote('artifacts', 'sha256 over 3.5 GB of release bytes + four zip central directories', 4, total);
lane('artifacts', ['swarm/audit.mjs', 'artifacts'], (r) => {
  const out = (r.stdout || '').split('\n');
  const hashes = out.filter((l) => /sha256 `/.test(l)).length;
  const ship = out.find((l) => /^SHIP DONE/.test(l)) || (out.some((l) => /(6\/6) ok/.test(l)) ? 'ship 6/6' : 'ship ?');
  return `${hashes} sha256 · ${ship}`;
});

// ── 5. receipt ───────────────────────────────────────────────────────────────
lane('receipt', ['swarm/audit.mjs', 'receipt'], (r) => {
  const out = (r.stdout || '').split('\n');
  const rows = out.filter((l) => /^\| `/.test(l)).length;
  return `${rows} release rows · corrections ready in swarm/reports/receipt.md`;
});

// ── 6. disk ──────────────────────────────────────────────────────────────────
prenote('disk', 'recursive size of the ~6 GB tree (node_modules, dist, _out, zips)', 6, total);
lane('disk', ['swarm/audit.mjs', 'disk'], (r) => {
  const out = (r.stdout || '').split('\n');
  const re = new RegExp('root v' + VD.replace('.', '\\.') + ' zips');
  const z = out.find((l) => re.test(l)) || 'zips ?';
  return z.replace(/\|/g, '·').replace(/\s+/g, ' ').trim();
});

// ── 7. stale-in-zip ──────────────────────────────────────────────────────────
lane('stale-in-zip', ['swarm/audit.mjs', 'stale-in-zip'], (r) => {
  const out = (r.stdout || '').split('\n');
  const stale = out.filter((l) => /STALE LINES:/.test(l)).length;
  const clean = out.filter((l) => /→ CLEAN/.test(l)).length;
  return `${clean} clean · ${stale} stale docs-bearing zip(s)`;
});

// ── 8. checklist / distance ──────────────────────────────────────────────────
{
  const board = JSON.parse(fs.readFileSync(path.join(DIR, 'board.json'), 'utf8'));
  const ship = fs.existsSync(SHIP_DIR) ? fs.readFileSync(SHIP_DIR, 'utf8').trim() : '';
  const shipOk = /SHIP DONE/.test(ship) || /\(6\/6\) ok/.test(ship);
  const receiptPath = path.join(ROOT, 'docs/TEST_RECEIPT.md');
  const receiptText = fs.existsSync(receiptPath) ? fs.readFileSync(receiptPath, 'utf8') : '';
  const receiptCorrected = receiptText.length > 0 && !/No \d\.\d\d portable/i.test(receiptText);
  const notesText = fs.existsSync(NOTES) ? fs.readFileSync(NOTES, 'utf8') : '';
  const notesCorrected = notesText.length > 0 && !/a \d\.\d\d portable EXE, \d\.\d\d promo captures/i.test(notesText);
  const stale = fs.existsSync(path.join(REPORTS, 'stale-in-zip.md')) ? fs.readFileSync(path.join(REPORTS, 'stale-in-zip.md'), 'utf8') : '';
  // The report's judgement paragraph mentions the words "STALE LINES" even
  // when every zip is clean; read the per-zip verdict, not the prose.
  const zipsStale = /→ STALE|STALE LINES:/.test(stale);
  const need = [
    `EconLander-v${UV}-itch.zip`, `EconLander-v${UV}.zip`,
    `EconLander-v${UV}_ARCHIVE_FULL.zip`, `EconLander-v${UV}-win-unpacked.zip`,
    `dist-desktop/EconLander-v${UV}-win-portable.exe`,
  ];
  const have = need.filter((f) => fs.existsSync(path.join(ROOT, f))).length;
  const promoDir = path.join(ROOT, `promo/v${VD}`);
  const promoImgs = fs.existsSync(promoDir) ? fs.readdirSync(promoDir).filter((f) => /\.(jpg|jpeg|png)$/i.test(f)).length : 0;
  const promoVids = fs.existsSync(promoDir) ? fs.readdirSync(promoDir).filter((f) => f.endsWith('.mp4')).length : 0;
  const shelf = path.resolve(ROOT, '..');
  const readIf = (p) => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '');
  const playbooksDone = readIf(path.join(shelf, 'SWARM_TANDEM_PLAYBOOK.md')).length > 8000
    && /Idea rescue/.test(readIf(path.join(shelf, 'SWARM_TANDEM_PLAYBOOK.md')))
    && fs.existsSync(path.join(ROOT, 'swarm/rescue.mjs'))
    && /Backlog duty/.test(readIf(path.join(shelf, 'OPENCODE_PLAYBOOK.md')))
    && /Any CLI, any number/.test(readIf(path.join(shelf, 'OPENCODE_PLAYBOOK.md')))
    && /Tandem with OpenCode/.test(readIf(path.join(shelf, 'FREEBUFF_DEEPSEEK_PLAYBOOK.md')));
  const diskReport = readIf(path.join(REPORTS, 'disk.md'));
  const diskDecided = /DECISION:|## Decision/.test(diskReport);
  let riders = null;
  try { riders = JSON.parse(readIf(path.join(ROOT, '_smoke/riders.json'))); } catch { /* not run yet */ }
  const ridersOk = !!riders && Array.isArray(riders.rows) && riders.rows.length >= 45 && (riders.errors || []).length === 0;
  const gates = [
    ['Release bytes (EXE + four archives)', 30, have === need.length, `${have}/${need.length} of the v${VD} bytes on disk`],
    ['Ship gate 6/6', 20, shipOk, shipOk ? 'package skip, ZIP integrity, EXE, deskcheck, promo, status' : 'not green'],
    ['Promo deck + both takes', 15, promoImgs >= 50 && promoVids >= 2, `${promoImgs} images + ${promoVids} MP4s in promo/v${VD}`],
    ['All forty-four grammars probed', 5, ridersOk, ridersOk ? `${riders.rows.length} rider rows · 0 page errors` : 'riderprobe not run, short, or carrying page errors'],
    ['Test receipt corrected after the build', 10, receiptCorrected, receiptCorrected ? `reads v${VD} build facts` : 'still says EXE/promo absent'],
    ['Release notes corrected', 5, notesCorrected, notesCorrected ? 'drops the stale “not claimed” lines' : 'still says EXE/promo not claimed'],
    ['Shipped docs consistent (re-cut or delta)', 5, !zipsStale, zipsStale ? 'FULL/ARCHIVE carry the stale receipt' : 'shipped docs agree'],
    ['Cleanup + layered disk ledger', 5, diskDecided, diskDecided ? 'decision recorded in swarm/reports/disk.md' : 'win-unpacked / node_modules / staging decision'],
    ['Independent verification (this battery)', 5, ok >= 6 && not === 0, `${ok}/${total} lanes green`],
    ['Tandem playbooks written', 5, playbooksDone, playbooksDone ? 'SWARM_TANDEM §11.5 + rescue.mjs + OPENCODE + FREEBUFF + QWEN' : 'missing canonical §11.5, rescue.mjs, any-CLI section or backlog duty'],
  ];
  // The gate weights total 105 so a partial cut can exceed 100 once every
  // check is green. Clamp for the human-facing percentage and bar.
  const pct = Math.min(100, gates.reduce((a, g) => a + (g[2] ? g[1] : 0), 0));
  const bars = Math.round(pct / 4);
  const remaining = gates.filter((g) => !g[2]);
  const lines = [
    `# Tandem checklist — EconLander v${VD}`,
    '',
    `> **Live artifact.** Regenerated by \`node swarm/tandem.mjs\`. Last scan: **${new Date().toISOString()}**`,
    `> Joint progress **${pct}%** \`${'█'.repeat(bars)}${'░'.repeat(25 - bars)}\``,
    `> Status stream: \`swarm/SWARM_STATUS.txt\` · board: \`swarm/board.json\` · reports: \`swarm/reports/\``,
    '',
    '## Release gates',
    '',
    ...gates.map(([label, weight, on, detail]) => `- [${on ? 'x' : ' '}] **${label}** (${weight}%) — ${detail}`),
    '',
    `## Distance to ship: ${remaining.length === 0 ? 'zero open gates' : `${remaining.length} gate(s) open`}`,
    '',
    ...remaining.map(([label, , , detail], i) => `${i + 1}. **${label}** — ${detail}`),
    '',
    '## Lanes',
    '',
    '| Lane | Owner | Writes | State |',
    '|---|---|---|---|',
    ...Object.entries(board.lanes).map(([id, l]) => `| \`${id}\` | ${l.owner} | ${(l.writes || []).join(', ')} | ${l.status} · beat ${Math.round((Date.now() - (l.heartbeat || l.claimedAt)) / 1000)}s ago |`),
    '',
    '## This battery',
    '',
    `- \`doc-truth\` — see \`swarm/reports/doc-truth.md\``,
    `- \`promo\` — see \`swarm/reports/promo.md\``,
    `- \`artifacts\` — see \`swarm/reports/artifacts.md\` (hashes in \`swarm/cache/hashes.json\`)`,
    `- \`receipt\` — see \`swarm/reports/receipt.md\` (paste-ready corrections)`,
    `- \`disk\` — see \`swarm/reports/disk.md\``,
    `- \`stale-in-zip\` — see \`swarm/reports/stale-in-zip.md\``,
    '',
    '## Verification stream',
    '',
    '```',
    fs.readFileSync(STATUS, 'utf8').trim(),
    '```',
    '',
  ];
  fs.writeFileSync(CHECK, lines.join('\n') + '\n');
  finish('checklist', 0, `joint progress ${pct}% · ${remaining.length} gate(s) open · swarm/CHECKLIST.md`);
}

fs.appendFileSync(STATUS, `TANDEM DONE ${ok} ok / ${not} not\n`);
say(`TANDEM DONE ${ok} ok / ${not} not`);
console.log(`\nswarm/CHECKLIST.md · swarm/reports/ · swarm/cache/hashes.json`);
process.exit(not ? 1 : 0);
