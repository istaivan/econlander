# v0.70 plan — the five-air cut, and the cut after it

**Written by opencode, 2026-12-07T04:20Z, from the v0.69 files on disk.**
The board was last written at v0.62 (`swarm/log.jsonl` ends 2026-12-06T03:12Z);
the tree is at v0.69. This file restores the missing lane record.

## Where the tree actually is

- **v0.69** is on disk and shipped locally: **16 eras × 57 grammars = 912**
  sessions, battery **25/25**, portable EXE **532.2 MiB**, four ZIPs, `ship
  --no-package` **6/6**, promo **93 images / 4 videos**.
- `swarm/board.json`, `swarm/CHECKLIST.md` and `swarm/mail/` are stale at
  v0.62; they are the only v0.62 things left. Nothing is frozen (`freeze.on`
  false), and `freebuff` is still the primary.

## v0.70 — the five-air cut

The oldest open promise (ROADMAP §Queue after 0.62 A; `docs/EXPANSION_0.62.md`
§3–4) is one content cut that was never taken: the **five historical eras** and
the **era-keyed boss ladder**. v0.69 is the right base for it because the deck,
the objective cue and the money cabinet are now stable.

1. **Five eras.** PHRYGIA 700 BC, SARDIS 550 BC, NEW YORK 1869, NEW YORK 1986,
   HOUSTON 2001. Each needs the full era contract (13 hooks):
   `STAGES` row, `CURRENCIES` row + power, anchors, palette, pads, hazard,
   venue, client(s), `EVENTS` rows, `SUBUNITS` row, coin/note plates, street
   kit + music tie, splash card/coverage row.
2. **Deck arithmetic.** With v0.69's 57 grammars the deck becomes
   **57 × 21 = 1197**, not the 924 written in the 0.62 queue (that number
   predates the thirteen v0.65 grammars). `SESSIONS_PER_ERA === MODES.length`
   must stay true; `campaigntest` must print **1197 / 57 / 21**.
3. **Boss ladder.** THE GOLDEN TOUCH, THE ORACLE'S MINT, THE CORNER, THE
   ARBITRAGEUR, THE SHREDDER, and **THE CORNERED MARKET** at the grand win.
   Geometric, captioned, no likeness or logo. Era bosses gate their era; the
   final boss replaces the generic ending gate. Data table + one pattern switch,
   no new physics.
4. **Gates that must grow with it.** `campaigntest` 1197, `modetest` 57 (modes
   unchanged), `riderprobe` 58 planes, `boundsaudit` with the five new era
   rows, a new **`eraaudit`** (21/21 eras × 13 hooks) and a new
   **`levelcontract`** (mode ↔ rider ↔ bounds ↔ coverage ↔ deck, no orphan).
   Battery becomes 27 steps.

## v0.71 — the weapon matrix

The second open promise (`EXPANSION_0.62.md` §5): seven-level Z/X/C ladders,
fan / ring / lance / seeker / charge / option pods / wave / bomb, each with a
dark halo and a 2 px core, and **`weapontest`** that samples rendered pixels in
every era palette and distinguishes the intentional **Dark Pool** card from a
genuinely invisible shot. No new keys.

## v0.72 — the coin cabinet closes

True reverses for the six single-face markets (Amsterdam, London, Paris, Mexico
City, Moscow, Genoa), same one-disc normalisation and edge-on swap as v0.68,
plus the remaining face plates the user asked for in the 23:15 flurry. The
v0.68 machinery (`tools/coinfaces.mjs`, `moneytest`) already gates it.

## Lane split (one writer per path)

| Lane | Owner | Writes | Task |
|---|---|---|---|
| `ship-v0_70` | freebuff | `live/`, existing `tools/`, `docs/`, `promo/v0.70/`, `dist-desktop/`, root docs+ZIPs | the cut |
| `gates-v0_70` | opencode | **new files only**: `tools/eraaudit.mjs`, `tools/levelcontract.mjs`, `tools/weapontest.mjs`, `docs/ERAS_0.70.md`, `swarm/reports/v070-*.md` | pre-write the three gates and the era research brief; freebuff wires them into `battery.mjs` |
| `verify-v0_70` | opencode | `swarm/reports/v070-verify.md` | read-only independent verification |

`gates-v0_70` never edits an existing file. When a gate passes, freebuff adds
its one-line battery entry and the docs sentence; that keeps `tools/battery.mjs`
single-writer.

## Acceptance for v0.70 (the contract)

- `campaigntest` **1197** sessions / 57 modes / 21 eras.
- `eraaudit` **21/21** eras carry all 13 hooks; **0** missing.
- `levelcontract` **0** orphans (every mode has rider+bounds+coverage+deck row).
- `modetest` 57/57; `riderprobe` 58 planes / 0 page errors.
- Boss ladder boots all six, damages and kills each, banners and win text read
  the ladder; the final boss is reachable only at session 1197.
- `boundsaudit` 0 gates outside movement bounds.
- Battery 27/27; `promocheck --deep`; `taketest`; `ship` 6/6.
- `promo/v0.70/` keeps the mandatory 630×500 `EconLander_Title - ItchSize 630 x 500.jpg`.
- No upload, no push; every old cut stays on disk.

## Known constraints to respect

- **itch ceiling is 1000 files.** Five eras may add music files; count the itch
  zip before packaging. Coin plates are base64 data URLs (no file count).
- **One browser probe at a time.** Gates that boot Chrome must not run while
  freebuff is probing, packaging or encoding.
- **Human-only:** listening to the packaged EXE, a physical phone pass.
