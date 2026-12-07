# EconLander v0.57 — one clock for the graph and the session bar

**Released:** 5 December 2026  
**Version:** 0.57 (seventh cut; 0.51 was skipped)  
**Author:** Douglas P. Stoothoff  
**Jam:** Cozy AI 2D Sandbox ($0 Tools)

## What changed from 0.56

- **One clock.** The session clock in the top bar is derived from the same
  discrete chart step as the graph: `sessionMinutes = chartProgress * 96 * 15`.
  It advances exactly 15 minutes per slow graph tick (30 → 45 → 60), instead of
  the old independent `+= rate * dt * 12` clock that raced through days while
  the graph crawled.
- **Bottom axis follows the same source.** The seven 15-minute marks and the
  centre `D1 HH:MM` stamp are the same clock the player sees at the top.
- **v0.57 promo deck rebuilt** from this build: 21 subjects, both takes, capsule,
  icon, receipts. The v0.56 deck and artifacts remain intact as their own cut.
- **Moon Patrol, the chart lens and the touchdown success state** carry over from
  0.56: thirteen legs, leg 8 rover on the Apollo contour, five local marks,
  middle-wheel chart window, era-labelled money axis, victory cue, 1.15 s hold,
  expanding rings and rising vector `+N`.

## Artifacts

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| `dist-desktop/EconLander-v0_57-win-portable.exe` | 555,849,212 | `2fdf08f6151ed263bebf3ff8403bf5fceeb317a3f979cab553506ac3393cbf3a` |
| `EconLander-v0_57-itch.zip` | 299,443,656 | `6362ee49627769df3879e29955cb8bfbb3aac874e4122a8a8dc6b2064e3c1926` |
| `EconLander-v0_57.zip` | 649,988,634 | `1f299cbe2f0e71b331f11d78a4c767e3bb065d293fba00b2d722d37d06946780` |
| `EconLander-v0_57_ARCHIVE_FULL.zip` | 846,988,958 | `2572535a446214596f6f73b0e0adbbc1c6a702b583f0b451d1f416e777d50644` |
| `EconLander-v0_57-win-unpacked.zip` | 624,954,633 | `b07692450bee5ee98c038bed8259ab5521b1d4f30ccf0818b9decb2ea7bbc9eb` |

Every earlier cut (0.50, 0.52, 0.53, 0.54, 0.55, 0.56) remains untouched.

## Verification

`node tools/battery.mjs` is green 10/10, including 13/13 legs, the Moon Patrol
rover and wheel lens, the touchdown success state, and the one-clock 15-minute
assertion. `node tools/ship.mjs` is green 6/6; the packaged desktop reports
version 0.57 and selects the Opus twin. Full commands, output and limitations:
`docs/TEST_RECEIPT.md`; hashes: `_smoke/checksums-057.txt`.

## Next architecture (not in this cut)

The requested 8× campaign (104 stages), random era order, any mode on any era,
and an in-play era-warp transition layer are scheduled as the next cut. They
change the stage deck, client/ending pagination and transition system; they are
not being smuggled into a clock-fix release.

## Rule kept

No uploads. Local build, local tests, local artifacts only.
