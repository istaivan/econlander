# v0.72 promo lane — baseline audit of `promo/v0.71`

**Lane:** `promo-v0_72` · **Owner:** claude-code (read-only) · **Run:** 2026-12-07 ~15:02Z
**Method:** a stand-alone script outside the tree: filespec regex, real pixel size from
the JPEG SOF / PNG IHDR / `ffprobe` against the size in the name, the mandatory cover,
and SHA-256 byte reuse against every other `promo/v*/` folder.

## Result

- **113 files:** 106 JPG + 1 PNG + 4 MP4 (+ 2 named-size anomalies below). Sizes: 51 ×
  1920×1080, 51 × 1280×720, plus 616×353 capsule, 256×256 icon, 932×430, 430×860,
  **630×500 cover present** ✓.
- **Every pixel size matches its filename** (0 SIZE mismatches).
- **Videos** (`ffprobe`): Gameplay 960×720 + 1280×720, **171.0 s**; GameplayShort
  960×720 + 1280×720, **80.1 s** ✓.

## Findings (advice; owner decides)

1. **The MobilePortrait 430×860 frame is byte-identical in every release from v0.52 to
   v0.71 (20 folders).** It *is* recaptured each cut (mtime 06:25 today), but it is the
   portrait rotate gate ("TURN THE PHONE SIDEWAYS … PLAY IN PORTRAIT ANYWAY"), which
   never changes. So the deck's portrait slot shows **no gameplay and no version
   mark**, against AGENTS.md ("Screenshots must show the current version mark; a stale
   frame under a new name is not evidence"). It also contradicts the receipt's
   "unique bytes" claim for promocheck. Either the uniqueness check exempts this
   file, or it only compares within a release. **Suggest for v0.72:** have
   `promo.mjs` press *PLAY IN PORTRAIT ANYWAY* before the 430×860 capture (or add a
   second portrait shot after it), so the frame carries the build.
2. **Possible stale copy on that same gate:** "The tape is **424 years** wide" =
   2026 − 1602. Since v0.70 the deck opens at **Phrygia 700 BC**. If the ancient eras
   ride the same tape, the line is wrong by about 2,300 years. If the tape is still
   1602–2026 and the ancient eras sit beside it, the line is right. Worth one check
   by the owner.
3. **Capsule 616×353 is byte-identical to v0.69 and v0.70** (mtime 01:37). That's fine if the
   capsule is deliberately constant key art; if it is meant to carry a version
   mark, it is stale.
4. **Icon 256×256 identical since v0.50:** expected, not a defect.
5. **Filespec nit:** `EconLander_Misc40_KC Munchkin - …` has a **space inside the
   subject**. Every other subject uses `CamelCase` or `_`
   (`Misc42_SalonPortraits`). It parses, but `KC_Munchkin` or `KCMunchkin` keeps the
   subject/service split unambiguous for tools that split on " - ".
6. The four videos use the service token `Y8` (digit in the service name) and the
   `GameplayShort` subject. Both are consistent with earlier folders. Noted only
   because a strict reading of the AGENTS.md pattern (`EconLander_Gameplay - …`)
   doesn't list the Short variant.

## Next in this lane

The same script against `promo/v0.72/` after freeze, plus a visual spot-check that the
new frames show the v0.72 mark (title, splash, HUD) and freebuff's requested
evidence shots: tutorial overlay, coin pickup scale, graph-constraint deaths.
