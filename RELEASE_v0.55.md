# EconLander v0.55 — release manifest

**Release date:** 2026-12-05 · **Jam:** Cozy AI 2D Sandbox ($0 Tools), December 2026
**Copyright:** © 2026 Douglas P. Stoothoff

## Artifacts

| Artifact | Size | SHA-256 |
|---|---:|---|
| `dist-desktop/EconLander-v0_55-win-portable.exe` | 530.1 MB | `437c7befbf8143386dd3e95298490a5569b02db26c96d78f26f5823171f27e79` |
| `EconLander-v0_55-itch.zip` | 285.6 MB | `4b4e505436473187d08eddbd73245a0844ffeaf8c9898efa31d8b0b8f8db8995` |
| `EconLander-v0_55.zip` | 465.3 MB | `e50dc3deb458e61778501c01dd34cd4ae89b71bc1fb03c2a9d0799b782434493` |
| `EconLander-v0_55_ARCHIVE_FULL.zip` | 649.6 MB | `333920ea00699c4ed095b4a71774e93c953bb39407796cdc2d62df56d4659d40` |
| `EconLander-v0_55-win-unpacked.zip` | 596.0 MB | `8fc2caa55589fd9d8d271dc4b9e3beb9610065725fd92a84c00151282e50cfeb` |

Byte counts: EXE 555,843,594 · itch 299,437,799 · FULL 487,865,440 ·
ARCHIVE_FULL 681,109,152 · win-unpacked 624,948,725.

The itch zip is the HTML web build: Ogg only, no Opus, no masters, 197 files,
309,553,785 B payload, largest file 9,005,014 B. FULL carries 460 files
(506,340,635 B payload); ARCHIVE_FULL carries 838 files (700,580,020 B);
win-unpacked carries 207 files. The v0.50, v0.52, v0.53 and v0.54 cuts remain
on disk untouched, including the original 16 archives and their EXEs.

## What is new in 0.55

- **`tools/promocheck.mjs` is the evidence gate.** It reads every
  `promo/v*/` folder for exact filespec names, unique SHA-256 bytes, ≥17 images,
  ≥2 MP4s, one icon and one capsule. `--deep` probes each image and fails a
  filename that lies about its pixels. `tools/status.mjs` runs the shallow audit
  on every scan, so a drifted release cannot hide behind a green checklist.
- **Five release folders, 195 unique images.** v0.50, v0.52, v0.53, v0.54 and
  v0.55 each own their deck. v0.52's duplicate Ending and v0.50's repeated
  Amsterdam archive frames were collapsed; v0.54's `Misc18`/`Misc19` pairs were
  dropped from the working folder because both showed the old `v0.50` mark.
- **Truthful v0.55 promo.** 19 desktop subjects at Steam 1920×1080 and
  itch/GameJolt 1280×720, two mobile frames, capsule, icon and four videos — 48
  files. The MIDI-title and music-system frames were recaptured from this build.
- **Both takes ship separately.** `GameplayShort` is 52.32 s / 3,139 frames;
  `Gameplay` is 299.25 s / 17,955 frames; each in 1280×720 and 960×720. Both
  recorded with zero page errors, so the old `drawImage` teardown did not
  reproduce.
- **No gameplay rule changed.** This is a +0.01 evidence/hygiene cut.
- **Verified:** playtest, flowtest, wintest 19/19, uxtest 21/21, modetest 12/12,
  promocheck 5/5, deskcheck 10/10. Performance at 6× CPU throttle, 1280×720:
  Amsterdam 35.2 fps, New York 1929 44.9 fps.

## Packaging proof

`node tools/ship.mjs --no-package` finished green: all four ZIPs start
`PK\x03\x04` and pass PKZIP integrity, the portable EXE is present, the
packaged desktop app reports `0.55` and resolves an `.opus` twin, the promo
folder has 42 images + 4 videos, and `node tools/status.mjs` is 12/12.
No upload was performed.

Exact hashes are also in `_smoke/checksums-055.txt`; the full receipt is
`docs/TEST_RECEIPT.md`.
