# EconLander v0.59 — the session budget and the arcade contract

**Release:** 9th jam cut · 5 December 2026
**Author:** Douglas P. Stoothoff · © 2026, all rights reserved
**Jam:** Cozy AI 2D Sandbox ($0 Tools), submissions 4–7 December 2026

## What this cut is

v0.58 made the deck and the warp. v0.59 makes every one of those 104 sessions
an underwritten decision, and fixes what the harness proved was scaffolded.

- **A budget for every session.** `systems/budget.js` derives par, exchange
  fee, client floor and pressure from the stage alone. Par rises from roughly
  600 in the opening block to 1,700+ at the close; pressure from ~0.9 to ~1.5
  and governs hazard cadence, coin flow, commerce cadence and the enemy cap.
  The hangar prints `PAR / FEE / CLIENT FLOOR / PRESSURE`; the HUD carries
  par and fee; the clear card reports `PAR MET` or `MISSED` and pays the fee.
- **The client mandate scales.** The client's floor is no longer one flat
  number for eight sessions. It starts at 55% of the gap above the stake and
  reaches the era floor at session eight, because every session is re-staked.
- **Three extra lives and a widening ladder.** New lives at 2,000, 5,000,
  9,000, 14,000, 20,000, 27,000, 35,000 and 44,000 points; interval +1,000
  each time, reserve cap nine. The HUD prints the reserve and the next
  threshold. A bailout returns the ship to the corridor centre with grace.
- **The full field, lethally.** Scramble and Section Z no longer confine the
  ship to a small centre rectangle. The whole width is flyable, Gradius-style;
  the floor and ceiling are the tape and contact closes the position.
- **The warp is R.** W is thrust on the lander and rover; binding the warp to
  the same key made every burn ask for a tunnel. R is the rift, W is the burn.
- **The advertised effects are wired.** Eighteen passive keys and four
  one-time effects that existed only as card text now have consumers —
  `crit`, `stealthShots`, `forecast`, `tobin`, `hysteresis`, `multiplier`,
  `guidance`, `lastResort`, `capability`, `contrarian`, `efficient`,
  `knowledge`, `narrative`, `incentive`, `effectiveDemand`, `rampage`,
  `edgePenalty`, `carryRisk`, `deathPenalty`, `volCap`, `commit`, `npcShield`,
  `volScore`, `repair`, `destroyFor`, `convertScore`, `reroll`.
- **Gyruss pays.** Coins and commerce used to spawn at radius 160 while the
  ship was clamped outside 270. The money now sits on the ship's orbit.
- **Eight Ledger entries** for the card vocabulary that the deck cited
  (counterparty, leverage, credit, volatility, derivatives, trade, regulation,
  fiscal), taking the encyclopedia from 106 to 114.
- **A rider, not a script.** `tools/rider.mjs` flies with the real keyboard:
  it lands pads, leans toward money and fires at what is in front. The recorder
  uses it for both takes, samples telemetry every second, and never writes ship
  position or progress. `riderprobe.mjs` flies the nine planes and records
  where a commonsense pilot cannot read the grammar; `taketest.mjs` refuses a
  take that is only a menu tour.
- **Manual.** Two new pages, `THE SESSION BUDGET` and `LIVES AND THE POINTS
  LADDER`, plus corrected counts (46 cards, eight grammars, 104 sessions) and
  the eight new Ledger entries.
- **Promo.** The slot previously named Bitcoin was a Tokyo Viewpoint capture;
  Bitcoin is now a lander frame and Tokyo has its own slot.

Everything from 0.58 is retained: 104 sessions, seeded era order, all eight
grammars per era, dated windows, dive/climb/era/mode warp, commerce objects,
the live ticker and the era-scaled UI. Everything from 0.57 is retained: Moon
Patrol, the wheel chart lens, the 15-minute axes, the touchdown success state
and the one clock derived from the chart step.

## Verification (measured on this candidate)

| Check | Result |
|---|---|
| `budgettest` | 243 assertions on three seeds: 104 distinct windows, all eight modes per era, par/pressure rise, client floors scale, ticker follows the window |
| `cardtest` | 101 assertions: every card effect has a consumer; every card concept exists in the Ledger; directional checks |
| `campaign` | deck 104 · 13×8 · deterministic · dive/climb/era/mode reachable |
| `riders` | nine planes flown with the keyboard rider; lander lands, Gyruss now scores, Section Z grace holds |
| `modetest` | 8/8 grammars booted, no page errors |
| `warptest` | warp opens on R, pays the bonus, lands, arrival card reads |
| `commercetest` | objects spawn, collect and move score/XDR/shield |
| `playtest`, `flowtest`, `wintest`, `uxtest` | exit 0 |
| `perftest` | 6× CPU: Lander 43.0 fps, Vanguard 43.0 fps (floor 24) |
| short take | 4,473 frames / 74.54 s / `errors: 0` / 1 landing / 1 warp |
| long take | 16,833 frames / 293.08 s / `errors: 0` / 2 landings / 6 warps |

The full battery log is `_out/battery-v0.59/`; the receipt is
`docs/TEST_RECEIPT.md`.

## Artifacts

| File | Bytes | SHA-256 |
|---|---:|---|
| `EconLander-v0_59-itch.zip` | 299,472,289 | `4fcf06acea1a4f60ec443cdf7281d09b480e28112d7c2d6df6531e03c371c471` |
| `EconLander-v0_59.zip` | 864,470,709 | `9c5e66e950a0e63d0c65d2dc772a40807c683f22b785242ab14cbfc0418f8dca` |
| `EconLander-v0_59_ARCHIVE_FULL.zip` | 1,063,572,417 | `34d27ead5db3c6fae7cd8b3782eb310b6996e9c41b44935a57de9985e50299e8` |
| `EconLander-v0_59-win-unpacked.zip` | 624,980,321 | `dc963bea5061cc2f709847da77069c1863e044afb5561d6e4ae52fa7e0f022bc` |
| `dist-desktop/EconLander-v0_59-win-portable.exe` | 555,871,394 | `f09a9bee29d545c87d6fb870fbd1120fd98dcd733745d900704abd0ac79bc6df` |

Ship gate: `node tools/ship.mjs` **green 6/6** (four ZIPs PKZIP-verified, portable
EXE present, packaged app reports 0.59 and selects the Opus twin, promo deck
52 images + 4 videos, status regenerated from the artifact tree).

## Known limitations

- The rider is a commonsense pilot, not a human: it can land, collect and
  clear sessions, but its route is not a speedrun and its deaths are real.
- No human has listened to the packaged EXE or touched a physical phone.
- The low-end frame rate is a 6× CPU-throttled browser measurement, not a
  physical laptop.
- The 104-session win is proven by `wintest` at the deck's last session, not by
  a four-hour human campaign.
