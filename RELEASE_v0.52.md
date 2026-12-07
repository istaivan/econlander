# EconLander v0.52 — release manifest

**Release date:** 2026-12-05 · **Jam:** Cozy AI 2D Sandbox ($0 Tools), December 2026
**Copyright:** © 2026 Douglas P. Stoothoff

## Artifacts

| Artifact | Size | SHA-256 |
|---|---:|---|
| `dist-desktop/EconLander-v0_52-win-portable.exe` | 564.8 MB | `6dac9df038cbda9434943f150b23f01d1cb9f3b638af52f3303b41f4ee02dc00` |
| `EconLander-v0_52-itch.zip` | 299.4 MB | `48fd2d2b674c330dea0bd3a90221d539a3916fca248c89e902e7ac1ca78741c7` |
| `EconLander-v0_52.zip` | 319.7 MB | `33e2bfe7d5766d8b7c044c20369175493c407f9f899ba92831827bf1c44915b3` |
| `EconLander-v0_52_ARCHIVE_FULL.zip` | 501.7 MB | `949dd7ca405acef2183274408c1dd405b1014abbddf9a99738facb10594e94fb` |
| `EconLander-v0_52-win-unpacked.zip` | 642.2 MB | `fe579eaeeb5b422c36c04254162a25223e362e14264d2b286a0828286381bd6b` |

The itch zip is the HTML web build (Ogg only, no Opus, no masters, 197 files,
304.7 MB of Ogg, largest file 9.0 MB). The portable EXE and the win-unpacked
depot carry the Opus twins and the desktop wrapper. The four v0.50 archives are
held untouched beside these; release cuts are additive.

## What is new in 0.52

- **The restart/Text crash is fixed at its cause.** The rail label was cached
  on a scene instance Phaser reuses across restarts; it is now created with the
  scene and cleared on shutdown.
- **Era-correct money behind the playfield.** Public-domain numismatic plates
  and cleared banknote plates drift with the tape's slope: coins turn, notes
  flutter, and the direction is the market's own rise or fall. Alpha-corrected
  plates with SCREEN blending, set inside drawn rings rather than beside them.
- **Full denomination ladders.** Every leg names six to ten real denominations,
  including the strangest subdivision of its own money — duiten, farthings,
  blancs guénar, kreuzer, pfennig, bits, fillér, rin, reales, grivennik,
  satoshi.
- **Tearing paper.** Notes are rotating rectangles that split into six sizes;
  each half is stamped one denomination up the ladder, ending at the country's
  obsolete extreme.
- **16-bit venue scenery.** Two flanking panels per leg with architecture,
  crowd, props, a nameplate, and a date plate carrying the figure, role,
  denomination chain and exact day. Busts are headwear/collar studies; no
  likenesses.
- **A live news chyron.** Dated market events stream at the moment the tape had
  its convulsion, with humdrum economic items between them.
- **Labelled real data.** The chart title names the series and its dated span;
  the axis line names the unit, the 15-minute marks and the count of real dated
  prices behind the spline.
- **Lander weapons.** Retro bolts fire along the hull, cost fuel, recoil the
  craft, and fan with the spread upgrade.
- **A real 2008 venue bug fixed before release.** The New York 2008 panel threw
  `i is not defined` and prevented the leg from building; the loop body is
  braced and the 12-leg test is clean.

## What is in the build

- 12 exchanges, 1602 → Bitcoin 2026; six arcade grammars.
- 157-track soundtrack: 132 Douglas P. Stoothoff catalogue tracks (Ogg q3 web,
  64 kbps Opus desktop) + 25 public-domain/free-licensed MIDI scores played by
  the house Moog. Full licences: `live/assets/midi/LICENSES.md`.
- Full save flow, scores, library, draft, ending, attract deck, mobile layout.
- `docs/TEST_RECEIPT.md` records the passing playtest, flowtest and 12/12 mode
  test, plus the promo capture results.

## Verification

- `tools/playtest.mjs`: exit 0, no page errors.
- `tools/flowtest.mjs`: exit 0, no page errors.
- `tools/modetest.mjs`: exit 0, 12/12 legs, no page errors.
- `tools/promo.mjs`: 20 screenshots, no page errors.
- `tools/record_take.mjs`: `errors: []`, two MP4s written.
- All four archives pass the packager's PKZIP read and `tools/ship.mjs`'s
  integrity test.
- SHA-256 recorded above and in `_smoke/checksums-052.txt`.

## Not verified

- The portable EXE was **not launched** by an agent; a clean-profile launch is
  the remaining human check.
- No physical phone; mobile was captured at 430×860 and tapped via Playwright.
- Low-end frame rate unmeasured.
- No five-minute 0.52 take; the short recorder take is clean.

## Publication

The artifacts are built and tested locally. **Nothing has been uploaded to
itch.io, Game Jolt or Steam.** Upload the itch zip with Kind=HTML; the desktop
EXE/depot is a separate download. Do not publish until the clean-profile EXE
launch is recorded in the receipt.

## Housekeeping

Release cuts are additive: the v0.50 EXE and its four archives remain in place.
`node_modules` is retained only while a build is needed; `package-lock.json`
restores it with `npm ci`. The music masters were never copied into the project
or modified.
