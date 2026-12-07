# EconLander v0.60 — the long ledger

**Date:** 6 December 2026  
**Deck:** 16 eras × 37 grammars = **592 sessions**  
**Battery:** 17/17 ok · `_out/battery-v0.60/`

## The cut

v0.60 is the largest content pass since the deck itself. Every era now draws all
**thirty-seven** grammars once, so every grammar has **sixteen levels**. The
invariant is structural, not a promise: one instance of every grammar per era
block, so no type can be short-changed.

### Ten full-canvas field grammars

CANAL RUN, THE CROSSING, TRACKED COLUMN, THE RELIEF, CLOCKWIND, SECOND
CENTURY, ORBITAL ESCORT, DUAL FRONT, DECK BATTLE and ROTOR WING. Each has three
load-bearing marks (four for SECOND CENTURY), both-axis movement over the whole
playfield, and its own in-universe rationale for why the chart is a boundary.
Influences are named only in the splash — never in a stage name, brief or HUD.

### Motion audit

- ARMOR DUEL now drives in two axes across the shelf.
- SEA PATROL flies the whole sky, not a sea-line rail.
- Moon Patrol's rover owns the whole road.
- The oblique lane is no longer a centre box.
- New field modes clamp only at the frame: `x ∈ [46, 1280−46]`,
  `y ∈ [96+26, 604−26]`.
Deliberate grammar limits (gravity, orbit, road, rover, four-floor hive) are
documented in `docs/EXPANSION_0.60.md` rather than left implicit.

### Three instruments — Z / X / C

- **Z — PULSE LADDER:** SINGLE → TWIN → FAN → FIVE-WAY PIERCE.
- **X — LANCE:** BEAM → TWIN BEAM → TRIPLE BEAM → SUSTAINED LANCE.
- **C — SEEKER:** SEEKER → PAIR → CLUSTER (splash) → SWARM.

All three work in every grammar; upgrade cores drop in every session; levels
persist in Journey saves. The splash's **THE LONG GAME** page makes them the
plot spine: liquidity, credit, reflexivity.

### Secrets and the ending

- **64 secret sigils:** one faint cow in the clouds per session (hidden like
  1943's cow), rare gold counterparties, and the triangular S pennant above
  the rally road.
- **64-cell hive mosaic:** one bit per (era, chamber), persisted with the run.
- **Four client epilogues** chosen by sigil percentage: THE UNREAD PAGE, THE
  FIRST MARGIN, THE FULL MOSAIC, THE COW IN THE CLOUDS. The victory screen
  aggregates 592 sessions into sixteen era rows and shows the mosaic, the
  sigil count and the cast's epilogue.
- **Grand win condition:** clear 592, save every mandate, paint the mosaic,
  and find as many sigils as the run allows.

### WebAssembly tape kernel

`live/js/vendor/tape.wasm`, exposed as `G.tapeKernel`. The JavaScript twin
stays authoritative on `file://`; `tools/kerneltest.mjs` proves parity to
**2.22e-16** across all sixteen eras.

## Verification

Full receipt: `docs/TEST_RECEIPT.md`; logs: `_out/battery-v0.60/`,
`_smoke/package-060.log`, `_smoke/take-060.log`, `_out/ship-v0.60/SHIP_STATUS.txt`.
Campaign 592 PASS, budget 288/0, kernel 16/0, modes 37/37, wintest PASS,
rest of the battery 17/17.

**Release artifacts:** four PKZIP-verified archives, the 0.60 portable EXE, a
52-image / 4-video promo deck in `promo/v0.60/`, and `ship.mjs` **6/6 green**
with `deskcheck` confirming the packaged app reports 0.60 and selects Opus.

| Artifact | SHA-256 |
|---|---|
| `EconLander-v0_60-itch.zip` | `0a7d174edf1bc8d2edc8803b523ea9606a92a897ef90ddfc82c3205c5f73a1bc` |
| `EconLander-v0_60.zip` | `cb487e9783577beac368ea2a33d51336c32c43b7e349a4a819a51618ffd167f7` |
| `EconLander-v0_60_ARCHIVE_FULL.zip` | `40b0dbf646670e0944d01d93bde95892af5f6f3754034a44474abf8573211a51` |
| `EconLander-v0_60-win-unpacked.zip` | `efb42f59eb100ff2c519ee809694b6eaf20241d1f28545ca4740f3baea60f1d6` |
| `EconLander-v0_60-win-portable.exe` | `5c90cd89db0a6e963c5007c4d41169628ced847efd0169bde4097ff60ee445a2` |

**Not claimed:** audio-by-ear, physical phone/low-end hardware. Nothing was
uploaded; no git action was taken.

## Files

- Durable design/status roadmap: `docs/EXPANSION_0.60.md`
- Deck/budget: `live/js/data/campaign.js`, `live/js/systems/budget.js`
- Playfield: `live/js/scenes/play.js`
- Kernel: `live/js/systems/tapekernel.js`, `live/js/vendor/tape.wasm`
- Splash/ending: `live/js/scenes/splash.js`, `live/js/scenes/ending.js`
- Tests: `tools/campaigntest.mjs`, `tools/budgettest.mjs`,
  `tools/kerneltest.mjs`, `tools/modetest.mjs`, `tools/wintest.mjs`
