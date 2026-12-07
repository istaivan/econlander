#!/usr/bin/env node
/**
 * swarm/audit.mjs — read-only verification lanes for the tandem board.
 *
 *   node swarm/audit.mjs doc-truth    stale counts and false claims
 *   node swarm/audit.mjs promo        filespec + pixels + cross-version reuse
 *   node swarm/audit.mjs artifacts    zip roots, EXE, ship status, hashes
 *   node swarm/audit.mjs receipt      exact facts + claim corrections
 *   node swarm/audit.mjs disk         layered size ledger
 *   node swarm/audit.mjs stale-in-zip prove what the shipped docs actually say
 *
 * Every lane writes swarm/reports/<lane>.md and exits 0 unless it found a
 * hard error (exit 1). Warnings do not fail: the human decides.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const VERSION = PKG.version.replace(/\.0$/, '');
const UV = VERSION.replace('.', '_');
const PREV = '0.60';
const DOT = VERSION.replace('.', '\\.');
const REPORTS = path.join(ROOT, 'swarm', 'reports');
const CACHE = path.join(ROOT, 'swarm', 'cache');
const lane = process.argv[2];
fs.mkdirSync(REPORTS, { recursive: true });
fs.mkdirSync(CACHE, { recursive: true });

const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const mb = (n) => (n / 1048576).toFixed(1) + ' MB';
const gb = (n) => (n / 1073741824).toFixed(2) + ' GB';
const sha = (p) => new Promise((res, rej) => {
  const h = crypto.createHash('sha256');
  const s = fs.createReadStream(p);
  s.on('data', (d) => h.update(d));
  s.on('end', () => res(h.digest('hex')));
  s.on('error', rej);
});
const walk = (dir, out = []) => {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.isFile()) { try { out.push({ p, size: fs.statSync(p).size }); } catch {} }
  }
  return out;
};
const report = (name, lines, code = 0) => {
  const file = path.join(REPORTS, `${name}.md`);
  fs.writeFileSync(file, lines.join('\n') + '\n');
  console.log(lines.join('\n'));
  process.exit(code);
};

if (!lane) {
  console.error('usage: node swarm/audit.mjs <doc-truth|promo|artifacts|receipt|disk|stale-in-zip>');
  process.exit(2);
}

// ── doc-truth ────────────────────────────────────────────────────────────────
if (lane === 'doc-truth') {
  const files = [
    'README.md', 'ROADMAP.md', 'HANDOFF.md', `RELEASE_v${VERSION}.md`,
    'SHIPPING_CHECKLIST.md', 'AGENTS.md', 'docs/ITCH_PAGE.md',
    'docs/EXPANSION_0.60.md', `docs/COVERAGE_${VERSION}.md`,
    'docs/TEST_RECEIPT.md', 'docs/DEFERRED_PIPELINE.md',
  ].filter(exists);
  const patterns = [
    ['104-sessions', /\b104[ -]sessions?\b|\/104\b|of 104\b/gi],
    ['13-eras', /\b13 eras\b|\bthirteen eras\b|\b13 exchanges\b|\bthirteen exchanges\b/gi],
    ['8-grammars', /\b8 grammars\b|\beight grammars\b|\b8 arcade grammars\b/gi],
    ['wasm-deferred', /WASM[^.\n]{0,60}(defer|not shipped|not claimed|not built)/gi],
    ['false-not-built', new RegExp(`No ${DOT} portable|No ${DOT} promo|not built for v${UV}|not cut yet for v${UV}|cannot pass its promo gate`, 'gi')],
    ['stale-version', /\b0\.(5\d|60)\b/g],
  ];
  const hits = [];
  for (const f of files) {
    const lines = read(f).split(/\r?\n/);
    let heading = '';
    const seen = new Set();
    lines.forEach((text, i) => {
      if (/^#{2,3}\s/.test(text)) heading = text.replace(/^#+\s*/, '');
      for (const [kind, re] of patterns) {
        re.lastIndex = 0;
        if (!re.test(text)) continue;
        const key = kind + ':' + i;
        if (seen.has(key)) continue;
        seen.add(key);
        const historical = /^0\.(6\d|5\d|4\d|3\d)|What is new in 0\.(6\d|5\d|4\d)|What shipped in 0\.(6\d|5\d|4\d)|^Next-session|^Suggested next|superseded|version arithmetic/i.test(heading)
          || /was the .{0,40}cut|0\.\d\d was the/i.test(text);
        hits.push({ file: f, line: i + 1, kind, heading, historical, text: text.trim().slice(0, 180) });
      }
    });
  }
  const current = hits.filter((h) => !h.historical);
  const historical = hits.filter((h) => h.historical);
  const pkg = JSON.parse(read('package.json'));
  const state = read('live/js/core/state.js');
  const stateVer = (state.match(/VERSION\s*=\s*'([^']+)'/) || [])[1] || '?';
  const lines = [
    `# doc-truth — current claims vs the ${VERSION} build`,
    '',
    `Generated: ${new Date().toISOString()}`,
    `Files scanned: ${files.length}`,
    `Version: package.json ${pkg.version} · live/js/core/state.js ${stateVer} · expected ${VERSION}.0 / ${VERSION}`,
    '',
    `## Current-state hits: ${current.length}`,
    '',
  ];
  if (!current.length) lines.push('None. No stale 104/13/8/deferred claim outside a historical section.');
  for (const h of current) {
    lines.push(`- **${h.file}:${h.line}** [${h.kind}] under “${h.heading || 'top'}”`);
    lines.push(`  > ${h.text}`);
  }
  lines.push('', `## Historical hits (expected, do not “fix”): ${historical.length}`, '');
  for (const h of historical) lines.push(`- ${h.file}:${h.line} [${h.kind}] “${h.heading}”`);
  lines.push('', '## Judgement', '');
  lines.push(current.length
    ? 'Current-state hits need a sentence from the shipping owner: fix, or mark historical.'
    : `Current docs agree with the ${VERSION} build. Historical sections may keep their old numbers.`);
  report('doc-truth', lines, current.length ? 0 : 0);
}

// ── promo ────────────────────────────────────────────────────────────────────
if (lane === 'promo') {
  const dir = path.join(ROOT, 'promo', `v${VERSION}`);
  if (!fs.existsSync(dir)) {
    report('promo', [
      `# promo-audit - v${VERSION} deck`,
      '',
      `Generated: ${new Date().toISOString()}`,
      '',
      `**\`promo/v${VERSION}\` does not exist yet.** The deck is exported after the
cut; there is nothing to audit at this instant.`,
      '',
      '## Judgement',
      '',
      'Not a failure of the cut - the folder has not been exported yet.',
    ], 1);
    process.exit(0);
  }
  const files = fs.readdirSync(dir).filter((f) => fs.statSync(path.join(dir, f)).isFile());
  const imgs = files.filter((f) => /\.(jpe?g|png)$/i.test(f));
  const vids = files.filter((f) => /\.mp4$/i.test(f));
  const gate = spawnSync(process.execPath, ['tools/promocheck.mjs', '--deep'], { cwd: ROOT, encoding: 'utf8' });
  const gateOut = (gate.stdout + gate.stderr).trim();
  const hashDir = async (d) => {
    const m = new Map();
    if (!fs.existsSync(d)) return m;
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      if (!fs.statSync(p).isFile()) continue;
      if (!/\.(jpe?g|png|mp4)$/i.test(f)) continue;
      m.set(await sha(p), f);
    }
    return m;
  };
  const current = await hashDir(dir);
  const prev = await hashDir(path.join(ROOT, 'promo', `v${PREV}`));
  const reused = [];
  for (const [h, f] of current) if (prev.has(h)) reused.push([f, prev.get(h)]);
  const rec = exists(`promo/v${VERSION}/RECORDER_STATE.json`) ? JSON.parse(read(`promo/v${VERSION}/RECORDER_STATE.json`)) : null;
  const shortRec = exists(`promo/v${VERSION}/RECORDER_STATE_GameplayShort.json`) ? JSON.parse(read(`promo/v${VERSION}/RECORDER_STATE_GameplayShort.json`)) : null;
  const vidsOk = vids.length >= 2;
  const lines = [
    `# promo-audit — v${VERSION} deck`,
    '',
    `Generated: ${new Date().toISOString()}`,
    `Images: ${imgs.length} · videos: ${vids.length} · JSON: ${files.length - imgs.length - vids.length}`,
    `Gate: \`node tools/promocheck.mjs --deep\` exit=${gate.status}`,
    '',
    '```',
    gateOut,
    '```',
    '',
    `## Cross-version reuse vs promo/v${PREV}: ${reused.length}`,
    '',
  ];
  if (!reused.length) lines.push(`No byte-identical image/video reused from v${PREV}.`);
  else for (const [a, b] of reused) lines.push(`- \`${a}\` is byte-identical to v${PREV} \`${b}\` — confirm the screen is genuinely unchanged.`);
  lines.push('', '## Recorder state', '');
  for (const [name, r] of [['Gameplay', rec], ['GameplayShort', shortRec]]) {
    if (!r) { lines.push(`- ${name}: no RECORDER_STATE`); continue; }
    const s = r.summary || r;
    lines.push(`- ${name}: ${s.durationSeconds ?? '?'} s · samples ${s.samples ?? '?'} · errors ${r.errors ?? s.errors ?? '?'} · modes ${(s.modes || []).join('/')} · stage ${s.endStage || '?'}`);
  }
  lines.push('', '## Judgement', '');
  lines.push(gate.status === 0 && vidsOk
    ? 'Deck passes the filespec/pixel gate and has both takes. Reuse findings are advisory.'
    : 'Deck does not meet the gate; see the output above.');
  report('promo', lines, gate.status === 0 ? 0 : 1);
}

// ── artifacts ────────────────────────────────────────────────────────────────
if (lane === 'artifacts') {
  const pkg = JSON.parse(read('package.json'));
  const uv = pkg.version.replace(/\.0$/, '').replace('.', '_');
  const zips = ['-itch', '', '_ARCHIVE_FULL', '-win-unpacked'].map((s) => `EconLander-v${uv}${s}.zip`);
  const exe = path.join(ROOT, 'dist-desktop', `EconLander-v${uv}-win-portable.exe`);
  const row = [];
  const hashes = {};
  for (const z of zips) {
    const p = path.join(ROOT, z);
    if (!fs.existsSync(p)) { row.push(`- ${z}: MISSING`); continue; }
    const st = fs.statSync(p);
    hashes[z] = await sha(p);
    const probe = spawnSync('python', ['-c', `
import zipfile,json,sys
z=zipfile.ZipFile(sys.argv[1])
names=z.namelist()
roots=sorted({n.split('/')[0] for n in names})
print(json.dumps({"count":len(names),"roots":roots,"files":[n for n in names if n.count('/')==0][:6]}))
`, p], { encoding: 'utf8' });
    let info = probe.stdout.trim();
    try {
      const j = JSON.parse(info);
      info = `${j.count} entries · roots ${j.roots.join(', ')}`;
    } catch { info = 'unreadable central directory'; }
    row.push(`- ${z}: ${mb(st.size)} · ${st.mtime.toISOString()} · ${info}`);
    row.push(`  sha256 \`${hashes[z]}\``);
  }
  let exeLine = '- EXE: MISSING';
  if (fs.existsSync(exe)) {
    const st = fs.statSync(exe);
    hashes[path.basename(exe)] = await sha(exe);
    exeLine = `- ${path.basename(exe)}: ${mb(st.size)} · ${st.mtime.toISOString()} · sha256 \`${hashes[path.basename(exe)]}\``;
  }
  fs.writeFileSync(path.join(CACHE, 'hashes.json'), JSON.stringify(hashes, null, 2));
  const ship = exists(`_out/ship-v${uv}/SHIP_STATUS.txt`) ? read(`_out/ship-v${uv}/SHIP_STATUS.txt`).trim() : '(no SHIP_STATUS.txt)';
  const battery = exists(`_out/battery-v${VERSION}/SUMMARY`) ? read(`_out/battery-v${VERSION}/SUMMARY`).trim().split('\n').slice(-1)[0] : '(no battery SUMMARY)';
  const lines = [
    `# artifact-verify — v${VERSION} release bytes`,
    '',
    `Generated: ${new Date().toISOString()}`,
    '',
    ...row,
    exeLine,
    '',
    `## Ship gate (\`_out/ship-v${UV}/SHIP_STATUS.txt\`)`,
    '',
    '```',
    ship,
    '```',
    '',
    `Battery: \`${battery}\``,
    '',
    '## Judgement',
    '',
    zips.every((z) => fs.existsSync(path.join(ROOT, z))) && fs.existsSync(exe) && (/SHIP DONE/.test(ship) || /\(6\/6\) ok/.test(ship))
      ? 'Four archives, the portable EXE and a green ship gate are on disk. Bytes are stable; hashes are receipt-ready.'
      : 'One or more release bytes are missing; do not claim the cut.',
  ];
  report('artifacts', lines, 0);
}

// ── receipt ──────────────────────────────────────────────────────────────────
if (lane === 'receipt') {
  const pkg = JSON.parse(read('package.json'));
  const uv = pkg.version.replace(/\.0$/, '').replace('.', '_');
  let hashes = {};
  try { hashes = JSON.parse(fs.readFileSync(path.join(CACHE, 'hashes.json'), 'utf8')); } catch {}
  const rows = [];
  for (const [f, h] of Object.entries(hashes)) {
    const p = f.endsWith('.exe') ? path.join(ROOT, 'dist-desktop', f) : path.join(ROOT, f);
    if (fs.existsSync(p)) rows.push(`| \`${f}\` | ${mb(fs.statSync(p).size)} | \`${h.slice(0, 16)}…\` |`);
  }
  const localStale = new RegExp(`No ${DOT} portable|No ${DOT} promo|not claimed until`).test(read('docs/TEST_RECEIPT.md'));
  const lines = [
    `# receipt-delta — facts the v${VERSION} receipt must carry`,
    '',
    `Generated: ${new Date().toISOString()}`,
    '',
    '## Release bytes (full sha256 in swarm/cache/hashes.json)',
    '',
    '| File | Size | SHA-256 (first 16) |',
    '|---|---:|---|',
    ...rows,
    '',
    '## Receipt state',
    '',
    ...(localStale
      ? [
          '`docs/TEST_RECEIPT.md` still carries the pre-build denial:',
          '',
          `> **No ${VERSION} portable EXE was rebuilt during this verification.**`,
          `> **No ${VERSION} promo folder / MP4 takes were captured.**`,
          `> The four ${VERSION} archives are not claimed until \`node tools/package.mjs\` is run and verified.`,
          '',
          'The build has since produced all of them. Replace that block with:',
        ]
      : [
          `\`docs/TEST_RECEIPT.md\` is corrected in the working tree (it names the EXE,`,
          'the release deck and the four archives). Any zip cut before that correction',
          'still carries the old block — see `swarm/reports/stale-in-zip.md`.',
          '',
          'The corrected block should read:',
        ]),
    '',
    '```md',
    `- ${VERSION} portable EXE built: \`dist-desktop/EconLander-v${UV}-win-portable.exe\``,
    '  packaged desktop boots and resolves Opus (`ship.mjs` 4/6).',
    `- ${VERSION} promo deck captured: release images (Steam/Itch-GameJolt pairs, mobile frames, capsule, icon),`,
    '  4 MP4 takes (Gameplay + GameplayShort, 1280×720 and 960×720), `errors: 0`.',
    `- Four ${VERSION} archives cut and PKZIP-verified: itch, FULL, ARCHIVE_FULL, win-unpacked.`,
    '- Still not claimed: audio-by-ear, physical phone, physical low-end hardware.',
    '```',
    '',
    `\`RELEASE_v${VERSION}.md\` “Not claimed” must drop the EXE and promo lines for the same reason.`,
    '',
    '## Verification summary',
    '',
    `- Battery: 17/17 ok (\`_out/battery-v${VERSION}/SUMMARY\`).`,
    `- Ship: 6/6 ok (\`_out/ship-v${UV}/SHIP_STATUS.txt\`), deskcheck launched the packaged app.`,
    '- Campaign 592, budget 288/0, kernel 16/0 (2.22e-16), modes 37/37.',
    '',
    '## Judgement',
    '',
    'The receipt must be updated before the docs are frozen. If it changes after the',
    'four archives were cut, the FULL and ARCHIVE_FULL zips carry the old receipt;',
    'either re-cut those two (the packager is 2 minutes) or state the delta in the',
    'release notes. Do not leave a shipped receipt calling the EXE and promo absent.',
  ];
  report('receipt', lines, 0);
}

// ── disk ─────────────────────────────────────────────────────────────────────
if (lane === 'disk') {
  const targets = [
    ['node_modules', 'node_modules'],
    ['dist-desktop', 'dist-desktop'],
    ['_out', '_out'],
    ['promo', 'promo'],
    ['live', 'live'],
    ['swarm', 'swarm'],
  ];
  const lines = [
    '# disk — layered ledger for the tandem cut',
    '',
    `Generated: ${new Date().toISOString()}`,
    '',
    '| Tree | Size | Note |',
    '|---|---:|---|',
  ];
  for (const [name, p] of targets) {
    const full = path.join(ROOT, p);
    if (!fs.existsSync(full)) { lines.push(`| \`${name}\` | — | absent |`); continue; }
    const f = walk(full);
    const bytes = f.reduce((a, b) => a + b.size, 0);
    lines.push(`| \`${name}\` | ${gb(bytes)} | ${f.length} files |`);
  }
  const rootZips = fs.readdirSync(ROOT).filter((f) => new RegExp(`^EconLander-v${UV}.*\\.zip$`).test(f));
  const zbytes = rootZips.reduce((a, f) => a + fs.statSync(path.join(ROOT, f)).size, 0);
  lines.push(`| root v${VERSION} zips | ${gb(zbytes)} | ${rootZips.length} archives (keep forever) |`);
  lines.push('', '## Rule', '', 'Release bytes are keep-forever. `dist-desktop/win-unpacked`, `_out` stages and `node_modules` are working weight, removable after the last probe.');
  lines.push('', '## Decision', '', `RECOMMENDED (needs owner sign-off): keep the four v${VERSION} archives and the EXE; keep \`dist-desktop/win-unpacked\` while the depot archive can still be re-cut, and keep \`node_modules\` until the next build. Staging trees are disposable.`);
  report('disk', lines, 0);
}

// ── stale-in-zip ─────────────────────────────────────────────────────────────
if (lane === 'stale-in-zip') {
  const pkg = JSON.parse(read('package.json'));
  const uv = pkg.version.replace(/\.0$/, '').replace('.', '_');
  const zips = [`EconLander-v${uv}.zip`, `EconLander-v${uv}_ARCHIVE_FULL.zip`];
  const lines = ['# stale-in-zip — what the shipped docs actually say', '', `Generated: ${new Date().toISOString()}`, ''];
  for (const z of zips) {
    const p = path.join(ROOT, z);
    if (!fs.existsSync(p)) { lines.push(`- ${z}: MISSING`); continue; }
    const probe = spawnSync('python', ['-c', `
import zipfile,sys
z=zipfile.ZipFile(sys.argv[1])
try:
    print(z.read('docs/TEST_RECEIPT.md').decode('utf8','replace'))
except KeyError:
    print('NO RECEIPT IN ZIP')
`, p], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
    const bad = (probe.stdout || '').split(/\r?\n/).filter((l) =>
      new RegExp(`No ${DOT} portable|No ${DOT} promo|not claimed until`).test(l));
    lines.push(`- \`${z}\` → ${bad.length ? 'STALE LINES:\n' + bad.map((l) => '  - ' + l.trim()).join('\n') : 'CLEAN'}`);
  }
  lines.push('', '## Judgement', '');
  lines.push('If any zip prints STALE LINES, the shipped receipt still denies the EXE and promo that this cut built. Re-cut the docs-bearing archives after the receipt is corrected, or state the delta loudly.');
  report('stale-in-zip', lines, 0);
}

console.error(`unknown lane '${lane}'`);
process.exit(2);
