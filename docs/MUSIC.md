# Music policy and pipeline

## The rule

Douglas P. Stoothoff's own catalogue is the backbone (132 tracks). A second, separately licensed layer adds **84 real public-domain/free-licensed classical, baroque, romantic and ragtime/piano-roll MIDI scores**. The jam requires free/owned assets, and the premise requires at least 125 tracks with a finance/money priority.

Absolute constraints, enforced in `tools/music.mjs`:

- **Instrumental only.** No vocals, no `lyrical` filespec, no lyric-sheet match. The selector reads `MysticAdventure Texts` and rejects a title whose distinctive words appear in a lyric sheet.
- **No commercial game/film covers or arrangements.** Named exclusions plus a broad commercial-franchise gate.
- **No politics or religion.** Named exclusions plus a political/religious vocabulary gate.
- **No rough drafts beside finals.** Every piece is collapsed to one version (`versionBase`), and the final/master/album cut wins. Alpha, beta, rough, demo, sketch, rehearsal and alternate versions are dropped, not merely de-prioritised.
- **No duplicate catalogue serials.** Best master per serial.
- **Jam-safe tone.** The edgier corners of the catalogue are excluded by vocabulary gate.

Named exclusions are recorded in the `BLOCK` array with the reason. When Douglas names a track, add it there; never delete a track by hand from `music.js` (it is generated).

## Public-domain MIDI layer

Alongside the DPS catalogue, 84 real classical, baroque, romantic and
ragtime/piano-roll scores ship as MIDI and play through the house `MidiSynth`
(a WebAudio Moog). `live/js/data/midi.js` is a lazy manifest of paths under
`live/assets/midi/`; the synth fetches the bytes when a track is chosen. The
same files work on the web server and in Electron's `file://` wrapper, where
the preload reads them. Sources and sequence licences are in
`live/assets/midi/LICENSES.md`.

The cabinet is curated by **market id**, not by a loose composition-year test.
`ERA_TIES` in `tools/midi.mjs` is the authority: London and Paris 1720 draw
Purcell, Handel, Bach, Vivaldi, Rameau and Lully; Boston 1775 draws Mozart,
Haydn and early Beethoven; New York 1869 draws Gottschalk and Foster; Vienna
1873 draws Strauss, Brahms, Liszt and the Schumann/Chopin circle; Chicago 1893
draws Sousa and the Joplin piano-roll repertoire; Berlin 1923, New York 1929
and the Moon draw the Planets, Debussy and Satie; Moscow draws the Russian
repertoire; Mexico draws Spanish guitar; Houston draws American march and
ragtime. There is no public-domain modern score, so the late legs draw the
inherited archive rather than pretending otherwise. The manual states this.

`PlayScene` gives a curated score a 52% deterministic chance at the start of
the relevant leg; otherwise the concept-keyed DPS cue plays. The music HUD
always names the track that is actually playing, including composer, year and
credit, and shows a `PUBLIC DOMAIN SCORE · HOUSE MOOG` badge instead of
streaming buttons. **N** shuffles the whole cabinet and never returns the track
already playing; M toggles music.

To add or change a score: put the `.mid` in `live/assets/midi/`, add a row to
`META` in `tools/midi.mjs` (including its credit), add its id to `ERA_TIES`,
run `node tools/midi.mjs`, then re-run the flow test. To remove one, delete its
row and its `.mid`; the generator rebuilds the catalogue without it.

## Roles

- **Title:** `MUSIC_ROLES.title`
- **High-score list and entry:** `MUSIC_ROLES.highScore` — a distinct track, as the house convention requires
- **Crisis/ending:** `MUSIC_ROLES.crisis`

Every other cue is selected by the level's academic concept key (`MUSIC_CONCEPTS`), with a deterministic spread from the run seed.

## Encoding

- Web: Ogg Vorbis q3 (`live/assets/music/ogg/`).
- Electron: 64 kbps Opus (`live/assets/music/opus/`), unpacked from the asar and resolved by `AudioSystem` when `window.__DPS_DESKTOP__` is set.
- Loudness normalisation: `loudnorm=I=-16:TP=-1.5:LRA=11`.
- Masters are read from `~/OneDrive/Desktop/SoundCloud tracks` and `~/OneDrive/Desktop/OST-JAM`; they are never modified, copied into `live/`, or shipped.
- If a file is missing, the player falls back to a procedural exchange-floor bed and the HUD says so. A partial build is never silent.

## Commands

```bash
node tools/music.mjs                 # rebuild catalogue + audit
node tools/music.mjs --encode --jobs 4   # encode missing twins (long; background)
node tools/midi.mjs                  # rebuild the 25-track MIDI catalogue
```

After every selection change, delete stale twins:

```bash
node tools/prune-music.mjs
```

The packager asserts that each catalogue entry has a non-empty Ogg and (for the desktop) Opus twin before it writes a zip.

## Audit

`docs/music-audit.txt` is generated: `serial · concept · title · album`. `live/assets/music/manifest.json` carries the full catalogue with verified links. Streaming-service buttons only appear for URLs present in `DPS_MUSIC_MASTER.txt`; otherwise the HUD offers the artist profile.

## Why the curator keeps finding covers

File names are not reliable provenance. A track can be an original title that happens to share a name with a commercial cue, or a cover whose filename carries no marker. The gate is therefore a blocklist plus Douglas's review, not a classifier. When in doubt, cut the track: a missing bed costs one cue, an unlicensed cover costs the release.
