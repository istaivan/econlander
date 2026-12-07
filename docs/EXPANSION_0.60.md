# EconLander 0.60 — the long ledger

**Status:** shipped and verified for 0.60 (battery 17/17, ship 6/6, status
100%). This file is the durable roadmap for the expansion; if the conversation
is compacted, resume here. Commercial names below are **design notes only** and
appear in the shipping game only on the splash's influence page.

**Deck:** 16 eras × 37 grammars = **592 sessions**. Every grammar appears once
per era, so every grammar gets **sixteen levels**.

## The rule that governs every addition

The market tape is the only terrain. Each grammar must answer, in its own voice,
*why the chart is a physical boundary here*. The commercial inspirations are
named **only in the splash's influence notes**, never in a stage name, HUD,
brief or objective. In-universe names only. The story is always the same:
somebody has issued a claim, the tape is the record of other people's confidence
in it, and the player is the courier who has to make the claim survive the
session.

## Grammar inventory

### The first eight

| key | in-game name | tape is | motion |
|---|---|---|---|
| lander | LUNAR LANDER | the ground | rotate/thrust, full field |
| scramble | SCRAMBLE | floor and ceiling | 4-way, full field |
| sectionz | SECTION Z | collapsing corridor | 4-way, full field |
| gyruss | GYRUSS | the ring around the issuer | orbit + radius |
| vanguard | VANGUARD | left/right walls | 4-way, full field |
| zaxxon | ZAXXON | oblique ridge | lane + altitude |
| viewpoint | VIEWPOINT | second oblique reading | lane + altitude |
| moonpatrol | MOON PATROL | contour under a rover | drive/jump |

### The 0.58–0.59 readings

STATION BREACH, THE HANDOFF, CAPTURE LOOP, CONTAINMENT, DOGFIGHT, ARMOR DUEL,
SEA PATROL, CIRCUIT, INTERCEPTOR, CHECKPOINT RUN, THE LABYRINTH, ORBITAL WATCH,
GRAVITY WELL, THE INTRUDER, THE AFTERMATH, THE DESCENT, THE INHERITANCE, THE
TOWER, THE ISLAND.

The metroidvania: **THE DESCENT** (`hive`) shows four chambers of one era.
`run.hiveSeen[era]` records which chambers that run has entered. The full
**16 × 4 = 64-cell mosaic** only exists for a run that flies every era's descent.
It is persisted in the Journey save and printed in the hive HUD and the ending.

### Requested inspiration → in-game mode (design map)

This is the audit that proves every requested type has one level in every era.
The commercial name is never printed in a stage, brief or HUD.

| requested | mode | in-game name |
|---|---|---|
| Major Havoc | `breach` | STATION BREACH |
| Cloak & Dagger | `facility` | THE HANDOFF |
| Quantum | `loop` | CAPTURE LOOP |
| Reactor | `containment` | CONTAINMENT |
| Xpilot | `dogfight` | DOGFIGHT |
| Combat | `armor` | ARMOR DUEL |
| Air Sea Battle | `seapatrol` | SEA PATROL |
| Monaco GP | `circuit` | CIRCUIT |
| Spy Hunter | `interceptor` | INTERCEPTOR |
| Gravitar | `gravitywell` | GRAVITY WELL |
| Rally-X (and its S pennant) | `rally` | CHECKPOINT RUN |
| Wizard of Wor | `labyrinth` | THE LABYRINTH |
| Astro Fighter | `orbitwatch` | ORBITAL WATCH |
| Berzerk | `intruder` | THE INTRUDER |
| Frenzy | `aftermath` | THE AFTERMATH |
| Metroid II (vector metroidvania) | `hive` | THE DESCENT |
| Legacy of the Wizard | `vault` | THE INHERITANCE |
| Tower of Druaga | `tower` | THE TOWER |
| Adventure Island | `island` | THE ISLAND |
| Gondomania | `canalrun` | CANAL RUN |
| Ikari Warriors | `crossing` | THE CROSSING |
| T.N.K. III | `tread` | TRACKED COLUMN |
| Time Soldiers | `relief` | THE RELIEF |
| Time Pilot | `clockwind` | CLOCKWIND |
| Time Pilot '84 | `century84` | SECOND CENTURY |
| Xevious | `escort` | ORBITAL ESCORT |
| Alcon / Slap Fight | `dualfront` | DUAL FRONT |
| Pirate Ship Higemaru | `deckbattle` | DECK BATTLE |
| Viper Phase 1 | `rotorwing` | ROTOR WING |

Berzerk/Frenzy's common Swordquest lineage is carried by both `intruder` and
`aftermath`: four elemental chambers (EARTH, FIRE, WATER, AIR), with the AIR
room standing in for the unreleased fourth cartridge. The S pennant is a
secret, not a required checkpoint, so missing it is possible.

### The 0.60 field family — full-canvas by design

All ten use the **whole field**, both axes: `x ∈ [46, W-46]`,
`y ∈ [TOP+26, BOT-26]`. None of them is a rail. Three load-bearing marks (four
for SECOND CENTURY), then the session closes.

| key | in-game name | tape is | mission |
|---|---|---|---|
| canalrun | CANAL RUN | the canal is the yield curve | 3 locks |
| crossing | THE CROSSING | river banks | 3 prisoners |
| tread | TRACKED COLUMN | the treads are the bid | 3 bunkers |
| relief | THE RELIEF | the road a column can hold | 3 dog tags |
| clockwind | CLOCKWIND | the time stream | 3 anchors |
| century84 | SECOND CENTURY | deeper time stream | 4 anchors |
| escort | ORBITAL ESCORT | the orbit is the tape | 3 convoy marks |
| dualfront | DUAL FRONT | air and ground are two markets | 3 targets (Space air, B ground) |
| deckbattle | DECK BATTLE | ship's planks | 3 chests |
| rotorwing | ROTOR WING | rotor over the whole field | 3 radars |

### Motion audit — the user's explicit warning

A level that feels like "half the expected field" is a bug even when it runs.

- **Fixed in 0.60:** ARMOR DUEL now moves in two axes across the whole shelf;
  SEA PATROL is a full-sky plane, not a rail; all ten field modes are full
  canvas; orbit watch, vault, tower, labyrinth, intruder and aftermath already
  used the whole field.
- **Intentional reductions (documented, not accidental):** the lander has
  gravity and edges; Moon Patrol is a horizontal rover (the cabinet is);
  Gyruss is an orbit; Vanguard is a vertical channel; the road modes are
  road-bound; Hive is a four-floor platformer. These are the grammar, not a
  clipping of it.
- **Audit again after every new mode.** Check both bearings against the
  inspiration's own range of motion before calling it done.

## Three instruments — Z / X / C

Three shared weapon systems, available in **every** grammar. They are run-level
state (`run.weapons`), persisted in Journey saves; upgrade cores drop in every
session. Each has four levels with distinct behaviour, not a numeric bump only.

### Z — PULSE LADDER (liquidity)
- SINGLE
- TWIN
- FAN
- FIVE-WAY PIERCE

### X — LANCE (credit)
- BEAM
- TWIN BEAM
- TRIPLE BEAM
- SUSTAINED LANCE (long life, deep pierce)

### C — SEEKER (reflexivity)
- SEEKER
- PAIR
- CLUSTER (splash)
- SWARM

Cores are drawn as a ringed instrument with its own colour; collection prints
the system and level. The HUD prints `Z# X# C#` beside the leg line. B remains
the bomb/drift/cloak key; Z/X/C were free in Play. Splash's plot page makes the
three systems the spine of the fiction.

## Secrets, rare enemies, and the S pennant

- **64 secret sigils** per run, `run.secrets`, persisted with the Journey.
- **The cow in the clouds** (`makeSecretGlyph`): one deterministic, faint
  cloud-and-cow drawing per session, drawn at 10–15% alpha, never labelled in
  play, touched in the grammar's own movement. Like the hidden cow in 1943:
  findable, not signposted.
- **Rare counterparty:** ~2.2% of mode hazards turn gold, double HP and are
  worth a sigil plus 500 points. Rare is rare.
- **The triangular S pennant** on CHECKPOINT RUN: an optional wire-hung
  pennant above the road, worth 800 points and a sigil; easy to drive past.
- The ending selects one of four epilogues from the sigil percentage
  (0–19, 20–44, 45–74, 75–100), with the reached clients speaking in their own
  names. The 64-cell mosaic is printed alongside; it is a separate measure.

## The plot, backwards from the systems

1. The ledger is older than the exchanges. Its first page names three
   instruments — liquidity, credit, reflexivity — and warns that each is a claim
   on somebody else's confidence.
2. Every era rediscovers the three under local names; the weapon ladder is the
   same claim being tranched further (single → twin → fan → five-way; beam →
   twin → triple → sustained; seeker → pair → cluster → swarm).
3. The six recurring entities are issuer, underwriter, auditor, courier,
   counterparty and crowd. Each grammar foregrounds one. The rare gold enemy is
   the position that was never in the deck.
4. The client mandates are the reason the pilot flies: the score is the pilot's,
   the outcome is the client's. This was already the 0.57–0.59 spine.
5. The hive is the ledger's cross-section: sixteen eras are sixteen chambers;
   only a run that flies all of them sees the whole organism.
6. The cow is the unlisted asset. The final lesson is not "beat the market" but
   "read the whole ledger"; the four epilogues measure how much of it the run
   actually read.

**Grand win condition:** clear all 592 sessions, save every client mandate,
paint the 64-cell mosaic, and find as many of the 64 sigils as the run allows.
The victory screen names the tier reached and gives the cast its epilogue. A
completed voyage is not automatically a read one.

## Files touched / to touch

- `live/js/data/campaign.js` — 37 modes, 37 sessions/era, 592 deck.
- `live/js/systems/budget.js` — par/cadence for the 10 new modes; 592 budgets.
- `live/js/scenes/play.js` — field family, full-canvas movement, Z/X/C,
  secrets, rare enemies, pennant, motion fixes.
- `live/js/core/run.js`, `live/js/core/state.js` — weapons, secrets and the
  mosaic survive Journey save/load.
- `live/js/systems/tapekernel.js`, `live/js/vendor/tape.wasm` — WASM tape
  kernel with JS fallback; `tools/kerneltest.mjs` proves parity.
- `live/js/scenes/splash.js` — three grammar pages, the long-game page,
  influence-only citations, 592/37 copy.
- `live/js/scenes/ending.js` — 592 report, secret percentage, four epilogues.
- `tools/modetest.mjs` — 37 modes.
- Counts: title, status, wintest, README, ROADMAP, HANDOFF, ITCH_PAGE,
  TEST_RECEIPT, release notes.

## Verification checklist — complete for 0.60

1. [x] `node --check` every touched JS.
2. [x] `campaigntest`, `budgettest`, `kerneltest` — deck 592, budgets 288/0,
   parity 2.22e-16.
3. [x] `modetest` — 37 isolated pages, `ERRORS: none`.
4. [x] `wintest` — 592 clear count, the ending epilogue, initials board.
5. [x] Full battery **17/17**; archives, promo deck (52 images / 4 videos) and
   the 0.60 portable EXE cut; `ship.mjs` **6/6 green**; status **100%, 0 open**.
6. [ ] Human checks remain: audio by ear, physical phone, low-end hardware.
   **0.61 closes the rider gap:** the probe now covers all thirty-seven
   grammars plus the warp (`docs/COVERAGE_0.61.md`), with a registry guard so
   a new grammar cannot escape it.

**Artifacts:** `EconLander-v0_60-itch.zip`, `EconLander-v0_60.zip`,
`EconLander-v0_60_ARCHIVE_FULL.zip`, `EconLander-v0_60-win-unpacked.zip`,
`dist-desktop/EconLander-v0_60-win-portable.exe`. Hashes and sizes:
`docs/TEST_RECEIPT.md`, `RELEASE_v0.60.md`.
