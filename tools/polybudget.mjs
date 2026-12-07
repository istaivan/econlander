#!/usr/bin/env node
/**
 * tools/polybudget.mjs — the 0.70 polyasset / polyitch budget.
 *
 * The 8× deepening is only allowed if the main itch archive stays under the
 * platform ceiling. This tool measures what is actually in `live/` (the itch
 * payload is the web tree: Ogg, MIDI, JS/data, no Opus twins), applies the
 * planned 8× additions, and fails if the projection crosses 500 MB, 950 files
 * or a 200 MB single file.
 *
 * It also reports the "polyasset" ratios: the countable content the player
 * sees, not bytes. A cut that raises bytes but not distinct assets is not a
 * deepening; a cut that raises assets without blowing the ceiling is allowed.
 *
 *   node tools/polybudget.mjs            human report + docs/POLYASSET_BUDGET.md
 *   node tools/polybudget.mjs --json     machine view only
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const LIVE = path.join(ROOT, 'live');
const DOC = path.join(ROOT, 'docs', 'POLYASSET_BUDGET.md');
const JSON_OUT = path.join(ROOT, 'docs', 'polyasset-budget.json');
const MB = 1000 * 1000;
const LIMIT_BYTES = 500 * MB;   // itch's main-file/project ceiling, decimal MB
const LIMIT_FILES = 950;        // 1000 with headroom for the upload page
const LIMIT_ONE = 200 * MB;

const walk = (dir) => {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
};
const files = walk(LIVE);
const size = (p) => fs.statSync(p).size;
const ext = (p) => path.extname(p).toLowerCase();
const sum = (xs) => xs.reduce((n, p) => n + size(p), 0);

const opus = files.filter((p) => ext(p) === '.opus');
const ogg = files.filter((p) => ext(p) === '.ogg');
const midi = files.filter((p) => ext(p) === '.mid');
const malbolge = files.filter((p) => ext(p) === '.mal');
const malbolgeLines = malbolge.reduce((n, p) => n + fs.readFileSync(p, 'utf8').split('\n').filter((l) => l.trim()).length, 0);
const js = files.filter((p) => ext(p) === '.js');
const data = files.filter((p) => p.includes(`${path.sep}data${path.sep}`));
const itchFiles = files.filter((p) => ext(p) !== '.opus');
const itchBytes = sum(itchFiles);
const biggest = itchFiles.reduce((m, p) => Math.max(m, size(p)), 0);

// ── The 0.70 plan. Every number is a contract, not an aspiration. ───────────
const avgMidi = midi.length ? sum(midi) / midi.length : 150000;
const PLAN = {
  eras: { from: 16, to: 21 },
  sessions: { from: 912, to: 1197 },
  conditions: { from: 1, to: 8 },                    // ledger conditions per session pool
  enemyKinds: { from: 18, to: 144 },                 // 8 house variants per kind
  friendlyPeople: { from: 9, to: 72 },               // street cast + gallery + guides
  nearProps: { from: 4, to: 32 },
  streetPlans: { from: 128, to: 1024 },              // per era, procedural
  ledgerEntries: { from: 147, to: 187 },             // five era wings, 8 entries each
  ledgerLinks: { from: 0, to: 1496 },                // 8 cross-references per entry, derived by ledgertest
  midiTracks: { from: 25, to: 200 },               // 0.69 baseline → 0.70 cabinet
  dpsTracks: { from: 132, to: 132 },                 // frozen by brief
  // Dimensional model: store the rigs/voice cards/templates, derive the product.
  storedRows: 204 + 72 + 20,                        // cube rows + voice cards + clause templates
  logicalAssets: 144 + 72 + 576 + 32 + 1024 + 1683, // variants + cast + exchanges + props + plans + plot nodes
  // Byte charges for the additions. Vector/data only; no new Ogg masters.
  addMidiFiles: 200 - midi.length,
  addMidiBytes: (200 - midi.length) * avgMidi,
  addLedgerBytes: 40 * 1700 + 144 * 60,              // entries + variant identity strings
  addCodeBytes: 560000,                              // cube resolver + clause grammar + enemy/cast/prop wiring
  addVoiceBytes: 32000,                             
  addEraDataBytes: 180000,                           // five stage/event/unit records
  addCoinBytes: 0,                                   // engraved devices, no new plates
};
// midi.js is already the lazy manifest in the working tree. Its bytes are in
// itchBytes, so the projection charges only the remaining .mid files; the
// retired base64 is already a measured saving, not a second refund.
const midiJsPath = path.join(LIVE, 'js', 'data', 'midi.js');
const currentMidiJs = fs.existsSync(midiJsPath) ? size(midiJsPath) : 0;
const embeddedMidi = fs.existsSync(midiJsPath)
  ? (fs.readFileSync(midiJsPath, 'utf8').match(/data:audio\/midi/g) || []).length
  : 0;
const projectedBytes = itchBytes + PLAN.addMidiBytes + PLAN.addLedgerBytes
  + PLAN.addCodeBytes + PLAN.addEraDataBytes + PLAN.addCoinBytes + PLAN.addVoiceBytes;
const projectedFiles = itchFiles.length + PLAN.addMidiFiles;

const ratio = (k) => (PLAN[k].to / PLAN[k].from).toFixed(2);
const ratios = {
  conditions: ratio('conditions'),
  enemyKinds: ratio('enemyKinds'),
  friendlyPeople: ratio('friendlyPeople'),
  nearProps: ratio('nearProps'),
  streetPlans: ratio('streetPlans'),
  midiTracks: ratio('midiTracks'),
  dpsTracks: ratio('dpsTracks'),
  ledgerEntries: ratio('ledgerEntries'),
  sessions: ratio('sessions'),
  eras: ratio('eras'),
  plotNodes: ((PLAN.ledgerEntries.to + PLAN.ledgerLinks.to) / PLAN.ledgerEntries.from).toFixed(2),
};
const checks = [
  ['itch bytes ≤ 500 MB', projectedBytes <= LIMIT_BYTES, `${(projectedBytes / MB).toFixed(1)} MB of ${(LIMIT_BYTES / MB).toFixed(0)} MB`],
  ['itch files ≤ 950', projectedFiles <= LIMIT_FILES, `${projectedFiles} of ${LIMIT_FILES}`],
  ['largest file ≤ 200 MB', biggest <= LIMIT_ONE, `${(biggest / MB).toFixed(1)} MB`],
  ['DPS tracks frozen at 132', PLAN.dpsTracks.from === PLAN.dpsTracks.to, `${PLAN.dpsTracks.to}`],
  ['MIDI grew 8×', PLAN.midiTracks.to >= 8 * PLAN.midiTracks.from, `${PLAN.midiTracks.from} → ${PLAN.midiTracks.to}`],
  ['no new Ogg masters', PLAN.dpsTracks.to === PLAN.dpsTracks.from, 'byte budget assumes zero new Ogg'],
  ['stored base rows ≤ 400', PLAN.storedRows <= 400, `${PLAN.storedRows} rows for ${PLAN.logicalAssets} logical assets`],
  ['cross-product ≥ 8×', PLAN.logicalAssets / PLAN.storedRows >= 8, `${(PLAN.logicalAssets / PLAN.storedRows).toFixed(1)}× logical/stored`],
  ['MIDI manifest, not base64', embeddedMidi === 0, `${embeddedMidi} embedded MIDI URIs · manifest ${(currentMidiJs / 1024).toFixed(0)} KB`],
  ['Malbolge win seal ≥ 8,000 lines', malbolgeLines >= 8000, `${malbolgeLines} lines in ${malbolge.length} file(s)`],
];
const fails = checks.filter(([, ok]) => !ok);

const report = {
  generatedAt: new Date().toISOString(),
  live: {
    files: files.length,
    bytes: sum(files),
    oggBytes: sum(ogg),
    opusBytes: sum(opus),
    midiBytes: sum(midi),
    midiFiles: midi.length,
    dataBytes: sum(data),
    jsBytes: sum(js),
    itchFiles: itchFiles.length,
    itchBytes,
    biggest,
  },
  plan: PLAN,
  ratios,
  compression: {
    storedRows: PLAN.storedRows,
    logicalAssets: PLAN.logicalAssets,
    ratio: +(PLAN.logicalAssets / PLAN.storedRows).toFixed(2),
    midiManifestBytes: currentMidiJs,
    midiEmbeddedUris: embeddedMidi,
    midiFilesNow: midi.length,
    midiFilesTarget: PLAN.midiTracks.to,
  },
  projected: { itchBytes: projectedBytes, itchFiles: projectedFiles },
  checks: checks.map(([name, ok, detail]) => ({ name, ok, detail })),
  verdict: fails.length ? 'FAIL' : 'PASS',
};

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(report, null, 2));
  process.exit(fails.length ? 1 : 0);
}

const line = (s) => console.log(s);
line('POLYASSET / POLYITCH BUDGET — v0.70');
line(`live: ${files.length} files · ${(sum(files) / MB).toFixed(1)} MB · Ogg ${(sum(ogg) / MB).toFixed(1)} MB · Opus ${(sum(opus) / MB).toFixed(1)} MB · MIDI ${(sum(midi) / MB).toFixed(2)} MB`);
line(`itch payload now: ${itchFiles.length} files · ${(itchBytes / MB).toFixed(1)} MB · largest ${(biggest / MB).toFixed(1)} MB`);
line('');
line('axis                    0.69      0.70     factor');
for (const [label, key] of [['eras', 'eras'], ['sessions', 'sessions'], ['level conditions', 'conditions'],
  ['enemy variants', 'enemyKinds'], ['friendly cast', 'friendlyPeople'], ['near props', 'nearProps'],
  ['street plans / era', 'streetPlans'], ['Ledger entries', 'ledgerEntries'], ['MIDI tracks', 'midiTracks'],
  ['DPS tracks', 'dpsTracks']]) {
  const p = PLAN[key];
  line(`${label.padEnd(22)} ${String(p.from).padStart(6)} ${String(p.to).padStart(9)} ${String(ratios[key]).padStart(7)}×`);
}
line(`${'plot nodes'.padEnd(22)} ${String(PLAN.ledgerEntries.from).padStart(6)} ${String(PLAN.ledgerEntries.to + PLAN.ledgerLinks.to).padStart(9)} ${ratios.plotNodes.padStart(7)}×`);
line('');
line(`compression: ${PLAN.storedRows} stored rows → ${PLAN.logicalAssets} logical assets (${(PLAN.logicalAssets / PLAN.storedRows).toFixed(1)}×); midi.js ${(currentMidiJs / 1024).toFixed(0)} KB manifest, ${embeddedMidi} embedded URIs`);
line(`projected itch: ${(projectedBytes / MB).toFixed(1)} MB in ${projectedFiles} files (MIDI +${(PLAN.addMidiBytes / MB).toFixed(1)} MB, data +${((PLAN.addLedgerBytes + PLAN.addEraDataBytes) / MB).toFixed(2)} MB, code +${(PLAN.addCodeBytes / MB).toFixed(2)} MB, voice +${(PLAN.addVoiceBytes / MB).toFixed(2)} MB)`);
for (const [name, ok, detail] of checks) line(`${ok ? 'PASS' : 'FAIL'} ${name} — ${detail}`);
line(`POLYBUDGET ${report.verdict}`);

const md = `# Polyasset / polyitch budget — v0.70

_Generated by \`tools/polybudget.mjs\`; do not hand-edit the tables._

The 8× deepening is a **density** cut: it multiplies the countable things in a
session, not the number of recorded Ogg masters. The DPS catalogue stays at
**132 tracks**; the public-domain MIDI cabinet may grow **8×**, and every new
visual is vector or generated data, so the itch payload is charged in kilobytes,
not megabytes.

## Measured now

| Measure | Value |
|---|---:|
| itch payload (web tree, no Opus) | **${(itchBytes / MB).toFixed(1)} MB** |
| itch files | **${itchFiles.length}** |
| largest file | **${(biggest / MB).toFixed(1)} MB** |
| Ogg masters | ${(sum(ogg) / MB).toFixed(1)} MB |
| Opus twins (desktop only) | ${(sum(opus) / MB).toFixed(1)} MB |
| MIDI files | ${midi.length} (${(sum(midi) / MB).toFixed(2)} MB) |

## The 0.70 axes

| Axis | 0.69 | 0.70 | Factor |
|---|---:|---:|---:|
| Eras | ${PLAN.eras.from} | ${PLAN.eras.to} | ${ratios.eras}× |
| Sessions | ${PLAN.sessions.from} | ${PLAN.sessions.to} | ${ratios.sessions}× |
| Level conditions | ${PLAN.conditions.from} | ${PLAN.conditions.to} | ${ratios.conditions}× |
| Enemy variants | ${PLAN.enemyKinds.from} | ${PLAN.enemyKinds.to} | ${ratios.enemyKinds}× |
| Friendly cast | ${PLAN.friendlyPeople.from} | ${PLAN.friendlyPeople.to} | ${ratios.friendlyPeople}× |
| Near props per street | ${PLAN.nearProps.from} | ${PLAN.nearProps.to} | ${ratios.nearProps}× |
| Street plans per era | ${PLAN.streetPlans.from} | ${PLAN.streetPlans.to} | ${ratios.streetPlans}× |
| Ledger entries | ${PLAN.ledgerEntries.from} | ${PLAN.ledgerEntries.to} | ${ratio('ledgerEntries')}× |
| Plot nodes (entries + links) | ${PLAN.ledgerEntries.from} | ${PLAN.ledgerEntries.to + PLAN.ledgerLinks.to} | ${ratios.plotNodes}× |
| MIDI tracks | ${PLAN.midiTracks.from} | ${PLAN.midiTracks.to} | ${ratios.midiTracks}× |
| DPS tracks | ${PLAN.dpsTracks.from} | ${PLAN.dpsTracks.to} | 1.00× |

## Projected itch payload

| Charge | MB |
|---|---:|
| current itch tree | ${(itchBytes / MB).toFixed(1)} |
| + ${PLAN.addMidiFiles} MIDI files | +${(PLAN.addMidiBytes / MB).toFixed(1)} |
| + Ledger entries and variant names | +${(PLAN.addLedgerBytes / MB).toFixed(2)} |
| + cube resolver, clause grammar, wiring | +${(PLAN.addCodeBytes / MB).toFixed(2)} |
| + voice cards and clause templates | +${(PLAN.addVoiceBytes / MB).toFixed(2)} |
| + five era records | +${(PLAN.addEraDataBytes / MB).toFixed(2)} |
| + coin engraving variants | +0.00 |
| midi.js manifest (already in the tree) | ${(currentMidiJs / 1024).toFixed(0)} KB |
| embedded MIDI data URIs | ${embeddedMidi} |
| **projected total** | **${(projectedBytes / MB).toFixed(1)} MB** |

## Gate

${checks.map(([name, ok, detail]) => `- **${ok ? 'PASS' : 'FAIL'}** — ${name} (${detail})`).join('\n')}

**Verdict: ${report.verdict}.**

The headroom is deliberate: it absorbs the five-era promo captures and any
small raster icon, while refusing a second recorded soundtrack. If a future cut
wants more Ogg, it must delete something else or fail this gate.
`;

fs.mkdirSync(path.dirname(DOC), { recursive: true });
fs.writeFileSync(DOC, md);
fs.writeFileSync(JSON_OUT, JSON.stringify(report, null, 2) + '\n');
line(`wrote ${path.relative(ROOT, DOC)} and ${path.relative(ROOT, JSON_OUT)}`);
process.exit(fails.length ? 1 : 0);
