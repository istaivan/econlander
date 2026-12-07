/**
 * tools/music-master-flags.mjs — add the two audit columns the catalogue has
 * needed since the "no vocals / no politics" rules: `political` and `vocal`.
 *
 *   node tools/music-master-flags.mjs            # dry run, prints the tally
 *   node tools/music-master-flags.mjs --write    # writes ../../DPS_MUSIC_MASTER.txt
 *
 * Values are Y/N. A track marked Y is still allowed to exist in the master;
 * it is simply banned from this game's asset directory by tools/music.mjs.
 * Re-running is idempotent: existing political/vocal columns are overwritten.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const MASTER = path.resolve(ROOT, '../DPS_MUSIC_MASTER.txt');
const WRITE = process.argv.includes('--write');

const POLITICAL_TITLES = [
  /they had to be shown/i, /as they say in england/i, /coyotaje knish/i,
  /foul.?mouthed parrot/i, /big club/i, /simon bolivar/i, /every given moment/i,
  /fintech devops/i, /better to see the sea/i, /film at eleven/i,
  /color revolution/i, /free to starve/i, /for me, but not for thee/i,
  /geopolitical quicksand/i, /felony stigma/i, /needle never moves/i,
  /all deeds by whomsoever/i, /well, well, if it isn't/i, /i only seemed lazy/i,
  /banalities of the peacoat/i, /haze sheathes the yellow face/i,
  /brief arrangement of consequences/i,
];
const VOCAL_TITLES = [
  /dirhaval|d.rhaval/i, /mt\.? hobs|mount hobs|mid-levelers/i, /stuxnetters/i,
  /pause the rocks/i, /cat.?s out of the bag/i, /must be tuesday/i,
  /literary love mission/i, /shaping reality/i, /diabolus ex machina/i,
  /freedom from the known/i, /milkman.?s theorem/i, /humble pie/i,
  /word salad/i, /pseudofeces/i, /pickle for the knowing ones/i,
  /speed of dark/i, /then hear it from the universe/i, /for whom the onion rings/i,
  /thing with the box/i, /not my monkeys/i, /neutral moloch hotel/i,
  /erudite rodent/i, /logobetes/i, /be attitude for gains/i,
  /rain.*divorce/i, /serious case/i,
];

const raw = fs.readFileSync(MASTER, 'utf8');
const eol = raw.includes('\r\n') ? '\r\n' : '\n';
const rows = raw.split(/\r?\n/);
const header = rows[0].split('\t');
if (header.includes('political') || header.includes('vocal')) {
  // Keep one canonical pair, at the end.
  for (const key of ['political', 'vocal']) {
    const i = rows[0].split('\t').indexOf(key);
    if (i >= 0) rows[0] = rows[0].replace(new RegExp(`\\t${key}(?=\\t|$)`), '');
  }
}

const mark = (title, tags) => {
  const political = POLITICAL_TITLES.some((r) => r.test(title)) || /political/i.test(tags);
  const vocal = VOCAL_TITLES.some((r) => r.test(title)) || /vocal/i.test(tags);
  return `${political ? 'Y' : 'N'}\t${vocal ? 'Y' : 'N'}`;
};

let p = 0, v = 0, both = 0, n = 0;
const out = rows.map((line, i) => {
  if (i === 0) return line + '\tpolitical\tvocal';
  if (!line.trim()) return line;
  const c = line.split('\t');
  // Remove a previous pair if this file was already annotated.
  const oldP = c.length >= 2 ? c[c.length - 2] : '';
  const oldV = c.length >= 2 ? c[c.length - 1] : '';
  if (/^[YN]$/.test(oldP) && /^[YN]$/.test(oldV)) c.splice(-2, 2);
  const title = c[3] || '';
  const tags = c.slice(-3).join(' ');
  const flags = mark(title, tags);
  if (flags[0] === 'Y') p++;
  if (flags[2] === 'Y') v++;
  if (flags[0] === 'Y' && flags[2] === 'Y') both++;
  n++;
  return c.join('\t') + '\t' + flags;
});

console.log(`${n} rows · political Y ${p} · vocal Y ${v} · both ${both}`);
console.log(`master: ${MASTER}`);
if (!WRITE) { console.log('dry run; add --write to save'); process.exit(0); }
const backup = `${MASTER}.bak-${new Date().toISOString().slice(0, 10)}`;
if (!fs.existsSync(backup)) fs.copyFileSync(MASTER, backup);
fs.writeFileSync(MASTER, out.join(eol));
console.log(`wrote ${path.basename(MASTER)}; backup ${path.basename(backup)}`);
