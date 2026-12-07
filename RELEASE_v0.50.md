# EconLander v0.50 — release manifest

**Release date:** 2026-12-04/05 · **Jam:** Cozy AI 2D Sandbox ($0 Tools), December 2026
**Copyright:** © 2026 Douglas P. Stoothoff

## Artifacts

| Artifact | Size | SHA-256 |
|---|---:|---|
| `dist-desktop/EconLander-v0_50-win-portable.exe` | 538.4 MB | `fc58228a1c0a77b03c840cf0f2ec7084c1c87a541cdf6615a97dbbcb9952e4fd` |
| `EconLander-v0_50-itch.zip` | 295.0 MB | `9e1211331eb1eb63a0aa97c761fc7700821e8463109104ba0ad2d755e4c9cd6c` |
| `EconLander-v0_50.zip` | 299.1 MB | `b5abd868764b019247e426bd3f7b476034d762593365233d61f3a1a8e43f0138` |
| `EconLander-v0_50_ARCHIVE_FULL.zip` | 472.0 MB | `35210aa57a521b38d2fae7aa16c914fc8b6c53996b8375ab7f0b3e739d3d7732` |
| `EconLander-v0_50-win-unpacked.zip` | 916.5 MB | `f3142ce2b5c2679c1da393bf80315f8f6cc550274274e89f537bfc07949539c7` |

The itch zip is the HTML web build (Ogg only, no Opus, 191 files, 305 MB Ogg,
largest file 9.0 MB). The portable EXE and win-unpacked depot carry the Opus
twins and the desktop wrapper.

## What is in the build

- 12 exchanges, 1602 → Bitcoin 2026; six arcade grammars.
- 157-track soundtrack: 132 Douglas P. Stoothoff catalogue tracks (Ogg q3 web,
  64 kbps Opus desktop) + 25 public-domain/free-licensed MIDI scores played by
  the house Moog. Full licences: `live/assets/midi/LICENSES.md`.
- Full save flow, scores, library, draft, ending, attract deck, mobile layout.
- `docs/TEST_RECEIPT.md` records the passing playtest, flowtest and 12/12 mode
  test, plus the MIDI parse/HUD check.

## Verification

- `tools/playtest.mjs`: exit 0, no page errors.
- `tools/flowtest.mjs`: exit 0, no page errors.
- `tools/modetest.mjs`: exit 0, 12/12 legs, no page errors.
- Mid-Wall Street Rag: 1,346 notes parsed; HUD shows composer/year/credit.
- All four archives pass `7za t`.
- `app.asar` was 392 MB with 132 unpacked `.opus` files before the win-unpacked
  staging was removed.

## Not verified

- The portable EXE was **not launched** by an agent; a clean-profile launch is
  the remaining human check.
- No physical phone; mobile was captured at 430×860 and tapped via Playwright.
- Low-end frame rate unmeasured.

## Publication

The artifacts are built and tested locally. **Nothing has been uploaded to
itch.io, Game Jolt or Steam.** Upload the itch zip with Kind=HTML; the desktop
EXE/depot is a separate download. Do not publish until the clean-profile EXE
launch is recorded in the receipt.

## Housekeeping

`node_modules` was removed after the build to reclaim ~1.5 GB; `package-lock.json`
is retained and `npm ci` restores the toolchain if another build is needed.
Temporary `_out/` staging was removed. The music masters were never copied into
the project or modified.
