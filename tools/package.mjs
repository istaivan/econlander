/**
 * tools/package.mjs — the four release archives.
 *
 *   1. -itch.zip        Kind=HTML web build: Ogg only, no Opus, no masters.
 *   2. .zip             FULL project archive: web + docs + tools + desktop.
 *   3. _ARCHIVE_FULL.zip FULL + Opus twins + smoke screenshots.
 *   4. -win-unpacked.zip Steam-shaped depot (when dist-desktop/win-unpacked exists).
 *
 * Ceilings are asserted, not hoped for: 950 files, 480 MB of Ogg, 200 MB per
 * file. The script refuses rather than cutting a zip that itch will reject.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { MUSIC_CATALOGUE } from '../live/js/data/allmusic.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, '_out');
const VER = 'v' + JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version.replace(/\.0$/, '').replace('.', '_');
const live = path.join(ROOT, 'live');

// Archives are additive: a new cut adds its own version and never removes an
// older one. `zip()` replaces only the exact target it is about to rewrite.
const held = fs.readdirSync(ROOT).filter((f) => /^EconLander-v[\d_]+\.zip$|^EconLander-v[\d_]+-/.test(f));
const otherVersions = held.filter((f) => !f.includes(VER));
if (otherVersions.length) console.log(`holding ${otherVersions.length} archive(s) from earlier versions:`, otherVersions.join(', '));

const SKIP = new Set(['node_modules', 'dist-desktop', '_smoke', '_out', '.git', '.polybudget.json']);

function walk(src, dst, filter) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (!filter(s, e)) continue;
    if (e.isDirectory()) walk(s, d, filter);
    else fs.copyFileSync(s, d);
  }
}

function measure(name) {
  let files = 0, bytes = 0, music = 0, biggest = 0;
  const stack = [name];
  while (stack.length) {
    const p = stack.pop();
    const st = fs.statSync(p);
    if (st.isDirectory()) for (const f of fs.readdirSync(p)) stack.push(path.join(p, f));
    else {
      files++; bytes += st.size; biggest = Math.max(biggest, st.size);
      if (p.endsWith('.ogg')) music += st.size;
    }
  }
  return { files, bytes, music, biggest };
}

function zip(from, target, { requireIndex = false } = {}) {
  // Antivirus can briefly hold the previous archive after a long write.
  for (let i = 0; i < 10 && fs.existsSync(target); i++) {
    try { fs.rmSync(target); } catch { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500); }
  }
  if (fs.existsSync(target)) throw new Error('cannot remove held archive ' + target);
  // Python zipfile, not 7za/tar: forward slashes and PKZIP are mandatory for
  // itch's Kind=HTML uploader. The old fallback silently wrote a tar file.
  const args = [path.join(ROOT, 'tools/zipdir.py'), from, target];
  if (requireIndex) args.push('--require-index');
  const r = spawnSync(process.env.PYTHON || 'python', args, { stdio: 'inherit' });
  if (r.status !== 0) throw new Error('zip failed for ' + target);
  // Read only the local-file header. A full readFileSync of a >2 GiB
  // ARCHIVE_FULL is a RangeError on Node 22, even though the ZIP is valid.
  const fd = fs.openSync(target, 'r');
  const head = Buffer.alloc(4);
  fs.readSync(fd, head, 0, 4, 0);
  fs.closeSync(fd);
  const magic = head.toString('hex').slice(0, 4);
  if (magic !== '504b') throw new Error('not PKZIP: ' + target);
  console.log('verified PKZIP', path.basename(target), magic);
}

// ── Assert the music set is complete before anything is cut ───────────────
const missing = [];
for (const t of MUSIC_CATALOGUE) {
  if (t.midi) continue; // MIDI scores live in live/assets/midi and are asserted by tools/midi.mjs
  for (const key of ['file', 'opus']) {
    const p = path.join(live, t[key]);
    if (!fs.existsSync(p) || fs.statSync(p).size === 0) missing.push(t[key]);
  }
}
if (missing.length) {
  console.error(`REFUSING: ${missing.length} missing audio twins, e.g.`, missing.slice(0, 5));
  process.exit(1);
}

// ── 1. itch web build ────────────────────────────────────────────────────
const itchStage = path.join(OUT, 'itch');
fs.rmSync(itchStage, { recursive: true, force: true });
walk(live, itchStage, (p) => !p.includes(`${path.sep}assets${path.sep}music${path.sep}opus`));
const itchStats = measure(path.join(itchStage));
console.log('itch payload', itchStats);
if (itchStats.files > 950 || itchStats.music > 480 * 1e6 || itchStats.biggest > 200 * 1e6) {
  console.error('REFUSING: itch ceilings exceeded');
  process.exit(1);
}
zip(itchStage, path.join(ROOT, `EconLander-${VER}-itch.zip`), { requireIndex: true });

// ── 2. FULL (web + source + docs, no opus) ────────────────────────────────
const fullStage = path.join(OUT, 'full');
fs.rmSync(fullStage, { recursive: true, force: true });
walk(live, path.join(fullStage, 'live'), (p) => !p.includes(`${path.sep}assets${path.sep}music${path.sep}opus`));
for (const f of ['README.md', 'ROADMAP.md', 'HANDOFF.md', 'AGENTS.md', 'package.json', 'LICENSE.txt']) {
  if (fs.existsSync(path.join(ROOT, f))) fs.copyFileSync(path.join(ROOT, f), path.join(fullStage, f));
}
for (const d of ['docs', 'tools', 'desktop', 'promo']) walk(path.join(ROOT, d), path.join(fullStage, d), () => true);
console.log('FULL payload', measure(fullStage));
zip(fullStage, path.join(ROOT, `EconLander-${VER}.zip`));

// ── 3. ARCHIVE_FULL (FULL + opus + smoke shots) ───────────────────────────
const archStage = path.join(OUT, 'archive');
fs.rmSync(archStage, { recursive: true, force: true });
fs.cpSync(fullStage, archStage, { recursive: true });
walk(path.join(live, 'assets/music/opus'), path.join(archStage, 'live/assets/music/opus'), () => true);
if (fs.existsSync(path.join(ROOT, '_smoke'))) walk(path.join(ROOT, '_smoke'), path.join(archStage, '_smoke'), () => true);
console.log('ARCHIVE payload', measure(archStage));
zip(archStage, path.join(ROOT, `EconLander-${VER}_ARCHIVE_FULL.zip`));

// ── 4. Steam-shaped depot ────────────────────────────────────────────────
const unpacked = path.join(ROOT, 'dist-desktop', 'win-unpacked');
if (fs.existsSync(unpacked)) {
  const depot = path.join(OUT, 'depot');
  fs.rmSync(depot, { recursive: true, force: true });
  fs.mkdirSync(depot, { recursive: true });
  fs.cpSync(unpacked, path.join(depot, 'win-unpacked'), { recursive: true });
  zip(depot, path.join(ROOT, `EconLander-${VER}-win-unpacked.zip`));
} else {
  console.log('SKIP win-unpacked zip: dist-desktop/win-unpacked not built yet');
}

// Staging is disposable. The four ZIPs are the artifacts; leaving full/,
// archive/, itch/ and depot/ behind creates four duplicate trees and makes the
// promo folder look like a hall of mirrors. Never keep a second copy of promo.
for (const d of [itchStage, fullStage, archStage, path.join(OUT, 'depot')]) {
  fs.rmSync(d, { recursive: true, force: true });
}
console.log('staging cleaned');
console.log('done');
