# EconLander v0.61 — the thirty-seven-plane cut

**Released locally:** 5 December 2026 (PT)
**Deck:** 16 eras × 37 grammars = **592 sessions**
**Ship:** `node tools/ship.mjs --no-package` → **6/6 green**
**Upload:** none. Nothing was uploaded; there is no git repository in this
workspace, so nothing was committed or pushed.

## What this cut contains

- The rider probe now covers **all 37 grammars plus the warp** (`ALL_PLANES`),
  closes the v0.60 eight-plane coverage gap, and gates future grammars: adding
  one without a rider plane exits non-zero.
- Road coin/commerce placement fixed to the car's line (`roadX(520), y=520`);
  Intruder and Aftermath open-floor money no longer uses ridge coordinates.
- **Lander go-around hotfix.** A v0.60 session could reach the tape's end with
  an empty tank; `goAround()` gave only +30 fuel for a pad up to 952 px away,
  which is outside actual range. It now refills `m.fuelMax`, rewinds to
  `target − 0.42`, and runs the tape-end check after `updateShip()` so a
  final-frame touchdown is not teleported away.
- **Clear-gate bounds audit.** All 99 positional objectives/exits and all 53
  lander pads in the deck are inside their movement rectangles; no non-lander
  level has a clear object beyond its clamp.
- Fresh `promo/v0.61` deck: 52 images + 4 MP4s, long take 293.34 s / 16,456
  frames, short take 5,077 frames, 0 page errors.

See `docs/TEST_RECEIPT.md` for the test evidence and the honest battery
limitation, and `docs/COVERAGE_0.61.md` for the rider matrix and findings.

## Artifacts

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| `EconLander-v0_61-itch.zip` | 299,508,247 | `d8dd0932c9a03d6bc5f1cd8fbdb5878e2a6b9d26cbfd10afdee7e16a40f3bef6` |
| `EconLander-v0_61.zip` | 1,020,107,075 | `de1e282e0079d14aa1bc4b21529ae5991696d2589c931215c67fac15360d4b14` |
| `EconLander-v0_61_ARCHIVE_FULL.zip` | 1,222,895,993 | `6bd651b59b456c5f57e5f50bf7e0fabadd67529b49ecf81f5822e351f7a174d8` |
| `EconLander-v0_61-win-unpacked.zip` | 625,015,874 | `87e2f3cb99b1f55ffa3dd394943a3a874dd9f47531d1d8e8a8bb40f765d57c58` |
| `dist-desktop/EconLander-v0_61-win-portable.exe` | 555,897,062 | `1b094dceaa01286b34bb0e462c278cc21e1961390d546c0643d8d6e0f7ff2e38` |

These hashes are recorded **after** the final packaging. This note is at the
repository root and is not inside the shipped archives, so the receipt inside
the archives does not carry a self-staling hash table.

## Verification summary

- `node tools/rangecheck.mjs` — go-around 100/100 fuel, progress 0.48, far pad
  x=1152, soft touchdown clears.
- `node tools/boundsaudit.mjs` — 99 gates / 53 pads / **0 outside bounds**.
- `node tools/riderprobe.mjs` — **38 planes / 0 page errors**; warp arrival
  1.7 s.
- `TAKETEST` — 23 passed / 0 failed; both takes 0 page errors.
- `PROMOCHECK` — 11 releases clean.
- `modetest` 37/37, `moontest` / `landtest` / `warptest` / `commerce` all
  `FAILURES: none`.
- `perftest` solo — 32.0 / 32.1 fps at 6× CPU. The full battery wrapper hit the
  600 s tool cap and its perftest under load failed at 11.4 fps; that is
  recorded as a limitation, not a battery 17/17.
- `ship.mjs` — four PKZIPs integrity-verified, portable EXE present, packaged
  app reports `VERSION = '0.61'`, Opus resolver selected, title scene booted.

## Held for v0.62

The new Frogger / Mr. Do / Ladybug / Amidar grammars, the new historical eras
and events, the geometric minibosses/end boss, and the full Shmup weapon-pattern
pass are **not in v0.61**. They are a content expansion and require a new deck
size, rider planes, promo captures, and a fresh receipt; they are not being
smuggled into this already-verified hotfix cut.
