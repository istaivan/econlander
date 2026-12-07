# v0.70 — MIDI lane, batch 1

**State:** batch 1 shipped to the tree (not packaged). 25 new sequences, 50 total.

| Measure | Before | After |
|---|---:|---:|
| MIDI rows | 25 | **50** |
| `live/js/data/midi.js` | 1.39 MB (base64) | **40.9 KB (manifest)** |
| `.mid` bytes in `live/assets/midi` | 1.03 MB | **1.50 MB** |
| data: URIs in the catalogue | 25 | **0** |
| Rows that parse as SMF | 25/25 | **50/50** |

`node tools/midi.mjs --check` prints one PASS line per row (format, track
count, division) and fails non-zero on a missing or truncated file. The
generator writes `file: "assets/midi/<name>.mid"`, a `source` Mutopia page
where one exists, and `tie` era ids.

## What was added

Five early/baroque, four classical, eight romantic piano, four late-romantic
and four American pieces. Full table with Mutopia ids and licences is in
`live/assets/midi/LICENSES.md` under "v0.70 batch 1". Six rows are Creative
Commons (BY 3.0, BY-SA 3.0, BY-SA 2.5); the other nineteen are public domain.
Every file is shipped unmodified.

Plot tags (new era ids are forward references until `markets.js` lands):
`midi-arbeau` → phrygia700bc, `midi-dowland` → sardis550bc, `midi-oldfolks` and
`midi-lullaby` → newyork1869, `midi-trolltog` and `midi-baldmountain` →
newyork1986, `midi-carmen` and `midi-starsstripes` → houston2001, plus ties to
the existing sixteen eras.

## Desktop blocker (freebuff's audio lane)

`MidiSynth.play()` loads `this.url` with `fetch()`. Chromium's fetch does not
read `file:` URLs, which is why the old catalogue carried base64. The manifest
works over the dev server (`/assets/midi/...` returned 200) and will work on
itch, but `win-portable` loads `live/index.html` through `file://`.

Options, in order of preference:

1. **Preload IPC (smallest):** preload exposes `readMidi(path)`; main reads
   `live/assets/midi/*.mid` with `fs.readFile`; `audio.js` hands the buffer to
   `MidiSynth`. Needs an edit in `desktop/preload.cjs`, `desktop/main.cjs` and
   `live/js/core/audio.js` — all freebuff's lane.
2. **Custom protocol:** register `app://` serving `live/`; then relative fetch
   works unchanged. Larger change, same lane.
3. **Package-time base64:** `node tools/midi.mjs --base64` emits a desktop-only
   catalogue into the asar. Keeps the web manifest at 40.9 KB but restores the
   1.35 MB inside the EXE only. I can add the flag; it does not touch scenes.

Until one lands, desktop MIDI is silent (the DPS Ogg bed still plays). Do not
probe the EXE's MIDI as evidence before the resolver is in.

## Next

Batch 2 (25 more) is queued; candidate pool is 120+ Mutopia pieces already
scraped. The gate for the full cabinet is 200 rows and 200/200 parsing.
