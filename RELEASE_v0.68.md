# EconLander v0.68 — The Full Money Cabinet

Built 2026-12-06. The deck remains **16 eras × 57 grammars = 912 sessions**.
This cut replaces the repeated two-or-three coin and note silhouettes in the
backing animation with the period's own money.

## The catalog

- **15 depicted markets · 12–15 designs each · 213 designs in all.**
- **168 photographic plates** are public-domain or CC0 Wikimedia Commons scans;
  the remaining 45 are engraved reserves in the market's own devices. Every
  source, licence, credit and reserve is listed in `docs/COINAGE.md`.
- Amsterdam, London, Paris, Vienna, Berlin, New York 1929, Budapest, Tokyo,
  Mexico City, Moscow, New York 2008, Bitcoin, Genoa, Boston and Chicago each
  have their own cabinet. London is coin-led; Budapest is note-led; Paris,
  Berlin, New York, Tokyo, Mexico City, Moscow and Chicago mix metal and paper.
- Bitcoin and Genoa are mostly engraved because free clean photographs are
  scarce; that is recorded honestly rather than filled with an unlicensed scan.

## Alpha and geometry

The generator downloads at 900 px and cuts in Chrome canvas:

- **Paper** is found by the longest printed-block edge runs. The note rectangle
  gets a feathered alpha edge; an album page, caption or second note is
  rejected.
- **Metal** is separated by a border flood, the largest connected component and
  a feathered ellipse. A mount or presentation card cannot survive as a square.
- **Cut-out PNGs** keep their own alpha.
- The audit rejects corners with alpha > 4, opaque coverage below 6%, and
  near-black/near-white plates.
- **Pairs are one disc.** An explicit obverse/reverse pair is normalised to the
  same **112 px** diameter and centred in a 128 px canvas. The renderer swaps
  the two faces only at the edge-on frame, so a flip is one turning disc, not a
  rectangle containing two half-circles.

## Variety

`CurrencyField` and `CoinRain` build their pool from the era's whole catalog.
Each scene shuffles it, takes a fresh **10–14 design bag**, and draws without
replacement. When the bag empties, it reshuffles and moves the just-seen design
off the front. A level therefore shows at least ten distinct designs, and a
replay of the same market does not show the same bag or order. Paired coins
flip the actual obverse/reverse; unpaired coins spin as a single face.

## Verification

- `node tools/moneytest.mjs` — decodes all 168 plates in Chrome, checks
  transparent corners, opaque centres, disc/note geometry, per-market counts,
  pair integrity and shuffled diversity: **PASS**.
- `node tools/uxtest.mjs` — the in-flight rain keeps its 20 pieces and subdued
  alpha (0.244–0.420): **PASS**.
- **Full battery:** `node tools/battery.mjs _out/battery-v0.68` → **24/24**,
  exit 0, `BATTERY DONE 24 ok / 0 not`. `riders` 58 planes / 0 page errors;
  `modetest` 57/57; `perftest` **45.7 fps** Lander and **39.7 fps** Vanguard at
  4× CPU.
- **Desktop:** `dist-desktop/EconLander-v0_68-win-portable.exe` · **532.2 MiB**.
  `deskcheck` PASS: asar `VERSION = '0.68'`, 132 unpacked Opus twins, packaged
  window booted to `Title`, audio resolver chose `.opus`, title music active.
- **Short take:** `GameplayShort` 16:9 and 4:3, **5,007 frames / 83.43 s**,
  0 page errors. **Long take:** **16,058 frames / 267.62 s**, 0 page errors;
  the tour reached `newyork2008~s37`. `taketest` is **23 passed / 0 failed**.
- **Promo:** `promocheck --deep` PASS, 18 releases; v0.68 has **93 images /
  4 videos**, unique bytes and probed pixels. The deck includes the current
  title screen, the money playfields, the 630×500 itch cover, capsule and icon.

## Artifacts

| Artifact | Size |
|---|---:|
| `EconLander-v0_68-win-portable.exe` | **532.2 MiB** (558,037,673 B) |
| `EconLander-v0_68-itch.zip` | **287.7 MiB** (301,700,244 B) |
| `EconLander-v0_68.zip` | **1.85 GiB** (1,986,924,292 B) |
| `EconLander-v0_68_ARCHIVE_FULL.zip` | **2.06 GiB** (2,207,242,082 B) |
| `EconLander-v0_68-win-unpacked.zip` | **598.1 MiB** (627,204,758 B) |
| `dist-desktop/win-unpacked/` | **827.8 MiB** (868,002,095 B) |

`node tools/package.mjs` cut all four archives and verified PKZIP; the
ARCHIVE_FULL is over 2 GiB, so the magic check reads four bytes from disk rather
than buffering the whole file. `node tools/ship.mjs --no-package` then finished
**6/6 green** (`SHIP DONE green`): ZIP magic and integrity, portable EXE,
packaged deskcheck, 93i/4v promo, and the regenerated shipping status. No
upload or git push is part of this cut.

## Sources

The per-row table in `docs/COINAGE.md` carries the Commons title, licence,
credit and market for every plate. The 45 engraved reserves are original vector
work and are marked as such. No upload or git push is part of this cut.
