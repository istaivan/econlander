/**
 * tools/promocheck.mjs — every release's promo folder must be self-contained.
 *
 * The v0.50 audit found eleven "different" archive frames that were one
 * Amsterdam frame, a 1x1 contact sheet, and a v0.52 Ending byte-identical to
 * Draft. A folder that merely looks sorted is not evidence. This gate reads the
 * bytes, the filenames and the folder boundaries:
 *
 *   promo/v<release>/                  one folder per release, no shared deck
 *   EconLander_<Subject> - <Service> <W> x <H>.<ext>
 *   >= 17 images, >= 2 MP4s, one icon, one capsule, one 630×500 itch main shot
 *   no duplicate SHA-256 anywhere in the folder
 *   every image name carries parseable pixel dimensions
 *
 * `--deep` additionally probes every image and fails a filename that lies
 * about its pixels. It is opt-in because status.mjs runs this on every poll.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const PROMO = path.join(ROOT, 'promo');
const DEEP = process.argv.includes('--deep');
const IMAGE = /\.(jpe?g|png)$/i;
const FILES = /^EconLander_.+ - .+ \d+ x \d+\.(jpe?g|png|mp4)$/i;
const errors = [];
const warnings = [];
const releases = [];

const probe = (file) => {
  const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height', '-of', 'csv=s=x:p=0', file], { encoding: 'utf8' });
  const m = (r.stdout || '').trim().match(/^(\d+)x(\d+)$/);
  return m ? { w: Number(m[1]), h: Number(m[2]) } : null;
};

for (const entry of fs.readdirSync(PROMO, { withFileTypes: true })) {
  if (!entry.isDirectory() || !/^v\d+\.\d+$/.test(entry.name)) continue;
  const dir = path.join(PROMO, entry.name);
  const files = fs.readdirSync(dir).filter((f) => fs.statSync(path.join(dir, f)).isFile());
  const images = files.filter((f) => IMAGE.test(f));
  const videos = files.filter((f) => /\.mp4$/i.test(f));
  const icon = files.filter((f) => /_Icon - .*\.png$/i.test(f));
  const capsule = files.filter((f) => /_Capsule - .*\.(jpe?g|png)$/i.test(f));
  // itch.io will not publish without a 630×500 main shot. It is a release
  // artifact, not an upload-time afterthought, so every folder must carry one.
  const mainShot = files.filter((f) => / 630 x 500\.(jpe?g|png)$/i.test(f));
  const badNames = files.filter((f) => !FILES.test(f) && !/\.(json|txt)$/i.test(f));
  const hashes = new Map();

  if (images.length < 17) errors.push(`${entry.name}: only ${images.length} images (need 17)`);
  if (videos.length < 2) errors.push(`${entry.name}: only ${videos.length} MP4s (need 2)`);
  if (icon.length !== 1) errors.push(`${entry.name}: ${icon.length} icons (need 1)`);
  if (capsule.length < 1) errors.push(`${entry.name}: no capsule`);
  if (mainShot.length < 1) errors.push(`${entry.name}: no 630 x 500 itch main shot`);
  if (badNames.length) errors.push(`${entry.name}: non-filespec names: ${badNames.slice(0, 3).join(', ')}`);

  for (const f of files) {
    const buf = fs.readFileSync(path.join(dir, f));
    const d = crypto.createHash('sha256').update(buf).digest('hex');
    if (hashes.has(d)) errors.push(`${entry.name}: ${f} duplicates ${hashes.get(d)}`);
    else hashes.set(d, f);
    if (!IMAGE.test(f)) continue;
    const named = f.match(/ (\d+) x (\d+)\.(?:jpe?g|png)$/i);
    if (!named) { errors.push(`${entry.name}: ${f} has no W x H`); continue; }
    if (DEEP) {
      const actual = probe(path.join(dir, f));
      if (!actual) errors.push(`${entry.name}: ${f} is unreadable`);
      else if (actual.w !== Number(named[1]) || actual.h !== Number(named[2])) {
        errors.push(`${entry.name}: ${f} says ${named[1]}x${named[2]} but is ${actual.w}x${actual.h}`);
      }
      if (actual && (actual.w < 8 || actual.h < 8)) errors.push(`${entry.name}: ${f} is a ${actual.w}x${actual.h} placeholder`);
    }
  }
  if (!files.some((f) => /RECORDER_STATE\.json$/i.test(f))) warnings.push(`${entry.name}: no RECORDER_STATE.json`);
  releases.push(`${entry.name}(${images.length}i/${videos.length}v)`);
}

if (!releases.length) errors.push('no promo/v<release> folders found');
console.log(`promo folders: ${releases.join(' ')}`);
if (warnings.length) console.log(`warnings: ${warnings.join(' | ')}`);
if (errors.length) {
  console.error(`PROMOCHECK FAIL (${errors.length})`);
  for (const e of errors) console.error(` - ${e}`);
  process.exit(1);
}
console.log(`PROMOCHECK OK — ${releases.length} releases, unique bytes, one folder each${DEEP ? ', probed pixels' : ''}`);
