# v0.70 — THE EIGHTFOLD DEEPENING

**Premise:** deepen the game that exists. Same copyright cascade, same Shadow
Bank, same clients, same Ledger, same 57 grammars, same fixed-camera vector
language. No new genre, no new real-world IP, no likeness, no logo. Every new
name is an in-world counterparty, instrument or artifact.

**Shape:** an **8× density cut**, not eight times the recorded soundtrack or
eight times the deck. The deck grows only by the five promised eras
(912 → 1,197); the things *inside* a session multiply by eight.

## The eight axes

| Axis | 0.69 | 0.70 | Factor | Where |
|---|---:|---:|---:|---|
| Level conditions | 1 | 8 in the pool, 3 drawn per session | 8× variety | `conditions070.js` + `play.js` |
| Enemy variants | 18 kinds | 144 (8 houses per kind) | 8× | `enemyvariants070.js` + draw layer |
| Friendly cast | 9 roles | 72 (8 per role) | 8× | `cast070.js` + street/gallery |
| Near props | 4 | 32 (8 per street theme) | 8× | `props070.js` + `diversity.js` |
| Street plans per era | 128 | 1,024 (128 base × 8 mutators) | 8× | `diversity.js` resolver |
| Ledger entries | 147 | 187 (five era wings) | +40 | `ledger070.js` + `concepts.js` |
| Plot nodes (entries + links) | 147 | 1,683 (1,496 cross-links) | 11.45× | generated adjacency |
| MIDI tracks | 25 | 200 public-domain | 8× | lazy `.mid` manifest |
| DPS tracks | 132 | 132 | **1×** | frozen |

Five eras are still in: **Phrygia 700 BC, Sardis 550 BC, New York 1869,
New York 1986, Houston 2001.** They contribute the +40 Ledger entries, the
ancient venues/units/clients, and the five-era boss ladder.

## Plot expansion, consistent with the promise

- Each new era gets a **Ledger wing of 8 entries**: the instrument, the venue,
  the counterparty, the hazard, the doctrine, the artifact, the failure, the
  lesson. Definitions stay college-level, the `deep` note graduate-level, and
  the `play` note names the actual mechanic.
- Every Ledger entry gains **8 cross-references** to adjacent ideas (1,496
  links total), turning the encyclopedia into a navigable graph. Links are
  generated from concept adjacency, not hand-typed prose.
- Phrygia and Sardis are labelled **semilegendary** wherever the record is
  thin; the Midas/oracle stories are presented as the era's own account, not as
  audited history.
- The five-era boss ladder closes the arc: THE GOLDEN TOUCH, THE ORACLE'S MINT,
  THE CORNER, THE ARBITRAGEUR, THE SHREDDER, then THE CORNERED MARKET at the
  grand win. Geometric, captioned, no likeness.

## Warp portals, Karma and the exit

The old run could strand a player in one country for a dozen stages. 0.70 makes
the exit a choice, not a wait.

- **Three portals, first one guaranteed elsewhere.** `warpOptions(run, from, 3)`
  always offers at least one different era; it prefers a different country and a
  different grammar, and never fabricates a tail. Keys **1/2/3** or click.
- **Charge falls with play.** The base warp charge is 20% of the stage score,
  cut by stage performance (score vs par, tier, conviction) and aggregate
  Karma, with a **6% floor**. A clean stage buys an earlier exit.
- **A free portal in the draft.** `P` or the `PORTAL · CHANGE ERA` button opens
  the same three-portal choice without spending charge.
- **Rare targets pay in portals.** An Easter-egg rare kill grants a portal
  token (cap 3); a token bypasses the charge entirely. The HUD shows `WARP%`
  and the token count.
- **Gate:** `tools/portaltest.mjs` — 20 checks, charge 0.2 → 0.06, first portal
  always a different era. Live `tools/warptest.mjs` passes with no page errors.

## Apollo 1969 is a special, non-economic level

Apollo is not another market. It is a **special crazy-level** and says so:
`special: true`, `SPECIAL` / `NON-ECONOMIC` HUD tags, a banner on entry, “No
exchange” in the locale, and a Moon Patrol card that calls it special.

Dates are the mission, not a vibe: **1961-05-25T17:30:00Z** (JFK's address) to
**1972-12-19T19:24:00Z** (Apollo 17 splashdown). The chart uses **NASA Apollo
Program Budget Appropriations** by U.S. fiscal year, FY1962–FY1973, plotted at
July 1 fiscal-year starts: 0.160, 0.617, 2.273, 2.615, 2.967, 2.916, 2.556,
2.025, 1.686, 0.914, 0.601, 0.077 ($B). Total $19.408B — Apollo, not the whole
NASA budget. **Gate:** `tools/specialtest.mjs`, 45 checks, SPECIAL PASS.

## The Malbolge win seal

The cow ending is now a **real program**, not a percentage. The final page of
the Ledger is compiled from the game's coda into **31,742 Malbolge
instructions** (31,743 counted lines, minimum 8,000), shipped as one 63 KB
`.mal` artifact. `EndingScene` runs it through a bounded Malbolge VM; only an
exact byte-for-byte output unlocks the cow. A failure falls back to the Full
Mosaic tier. The artifact is compiled from a 4,572-byte target by an
MIT-licensed linear generator, so the 8,000+ lines are the compressed form of
the plot, not padding. Full rationale and provenance: `docs/MALBOLGE.md`.

## The cabinet pack

Eight arcade grammars are morphed into the plot as **cabinet doors**, not eight
new deck slots: The Open Outcry (Smash T.V.), Total Recourse (Total Carnage),
The Troglodyte Ledger (Trog), Pengő (Pengo, likely in Budapest 1946), Son Son,
Higemaru, Route 16 and Crush Roller. Rush'n Attack already existed as `rushn`
and now has the down-arrow crouch; Moon Patrol already had its craters. The
full morph table, three shared engines and acceptance gates are in
`docs/ARCADE_PACK_0.70.md`.

## Music

- **DPS catalogue frozen at 132.** No new tracks from the composer, no new Ogg
  masters, no replacement of existing recordings.
- **MIDI cabinet grows 25 → 200** (175 additions), all public domain, each
  tagged to an era/concept and plot-appropriate (period dance, rag, march,
  work song, hymn, parlour piece). Licences and sources live in
  `live/assets/midi/LICENSES.md`; `tools/midi.mjs` regenerates
  `live/js/data/midi.js`.
- MIDI is tiny: the projection adds ~7 MB, not ~300 MB. **200/200 rows
  parse**, `midi.js` is a **165 KB manifest** with **0** embedded data URIs.
  The synth fetches each `.mid` lazily; on Electron's `file://` the preload
  resolves `assets/midi/*.mid` through the main process, so the desktop build
  keeps its cabinet. The 50 sourced sequences are joined by 150 original CC0
  house studies (`tools/midi070.mjs`).
- **DPS stays 132.** The MIDI cabinet may grow 8×; the recorded catalogue may
  not.

## Polyasset / polyitch budget

`node tools/polybudget.mjs` is the gate. It measures the web tree (no Opus),
applies the plan's byte charges, and fails over **500 MB, 950 files or a 200 MB
single file**.

- Current itch payload: **314.0 MB / 405 files** with all 200 MIDI files,
  the five era records and the Malbolge seal; largest file **9.0 MB**.
- Ogg stays at **304.7 MB**; Opus twins stay desktop-only.
- Every new visual is vector or generated data; no new raster sheets.

The full table and verdict live in `docs/POLYASSET_BUDGET.md` (generated) and
`docs/polyasset-budget.json` (machine view).

## The Cube — why 8× fits in kilobytes

This is a **dimensional-model** cut, not a content dump. The game stores the
small dimension tables and derives the combinations at runtime; the player sees
8× the variety, the archive pays only for the base rows.

It is the same idea as a **Kimball star schema** (a fact table of events joined
to small dimension tables by keys), the **grammar-based PCG** tradition (a few
production rules expand into a large space), and **PCG-as-compression** in the
Kolmogorov sense — the generator is the compressed form of its output space.
Modular-part libraries work the same way: a handful of parts, an enormous set
of assembled objects.

- **Stored base rows:** 18 enemy kinds + 8 houses + 21 eras + 9 cast roles +
  8 archetypes + 8 prop themes + 4 props + 8 conditions + 128 street plans +
  72 voice cards + 20 clause templates ≈ **296 rows**.
- **Logical content:** 18 × 8 = 144 enemy variants; 9 × 8 = 72 cast;
  8 × 4 = 32 props; 128 × 8 = 1,024 street plans; 1,197 sessions × 3
  conditions; 1,683 plot nodes.
- **Resolvers** (`systems/cube.js`) assemble a variant/cast/plan on demand and
  cache the visible page only. No expanded table is written to disk.
- **Encoding:** one shared string dictionary; palettes as indices into the
era table; kind/house/condition packed into small integers; anchors stored as
  day offsets and integer cents; base-36 ids. Numeric columns live in typed
  arrays, not objects with repeated keys.
- **MIDI is lazy.** `midi.js` becomes a ~30 KB manifest of id/title/composer/
  era/concept/credit/file; the synth fetches the `.mid` when a track is chosen.
  The old 25 base64 data URIs were the reason `midi.js` was megabytes for a
  few minutes of music; 200 would be ~8 MB of parse cost before the first
  frame. The 200 files are lazy: `midi.js` is a 165 KB manifest and the synth
  fetches one `.mid` only when a track is chosen.
- **Plot links are derived.** The 1,496 cross-references are computed from
  shared field/key/era adjacency, not stored as 1,496 rows.

The budget charges the base rows plus the manifest, not the product. That is
what makes an honest 8× deepening fit under 500 MB.

## The Polyasset Codec — the same trick in every format

The cube is not only for tables. Every 0.70 format is stored as a **small
generative grammar** and expanded per visible frame. The test is always the
same: can the player see 8× the content while the archive stores only the
parts?

| Format | Stored | Derived at runtime |
|---|---|---|
| Enemy silhouette | 18 body rigs + 8 house/crest modifiers + palette indices | **144 variants**, drawn part by part; no sprite sheets |
| NPC person | 9 role rigs + 8 look modifiers | **72 people** on the street/in the gallery |
| NPC interaction | 72 voice cards (role × look) + 8 intents + era lexicon | **576 exchange beats**; line picked by intent, scene and era, never stored per person |
| Plot | 187 Ledger entries + adjacency rules + 5 era lexicons | **1,683 nodes**, 8+ derived links per entry, era drill-down threads |
| Levels | 57 modes × 21 eras × 8 condition rows + 128 plan grammars × 8 mutators | **1,197 sessions**, 56 condition sets per session, 1,024 plans per era |
| Street props | 8 theme rows × 4 part rigs | **32 props**, assembled from shared geometry |
| Music | 200 PD `.mid` files + ~30 KB manifest | playback streams; the base64 payload leaves the bundle |
| Text | shared lexicon + 20 clause templates | hints, heckles, ledger lines, HUD labels |

**NPC interactions are not generated by an LLM.** The jam is zero-cost and
offline; the game ships a deterministic clause grammar. A voice card is four
numbers (role, look, tone, concern); an intent is one of eight (greet, warn,
boast, doubt, price, condolence, rumour, farewell); the era lexicon supplies
the nouns. The same person met twice says the same kind of thing, and the tone
is stable. That is the plot consistency the deepening needs.

**Plot threads are joins, not prose.** An entry is a row with `era`, `field`,
`key`, `src`, `def`, `deep`, `play`. Two entries are adjacent when they share a
field, a concept key, or an era. A thread is an ordered walk over those edges;
the 1,496 cross-references are computed, never stored. Drill-down uses the same
Kimball vocabulary the game already teaches: era → concept → counterparty →
artifact.

**Geometry is the codec.** Enemy variants are not 144 drawings; they are the
same body rig with a crest, a scale and a palette index. Cast are the same
pedestrian/gallery rig with a hat, coat and palette index. Props are four
drawable parts recombined by theme. This is why the visual 8× costs code, not
megabytes.

The polybudget reports both the stored and the logical counts. A cut that
cannot state its ratio does not pass the gate.

## Data schemas (opencode writes these; freebuff integrates)

### `live/js/data/conditions070.js`

```js
export const CONDITIONS = [
  { id, label, line, effect: { enemyCap, enemySpeed, hull, score, fuel,
    comboDecay, pickup, auditEvery, elite, forecast } },
];
```

Eight entries. Numbers are multipliers/absolute seconds, not prose. The engine
draws three unique conditions per stage from a stage-seeded shuffle and shows
them on the HUD and in the pause manual.

### `live/js/data/enemyvariants070.js`

Store the crosses, not the product:

```js
export const ENEMY_KINDS = [ // 18 base silhouettes, one per draw switch
  { kind: 'lander', baseScale, basePalette, tic: 'sway' },
];
export const ENEMY_HOUSES = [ // 8 modifiers
  { house: 'ash', crest, paletteShift, scale, tic, note },
];
export const VARIANT_NAMES = { // only the identity strings are per-cross
  lander: ['Cinder Lander', ...8],
};
```

The resolver `variant(kind, house)` returns `{ ...kind, ...house, name }` on
demand. 144 logical variants, 26 stored rows. `tic` selects an
existing-motion-compatible behaviour; `crest` and `scale` distinguish the
silhouette. No new physics.

### `live/js/data/cast070.js`

```js
export const CAST_ROLES = [ // 9: 6 street, 2 gallery, 1 guide
  { role: 'pedestrian', archetype: 'clerk', palette, hat, prop },
];
export const CAST_LOOKS = [ // 8 looks per role
  { look: 'rain', paletteShift, hat, line },
];
```

72 logical people from 17 rows plus the 72 short lines. Pedestrians populate
the street (8 visible per street), gallery gets the 8 new archetypes, guides
get 8 friendly creatures. Lines are in-world and never explain the joke.

### `live/js/data/props070.js`

```js
export const PROP_THEMES = [ // 8 themes
  { theme: 'wharf', kind: 'wharf', palette },
];
export const PROP_PARTS = [ // 4 drawable parts per theme
  { draw: 'crate', note },
];
```

32 logical props from 12 rows. Themes map onto existing street `kind` values;
the fallback remains the wharf, but every 0.70 era must resolve a theme
explicitly.

### Era bundle (`eras070_ancient.js`, `eras070_modern.js`)

```js
export const ERAS = [{
  stage: { /* full STAGES record, 25 fields */ },
  events: [ /* >=3 EVENTS rows, stage: id */ ],
  units: { /* UNITS record */ },
  client: { /* CLIENTS record */ },
  curio: { /* CURIOS record */ },
  street: { /* STREETS record */ },
  device: 'ship'|'arms'|'bust'|'monogram'|'gear'|'scales'|'star'|'tower',
  ledger: [ /* exactly 8 CONCEPTS-shaped entries */ ],
}];
```

## Lanes (one writer per path)

| Lane | Owner | Writes |
|---|---|---|
| `ship-v0_70` | freebuff | scenes, systems, core, existing data tables, tools, docs, promo, dist, root docs/zips, `_out/ship-v0_70/` |
| `gates-v0_70` | opencode | `tools/eraaudit.mjs`, `tools/levelcontract.mjs`, `tools/weapontest.mjs`, `docs/ERAS_0.70.md`, `swarm/reports/v070-*.md` |
| `verify-v0_70` | opencode | `swarm/reports/v070-verify.md` (read-only) |
| `midi-v0_70` | opencode | `live/assets/midi/`, `live/js/data/midi.js`, `tools/midi.mjs` |
| `deepening-data-v0_70` | opencode | `conditions070.js`, `enemyvariants070.js`, `cast070.js`, `props070.js`, `ledger070.js`, `swarm/reports/v070-deepening.md` |
| `eras-ancient-v0_70` | opencode | `eras070_ancient.js`, `swarm/reports/v070-ancient.md` |
| `eras-modern-v0_70` | freebuff | `eras070_modern.js` |

The integrator does not edit a lane's new files; the lane does not edit
existing files. Mail the integrator when a batch is ready.

## Gates

1. `polybudget` — projected itch ≤500 MB, ≤950 files, ≤200 MB/file, DPS 132,
   MIDI 200, 0 embedded MIDI URIs, Malbolge ≥8,000 lines. **PASS at 314.0 MB /
   405 files.**
2. `eraaudit` — 21 eras × 13 hooks, chronological anchors, no fallback.
3. `levelcontract` — 57 grammars × 21 eras × 8 conditions, 144 variants,
   72 cast, 32 props, 1,024 plans; every referenced id exists.
4. `conditiontest` — 3 unique conditions per stage, deterministic, effects
   applied, HUD names them.
5. `campaigntest` — 1,197 sessions, 21 eras, 57 grammars, unique ids.
6. `budgettest`, `wintest` — all 1,197 stages, new ending.
7. `miditest` — 200 tracks, PD licences, no duplicate ids, size budget.
8. Battery (33 steps), promo 93/4, takes, four ZIPs, deskcheck, ship 6/6,
   status 100%.

## Sequence

1. **Board + mail** — lanes claimed, opencode told to read the tandem playbook.
2. **Opencode data** — MIDI batches, conditions/variants/cast/props, ancient eras.
3. **Freebuff integration** — engine wiring, modern eras, Ledger graph, docs.
4. **Gates** — opencode's audits + freebuff's condition/campaign/budget/win.
5. **Freeze** — package, promo, takes, ship, receipt.
6. **Independent verify** — opencode reads the shipped artifacts and reports.

No browser probe during the battery; no long take during the battery; no upload
and no git push.
