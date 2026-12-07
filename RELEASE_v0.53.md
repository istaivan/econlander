# EconLander v0.53 — release manifest

**Release date:** 2026-12-05 · **Jam:** Cozy AI 2D Sandbox ($0 Tools), December 2026
**Copyright:** © 2026 Douglas P. Stoothoff

## Artifacts

| Artifact | Size | SHA-256 |
|---|---:|---|
| `dist-desktop/EconLander-v0_53-win-portable.exe` | 538.6 MB | `a6805580a8773734ba8ca3060be5b26768df635301ee46d75666a3851c6b3f9d` |
| `EconLander-v0_53-itch.zip` | 285.6 MB | `ac9d41159a2a4ab101d4b6b551017f5af06da6680d24fefeaabc58a88f47edef` |
| `EconLander-v0_53.zip` | 312.4 MB | `d8e3931a5443ce1ac07ac884a1d47f86ee2937a7a4082b245b574b7e019a104b` |
| `EconLander-v0_53_ARCHIVE_FULL.zip` | 486.6 MB | `2476e5a9cd6af6263a77a856d20c39b883308eee51d66e4a694534a080c4ce54` |
| `EconLander-v0_53-win-unpacked.zip` | 612.5 MB | `7ad48cbccc3a5fba2c7aef2fb7382a3e3727a4e5253ee6489ad3ba6da301b928` |

Byte counts: EXE 564,757,999 · itch 299,435,206 · FULL 327,534,400 ·
ARCHIVE_FULL 510,254,069 · win-unpacked 642,231,116.

The itch zip is the HTML web build (Ogg only, no Opus, no masters, 197 files,
309,545,151 B, largest file 9,005,014 B). The portable EXE and the win-unpacked
depot carry the Opus twins and the desktop wrapper. The v0.50 and v0.52 cuts are
held untouched beside these; release cuts are additive.

## What is new in 0.53

- **The leg-3 lock-up is gone.** The draft after London keeps a persistent
  `FLY LEG 3 →` control (Space/Enter too); taking or buying a card can no longer
  leave the player without a way to fly the next exchange. The hangar moved its
  primary fly button ahead of the client panel and labels exchange twelve
  `FLY THE LAST LEG`.
- **The campaign has a real end state.** Clearing all twelve exchanges opens the
  win screen: `THE VOYAGE IS COMPLETE`, `WIN CONDITION MET`, 12/12 exchanges,
  clients saved, final score and the closing epilogue. `STAMP THE VOYAGE` hands
  the run to the existing initials board in victory mode; the victory table's
  `RETURN TO TITLE` clears the run and saved journey so the next Start begins a
  new voyage at leg 1.
- **The lander is 2.5× as forgiving.** Touchdown envelope 48/34 → 120/85 px/s.
  Attitude tolerance is unchanged. The crash banner, controls hint and splash
  manual all print `LAND UNDER 120 V-SPEED`.
- **The first lander is less lethal.** Lander-mode hazard fire chance
  0.0025 → 0.0008 and enemy bolts 7 → 3.5 damage on lander legs; the other five
  projections keep the original damage.
- **Coin designs are readable.** Disc enemies grew to r = 24 with a 41 px inner
  plate at 0.72 alpha, tinted hostile red; pickup ring, face and pickup radius
  all grew with them.
- **Touch controls are scoped to flight.** The overlay shows in `Play`, hides
  on play shutdown and pause, and is restored on resume.
- **New endgame test.** `tools/wintest.mjs` adds 19 assertions and is part of
  `tools/battery.mjs`; it wins the last leg with a physical last-pad touchdown.

## What is in the build

- 12 exchanges, 1602 → Bitcoin 2026; six arcade grammars.
- 157-track soundtrack: 132 Douglas P. Stoothoff catalogue tracks (Ogg q3 web,
  64 kbps Opus desktop) + 25 public-domain/free-licensed MIDI scores played by
  the house Moog. Full licences: `live/assets/midi/LICENSES.md`.
- Full save flow, scores, library, draft, win screen, attract deck, mobile
  layout.
- `docs/TEST_RECEIPT.md` records the passing playtest, flowtest, 19/19 wintest,
  12/12 mode test and promo capture.

## Verification

- `tools/battery.mjs`: exit 0, 6/6 steps green (syntax, playtest, flowtest,
  wintest, modetest, status).
- `tools/playtest.mjs`: exit 0, no page errors.
- `tools/flowtest.mjs`: exit 0, no page errors.
- `tools/wintest.mjs`: exit 0, 19/19 PASS, no page errors.
- `tools/modetest.mjs`: exit 0, 12/12 legs, no page errors.
- `tools/promo.mjs`: 20 screenshots, no page errors; the ending frame is the
  real win screen.
- `tools/record_take.mjs`: `errors: []`, 3,132 frames, 52.2 s, two MP4s in
  `promo/v0.53/`.
- All four archives pass the packager's PKZIP read and `tools/ship.mjs`'s
  integrity test; `ship.mjs` reports `SHIP DONE green`.
- SHA-256 recorded above and in `_smoke/checksums-053.txt`.

## Not verified

- The portable EXE was **not launched** by an agent; a clean-profile launch is
  the remaining human check.
- No physical phone; mobile was captured at 430×860 and tapped via Playwright.
- Low-end frame rate unmeasured.
- No five-minute 0.53 take; the short recorder take is clean.

## Publication

The artifacts are built and tested locally. **Nothing has been uploaded to
itch.io, Game Jolt or Steam.** Upload the itch zip with Kind=HTML; the desktop
EXE/depot is a separate download. Do not publish until the clean-profile EXE
launch is recorded in the receipt.

## Housekeeping

Release cuts are additive: the v0.50 and v0.52 EXEs and their eight archives
remain in place. `node_modules` is kept while another build may be needed;
`package-lock.json` restores it with `npm ci`. The music masters were never
copied into the project or modified.
