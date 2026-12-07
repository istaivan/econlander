# EconLander v0.54 — release manifest

**Release date:** 2026-12-05 · **Jam:** Cozy AI 2D Sandbox ($0 Tools), December 2026
**Copyright:** © 2026 Douglas P. Stoothoff

## Artifacts

| Artifact | Size | SHA-256 |
|---|---:|---|
| `dist-desktop/EconLander-v0_54-win-portable.exe` | 538.6 MB | `0a140939aff6c83869664aea1584e0fbe02c1252edcbe70b612f5e600b1b0d09` |
| `EconLander-v0_54-itch.zip` | 285.6 MB | `5c07a4c5f121863facb1faf0abbf02ba5c4538eeaf812b2f3bef648d8422f211` |
| `EconLander-v0_54.zip` | 389.2 MB | `a0bed03209a04890af2337e8fe6f3f92199d3976f3844d13d6943e83b182aa69` |
| `EconLander-v0_54_ARCHIVE_FULL.zip` | 564.3 MB | `b8255df7afd8166c53f431ed58aa7ef6c569fb6ef45eb8f58a4b60491ea23f90` |
| `EconLander-v0_54-win-unpacked.zip` | 612.5 MB | `1bb7cb2fc005368eb7575e562d5c067866284e830a63b0b2b63f8a485de39042` |

Byte counts: EXE 564,761,748 · itch 299,437,781 · FULL 408,129,082 ·
ARCHIVE_FULL 591,695,847 · win-unpacked 642,233,721.

The itch zip is the HTML web build: Ogg only, no Opus, no masters, 197 files,
309,553,606 B, largest file 9,005,014 B. The FULL and ARCHIVE_FULL archives are larger than the v0.53 cuts because they now carry the five-minute v0.54 take
(42.6 MB 16:9 + 28.2 MB 4:3) and the per-release promo decks. The portable EXE and the win-unpacked depot carry
the Opus twins and the desktop wrapper. The v0.50, v0.52 and v0.53 cuts remain
on disk untouched.

## What is new in 0.54

- **A gentle coin fall behind every gameplay screen.** `CoinRain` draws 20
  era-stamped coins at 10–18% alpha, depth 1, with a slow fall, lateral sway and
  a tumble that never collapses to a line. The tint is cool silver, deliberately
  distinct from the warm gold pickups.
- **The tape-slope background is intact.** The original `CurrencyField` still
  updates from the tape's slope at the player's coordinate, still turns coins on
  their axis and still becomes paper notes after 1602. CoinRain is an additional
  constant layer under it. A four-grammar probe counted 20 rain coins and 10–14
  currency pieces alive at the same time.
- **Flash intensity is a saved option (0–100%).** It scales both the event wash
  and the law border in every playfield. At 0% a law still applies; it does not
  strobe. Volume changes persist immediately too.
- **The high-score board stores 24 runs and pages eight at a time.** PREV/NEXT
  and ←/→ turn the pages; ranks are absolute; old saves merge in place.
- **The attract deck opens a clickable contents page** as page 2 of 21, listing
  twelve sections with their page numbers.
- **Hangar layout fixed.** The music HUD moved top-right; the footer hint moved
  bottom-left, so neither overlaps TITLE or LIBRARY.
- **The build page is truthful.** It no longer claims a C→WASM kernel, a Rust
  polyitch ledger or an NP build that never shipped. It names the actual
  JavaScript/Node/Python/HTML/Electron stack and labels the 0.58 WASM kernel and
  96-leg expansion as deferred.
- **Promo has one home per release.** `promo/v0.54/` holds the 19-subject deck at
  `Steam 1920 x 1080` and `Itch GameJolt 1280 x 720`, the two native mobile frames,
  both gameplay cuts, the Steam capsule and the Windows icon. `v0.52/` and `v0.53/`
  hold their own recovered decks. There is no shared `screenshots/` and no staging
  copy under `_out/`.
- **Desktop proof is automated.** `tools/deskcheck.mjs` verifies the asar
  version, 132 unpacked Opus twins, launches the packaged app over CDP, and
  checks that the audio resolver picks `.opus`.
- **Frame rate is measured.** `tools/perftest.mjs` reports medians of three
  3-second samples at 6× CPU throttle: Amsterdam 35.2 fps, New York 1929
  49.0 fps at 1280×720. The 24 fps floor passes; the spread is recorded.

## What is in the build

- 12 exchanges, 1602 → Bitcoin 2026; six arcade grammars.
- 157-track soundtrack: 132 Douglas P. Stoothoff catalogue tracks (Ogg q3 web,
  64 kbps Opus desktop) + 25 public-domain/free-licensed MIDI scores played by
  the house Moog. Full licences: `live/assets/midi/LICENSES.md`.
- Full save flow, scores, library, draft, win screen, attract deck, mobile
  layout, coin rain, flash-intensity setting and paged board.
- `docs/TEST_RECEIPT.md` records the playtest, flowtest, 19/19 wintest, 21/21
  uxtest, 8/8 battery, 12/12 mode, perf, long take and 10/10 desktop check.

## Verification

- `tools/battery.mjs`: exit 0, 8/8 steps green.
- `tools/playtest.mjs`: exit 0, no page errors.
- `tools/flowtest.mjs`: exit 0, no page errors.
- `tools/wintest.mjs`: exit 0, 19/19 PASS.
- `tools/uxtest.mjs`: exit 0, 21/21 PASS.
- `tools/modetest.mjs`: exit 0, 12/12 legs, no page errors.
- `tools/perftest.mjs`: exit 0, median 35.2 / 49.0 fps at 6× CPU throttle.
- `tools/deskcheck.mjs`: exit 0, 10/10, packaged app booted and chose Opus.
- Promo capture: 21 real frames (19 desktop + 2 mobile); the desktop frames were
  exported at Steam 1920×1080 and itch/GameJolt 1280×720, mobile at 430×860 and
  932×430. `tools/promo.mjs` now writes exactly this layout into the current
  `promo/vX/` folder; the original capture reported no page errors.
- `tools/record_take.mjs`: long take `errors: []`, 17,861 frames, 297.7 s,
  both MP4s probe clean at 60 fps.
- All four archives start PKZIP and pass the packager and `tools/ship.mjs`
  integrity reads. `ship.mjs` reports `SHIP DONE green` (6/6).
- SHA-256 recorded above and in `_smoke/checksums-054.txt`.

## Not verified

- Nobody has listened to the packaged EXE. The agent launches it and proves the
  Opus URL; audible output and the MIDI HUD need a human on a clean profile.
- No physical phone. The 932×430 touch page is emulated; the 430×860 layout is
  captured.
- No actual low-end laptop. The 6× CPU-throttled headless median is a floor, and
  its p95 frame time (66.6 ms lander / 33.4 ms vanguard) shows occasional
  stutter under that synthetic load.
- No full-campaign five-minute take; the long take ended on a live leg 1.

## Publication

The artifacts are built and tested locally. **Nothing has been uploaded to
itch.io, Game Jolt or Steam.** Upload the itch zip with Kind=HTML; the desktop
EXE/depot is a separate download. Do not publish before a person listens to the
clean-profile EXE and records it in the receipt.

## Housekeeping

Release cuts are additive: the v0.50, v0.52 and v0.53 EXEs and their twelve
archives remain in place. `node_modules` was removed after the last build; `package-lock.json` restores it
with `npm ci`. `_out` staging is deleted by the packager and `dist-desktop/win-unpacked`
was removed after the last deskcheck; all shipped EXEs and ZIPs remain. The music
masters were never copied into the project or modified.
