/**
 * tools/prune-music.mjs — delete encoded twins that the current catalogue does
 * not reference. Restarts of the selector leave orphans behind; they inflate
 * the itch zip and can push it past the file/size ceilings.
 *
 * Dry run by default. `--write` actually deletes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { MUSIC_CATALOGUE } from '../live/js/data/music.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const write = process.argv.includes('--write');
const keep = new Set();
for (const t of MUSIC_CATALOGUE) {
  keep.add(path.basename(t.file));
  keep.add(path.basename(t.opus));
}
let removed = 0, freed = 0;
for (const [dir, ext] of [['live/assets/music/ogg', '.ogg'], ['live/assets/music/opus', '.opus']]) {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) continue;
  for (const f of fs.readdirSync(full)) {
    if (!f.endsWith(ext) || keep.has(f)) continue;
    const p = path.join(full, f);
    const size = fs.statSync(p).size;
    removed++;
    freed += size;
    console.log(`${write ? 'DELETE' : 'WOULD DELETE'} ${dir}/${f}`);
    if (write) fs.unlinkSync(p);
  }
}
console.log(`${write ? 'removed' : 'would remove'} ${removed} orphans, ${(freed / 1e6).toFixed(1)} MB`);
