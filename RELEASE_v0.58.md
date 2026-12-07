# EconLander v0.58 — the deck cut

**Release:** 8th jam cut · 5 December 2026
**Author:** Douglas P. Stoothoff · © 2026, all rights reserved
**Jam:** Cozy AI 2D Sandbox ($0 Tools), submissions 4–7 December 2026

## What this cut is

v0.57 made one clock and one Moon Patrol leg. v0.58 turns thirteen legs into a
**104-session campaign** and puts a door in every playfield.

- **13 eras × 8 sessions = 104.** `buildCampaign(seed)` shuffles the era blocks
  by seed; inside a block the eight sessions walk that era's dated anchors
  forward and draw **all eight grammars** in a shuffled order. A session is a
  3–7 anchor window of the era's tape, so a market is flown as eight different
  days rather than one long leg.
- **Any grammar on any tape.** The grammar is chosen independently of the era.
  `stage.id` is the unique session; `stage.baseId` owns currency, subunits,
  venue, palette, events, client, coin plates and music ties. Lander sessions
  are given pads where the native era had none; bosses only close an era.
- **In-play warp (W).** After 20% of a leg, W opens a vector tunnel to any
  unplayed session. The transition class is derived from the two stages —
  **dive** (surface→underground), **climb** (underground→surface), **era→era**,
  **mode→mode** — and the bonus is paid before it animates, with a rising
  seven-segment numeral. A warp re-orders the remaining deck; it never skips a
  session, so 104 cleared still means 104 flown.
- **Commerce objects.** Each era carries three objects it actually used —
  Lloyd's umbrella, VOC ledger, spice crate, quill, silver scale, telegraph,
  railway lantern, wheelbarrow, press roller, Reichsbank stamp, ticker machine,
  broker's phone, adding machine, forint ledger, slide rule, mission clipboard,
  fax, land-deed key, hand truck, cash suitcase, AAA stamp, house key,
  cold-wallet key, mining rig — as collectable vector objects with mechanical
  effects (shield, XDR, points, hyperinflation-sized nominal, void nearby
  positions, reveal the next dated shock, fuel).
- **A live ticker.** Four era symbols with deterministic moves, printed as a 2D
  ribbon in every playfield. The symbols are period jokes with real instruments
  in them: TULIP beside VOC, MARGIN beside CALL, BAILOUT beside CDO.
- **Scaled UI.** Hangar, draft, pause and HUD carry `LEG n OF 104 · Sn/8 ·
  ERA k/13`; the ending aggregates by era (sessions cleared and mandates saved
  per era); the board stores `/104`; title and splash say thirteen eras, 104
  sessions.
- **A real gap closed.** Moon Patrol had no client; the ending silently used
  the Amsterdam widow for Tranquility Base. Miss Ellery, Apollo budget
  comptroller, is the thirteenth client.
- **Everything from 0.57 is retained:** Moon Patrol, the wheel chart lens, the
  15-minute axes in the market's own money and typeface, the touchdown success
  state (victory cue, 1.15 s hold, rings, rising vector `+N`), and the session
  clock derived from the chart step.

## Verification (measured on this candidate)

| Check | Result |
|---|---|
| `campaigntest` | deck 104 · 13×8 · all eight grammars per era · deterministic seed · dive/climb/era/mode all reachable |
| `modetest` | 8/8 grammars booted, no page errors |
| `warptest` | Warp opens, pays 515 before animating, lands on the chosen session, arrival card reads `WARP · ERA → ERA` |
| `commercetest` | Amsterdam spice crate, Berlin press roller, Bitcoin cold-wallet key each spawn, collect, and move score/XDR/shield; ticker live in all three |
| `moontest` | 12/12 including the derived 15-minute clock |
| `landtest` | 6/6 touchdown success state |
| `wintest` | draft advance, 104th session touchdown, win screen, initials, title |
| `playtest`, `flowtest`, `uxtest` | exit 0, no page errors |
| `perftest` | 6× CPU: Lander 46.5 fps, Vanguard 43.6 fps (floor 24) |
| short take | 3,858 frames / 64.30 s, `errors: 0` |
| long take | 17,215 frames / 286.92 s, `errors: 0` |

The full battery log is `_out/battery-v0.58/`; the receipt is
`docs/TEST_RECEIPT.md`.

## Artifacts

| File | Bytes | SHA-256 |
|---|---:|---|
| `EconLander-v0_58-itch.zip` | 299,459,641 | `4943293f098a6edd7fa5dea74b2437b2b159832fdf0a32e1b007a87d09db7e2d` |
| `EconLander-v0_58.zip` | 754,764,558 | `cfe492c865ab3df9ef3f36195f1960bf373809380f77033e5eca37578c5dc2d1` |
| `EconLander-v0_58_ARCHIVE_FULL.zip` | 953,237,490 | `dd85f14f6ade6a2cbc3d33acbdc541bef512a9299c964f5f893bc30095ca11d2` |
| `EconLander-v0_58-win-unpacked.zip` | 624,968,003 | `8cc33a6c03745c69e49a4bdb183d007d23706783d117f37174354bef04b03e03` |
| `dist-desktop/EconLander-v0_58-win-portable.exe` | 555,864,857 | `f040e775be31617af643eba6d34134b737650f4d6130b310dd2e1cd404b0d876` |

Ship gate: `node tools/ship.mjs` green 6/6 (four ZIPs PKZIP-verified, portable
EXE present, packaged app reports 0.58 and selects the Opus twin, promo deck
50 images + 4 videos, status regenerated). Checksums: `_smoke/checksums-058.txt`.

Every earlier cut (0.50, 0.52, 0.53, 0.54, 0.55, 0.56, 0.57) remains on disk
with its own EXE and four archives. Cuts are additive; nothing is renamed onto
an older version.

## Deliberate non-goals

- No uploads. Local build, local test, local promo folder.
- No 96 bespoke tapes or venues. The ×8 is eight dated windows of the existing
  documented tape per era, one venue kit and one client per era, plus the
  era-matched commerce object set.
- No audio mux in the MP4s; both takes remain video-only by recipe.
- The WASM/UBT/polyasset pipeline stays deferred, as recorded in `ROADMAP.md`.
