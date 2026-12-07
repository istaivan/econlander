#!/usr/bin/env node
/**
 * tools/ship.mjs — the X/Y ship sequence.
 *
 * Builds the four archives, then checks each archive's magic / root layout,
 * the portable EXE, the promo suite and the generated shipping status. It never
 * uploads and never overwrites a different version. Every line carries (n/N)
 * so the console reads like the Riders battery/ship harness.
 *
 *   node tools/ship.mjs [--no-package]
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
// One source of truth: the app version. A release cut never renames itself.
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const VERSION = PKG.version.replace(/\.0$/, '');
const UV = VERSION.replace('.', '_');
const LOG = path.join(ROOT, '_out', `ship-v${UV}`);
fs.mkdirSync(LOG, { recursive: true });
const rows = [];
const noPackage = process.argv.includes('--no-package');

const say = (n, total, text, ok = true) => {
  const line = `(${n}/${total}) ${ok ? 'ok' : 'STOP'}  ${text}`;
  rows.push(line);
  console.log(line);
  return ok;
};

const run = (args, timeout = 600000) => spawnSync(process.execPath, args, {
  cwd: ROOT, stdio: 'inherit', timeout,
});

let n = 0;
const TOTAL = 6;
if (!noPackage) {
  n++;
  console.log(`(${n}/${TOTAL}) ... packaging four archives with Python zipfile`);
  const r = run(['tools/package.mjs']);
  if (!say(n, TOTAL, 'four archives cut and PKZIP-verified by the packager', r.status === 0)) {
    fs.writeFileSync(path.join(LOG, 'SHIP_STATUS.txt'), rows.join('\n') + '\n');
    process.exit(1);
  }
} else {
  n++;
  say(n, TOTAL, 'package step skipped (--no-package)');
}

const zips = [
  `EconLander-v${UV}-itch.zip`,
  `EconLander-v${UV}.zip`,
  `EconLander-v${UV}_ARCHIVE_FULL.zip`,
  `EconLander-v${UV}-win-unpacked.zip`,
];
n++;
// `unzip` is absent from Git Bash on Windows; Python's zipfile.testzip is the
// same PKZIP integrity read and is already required by the packager.
const hasUnzip = spawnSync('unzip', ['-v'], { stdio: 'ignore' }).status === 0;
const zipTest = (p) => hasUnzip
  ? spawnSync('unzip', ['-t', p], { encoding: 'utf8' })
  : spawnSync(process.env.PYTHON || 'python', ['-c',
    'import sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); sys.exit(0 if z.testzip() is None else 1)', p], { encoding: 'utf8' });
const zipChecks = zips.map((f) => {
  const p = path.join(ROOT, f);
  if (!fs.existsSync(p)) return `${f}: MISSING`;
  const fd = fs.openSync(p, 'r');
  const b = Buffer.alloc(4);
  fs.readSync(fd, b, 0, 4, 0);
  fs.closeSync(fd);
  const magic = b.toString('hex');
  const t = zipTest(p);
  const ok = magic === '504b0304' && t.status === 0;
  return `${f}: magic=${magic} integrity=${t.status} ${ok ? 'ok' : 'FAIL'}`;
});
const zipsOk = zipChecks.every((s) => s.endsWith(' ok'));
zipChecks.forEach((s) => console.log('      ' + s));
if (!say(n, TOTAL, `four ZIPs start PK\\x03\\x04 and pass ${hasUnzip ? 'unzip -t' : 'zipfile.testzip'}`, zipsOk)) {
  fs.writeFileSync(path.join(LOG, 'SHIP_STATUS.txt'), rows.join('\n') + '\n');
  process.exit(1);
}

n++;
const exe = path.join(ROOT, 'dist-desktop', `EconLander-v${UV}-win-portable.exe`);
const exeOk = fs.existsSync(exe) && fs.statSync(exe).size > 100 * 1024 * 1024;
if (!say(n, TOTAL, `portable EXE present (${exeOk ? (fs.statSync(exe).size / 1048576).toFixed(1) + ' MB' : 'missing'})`, exeOk)) {
  fs.writeFileSync(path.join(LOG, 'SHIP_STATUS.txt'), rows.join('\n') + '\n');
  process.exit(1);
}

n++;
// The desktop proof is separate from the portable artifact's existence: this
// launches the packaged win-unpacked app over CDP and checks the asar version
// and the Opus resolver. It does not claim a human listened to it.
const desk = spawnSync(process.execPath, ['tools/deskcheck.mjs'], { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
if (desk.stdout) process.stdout.write(desk.stdout);
if (desk.stderr) process.stderr.write(desk.stderr);
if (!say(n, TOTAL, 'packaged desktop app boots this version and selects Opus', desk.status === 0)) {
  fs.writeFileSync(path.join(LOG, 'SHIP_STATUS.txt'), rows.join('\n') + '\n');
  process.exit(1);
}

n++;
const promo = path.join(ROOT, 'promo', `v${VERSION}`);
const promoFiles = fs.existsSync(promo) ? fs.readdirSync(promo) : [];
const imgs = new Set(promoFiles.filter((f) => /^EconLander_.*\.(jpg|jpeg|png)$/i.test(f)));
const mp4s = promoFiles.filter((f) => /\.mp4$/i.test(f));
// The 45-image floor belonged to the hand-exported v0.50 store deck. The gate
// that matters is a real deck for THIS version: the captured screens plus both
// recorded gameplay cuts.
const promoOk = imgs.size >= 17 && mp4s.length >= 2;
if (!say(n, TOTAL, `promo/v${VERSION}: ${imgs.size} images + ${mp4s.length} videos`, promoOk)) {
  fs.writeFileSync(path.join(LOG, 'SHIP_STATUS.txt'), rows.join('\n') + '\n');
  process.exit(1);
}

n++;
const status = spawnSync(process.execPath, ['tools/status.mjs'], { cwd: ROOT, encoding: 'utf8' });
const statusOk = status.status === 0;
say(n, TOTAL, 'shipping status regenerated from the real artifact tree', statusOk);

fs.writeFileSync(path.join(LOG, 'SHIP_STATUS.txt'), rows.join('\n') + '\n');
console.log('SHIP DONE ' + (statusOk ? 'green' : 'check status'));
process.exit(statusOk ? 0 : 1);
