# EconLander 0.61 — the thirty-seven-plane cut

**Status:** shipped with v0.61. The rider probe now flies **all thirty-seven
grammars plus the warp**; the v0.60 gap ("the rider probe still covers only the
first eight grammars") is closed.

## Lander hotfix in this cut

A v0.60 lander leg could strand the player on the final pad. `goAround()` put
the ship at x=200 with only +30 fuel; the furthest pad is 952 px away and 30
fuel tops out near x≈757, so the pad was outside actual range. `goAround()` now
refills `m.fuelMax` and rewinds to `target − 0.42`, and the tape-end check runs
after `updateShip()` so a final-frame touchdown is not snatched away. See
`docs/TEST_RECEIPT.md` and `tools/rangecheck.mjs`. The parallel clear-gate audit
(`tools/boundsaudit.mjs`) found **0 of 99 positional gates** outside movement
bounds; every lander pad is inside the 34 px capture band.

## What changed

- `tools/rider.mjs` owns `ALL_PLANES`: one entry per grammar, each with a
  representative era and the control family the policy uses. A future grammar
  cannot be added without a plane: `tools/riderprobe.mjs` imports `MODES` and
  exits non-zero if any grammar is missing from the registry.
- `tools/riderprobe.mjs` starts a real session for every plane, drives the
  same keyboard rider the takes use, and writes `_smoke/riders.json` plus
  `_smoke/riders.ok`.
- The policy gained families for the full-canvas field modes, the road modes
  (Up is throttle), the platform modes (Up is a jump), the tower (Up is a
  ladder), the lasso, and the generic two-axis rooms. The lander, scroll,
  polar, oblique and rover rules are unchanged.
- The battery's `riders` step now allows the full sweep and still fails on any
  page error.

## The 0.61 sweep

Command: `RIDER_SECONDS=6 node tools/riderprobe.mjs`
Seed: `501622107` · one browser · 38 rows · **0 page errors** · exit 0.
Progress is tape progress after six seconds; points are the delta banked in
that window. Scores vary between runs because the game's spawn RNG is not
seeded, so this is a coverage and legibility instrument, not a benchmark.

| Grammar | Family | Era flown | Progress | Points | Hull |
|---|---|---|---:|---:|---:|
| LUNAR LANDER | surface | amsterdam1602 | 0.52 | 4 | 58 |
| SCRAMBLE | scroll | london1720 | 0.22 | 41 | 100 |
| GYRUSS | polar | paris1720 | 0.26 | 174 | 100 |
| ZAXXON | oblique | vienna1873 | 0.28 | 39 | 100 |
| VIEWPOINT | oblique | tokyo1989 | 0.20 | 2 | 100 |
| SECTION Z | scroll | berlin1923 | 0.48 | 57 | 100 |
| VANGUARD | vertical | newyork1929 | 0.22 | 26 | 100 |
| MOON PATROL | rover | moon1969 | 0.25 | 47 | 100 |
| STATION BREACH | field | moscow1998 | 0.28 | 671 | 100 |
| THE HANDOFF | field | newyork2008 | 0.31 | 147 | 100 |
| CAPTURE LOOP | lasso | london1720 | 0.27 | 2003 | 100 |
| CONTAINMENT | field | moscow1998 | 0.06 | 16 | 100 |
| DOGFIGHT | field | newyork1929 | 0.24 | 202 | 100 |
| ARMOR DUEL | field | chicago1893 | 0.21 | 205 | 100 |
| SEA PATROL | field | genoa1622 | 0.23 | 24 | 100 |
| CIRCUIT | road | mexico1994 | 0.62 | 208 | 100 |
| INTERCEPTOR | road | boston1775 | 0.51 | 23 | 100 |
| CHECKPOINT RUN | road | chicago1893 | 0.50 | 1133 | 100 |
| THE LABYRINTH | field | vienna1873 | 0.25 | 24 | 100 |
| ORBITAL WATCH | field | tokyo1989 | 0.33 | 38 | 100 |
| GRAVITY WELL | field | bitcoin2026 | 0.31 | 27 | 100 |
| THE INTRUDER | rooms | boston1775 | 0.14 | 8 | 100 |
| THE AFTERMATH | rooms | berlin1923 | 0.34 | 3 | 100 |
| THE DESCENT | platform | budapest1946 | 0.17 | 120 | 100 |
| THE INHERITANCE | field | genoa1622 | 0.18 | 200 | 100 |
| THE TOWER | tower | newyork2008 | 0.28 | 5 | 100 |
| THE ISLAND | platform | mexico1994 | 0.42 | 10 | 100 |
| CANAL RUN | field | amsterdam1602 | 0.04 | 21 | 100 |
| THE CROSSING | field | boston1775 | 0.04 | 519 | 100 |
| TRACKED COLUMN | field | moscow1998 | 0.05 | 41 | 100 |
| THE RELIEF | field | budapest1946 | 0.26 | 0 | 100 |
| CLOCKWIND | field | london1720 | 0.20 | 24 | 100 |
| SECOND CENTURY | field | newyork1929 | 0.23 | 272 | 100 |
| ORBITAL ESCORT | field | bitcoin2026 | 0.32 | 188 | 100 |
| DUAL FRONT | field | berlin1923 | 0.27 | 169 | 100 |
| DECK BATTLE | field | genoa1622 | 0.16 | 18 | 100 |
| ROTOR WING | field | moon1969 | 0.23 | 33 | 100 |
| THE WARP | transition | — | 0.31 | — | — |

Warp: tunnel seen, arrival in 1.7 s, playable.

## Findings the sweep paid for

1. **Road-mode money was unreachable.** `spawnCoin`/`spawnCommerce` placed
   road coins at `y = 400` while the car's line is `y = 520`. The 120 px gap
   sat outside the 60 px magnet, so Circuit, Interceptor and Rally could not
   bank a coin. They now spawn on the car's line at `roadX(520)`.
2. **Room-mode money used ridge coordinates.** Intruder and Aftermath drew
   rooms but spawned pickups on `ridgeAt(x)`, a line those grammars never
   draw. They now spawn in the open floor plan.

Focused re-probe of the affected five grammars, same seed and window:

| Grammar | Before | After |
|---|---:|---:|
| CIRCUIT | 130 | 208–257 |
| INTERCEPTOR | 0 | 23–24 |
| CHECKPOINT RUN | 120 | 1048–1133 |
| THE INTRUDER | 14 | 119 (focused) |
| THE AFTERMATH | 21 | 3–19 (still thin) |

The ranges are two runs. They are evidence of reachability, not a balance
guarantee.

## Still thin, and honestly labelled

> **Resolution, v0.69.** The objective-table findings below were the 0.61–0.68
> state. 0.69 adds one nearest-objective cue read from the counters' own
> arrays: a pulsing ring, a dim dotted tether and a `NEXT <TARGET> <N>PX` HUD
> readout across **38 grammars**, including containment's core. `beacontest`
> proves a blind keyboard pilot can close distance or take an objective. What
> remains unaddressed is only the progress/defence grammars with no discrete
> target (Island, Scramble, Sea Patrol); their cue is the `% TAPE` line.

- **CONTAINMENT** scored 16: the rider deflects with Space but does not
  prioritise the falling particles, so it does not read the defensive grammar
  in six seconds.
- **THE AFTERMATH** remains thin; the rider seeks coins but does not choose
  which walls to purge.
- **THE TOWER / THE ISLAND / THE RELIEF** scored low in the single pass. The
  rider cannot see ladders, the heat clock or the dog-tag objectives in the
  snapshot. These are rider-legibility findings, not page errors.
- **LUNAR LANDER** can score almost nothing and still land a pad; the note is
  score-led, so read the landing column too.

No grammar crashed. All 38 rows reported a live `Play` scene at least once,
and the probe exited 0.

## Reproduce

```bash
npm run serve                       # http://127.0.0.1:8080/
RIDER_SECONDS=6 node tools/riderprobe.mjs
node tools/battery.mjs              # includes the riders step
```

Output: `_smoke/riders.json`, `_smoke/riders.ok`, `_out/battery-v0.61/riders.log`.
