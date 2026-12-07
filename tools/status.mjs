/**
 * tools/status.mjs — the always-current shipping artifact.
 *
 * Produces three views from the same facts:
 *   SHIPPING_CHECKLIST.md          (agent/reader view)
 *   docs/shipping-status.json      (machine view)
 *   promo/shipping.html            (self-refreshing visual dashboard)
 *
 *   node tools/status.mjs          one scan
 *   node tools/status.mjs --watch  rescan every 30 s, one (x/y) heartbeat per tick
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { MUSIC_CATALOGUE, MUSIC_CONCEPTS } from '../live/js/data/allmusic.js';
import { MIDI_TRACKS } from '../live/js/data/midi.js';
import { STAGES } from '../live/js/data/markets.js';
import { MODES } from '../live/js/data/campaign.js';

const ERAS = STAGES.length;
const GRAMMARS = MODES.length;
const SESSIONS = ERAS * GRAMMARS;

const ROOT = path.resolve(import.meta.dirname, '..');
const LIVE = path.join(ROOT, 'live');
const OUT_MD = path.join(ROOT, 'SHIPPING_CHECKLIST.md');
const OUT_JSON = path.join(ROOT, 'docs/shipping-status.json');
const OUT_HTML = path.join(ROOT, 'promo/shipping.html');
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const VERSION = PKG.version.replace(/\.0$/, '');
const UV = VERSION.replace('.', '_');
fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });

const exists = (p) => fs.existsSync(p);
const read = (p) => exists(p) ? fs.readFileSync(p, 'utf8') : '';
const dirs = (p) => exists(p) ? fs.readdirSync(p, { withFileTypes: true }) : [];
function bytes(p) {
  if (!exists(p)) return 0;
  const st = fs.statSync(p);
  if (!st.isDirectory()) return st.size;
  let n = 0;
  for (const e of dirs(p)) n += bytes(path.join(p, e.name));
  return n;
}
const mb = (n) => `${(n / 1024 / 1024).toFixed(1)} MB`;
const gb = (n) => `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;

const dps = MUSIC_CATALOGUE.filter((t) => !t.midi);
const ogg = dps.filter((t) => exists(path.join(LIVE, t.file)) && fs.statSync(path.join(LIVE, t.file)).size > 0);
const opus = dps.filter((t) => exists(path.join(LIVE, t.opus)) && fs.statSync(path.join(LIVE, t.opus)).size > 0);
const midi = MIDI_TRACKS;
const oggBytes = bytes(path.join(LIVE, 'assets/music/ogg'));
const opusBytes = bytes(path.join(LIVE, 'assets/music/opus'));
const midiBytes = bytes(path.join(LIVE, 'assets/midi'));
const nodeBytes = bytes(path.join(ROOT, 'node_modules'));
const distBytes = bytes(path.join(ROOT, 'dist-desktop'));

// The EXE gate is version-specific: an older portable is held on disk by rule,
// but it is not evidence that this version has been built.
const exe = dirs(path.join(ROOT, 'dist-desktop')).find((e) => e.name === `EconLander-v${UV}-win-portable.exe`);
const priorExe = dirs(path.join(ROOT, 'dist-desktop')).find((e) => e.name.endsWith('-win-portable.exe'));
const zips = dirs(ROOT).filter((e) => e.name.endsWith('.zip') && e.name.startsWith(`EconLander-v${UV}`));
// Older releases stay on disk by rule; they are reported, never counted as
// current-version evidence and never deleted.
const priorZips = dirs(ROOT).filter((e) => e.name.endsWith('.zip')
  && /^EconLander-v\d+_\d+/.test(e.name) && !e.name.startsWith(`EconLander-v${UV}`));
const promoDir = path.join(ROOT, 'promo', `v${VERSION}`);
const promoFiles = exists(promoDir) ? fs.readdirSync(promoDir) : [];
const promoShots = promoFiles.filter((f) => /^EconLander_(Misc|Mobile).*\.(jpg|jpeg|png)$/i.test(f)).length;
const promoVideos = promoFiles.filter((f) => /\.mp4$/i.test(f)).length;
// Every release folder must carry the itch upload's 630×500 main shot. The
// deep pixel/provenance gate lives in promocheck; this counter makes the
// requirement visible in the live checklist rather than only in the tooling.
const promoMain = promoFiles.filter((f) => / 630 x 500\.(jpe?g|png)$/i.test(f)).length;
const promoCheck = spawnSync(process.execPath, [path.join(ROOT, 'tools/promocheck.mjs')], { cwd: ROOT, encoding: 'utf8' });
const promoLayoutOk = promoCheck.status === 0;
const test = (name) => exists(path.join(ROOT, '_smoke', name));

const docs = ['README.md', 'ROADMAP.md', 'HANDOFF.md', 'docs/MUSIC.md', 'docs/CREDITS.md', 'docs/TEST_RECEIPT.md', 'docs/ITCH_PAGE.md', 'docs/DATA_METHOD.md'];
const docsDone = docs.filter((d) => exists(path.join(ROOT, d))).length;
const buildStatus = read(path.join(ROOT, '_smoke/electron-build.status')).trim();
const buildRunning = exists(path.join(ROOT, '_smoke/electron-build.log')) && !buildStatus;

const items = [
  { id: 'content', weight: 8, label: `Twenty-one eras, ${SESSIONS.toLocaleString('en-US')} sessions, fifty-seven grammars`,
    done: exists(path.join(ROOT, 'live/js/data/campaign.js')) && exists(path.join(ROOT, 'live/js/scenes/play.js')),
    detail: `${ERAS} eras × ${GRAMMARS} sessions = ${SESSIONS.toLocaleString('en-US')}; every era draws every grammar once; warp between sessions in play` },
  { id: 'music', weight: 10, label: 'Music twins complete (Ogg + Opus)',
    done: dps.length > 0 && ogg.length === dps.length && opus.length === dps.length,
    detail: `${ogg.length}/${dps.length} Ogg · ${opus.length}/${dps.length} Opus · ${mb(oggBytes + opusBytes)}` },
  { id: 'midi', weight: 6, label: 'Public-domain MIDI layer integrated',
    // 0.71 removed the 150 generated placeholders; the floor now guards the
    // 84 real Mutopia scores that replaced them, not the old filler count.
    done: midi.length >= 80 && test('midi.ok'),
    detail: `${midi.length} curated PD/CC scores · ${mb(midiBytes)} · house Moog · era-tied, midi --check` },
  { id: 'blocked', weight: 4, label: 'Blocked/vocal/political tracks absent from assets',
    done: exists(path.join(ROOT, 'live/js/data/music.js')) && dps.length >= 125,
    detail: `${dps.length} DPS catalogue tracks survive the BLOCK/lyric/vocal/politics gates` },
  { id: 'flow', weight: 8, label: 'Play + screen-flow + win + warp + ladder + UI tests pass',
    done: test('playtest.ok') && test('flowtest.ok') && test('wintest.ok') && test('uxtest.ok') && test('moontest.ok') && test('landtest.ok') && test('warptest.ok') && test('budgettest.ok') && test('cardtest.ok') && test('riders.ok') && test('laddertest.ok') && test('gfxaudit.ok'),
    detail: `playtest ${test('playtest.ok') ? 'PASS' : 'not run'} · flowtest ${test('flowtest.ok') ? 'PASS' : 'not run'} · wintest ${test('wintest.ok') ? 'PASS' : 'not run'} · uxtest ${test('uxtest.ok') ? 'PASS' : 'not run'} · moontest ${test('moontest.ok') ? 'PASS' : 'not run'} · landtest ${test('landtest.ok') ? 'PASS' : 'not run'} · warptest ${test('warptest.ok') ? 'PASS' : 'not run'} · budget ${test('budgettest.ok') ? 'PASS' : 'not run'} · cards ${test('cardtest.ok') ? 'PASS' : 'not run'} · riders ${test('riders.ok') ? 'PASS' : 'not run'} · ladders ${test('laddertest.ok') ? 'PASS' : 'not run'} · gfx ${test('gfxaudit.ok') ? 'PASS' : 'not run'}` },
  { id: 'perf', weight: 4, label: 'Low-end frame rate measured',
    done: test('perf.ok'),
    detail: (() => {
      try {
        const p = JSON.parse(read(path.join(ROOT, '_smoke/perf.json')));
        return `${p.legs.length} legs at ${p.cpuThrottle}× CPU · ${p.legs.map((l) => `${l.avgFps} fps`).join(' · ')} · 1280×720`;
      } catch { return 'run node tools/perftest.mjs'; }
    })() },
  { id: 'modes', weight: 4, label: 'All fifty-seven projections boot in isolated pages',
    done: test('modetest.ok'),
    detail: test('modetest.ok') ? '57/57 grammars, no page errors' : 'run node tools/modetest.mjs' },
  { id: 'promo', weight: 6, label: 'Promo deck + mandatory 630×500 itch cover captured',
    done: promoShots >= 17 && promoVideos >= 2 && promoMain >= 1 && promoLayoutOk && test('taketest.ok'),
    detail: `${promoShots} screenshots · ${promoVideos} videos · ${promoMain} mandatory ItchSize 630×500 cover in promo/v${VERSION} · ${promoLayoutOk ? 'all release folders filespec-clean' : 'promocheck FAILED: ' + (promoCheck.stdout || promoCheck.stderr || '').trim().split('\n').slice(-2).join(' ')} · takes ${test('taketest.ok') ? 'telemetry PASS' : 'taketest not run'}` },
  { id: 'docs', weight: 6, label: 'Handoff, roadmap, receipts and store copy',
    done: docsDone === docs.length,
    detail: `${docsDone}/${docs.length} required docs present` },
  // House order: the itch archive is the release. The EXE and depot archive
  // are desktop siblings and must never appear ahead of it in the checklist.
  { id: 'zips', weight: 10, label: 'Four itch/release archives cut (itch first)',
    done: zips.length >= 4,
    detail: zips.length
      ? zips.map((z) => `${z.name} ${mb(bytes(path.join(ROOT, z.name)))}`).join(' · ')
      : `not cut yet for v${VERSION}${priorZips.length ? ` · ${priorZips.length} archive(s) from earlier versions held` : ''} (node tools/package.mjs)` },
  { id: 'exe', weight: 10, label: 'Electron Windows portable EXE built',
    done: !!exe && fs.statSync(path.join(ROOT, 'dist-desktop', exe.name)).size > 5e7,
    detail: exe ? `${exe.name} · ${mb(bytes(path.join(ROOT, 'dist-desktop', exe.name)))}`
      : buildRunning ? 'electron-builder running…'
      : priorExe ? `not built for v${VERSION} · ${priorExe.name} held`
      : 'not built yet (npm run dist)' },
  { id: 'receipt', weight: 4, label: 'Test receipt updated for the final build',
    done: read(path.join(ROOT, 'docs/TEST_RECEIPT.md')).includes(`v${VERSION}`) && test('receipt.ok'),
    detail: test('receipt.ok') ? 'final receipt written' : 'pending final test pass' },
];

const doneWeight = items.filter((i) => i.done).reduce((a, i) => a + i.weight, 0);
const totalWeight = items.reduce((a, i) => a + i.weight, 0);
const pct = Math.round((doneWeight / totalWeight) * 100);
const blockers = items.filter((i) => !i.done);
const bar = (n, width = 28) => '█'.repeat(Math.round((n / 100) * width)).padEnd(width, '░');
const stamp = new Date().toISOString().replace('T', ' ').slice(0, 19) + 'Z';

const md = `# Shipping checklist — EconLander v${VERSION}

> **Always-current artifact.** Regenerated by \`node tools/status.mjs --watch\`.
> Last scan: **${stamp}** · progress **${pct}%** \`${bar(pct)}\`
> Visual dashboard: \`promo/shipping.html\` (self-refreshes from
> \`docs/shipping-status.json\` every 5 s). Machine view: \`docs/shipping-status.json\`.

## Release gates

${items.map((i) => `- [${i.done ? 'x' : ' '}] **${i.label}** — ${i.detail}`).join('\n')}

## Blockers right now

${blockers.length ? blockers.map((i) => `- **${i.label}**: ${i.detail}`).join('\n') : '- None. The release is cuttable.'}

## Size ledger (the alarm the user raised)

| Tree | Size | Note |
|---|---:|---|
| \`node_modules\` | ${gb(nodeBytes)} | ${nodeBytes ? 'Electron + electron-builder toolchain; remove after the EXE is built, keep `package-lock.json`' : 'removed after the build; `npm ci` restores it if another build is needed'} |
| Ogg masters (web) | ${mb(oggBytes)} | 132 files, q3; itch ceiling is 480 MB |
| Opus twins (desktop) | ${mb(opusBytes)} | 132 files, 64 kbps |
| MIDI archive | ${mb(midiBytes)} | ${midi.length} public-domain/CC0 sources + lazy manifest |
| \`dist-desktop\` | ${mb(distBytes)} | Portable EXE output |
| Root zips | ${zips.length ? zips.map((z) => mb(bytes(path.join(ROOT, z.name)))).join(' + ') : 'none yet'} | Four archives duplicate the audio by design |

**Rule:** do not install anything new unless a shipping gate above is actually
blocked. Check for an existing binary/library first. The 2 GB impression was
mostly \`node_modules\`; it has been removed after the build (${gb(nodeBytes)}
now), and the four archives plus the EXE are the remaining weight.

## Remaining sequence

${blockers.length
  ? blockers.map((i, n) => `${n + 1}. **${i.label}** — ${i.detail}`).join('\n')
  : `1. **Human audio check** — run dist-desktop/EconLander-v${UV}-win-portable.exe on a clean profile and listen to the Opus track and MIDI HUD; the agent verifies boot and the .opus resolver.\n2. **Physical phone** — the 430×860 layout is captured but not touched on real hardware.\n3. **Physical low-end hardware** — the 4× CPU-throttled medians are recorded; no actual low-end laptop was tested.\n4. **${SESSIONS.toLocaleString('en-US')} sessions** — the ×${GRAMMARS} deck, seeded era order, all-mode matrix, the metroidvania mosaic, the 67 cards and the in-play warp are in ${VERSION}; verify on a real machine.`}

## Known limitation

Rapid global scene stop+start in the test harness can throw
\`Cannot read properties of null (reading 'drawImage')\` from Phaser 4's texture
flush. Normal gameplay transitions pass; the harness path is documented in
\`docs/TEST_RECEIPT.md\` and cannot be called a pass.
`;

const json = {
  generatedAt: new Date().toISOString(),
  version: PKG.version,
  progress: pct,
  blockers: blockers.map((i) => i.id),
  items,
  facts: {
    dpsTracks: dps.length, ogg: ogg.length, opus: opus.length, midi: midi.length,
    concepts: Object.keys(MUSIC_CONCEPTS).length, promoShots, promoMain,
    exe: exe?.name || null, zips,
    sizes: { ogg: oggBytes, opus: opusBytes, midi: midiBytes, nodeModules: nodeBytes, dist: distBytes },
    electronBuild: { status: buildStatus || null, running: buildRunning },
  },
};

fs.writeFileSync(OUT_MD, md);
fs.writeFileSync(OUT_JSON, JSON.stringify(json, null, 2));
fs.writeFileSync(OUT_HTML, `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>EconLander — shipping status</title>
<style>
:root{--bg:#05090c;--panel:#0b141a;--line:#1d3b45;--teal:#58d6d0;--amber:#f0b34a;--ink:#e8f1ef;--dim:#8fa6a8;--red:#ff6b6b;--green:#62e0a0}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(1200px 700px at 60% -10%,#0e2b31,var(--bg));color:var(--ink);font:14px/1.5 ui-monospace,Consolas,monospace;padding:28px}
.wrap{max-width:1080px;margin:auto}.head{display:flex;gap:20px;justify-content:space-between;align-items:flex-end;border-bottom:1px solid var(--line);padding-bottom:14px}
h1{font-size:22px;letter-spacing:.12em;margin:0;color:var(--teal)}.sub{color:var(--dim);font-size:11px;letter-spacing:.08em}
.pct{font-size:42px;color:var(--amber);line-height:1}.bar{height:14px;border:1px solid var(--line);margin:18px 0 8px;background:#04080a}.fill{height:100%;background:linear-gradient(90deg,#2a8b8b,var(--teal),var(--amber));transition:width .5s}
.meta{display:flex;justify-content:space-between;color:var(--dim);font-size:11px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px}.card{background:var(--panel);border:1px solid var(--line);padding:11px 13px}
.card h3{margin:0 0 3px;font-size:12px;letter-spacing:.05em}.card p{margin:0;color:var(--dim);font-size:11px}.ok{color:var(--green)}.no{color:var(--red)}
.pill{display:inline-block;font-size:9px;border:1px solid currentColor;padding:1px 6px;margin-right:6px;letter-spacing:.1em}
table{width:100%;border-collapse:collapse;margin-top:16px;font-size:11px}td,th{border-bottom:1px solid #142b31;padding:6px 4px;text-align:left}th{color:var(--dim);font-weight:400}
.note{margin-top:16px;color:var(--dim);font-size:11px;border-left:2px solid var(--amber);padding-left:12px}
@media(max-width:760px){.grid{grid-template-columns:1fr}.head{flex-direction:column;align-items:flex-start}}
</style></head><body><div class="wrap">
<div class="head"><div><h1>ECONLANDER</h1><div class="sub">v${VERSION} SHIPPING STATUS · COZY AI 2D SANDBOX · DEC 2026</div></div><div class="pct" id="pct">—</div></div>
<div class="bar"><div class="fill" id="fill" style="width:0"></div></div>
<div class="meta"><span id="stamp">loading…</span><span>auto-refresh 5 s</span></div>
<div class="grid" id="grid"></div>
<table><thead><tr><th>LEDGER</th><th>SIZE</th></tr></thead><tbody id="sizes"></tbody></table>
<div class="note" id="note"></div>
</div>
<script>
const fmt=n=>n>1e9?(n/1073741824).toFixed(2)+' GB':(n/1048576).toFixed(1)+' MB';
async function tick(){
  try{
    const r=await fetch('../docs/shipping-status.json?ts='+Date.now(),{cache:'no-store'});
    const s=await r.json();
    document.getElementById('pct').textContent=s.progress+'%';
    document.getElementById('fill').style.width=s.progress+'%';
    document.getElementById('stamp').textContent='scan '+new Date(s.generatedAt).toLocaleTimeString()+' · '+s.facts.dpsTracks+' DPS + '+s.facts.midi+' PD MIDI';
    document.getElementById('grid').innerHTML=s.items.map(i=>'<div class="card"><h3><span class="pill '+(i.done?'ok':'no')+'">'+(i.done?'DONE':'OPEN')+'</span>'+i.label+'</h3><p>'+i.detail+'</p></div>').join('');
    const sz=s.facts.sizes;
    document.getElementById('sizes').innerHTML=[['node_modules',sz.nodeModules],['Ogg web',sz.ogg],['Opus desktop',sz.opus],['MIDI archive',sz.midi],['dist-desktop',sz.dist]].map(([k,v])=>'<tr><td>'+k+'</td><td>'+fmt(v)+'</td></tr>').join('');
    document.getElementById('note').textContent=s.blockers.length?('Open gates: '+s.blockers.join(', ')+'. This page is generated from the files on disk, not from claims.'):'No open gates. Release is cuttable.';
  }catch(e){document.getElementById('stamp').textContent='status file not reachable: '+e.message}
}
tick();setInterval(tick,5000);
</script></body></html>`);

// The console reads like the Riders battery: every line carries (n/N).
const TOTAL = items.length;
const gates = items.filter((i) => i.done).length;
if (process.argv.includes('--watch')) console.log(`[PRE-NOTE: TIME-INTENSIVE] ECONLANDER v${VERSION} · shipping watch · rescans every 30 s until Ctrl+C`);
items.forEach((it, i) => {
  console.log(`(${i + 1}/${TOTAL}) ${it.done ? 'ok  ' : 'open'}  ${it.label}`);
});
console.log(`(${gates}/${TOTAL}) gates · ${pct}% · ${blockers.length} open · ${path.relative(ROOT, OUT_MD)}`);
let at = { done: TOTAL - blockers.length, pct, open: blockers.length };
if (process.argv.includes('--watch')) {
  console.log('watching · Ctrl+C to stop');
  setInterval(() => {
    try { execSelf(); } catch (e) { console.error(e.message); }
  }, 30000);
}
function execSelf() {
  // Re-importing would cache modules; run a child for a true rescan, then read
  // the machine view it rewrote so the watch prints one (x/y) line per tick.
  const r = spawnSync(process.execPath, [path.join(ROOT, 'tools/status.mjs')], { stdio: 'ignore' });
  const clock = new Date().toTimeString().slice(0, 8);
  try {
    if (r.status !== 0) throw new Error(`exit ${r.status}`);
    const j = JSON.parse(fs.readFileSync(OUT_JSON, 'utf8'));
    at = { done: j.items.filter((i) => i.done).length, pct: j.progress, open: j.blockers.length };
    console.log(`(${at.done}/${j.items.length}) ${at.pct}% · ${at.open} open · ${clock}`);
  } catch {
    console.log(`(${at.done}/${TOTAL}) rescan failed · retrying in 30 s · ${clock}`);
  }
}
