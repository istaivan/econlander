# EconLander v0.56 — Moon Patrol, the chart lens, and the success state

**Released:** 5 December 2026  
**Version:** 0.56 (sixth cut; 0.51 was skipped)  
**Author:** Douglas P. Stoothoff  
**Jam:** Cozy AI 2D Sandbox ($0 Tools)

## What changed

- **New leg 8, Moon Patrol (`moon1969`).** The campaign is now thirteen legs.
  The rover is drawn as a vector silhouette on the Apollo outlay contour; it
  drives, jumps rocks, fires forward, and faces UFOs that fire back. The moon
  ground, craters, Earth crescent and vehicle are all line art, not raster art.
- **Thirteen total stages**, in this order: Amsterdam 1602, London 1720, Paris
  1720, Vienna 1873, Berlin 1923, New York 1929, Budapest 1946, Tranquility
  Base 1969, Tokyo 1989, Mexico City 1994, Moscow 1998, New York 2008, Bitcoin
  2026. Later stage indices and leg numbers shifted by one.
- **Middle-wheel chart lens.** In any playfield, rolling the wheel down widens
  the visible tape window up to 4× and rolling it back narrows it to one leg.
  The gameplay clock is unchanged; the HUD prints `CHART ×N`.
- **Axes that name themselves.** The bottom rail carries 15-minute session
  times (`D1 09:30`) and a historical-date caption. The vertical axis uses the
  market's unit, magnitude and currency symbol in the typeface associated with
  that year, day and month. The drawn graph advances in discrete steps while
  physics keeps the continuous tape.
- **A correct landing is a success state.** A green `TOUCHDOWN` banner, a
  five-note victory cue, a 1.15 s hold, expanding rings and a rising
  seven-segment `+N` distinguish it from the red `HARD LANDING` crash path.
- **New tests.** `tools/moontest.mjs` (leg 8 rover, five local marks, wheel,
  jump, fire) and `tools/landtest.mjs` (success rings, vector bonus, hold,
  points). `modetest` now boots 13/13 legs; `wintest` wins the last of thirteen.
- **Promo deck.** `promo/v0.56/` has 21 desktop subjects (including
  `Misc20_MoonPatrol` and `Misc21_Touchdown`), two mobile frames, the short and
  five-minute takes in both aspect ratios, capsule, icon and recorder receipts.

## Artifacts

| Artifact | Size | SHA-256 |
|---|---:|---|
| `dist-desktop/EconLander-v0_56-win-portable.exe` | pending | pending |
| `EconLander-v0_56-itch.zip` | pending | pending |
| `EconLander-v0_56.zip` | pending | pending |
| `EconLander-v0_56_ARCHIVE_FULL.zip` | pending | pending |
| `EconLander-v0_56-win-unpacked.zip` | pending | pending |

Every earlier cut (0.50, 0.52, 0.53, 0.54, 0.55) remains on disk untouched.

## Verification

Pending the final battery, packaged desktop check and ship sequence. See
`docs/TEST_RECEIPT.md` for actual commands, output and limitations.

## Rule kept

No uploads. Local build, local tests, local artifacts only.
