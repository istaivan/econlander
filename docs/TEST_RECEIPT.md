# Test receipt — v0.72

**Cut:** 0.72, the constraint cut · **Date:** 7 December 2026 (PT)
**Deck:** 21 eras × 57 grammars = **1,197 sessions** · **72 Karma questions**

## v0.72 evidence (authoritative for this build)

- **Chart constraints.** `constrainttest` **19/19 PASS**: eight direct chart
  surfaces (scramble, sectionz, vanguard, zaxxon, breach, seapatrol, canalrun,
  lander), seven two-sided barriers (dogfight, armor, gravitywell, orbitwatch,
  containment, loop, facility), the ninth-life cap, the retired-ladder HUD,
  `lifeCapReached` survival through `makeJourney`, and a Moon crater footprint.
  Log: `_out/v072-constrainttest.log`.
- **Wheel lens.** `zoomtest` **14/14 PASS**: one wheel notch moves the same
  screen coordinate on 13 chart-surface families (lander, breach, seapatrol,
  facility, loop, containment, island, circuit road, dogfight, armor,
  gravitywell, orbitwatch, moonpatrol) and the lens zooms out and back in.
  Log: `_out/v072-zoomtest.log`.
- **Flight school.** `_smoke/tutorial-check.mjs`: four steps, **2 shots fired**,
  **3 lives retained**, zero page errors. The lander now forwards Space to
  `fire()`; the tutorial model resets a crashed student without charging a ship.
- **Regression suites.** `playtest`, `flowtest`, `wintest`, `uxtest` and
  `moontest` all exit **0** with zero page errors after the final code edit
  (`_out/v072-*.log`). `uxtest` still measures the chart lens and coin rain.
- **Full battery.** `node tools/battery.mjs > _out/battery-v0.72-ship2.log` →
  **42/42**, `BATTERY DONE 42 ok / 0 not`. See the battery table below.

| Artifact | Bytes | MiB |
|---|---:|---:|
| `EconLander-v0_72-win-portable.exe` | 558,042,103 | 532.2 |
| `EconLander-v0_72-itch.zip` | 301,702,458 | 287.7 |
| `EconLander-v0_72.zip` | 2,469,067,545 | 2354.7 |
| `EconLander-v0_72_ARCHIVE_FULL.zip` | 2,755,403,495 | 2627.8 |
| `EconLander-v0_72-win-unpacked.zip` | 627,193,240 | 598.1 |

## v0.72 limits

- Ledger concepts were not doubled to 374; 187 sourced entries remain.
- The four UI asks (Ledger spacing, 16 px floor, advisor marquee, eight warp
  styles) and stage secondary inspirations are v0.73 backlog.
- No `.git`; no upload or deployment. Audio is probed, not heard by a human.

# Test receipt — v0.71

**Cut:** 0.71, the presentation/readability cut + the real music cabinet ·
**Date:** 7 December 2026 (PT)
**Deck:** 21 eras × 57 grammars = **1,197 sessions** · **84 real MIDI scores**

## v0.71 evidence (authoritative for this build)

- **Presentation.** The splash deck opens with start, first-leg, command and
  troubleshooting pages; `H` opens the same reference from flight, pause and
  splash. `uxtest` passes **35 checks**, including the new `N` shuffle probe
  (`midi-monteverdi → midi-tchaikovsky-jan`, different track).
- **Warp cards.** `warptest` **15/15**: three portals, selected card, bonus
  paid only on choice, and the arrival rebuilds Play on the destination.
- **Play/flow/win.** `playtest`, `flowtest` and `wintest` all exit **0** with
  zero page errors. `modetest` boots **57/57** grammars with zero page errors.
- **Music cabinet.** The 150 `house070-*` generated studies are deleted.
  `midi --check` is **84/84 rows parse and are era-tied**; `midimatch` checks
  every ID, credit, market tie and the curated pairs (Baroque London/Paris,
  Vienna 1873, Chicago 1893, Moscow 1998, Mexico 1994, Houston 2001), with no
  Chopin-in-2008 or 1917-rag-in-1869 regression.
- **Descending enemies.** The `DESCENDING_MODES` wave is live in Gravity Well,
  Breach, Capture Loop, Dogfight, Netrek, Scramble, Section Z, Zaxxon,
  Viewpoint and the field family; the `modetest` pass covers each grammar.
- **Readability.** Splash, Help, Library and Ending use `ReadingPanel` with a
  vertical bar and conditional horizontal bar; the global `textStyle` scale is
  applied. Screenshots: `_smoke/v071-final-splash.png`,
  `_smoke/v071-final-help-play.png`, `_smoke/v071-final-help-pause.png`,
  `_smoke/v071-fix-warp.png`, `_smoke/v071-fix-play.png`,
  `_smoke/v071-ui-library2.png`, `_smoke/v071-ui-ending2.png`.
- **Final layout repairs.** The 42-page splash deck was captured at 1920×1080
  and reviewed page by page. The title's voyage strip now prints all 21 dates
  on two staggered rows (BC years as `699BC`, not `-000`) and reads
  *21 ERAS · 1197 SESSIONS*. Splash prose measures its manual breaks at
  `readablePx()` so Phaser no longer wraps it twice; the Ledger, Contents,
  Salon, Fly, Lives and How-This-Was-Made pages measure every row instead of
  using fixed offsets. `uxtest` was rerun after these edits: **35 PASS, no page
  errors**. Evidence: `_smoke/v071-fix4-title.png`, `_smoke/pages-v071/`.
- **Full battery.** `node tools/battery.mjs _out/battery-v0.71-run` → **40/40**,
  exit 0, `BATTERY DONE 40 ok / 0 not` (riders 563.2 s, playtest 13.8 s,
  flowtest 25.4 s, wintest 18.0 s, uxtest 22.7 s, modetest 306.8 s,
  beacon 166.7 s, perftest 38.8 s). Log: `_out/battery-v0.71-run.log`.
- **Artifacts.** `npm run dist` PASS; `node tools/package.mjs` PASS, four
  PKZIPs with forward slashes and `PK\x03\x04` magic; `deskcheck` nine PASS
  (asar VERSION 0.71, 132 Opus twins, boot Title, Opus resolver); promo
  **109 images / 4 videos**, `promocheck` OK.

| Artifact | Bytes | MiB |
|---|---:|---:|
| `EconLander-v0_71-win-portable.exe` | 558,034,690 | 532.2 |
| `EconLander-v0_71-itch.zip` | 301,689,314 | 287.7 |
| `EconLander-v0_71.zip` | 2,380,428,507 | 2,270.2 |
| `EconLander-v0_71_ARCHIVE_FULL.zip` | 2,646,298,993 | 2,523.7 |
| `EconLander-v0_71-win-unpacked.zip` | 627,181,078 | 598.1 |

> Note: the battery above was run before the final layout repairs; `uxtest`,
> `deskcheck`, `package`, promo and `ship` were rerun after them. The repairs
> touch splash/title rendering only and do not alter gameplay, economy or data.

## v0.70 evidence (previous build)

- **Deck and contracts.** `eraaudit --full` **21/21 eras, 0 gaps, 2 named
  seams**; `levelcontract` **119/119** with 1,024 plan signatures per era;
  `streetvariety` **60/60**; `cube` PASS; `special` **45 PASS**.
- **Money.** **180 plates** across **21 markets**, 12–15 designs per market.
  The twelve v0.70 house engravings are lossless RGBA WebP; `moneytest` decodes
  every plate, checks transparency, disc geometry, per-market counts and
  shuffled diversity.
- **Music and tape.** `midi` **200/200** rows parse; 150 original CC0 house
  studies plus the 50 sourced sequences. `longtape` **17/17**, including the
  visible 1929–32 crash and 2016 endpoint **0.798**.
- **Ledger, portals, moon.** `ledger` 187 entries / 1,496 links; `portal`
  **20 PASS**; `moontest` PASS after deriving the crater threshold from
  `maxHull`.
- **Crouch.** `crouchtest` **7/7**, after waiting through the spawn fall to
  the grounded stance; the low muzzle is at `dy = 10`.
- **Holographic Bitcoin.** `holotest` **12/12** in Bitcoin 2026 and Amsterdam
  1602: the CC0 photographed disc, additive blend, three cropped sheen strips,
  full light at the disc, zero at 1,000 px, one shared light between rain and
  field, ordinary rain still present, zero page errors.
- **Moon rover contact.** The drawing is lifted by
  `MOON_ROVER_GROUND_CLEARANCE` (20 px at scale 1; 23 px at the drawn 1.15),
  so the tyres sit on the contour rather than below it.
- **Full battery.** `node tools/battery.mjs _out/battery-v0.70-final2` →
  **39/39**, exit **0**, `BATTERY DONE 39 ok / 0 not`.

| # | Gate | Result | Time |
|---|---|---|---:|
| 1 | syntax | PASS | 0.1 s |
| 2 | campaign | PASS, 1,197 sessions | 0.2 s |
| 3 | budget | PASS | 0.3 s |
| 4 | kernel | PASS | 0.1 s |
| 5 | cards | PASS | 0.5 s |
| 6 | karma | PASS | 0.1 s |
| 7 | street variety | PASS, 60/60 | 0.1 s |
| 8 | riders | PASS, **58 planes / 0 page errors** | 565.0 s |
| 9 | playtest | PASS | 14.1 s |
| 10 | flowtest | PASS | 26.4 s |
| 11 | wintest | PASS | 18.1 s |
| 12 | uxtest | PASS | 22.2 s |
| 13 | **holotest** | PASS, **12 checks / 2 eras** | 6.1 s |
| 14 | moneytest | PASS, **180 plates / 21 markets** | 3.0 s |
| 15 | perftest | PASS, **37.1 fps** at 4× (splash 56.5) | 39.6 s |
| 16 | modetest | PASS, **57/57 grammars**, no page errors | 329.9 s |
| 17 | laddertest | PASS | 10.9 s |
| 18 | objectivetest | PASS | 76.2 s |
| 19 | gfxaudit | PASS | 0.1 s |
| 20 | moontest | PASS | 13.5 s |
| 21 | anomalytest | PASS | 7.0 s |
| 22 | landtest | PASS | 6.8 s |
| 23 | warptest | PASS | 9.7 s |
| 24 | commerce | PASS | 9.6 s |
| 25 | beacon | PASS | 188.4 s |
| 26 | polybudget | PASS, **314 MB / 405 files** | 0.4 s |
| 27 | cube | PASS, 144/72/32/8 | 0.1 s |
| 28 | levelcontract | PASS, **119/119** | 0.1 s |
| 29 | midi | PASS, **200/200** | 0.3 s |
| 30 | eraplay | PASS | 19.1 s |
| 31 | longtape | PASS, **17/17** | 5.3 s |
| 32 | special | PASS, **45** | 0.1 s |
| 33 | ledger | PASS | 0.2 s |
| 34 | portal | PASS, **20** | 0.2 s |
| 35 | crouch | PASS, **7/7** | 7.5 s |
| 36 | malbolge | PASS, 31,743 lines | 0.1 s |
| 37 | linecount | PASS | 5.6 s |
| 38 | endseal | PASS | 6.3 s |
| 39 | status | PASS | 3.7 s |

## v0.70 artifacts

| Artifact | Bytes | Readable |
|---|---:|---:|
| `EconLander-v0_70-itch.zip` | 301,647,883 | **287.7 MiB** |
| `EconLander-v0_70.zip` | 2,270,257,012 | **2.11 GiB** |
| `EconLander-v0_70_ARCHIVE_FULL.zip` | 2,495,228,980 | **2.32 GiB** |
| `EconLander-v0_70-win-unpacked.zip` | 627,102,263 | **598.1 MiB** |
| `dist-desktop/EconLander-v0_70-win-portable.exe` | 557,978,168 | **532.1 MiB** |

The itch archive is cut **first**, then the full archive, the archive-plus and
the depot. All four start `PK\x03\x04`; the packager verifies the central
directory and the full archive's >2 GiB header without buffering it.

## v0.70 other gates

| Gate | Command | Result |
|---|---|---|
| Desktop build | `npm run dist` | **PASS**, v0.70 portable EXE **532.1 MiB** |
| Deskcheck | `node tools/deskcheck.mjs` | **PASS**, asar `0.70`, 132 Opus twins, packaged window booted to `Title`, Opus resolver, title music |
| Promo | `node tools/promocheck.mjs` | **PASS**, 20 releases, v0.70 **103 images / 4 videos**, unique bytes |
| Takes | `node tools/taketest.mjs` | **23/23**, short and 180 s long take, zero page errors |
| Linecount | `node tools/linecount.mjs` | **323 files / 199,400 lines / 10,534,637 B** authored |
| Polybudget | `node tools/polybudget.mjs` | **314.0 MB / 405 files**, 11.9× logical/stored, 0 embedded MIDI URIs |
| Ship | `node tools/ship.mjs --no-package` | **PASS**, `SHIP DONE green`, **6/6** |

## v0.69 wayfinding evidence (historical)

The previous cut's receipt is retained below for the record. It shipped the
objective table, ring/tether cue and 385-check beacon gate on the 912-session
deck.

## v0.69 wayfinding evidence (authoritative for this build)

- **One objective table.** `objectiveTargets()` returns the live, unclaimed
  objective points for **38 grammars** from the same arrays the HUD counters
  read: pads, locks, cases, field marks, seals, relics, vaults, organs,
  heirlooms, laurels, landings, clearings, keys, charges, bags, dots,
  treasures, the warden, the tank, the bunkers and containment's core.
- **One cue.** The nearest target pulses; a dim dotted tether runs from the
  ship to it beyond 150 px; the HUD appends `NEXT <LABEL> <N>PX`. It runs on
  the existing 20 Hz HUD tick and uses one Graphics object.
- **`beacontest`:** **385 checks, `BEACON PASS`** over 38 grammars. It asserts
  the documented target count (allowing at most one objective collected on the
  spawn frame), the HUD label and distance, the close ring without a tether,
  the long-range ring with a tether, the one-line width, and zero page errors.
- **Blind-pilot proof:** a keyboard-only pilot that can see nothing but the cue
  closed **110 → 10 px** in Aftermath and took **2 of 4** objectives in
  Intruder, **3 of 4** in Vault, **1 of 4** in Netrek and **1 of 3** in Hive,
  each within 3.2 s.
- **Battery:** `node tools/battery.mjs _out/battery-v0.69` → **25/25**, exit 0,
  `BATTERY DONE 25 ok / 0 not`. `beacon` is step 24 and took **168.6 s**.

| # | Gate | Result | Time |
|---|---|---|---:|
| 1 | syntax | PASS | 0.0 s |
| 2 | campaign | PASS, 912 sessions | 0.1 s |
| 3 | budget | PASS, 288/288 | 0.1 s |
| 4 | kernel | PASS | 0.1 s |
| 5 | cards | PASS, 129/129 | 0.2 s |
| 6 | karma | PASS, 33/33 | 0.1 s |
| 7 | street variety | PASS, 34/34 | 0.1 s |
| 8 | riders | PASS, **58 planes / 0 page errors** | 570.9 s |
| 9 | playtest | PASS | 14.0 s |
| 10 | flowtest | PASS | 25.7 s |
| 11 | wintest | PASS, 912-session ending | 18.0 s |
| 12 | uxtest | PASS, rain alpha **0.241–0.416** | 22.3 s |
| 13 | moneytest | PASS, 168 plates / 213 designs / 11 face sets | 3.6 s |
| 14 | perftest | PASS, **34.6 / 47.7 fps** at 4× (min 34.6) | 40.3 s |
| 15 | modetest | PASS, **57/57** | 312.2 s |
| 16 | laddertest | PASS, 8/8 | 9.7 s |
| 17 | objectivetest | PASS, 200 checks on 57 grammars | 68.5 s |
| 18 | gfxaudit | PASS | 0.1 s |
| 19 | moontest | PASS | 12.0 s |
| 20 | anomalytest | PASS | 5.7 s |
| 21 | landtest | PASS | 5.6 s |
| 22 | warptest | PASS | 7.9 s |
| 23 | commerce | PASS | 7.4 s |
| 24 | **beacon** | PASS, **385 checks / 38 grammars** | 168.6 s |
| 25 | status | PASS | 2.2 s |

## v0.69 other gates

| Gate | Command | Result |
|---|---|---|
| Desktop build | `npm run dist` | **PASS**, `EconLander-v0_69-win-portable.exe` **532.2 MiB** (558,037,412 B) |
| Promo | `node tools/promocheck.mjs --deep` | **PASS**, 19 releases, v0.69 **93 images / 4 videos**, pixels probed, unique bytes |
| Takes | `node tools/taketest.mjs` | **23 passed / 0 failed**; short **5,782 frames / 96.37 s**, long **15,486 / 258.08 s**, zero page errors, seed 501622107 |
| Packager | `node tools/package.mjs` | **PASS**, four PKZIP archives cut; bytes recorded in `docs/shipping-status.json` |
| Ship | `node tools/ship.mjs --no-package` | **6/6**, `SHIP DONE green`; ZIP magic/integrity, EXE, deskcheck, promo, status |
| Deskcheck | `node tools/deskcheck.mjs` | **PASS**, asar `0.69`, **132** Opus twins unpacked, packaged window booted to `Title`, audio resolver chose `.opus`, title music active |

## v0.69 artifacts

| Artifact | Bytes | Readable |
|---|---:|---:|
| `dist-desktop/EconLander-v0_69-win-portable.exe` | 558,037,412 | 532.2 MiB |
| `EconLander-v0_69-itch.zip` | 301,702,320 | 287.7 MiB |
| `EconLander-v0_69.zip` | 2,165,638,925 | 2.02 GiB |
| `EconLander-v0_69_ARCHIVE_FULL.zip` | 2,386,354,522 | 2.22 GiB |
| `EconLander-v0_69-win-unpacked.zip` | 627,206,862 | 598.2 MiB |
| `dist-desktop/win-unpacked/` | 868,009,263 | 827.8 MiB |

All four archives start `PK\x03\x04` and pass `zipfile.testzip`. The
ARCHIVE_FULL is over 2 GiB, so the packager reads a four-byte header from disk
rather than buffering the file.

## v0.68 money evidence (previous cut)

- **Catalog:** 15 depicted markets, **213 designs** (12–15 per market), **168**
  public-domain/CC0 Commons plates and 45 engraved reserves. The per-row source
  and licence table is `docs/COINAGE.md`.
- **`moneytest`:** decodes all 168 plates plus all 11 face sets in Chrome;
  every corner is transparent (alpha ≤ 4), every centre is opaque, every coin
  is a disc (80–128 px content, aspect ≤ 1.45), paired faces are 112 px, every
  market has at least ten designs, and two independent scene bags differ.
- **`uxtest`:** 20 in-flight rain pieces, alpha **0.244–0.420**, tone
  `0x9fb0b8`; no page errors.
- **Runtime probe:** New York 1929 drew **14 unique** field designs (7 notes, 7
  coins) with a live `face_newyork1929_a/b` pair; Paris 1720 drew 12 unique
  (6/6); Moscow 1998 drew 12 unique (6/6). The rain drew 20 pieces with 13–15
  unique designs.
- **Offset:** paired faces are normalised to the same 112 px diameter and
  centred; the texture swap happens at the edge-on frame. The old split
  obverse/reverse rectangles fail `moneytest` if they ever return.

**Battery:** `node tools/battery.mjs _out/battery-v0.68` → **24/24**, exit 0.
**Result:** `BATTERY DONE 24 ok / 0 not`. The v0.67 section below is the
previous cut's receipt and is retained as history.

| # | Gate | Result | Time |
|---|---|---|---:|
| 1 | syntax | PASS | 0.0 s |
| 2 | campaign | PASS, 912 sessions | 0.1 s |
| 3 | budget | PASS, 288/288 | 0.1 s |
| 4 | kernel | PASS | 0.1 s |
| 5 | cards | PASS, 129/129 | 0.2 s |
| 6 | karma | PASS, 33/33 | 0.1 s |
| 7 | street variety | PASS, 34/34 | 0.1 s |
| 8 | riders | PASS, 58 planes / 0 page errors | 569.9 s |
| 9 | playtest | PASS | 14.0 s |
| 10 | flowtest | PASS | 25.8 s |
| 11 | wintest | PASS, 912-session ending | 18.1 s |
| 12 | uxtest | PASS, rain alpha 0.244–0.420 | 22.1 s |
| 13 | moneytest | PASS, 168 plates / 213 designs / 11 face sets | 2.9 s |
| 14 | perftest | PASS, **45.7 / 39.7 fps** at 4× | 39.3 s |
| 15 | modetest | PASS, **57/57** | 314.9 s |
| 16 | laddertest | PASS, 8/8 | 10.5 s |
| 17 | objectivetest | PASS, 200 checks on 57 grammars | 71.6 s |
| 18 | gfxaudit | PASS | 0.1 s |
| 19 | moontest | PASS | 12.0 s |
| 20 | anomalytest | PASS | 6.4 s |
| 21 | landtest | PASS | 6.4 s |
| 22 | warptest | PASS | 8.1 s |
| 23 | commerce | PASS | 8.2 s |
| 24 | status | PASS | 2.8 s |

## v0.68 other gates

| Gate | Command | Result |
|---|---|---|
| Desktop build | `npm run dist` | **PASS**, `EconLander-v0_68-win-portable.exe` 532.2 MiB |
| Deskcheck | `node tools/deskcheck.mjs` | **PASS**, asar `0.68`, 132 Opus twins, Title boot, Opus resolver, title music |
| Promo | `node tools/promocheck.mjs --deep` | **PASS**, 18 releases, v0.68 **93 images / 4 videos**, pixels probed, unique bytes |
| Takes | `node tools/taketest.mjs` | **23 passed / 0 failed**; short **5,007 frames / 83.43 s**, long **16,058 / 267.62 s**, zero page errors |
| Packager | `node tools/package.mjs` | **PASS**, four PKZIP archives cut, >2 GiB header check verified |
| Ship | `node tools/ship.mjs --no-package` | **6/6**, `SHIP DONE green`; ZIP magic/integrity, EXE, deskcheck, promo, status |

## v0.68 artifacts

| Artifact | Bytes | Readable |
|---|---:|---:|
| `EconLander-v0_68-win-portable.exe` | 558,037,673 | **532.2 MiB** |
| `EconLander-v0_68-itch.zip` | 301,700,244 | **287.7 MiB** |
| `EconLander-v0_68.zip` | 1,986,924,292 | **1.85 GiB** |
| `EconLander-v0_68_ARCHIVE_FULL.zip` | 2,207,242,082 | **2.06 GiB** |
| `EconLander-v0_68-win-unpacked.zip` | 627,204,758 | **598.1 MiB** |
| `dist-desktop/win-unpacked/` tree | 868,002,095 | **827.8 MiB** |

All four ZIPs start `PK\x03\x04` and pass Python `zipfile.testzip()`
(`integrity=0`). `ARCHIVE_FULL` is over 2 GiB and is the reason the packager
now reads only the four-byte header instead of `readFileSync`-ing the whole
archive.

## v0.65 release evidence (historical)

- **Thirteen new grammars.** KID ICARUS / THE ASCENT, ARKANOID / THE
  COLLATERAL WALL, ASSAULT / THE ARMOURED CLAIM, ASSAULT PLUS / THE ARMOURED
  CLAIM · PLUS, RUSH'N ATTACK / THE BEACHHEAD, NETREK / THE CLEARING FLEET,
  BLACK TIGER / THE BLACK HOARD, GAUNTLET / THE FOUR-WAY SPLIT, GAUNTLET II /
  THE SECOND LIEN, GYROMITE / THE TWO-COLUMN LIFT, VS. GUMSHOE / THE LIGHT-GUN
  COLLECTION, K.C. MUNCHKIN / THE LIQUIDITY MAZE and VENTURE / THE DUNGEON
  CLAIM. Each has a name, objective with live counters, bespoke control line,
  rider plane, splash card, dated financial event and a plot rationalization.
  The older 44 grammars were audited for the same visible contract, so all 57
  now carry it.
- **Jump is a real verb.** Every gravity platformer has an edge-triggered jump
  on **↑/W and Space** via `takeJumpPress()`. Space also fires. Held keys cannot
  become a pogo stick. Gyromite raises its red/blue pension columns by hand on
  **Z/X**; there is no R.O.B. proxy.
- **Between-leg Karma.** The opener stays at 8 INTAKE questions. **28** new
  between-session questions bring the pool to **36**; after a cleared leg the
  hangar asks **0–3**, with a deterministic 50% chance of none. Answers seed a
  school at +0.5, and `karmaMidDone` / `karmaAsked` travel with the Journey.
- **Lore and consequences.** The Ledger grows from 114 to **144** entries, the
  card deck from 46 to **64**, the dated event set to **78**, and four new
  events (THE JUST PRICE, THE CHARITY SERMON, THE SOCIAL QUESTION, THE MORAL
  LIMITS) act on the leg. The new wing covers philosophy of economics and
  adjacent disciplines: fact/value, Knightian uncertainty, justice, liberty,
  exploitation, commodification, care, ecological limits, discounting,
  performativity, the gift, moral economy, prospect theory, constitutional
  political economy, cliometrics, complexity and neuroeconomics.
- **Portraiture.** `systems/portraits.js` draws generic **24×30** Famicom-era
  plates with brow, sclera/pupil, nose, mouth, jaw, hairline, ears, spectacles,
  beard, collar and period headwear. Human and non-human bust families (bull,
  bear, whale, owl, serpent, crab, ghost, llama) use the same raster grammar.
  No likeness is measured or implied.
- **The city.** 32 street plans per era (512 compositions), three parallax
  tiers on the chart's 96-step clock, a rebuilt Chicago waterfront and hidden
  period lookouts whose incidence follows karma, buffs, score and pickups.
- **Promo invariant.** Every release folder now carries the required
  `EconLander_Title - ItchSize 630 x 500.jpg` cover, fit from that release's own
  title screen and padded on black. `tools/promo.mjs` writes it and
  `tools/promocheck.mjs --deep` fails any folder without it.

## Battery

`node tools/battery.mjs _out/battery-v0_67` → **23/23**, exit 0.

| # | Gate | Result | Time |
|---|---|---|---:|
| 1 | syntax | PASS | 0.0 s |
| 2 | campaign | PASS, 912 sessions | 0.1 s |
| 3 | budget | PASS, 288/288 | 0.1 s |
| 4 | kernel | PASS | 0.1 s |
| 5 | cards | PASS, 129/129 | 0.2 s |
| 6 | karma | PASS, 33/33 | 0.1 s |
| 7 | street variety | PASS, 34/34 | 0.1 s |
| 8 | riders | PASS, **58 planes / 0 page errors** | 566.5 s |
| 9 | playtest | PASS | 13.9 s |
| 10 | flowtest | PASS | 25.7 s |
| 11 | wintest | PASS, 912-session ending | 18.0 s |
| 12 | uxtest | PASS, including ESC isolation | 22.1 s |
| 13 | perftest | PASS, **46.5 / 44.5 fps** at 4× | 39.2 s |
| 14 | modetest | PASS, **57/57** | 308.3 s |
| 15 | laddertest | PASS, 8/8 | 9.2 s |
| 16 | objectivetest | PASS, **200 checks** on 57 grammars | 71.5 s |
| 17 | gfxaudit | PASS, 18 kinds / 17 explicit / 1 documented fallback | 0.1 s |
| 18 | moontest | PASS, crater/rock/sky/cabinet/close | 12.5 s |
| 19 | anomalytest | PASS, 10 grammars + effects + local close | 6.1 s |
| 20 | landtest | PASS, ballast + go-around | 5.6 s |
| 21 | warptest | PASS | 8.4 s |
| 22 | commerce | PASS | 7.9 s |
| 23 | status | PASS | 3.3 s |

## Other gates

| Gate | Command | Result |
|---|---|---|
| Campaign deck | `node tools/campaigntest.mjs` | **912 PASS**, 16 eras × 57 |
| Promo | `node tools/promocheck.mjs --deep` | **PASS**, 17 releases, unique bytes, probed pixels; v0.67 has 93 images / 4 MP4s |
| Takes | `node tools/taketest.mjs` | **23 passed / 0 failed**; short **5,838 frames / 99.55 s**; long **15,862 / 294.14 s** |
| Deep promo cover | every `promo/v*/… 630 x 500.jpg` | **630×500**, no missing folder |
| Battery summary | `_out/battery-v0_67/run.log` | **BATTERY DONE 23 ok / 0 not** |
| Ship | `node tools/ship.mjs --no-package` | **6/6**, `SHIP DONE green`; four ZIPs `integrity=0`; EXE 530.3 MB |
| Deskcheck | `node tools/deskcheck.mjs` | **PASS**, `VERSION 0.67`, 132 Opus twins, Title, title music |

## Karma evidence

- `karmatest` proves the intake seed, the unfiltered draft, the same ×1.2 /
  opposing ×0.82 weapon table, the counter-thesis pamphlet and the persisted
  mid-run counters.
- The live browser shot `_smoke/karma-leg.png` shows the HUD school, conviction
  and dividend; `_smoke/doctrine-page.png` shows the four-school manual page.
- `karmatest` also validates the 36-question pool and the 0–3 draw bounds.

## Portraiture evidence

- `promo/v0.65/EconLander_Misc42_SalonPortraits - Steam 1920 x 1080.jpg` is
  captured from this build and shows legible 8-bit advisor busts.
- The portraits are deliberately archetypes. A face is assembled from a seed;
  it is not a traced or measured likeness of a real person.

## v0.67 takes

- Short: **5,838 frames / 99.55 s**, 0 page errors, 78 telemetry samples, one
  touchdown, one warp, max progress **0.998**, max score **20,443**.
- Long: **15,862 frames / 294.14 s**, 0 page errors, 311 telemetry samples,
  **six** sessions cleared, **six** warps, **six** drafts, one pause, max
  progress **1.0**, max score **53,195**, both 1280×720 and 960×720 MP4s.
- `RECORDER_STATE.json` and `RECORDER_STATE_GameplayShort.json` are in
  `promo/v0.67/`; `taketest` passes all 23 checks.

## v0.67 performance

`perftest` measured the Lander projection at **46.5 fps** and the Vanguard
projection at **44.5 fps**, five 2.4 s samples each at **4× CPU** and
1280×720. The floor is 24 fps. No page errors were recorded. These are
projection legs under throttle, not a claim about every physical low-end
machine.

## v0.67 cut (current release)

The v0.67 tree carries the Moon Patrol, lander, stage-close and Escape fixes.
It was re-run on **6 December 2026**:

| Gate | Result |
|---|---|
| `battery` | **23/23**, exit 0 |
| `cards` | **129/129** assertions; **67 cards** |
| `streetvariety` | **34/34**; 128 plans, 57 unique per era, A/B distinct |
| `riders` | **58 planes / 0 page errors** |
| `modetest` | **57/57** grammars, no page errors |
| `objectivetest` | **200 checks** on 57 grammars |
| `playtest`, `flowtest`, `wintest`, `uxtest` | all exit 0 |
| `laddertest`, `gfxaudit`, `moontest`, `landtest`, `warptest`, `commerce` | all exit 0 |
| `anomalytest` | ten-grammar trophy coverage, cross-mode drops, effects, Paris plaque, lock expiry |
| `perftest` | **46.5 / 44.5 fps** at 4×, floor 24 |
| `promocheck --deep` | **PASS**, 17 releases; v0.67 **93 images / 4 MP4s**, unique bytes, pixels probed |
| `taketest` | **23/23**; short 5,838 frames, long 15,862 frames |
| `deskcheck` | **PASS**, packaged `0.67`, 132 Opus twins, Title, title music |
| `ship --no-package` | **6/6 green**; ZIP magic/integrity, EXE, promo, status |

### Focused v0.67 evidence

- **Moon Patrol:** `moontest` drove a rover into a bowl and took a life
  (2→1, hull 100→50, banner `CRATER`); a landed boulder dealt hull 100→84 and
  was consumed; a C-seeker UFO kill paid **+1800 PTS / +8 XDR** with the banner
  `SKY CLAIM · TERTIARY HIT`; the cabinet returned **14 unique** instruments;
  the stage plaque read `MISSION 538 COMPLETE` / `TRANQUILITATIS`.
- **Stage close:** a Space press during the plaque was ignored, Draft remained
  active, and a later press advanced it. `anomalytest` read `ÉTAPE 3 TERMINÉE` /
  `LA BOURSE FERME · RUE VIVIENNE`, confirmed the plaque angle varied, and
  proved the input lock expired.
- **Escape:** `uxtest` opened Splash, installed later window and document
  listeners, pressed Escape, saw **0** hits, and confirmed Title was active.
- **Visual:** the crater bowl, Tokyo/Moon/Paris plaques and stage-clear band were
  inspected on the live build; the final crater pass was checked for page errors
  and collision. `perftest` was run before the final crater drawing revision and
  was not re-profiled after that visual-only change.

## v0.66 cut (historical)

The v0.65 table above is the previous cut. The v0.66 tree carries the three
defect fixes and the escort/gallery/backdrop pass. It was re-run on
**6 December 2026**:

| Gate | Result |
|---|---|
| `battery` | **22/22**, exit 0 |
| `cards` | **129/129** assertions; **67 cards** |
| `streetvariety` | **34/34**; 128 plans, 57 unique per era, A/B distinct |
| `riders` | **58 planes / 0 page errors** |
| `modetest` | **57/57** grammars, no page errors |
| `objectivetest` | **200 checks** on 57 grammars |
| `playtest`, `flowtest`, `wintest`, `uxtest` | all exit 0 |
| `laddertest`, `gfxaudit`, `moontest`, `landtest`, `warptest`, `commerce` | all exit 0 |
| `perftest` after the gallery throttle | **60.5 / 60.5 fps** at 4×, splash reference 60.5 |

The first post-cut perf run measured **47.3 / 47.7 fps** because the new box
seats repainted at 60 Hz. `VenueStrip` now repaints its vector cells at 20 Hz,
keeping the gestures and quips while returning the frame budget. The re-run
above is the final number; it is measured, not asserted.

### Focused live probes

- `_smoke/critic3.mjs` and `_smoke/galleryprobe.mjs`: **0 page errors**.
- **Vanguard:** 13–14 enemies, all below `TOP`, average **+27.5 px** descent
  over 2.2 s; the formation is not a static spawn.
- **Arkanoid:** ball radius **9** with a 12-point trail, launch ±135 / −455;
  one instrument shot took the wall from **45 to 44** bricks, and a served ball
  moved 236→278 px while clearing seven bricks in half a second.
- **Road:** Down brakes to **0.0018** progress/s; Up builds to **0.0608** after
  2.2 s (ceiling 0.075). Z and Space both follow `roadHeading()`; the probe's
  bullet `(50, −678)` matched the tangent. The old perpendicular path is gone.
- **Escorts:** three cards produced three options at 4 hull / 1 screen; a hit
  spent the screen, and four hits destroyed one option; the escrow release paid
  **+120** and the HUD dropped to `SYNDICATE 2/3`.
- **Gallery:** credit conviction III rendered the gold/coin/CREDIT desk with the
  line **“THE SPREAD IS THE STORY.”**; commons III rendered violet/bowl/COMMONS
  with **“WHO MAINTAINS THE DESK?”**. The date plate prints the desk and tier.
- **Backdrop:** 128 plans, 2,048 compositions, 57 walked per era; the A/B
  mid-tier screens take opposite halves. `streetvarietytest` is the gate.
- **Karma replay:** the between-leg question is hashed from `run.seed`, not the
  Hangar's clock seed. The same run now asks the same question after reload;
  `wintest` covers the skip path before the Fly control.

### Artifact caveat

The v0.66 EXE and four ZIPs are rebuilt from this tree (**67 cards / 147
Ledger / 128 plans**). The v0.65 artifacts remain on disk by the additive
release rule and must not be described as containing the 0.66 pass.

### Ship sequence

`node tools/ship.mjs --no-package` finished **6/6 green**: four PKZIP archives
pass integrity, the **530.3 MB** portable EXE is present, the packaged desktop
app boots and reports **0.66**, all **132 Opus twins** are unpacked, the audio
resolver chooses the `.opus` path, and `promo/v0.66` carries **93 images + 4
videos**. `deskcheck` recorded `_smoke/desktop-0_66.png`; no human has listened
to the packaged audio.

## Honest limitations

- **Human audio check:** the packaged EXE boots and selects Opus, but nobody has
  listened to it on a clean profile. That remains a human-only gate.
- **Physical phone:** the 430×860 and 932×430 layouts are captured and the touch
  overlay is emulated; no physical device was touched.
- **Physical low-end hardware:** the 4× CPU projection is the evidence; no real
  low-end laptop was benchmarked.
- **The 630×500 cover is padded, not cropped.** The full 16:9 title screen is
  fitted into the 630×500 canvas with black bars. This is intentional and keeps
  the title and chart legible; it is not a missing or stretched shot.
- **Rider legibility, not solvability.** The keyboard rider is a tourist. Thin
  progress on some grammars is a legibility finding, not proof of a design
  failure.
- **Historical frames.** Earlier promo folders now carry their own 630×500 cover
  generated from their own title screens. No old release was given a v0.65
  frame.
