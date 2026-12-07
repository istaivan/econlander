# EconLander v0.69 — The Wayfinding Cut

Built 2026-12-06. The deck remains **16 eras × 57 grammars = 912 sessions**.
This cut closes the last open gameplay-quality item recorded by the rider probe:
the defensive and room projections counted their objectives but did not mark
them on the field.

## The concern

v0.65 gave every grammar an objective sentence and a live counter. The rider
probe still recorded containment, aftermath, tower, island and relief as thin,
and the room grammars shared the same failure: a line reading `RELICS 1/4` does
not say *which* relic, and a four-chamber room full of hazards reads as a maze
with no signage. The counter was true and useless at the same time.

## What changed

- **One table.** `objectiveTargets()` returns every live, unclaimed objective
  point in screen space from the same arrays the counters read: pads, locks,
  cases, field marks, seals, relics, vaults, organs, heirlooms, laurels,
  landings, clearings, keys, charges, bags, dots, treasures, the warden, the
  tank, the bunkers, and containment's core. **38 grammars** own at least one
  target. The counter and the pointer cannot disagree, because there is only one
  source.
- **A ring and a tether.** The nearest live target pulses. A dim dotted tether
  runs from the ship to it whenever it is more than 150 px away. In a room with
  four relics, the route is drawn rather than guessed.
- **The HUD names it.** The objective line gains `NEXT RELIC 240PX`, so the
  sentence, the counter, the distance and the mark all describe the same thing.
- **The fixed camera changed the design.** The first draft drew an edge chevron
  for off-screen objectives. In a fixed 1280×720 field every objective is
  already on screen, so that branch was dead code. The tether is the mark that
  actually works; the chevron is retained for a future scrolling projection and
  is not claimed as the working case.
- **Containment has an anchor.** The one defensive grammar with no collectable
  target now rings its core, the thing its objective sentence asks the pilot to
  keep.
- **No frame cost to speak of.** The cue updates on the existing 20 Hz HUD tick
  and uses one Graphics object; it adds no sprite or text object per frame.

## The gate

`tools/beacontest.mjs` is battery step 24 of 25.

- It boots all **38 objective grammars**, asserts the documented target count
  (allowing at most one objective collected on the spawn frame), the HUD label
  and distance, the ring-without-tether state at close range, the ring-with-
  tether state at long range, and that the objective line still fits one
  legible line.
- **385 checks, `BEACON PASS`.**
- Then it flies a keyboard-only pilot that can see nothing but the cue. In
  five free-field grammars: Aftermath closed **110 → 10 px**; Intruder took
  **2 of 4** objectives, Vault **3 of 4**, Netrek **1 of 4**, Hive **1 of 3**,
  each within 3.2 s. A painted arrow that does not close distance would fail
  here; this one moves the ship to the target.

## Verification

- **Full battery:** `node tools/battery.mjs _out/battery-v0.69` → **25/25**,
  exit 0, `BATTERY DONE 25 ok / 0 not`. The new `beacon` step passed in
  **168.6 s**.
- `riders` **58 planes / 0 page errors** (570.9 s); `modetest` **57/57**
  (312.2 s); `objectivetest` **68.5 s**; `uxtest` **22.3 s** with the rain alpha
  unchanged; `moneytest` **3.6 s**; `perftest` **34.6 / 47.7 fps** at 4× CPU
  (minimum 34.6, PASS; splash reference 55).
- **Desktop:** `dist-desktop/EconLander-v0_69-win-portable.exe` ·
  **532.2 MiB** (558,037,412 B), built by `npm run dist` (electron 43.2.0,
  portable target). `deskcheck` boots the packaged app and verifies the asar
  version and the Opus resolver.
- **Promo and takes:** the v0.69 deck is captured from this build and both
  gameplay takes are re-recorded; `promocheck --deep`, `taketest` and the
  shipping status are the authorities for the final counts (see
  `docs/TEST_RECEIPT.md`).

## Artifacts

| Artifact | Size |
|---|---:|
| `dist-desktop/EconLander-v0_69-win-portable.exe` | **532.2 MiB** (558,037,412 B) |
| `EconLander-v0_69-itch.zip` | **287.7 MiB** (301,702,320 B) |
| `EconLander-v0_69.zip` | **2.02 GiB** (2,165,638,925 B) |
| `EconLander-v0_69_ARCHIVE_FULL.zip` | **2.22 GiB** (2,386,354,522 B) |
| `EconLander-v0_69-win-unpacked.zip` | **598.2 MiB** (627,206,862 B) |
| `dist-desktop/win-unpacked/` | **827.8 MiB** (868,009,263 B) |

All four archives start `PK\x03\x04` and pass `zipfile.testzip`; the
ARCHIVE_FULL is over 2 GiB, so the packager reads a four-byte header instead of
buffering the file. `node tools/ship.mjs --no-package` finished **6/6 green**
(`SHIP DONE green`): ZIP magic and integrity, the portable EXE, the packaged
deskcheck, the 93-image / 4-video promo deck, and the regenerated status at
**100%**. No upload or git push is part of this cut.

## What was not touched

- The deck, the 57 grammars, the card pool, the Karma layer, the money catalog
  and the 213 coin/note plates are unchanged.
- The six single-face coin markets are still single-face. Adding true reverses
  for Amsterdam, London, Paris, Mexico City, Moscow and Genoa is recorded as a
  future coin-cabinet cut, not claimed here.
- No upload, no deploy and no git push: the repository carries no `.git`
  metadata on this host.
