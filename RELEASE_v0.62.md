# EconLander v0.62 — the boardwalk cut

**Released locally:** 5 December 2026 (PT)
**Deck:** 16 eras × 44 grammars = **704 sessions**
**Ship:** `node tools/ship.mjs` → **6/6 green**
**Upload:** none. Nothing was uploaded; there is no git repository in this
workspace, so nothing was committed or pushed.

## What this cut contains

- **Seven named grammars, equal to every other grammar:** THE FORD (five homes),
  THE ORCHARD (fruit maze), THE KEEP (three keys), THE ROUND (circuit dots),
  THE MINE CART (rail), THE TURNSTILE (rotating gates) and THE GRID (painted
  perimeter). Each is a full `MODES` entry with its own objective, spawn path,
  rider plane, bounds row and environmental read; they reuse the existing family
  engines rather than adding seven new physics engines.
- **`SESSIONS_PER_ERA = 44`**, equal to `MODES.length`. The deck is **704**;
  every era draws every grammar once and every grammar gets 16 levels. The old
  silent-slice failure cannot drop a new grammar.
- **Environment layer:** ford water and five banks, orchard trees, keep banners,
  mine-cart rails, turnstile bars, grid cells, one green friendly guide per new
  grammar (+18 shield), and shared hostile traffic.
- **Visible bullets:** player shots carry a dark halo and a muzzle flash; the HUD
  names the intentional **DARK POOL** stealth state so it cannot be mistaken for
  a missing render.
- **Coin/note plates fixed.** The imported public-domain numismatic and
  paper-money data had been unused; each plate is now composited inside the
  vector coin rim or note border, clipped and texture-refreshed asynchronously.
- **HUD legibility:** ticker, local date rail, rover ticks, axis caption and
  proximity hint raised from 6–6.5 px to 8–9 px with higher contrast.
- Fresh `promo/v0.62`: **52 images + 4 MP4s**. Long take **293.07 s**, short take
  **74.42 s**, both 0 page errors; `taketest` **23/0**; `promocheck --deep` OK
  across 12 releases.

See `docs/TEST_RECEIPT.md` for evidence and the honest battery limitation,
`docs/COVERAGE_0.62.md` for the 45-plane rider matrix, and
`docs/EXPANSION_0.62.md` for the 0.63 items that are deliberately **not** here.

## Verification summary

- `node tools/campaigntest.mjs` — **704 sessions**, 16 × 44, every grammar 16.
- `node tools/boundsaudit.mjs` — **129 gates / 59 pads / 0 outside bounds**.
- `node tools/riderprobe.mjs` — **45 planes / 0 page errors**.
- `node tools/modetest.mjs` — **44/44**, `ERRORS: none`.
- `rangecheck`, `landtest`, `wintest`, `playtest`, `flowtest`, `uxtest` — PASS;
  win screen reads **704 OF 704 SESSIONS CLEARED**.
- `node tools/taketest.mjs` — **23 passed / 0 failed**.
- `node tools/promocheck.mjs --deep` — **12 releases clean**.
- `node tools/ship.mjs` — four ZIPs PKZIP-verified, portable EXE present,
  deskcheck reports `VERSION = '0.62'` and **132 Opus twins**, packaged title
  scene boots.

## Artifacts

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| `EconLander-v0_62-itch.zip` | 299,510,824 | `8e7b692b40d1700a6bd01590412574199c4e220720434c2f81eef03def744a94` |
| `EconLander-v0_62.zip` | 1,129,315,691 | `e5f879629c8a9c4d019009623d197f8b325851a513c208f7eefdd74791310ef8` |
| `EconLander-v0_62_ARCHIVE_FULL.zip` | 1,333,755,530 | `3d79a6e245c8ec65aa67c2fcbcff76a78e4693a4b17f7002acb9419634afc1f0` |
| `EconLander-v0_62-win-unpacked.zip` | 625,018,317 | `29dd7c0fba126006f3815adcc48b68610883e0478935676caa89b67dc5ad93bc` |
| `dist-desktop/EconLander-v0_62-win-portable.exe` | 555,902,508 | `59a34f44a9a092f004e37cb01b1b7bae553db2049868a2c29ca53af813aa9da1` |

Hashes were recorded **after** packaging. This note is at the repository root
and is not inside the shipped archives, so it cannot stale itself.

## Held for 0.63 and the queued backlog

The five new historical eras (Phrygia/Midas, Sardis/Croesus, New York 1869
Fisk–Gould, New York 1986 Boesky–Milken, Houston 2001 Enron), the geometric
miniboss/end-boss ladder, the seven-level Shmup pattern matrix and the remaining
arcade-family modes are **not in v0.62**. They are saved in `ROADMAP.md` §Queue
after 0.62 and `docs/EXPANSION_0.62.md`, not lost with the chat.

The `battery.mjs` aggregate was not rerun end-to-end for this cut; the individual
gates it invokes were run by hand and are listed above, and the limitation is
carried in the receipt rather than hidden.
