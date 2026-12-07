# EconLander v0.70 — The Deep Deck

Built 2026-12-06. The deck grows from **16 eras × 57 grammars = 912 sessions**
to **21 eras × 57 grammars = 1,197 sessions**, with every asset class scaled
8:1 around the same 132 DPS release pressure.

## The five new eras

| Era | Place | Hook |
|---|---|---|
| 700 BC | Phrygia | Lydian electrum, the first stamped coin, and a mountain whose king turns everything to gold |
| 550 BC | Sardis | Croesus' mint, the first bimetallic ratio, and a city that pays for its own siege |
| 1869 | New York | Greenbacks, gold certificates, the Erie ring, and the first transcontinental ticker |
| 1986 | New York | Big Bang, junk bonds, program trading, and the Monday that has not happened yet |
| 2001 | Houston | Enron's mark-to-model weather desk, bandwidth swaps, and a hurricane-prone grid |

Each era ships a full market, a coin/note cabinet, period signage, a distinct
rain palette, a new Long Tape chapter, and three city-street conditions. The
five ancient-to-modern hooks are wired into the same objective and ending
grammars as the original sixteen; `eraaudit --full` reports **21/21 eras, 0
gaps, 2 named seams**.

## 8:1 world

- **144 enemies** (18 per original archetype family), **72 friendly cast**,
  **32 props**, **8 field conditions**. The cube is drawn from the same eight
  mutators used by the street planner, so a high-rise on 1869 Broadway and a
  tenement on 1986 Broadway read as different buildings, not recolors.
- **57 grammars**, unchanged, now playing across **1,024 street-plan
  signatures per era** instead of 128. `levelcontract` checks **119/119**
  contracts and 1,024 signatures per era.
- **180 coin/note plates** across **21 markets**, 12–15 designs per market.
  The v0.70 house engravings are generated lossless WebP with transparent
  corners; `moneytest` decodes every plate and asset in Chrome.
- **200 public-domain MIDI tracks**: the existing 50 plus **150 original CC0
  house studies**, all deterministic, all parseable, all lazy-loaded through a
  165 KB manifest. No missing-file rows, no filler, no non-public-domain
  material.

## Long Tape

The long view now runs the **thin poster curve to 1920** and the **Shiller
real price series from 1921 to 2016**, anchored at 1920. The thick forecast
arrows at the far right are gone; nothing in the mechanics reads the series.
`longtapetest` passes **17/17**, including the visible 1929–32 crash and the
2016 endpoint at **0.798**. The rest of the course to the left of the removed
arrows is free for game content; no downward black diagonal is retained.

## Late addition: the holographic Bitcoin

After the first ship gate, the request changed: the background Bitcoin should
be a deliberately **photorealistic** object in a mostly vector game, with a
holographic scintillation brighter than every ordinary falling or rising coin,
and its cast light should reach the dull money around it.

- **One CC0 photograph.** Rawpixel's *Dark Bitcoin Coins* (CC0 1.0) is cropped
to the front disc, lifted to platinum, and shipped as
`live/assets/holo/bitcoin-cc0.webp`. No stock footage or paid render is used.
- **Every era.** One `HoloBitcoin` cameo drifts through `CoinRain` in every Play
scene, from Amsterdam 1602 to The Network 2026. It is ambient scenery: no
pickup, no score, no collision. The field's own `₿` pieces shimmer separately.
- **Scintillation.** The disc turns on its vertical axis; three cropped additive
copies of its own photograph travel across the face in cyan, magenta and gold,
clipped to the coin silhouette. A tight aura, four chromatic rays and an
edge-on white flash make it read brighter than the ordinary rain without
becoming a gameplay beacon.
- **Cast light.** `lightAt()` returns an inverse-square colour/strength over
280 px. `CoinRain` and `CurrencyField` sample the same source, so nearby notes
and coins lift their tint and alpha while the Bitcoin passes and settle back
afterward.
- **Moon rover contact.** The rover drawing is lifted by its wheel clearance, so
the tyres rest on the terrain contour instead of a few pixels below it.
- **Gate.** `tools/holotest.mjs` passes **12/12** in the Bitcoin market and in
Amsterdam; `crouchtest` passes **7/7**. `_smoke/holo-bitcoin.png` and
`_smoke/holo-amsterdam.png` are the visual evidence.

## Money, ledger, and moon

- **Ledger:** 187 entries, **1,496 links**, all rendered from the owning
  modules. `ledgertest` passes.
- **Moon:** the Apollo level remains non-economic, with the real dates and
  appropriations. The crater test now derives its threshold from `maxHull`
  instead of a hardcoded hull value; `moontest` passes.
- **Special level:** `specialtest` **45 PASS**.

## Gates

- `eraaudit --full`: **21/21**, 0 gaps, 2 named seams.
- `levelcontract`: **119/119**, 1,024 plans per era.
- `midi --check`: **200/200** rows parse.
- `longtapetest`: **17/17**.
- `portaltest`: **20 PASS**.
- `streetvarietytest`: **60/60** with 21 eras and 1,024 plans.
- `taketest`: **23/23**, zero page errors.
- `holotest`: **12 checks, PASS** in Bitcoin 2026 and Amsterdam 1602.
- `promocheck`: **PASS**, v0.70 deck **103 images / 4 videos**, mandatory
  630×500 capsule and icon.
- `polybudget`: **314.0 MB / 405 files** against the 500 MB itch cap;
  **31,742** real Malbolge lines (≥ 8,000), **0** embedded MIDI data URIs.

The full battery result and desktop proof are recorded in
`docs/TEST_RECEIPT.md` at the end of this cut.

## Artifacts

| Artifact | Bytes | Readable |
|---|---:|---:|
| `EconLander-v0_70-itch.zip` | 301,647,883 | **287.7 MiB** |
| `EconLander-v0_70.zip` | 2,270,257,012 | 2.11 GiB |
| `EconLander-v0_70_ARCHIVE_FULL.zip` | 2,495,228,980 | 2.32 GiB |
| `EconLander-v0_70-win-unpacked.zip` | 627,102,263 | **598.1 MiB** |
| `dist-desktop/EconLander-v0_70-win-portable.exe` | 557,978,168 | **532.1 MiB** |

Packaging cuts the **itch ZIP first**, then the full archive, the archive-plus,
and the Windows depot; the portable EXE is a desktop sibling, not the release.

## Verification

- **Full battery:** `node tools/battery.mjs _out/battery-v0.70-final2` →
  **39/39**, exit **0**, `BATTERY DONE 39 ok / 0 not`. `riders` flew
  **58 planes / 0 page errors** in 565.0 s; `holotest` passed **12/12**;
  `modetest` booted **57/57** grammars with no page errors; `perftest` measured
  **37.1 fps** at 4× CPU (splash reference 56.5).
- **Desktop:** `dist-desktop/EconLander-v0_70-win-portable.exe`,
  **532.1 MiB** (557,978,168 B), built by `npm run dist`. `deskcheck` boots the
  packaged app and verifies asar `0.70`, the 132 Opus twins, the Opus resolver
  and title music.
- **Ship:** `node tools/ship.mjs --no-package` → **6/6**, `SHIP DONE green`.
  The four archives start `PK\x03\x04`, pass `unzip -t`, and the status is
  **12/12, 100%**.

## What was not touched

- No upload, deploy, or git push: this host carries no `.git` metadata.
- Human speaker/headphone checks and a physical low-end phone remain manual
  release steps; the 4× CPU throttle measurement is the automated stand-in.
