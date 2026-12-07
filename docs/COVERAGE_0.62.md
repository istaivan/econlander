# EconLander 0.62 — the boardwalk coverage matrix

**Status:** shipped with v0.62. The rider probe flies **all 44 grammars plus the
warp**: **45 planes, 0 page errors**, seed `501622107`, 4s per plane.
The seven new grammars are THE FORD, THE ORCHARD, THE KEEP, THE ROUND, THE MINE
CART, THE TURNSTILE and THE GRID.

## The 0.62 sweep

Command: `RIDER_SECONDS=4 TAKE_SEED=501622107 node tools/riderprobe.mjs`

The deck is **44 modes × 16 eras = 704 sessions**. Every era draws every grammar
once. Progress is tape progress after the probe window; points are the delta
banked in that window. Scores vary because spawn RNG is not seeded, so this is a
coverage and legibility instrument, not a benchmark.

| Grammar | Era flown | Progress | Points | Hull | Landings |
|---|---|---:|---:|---:|---:|
| LUNAR LANDER | amsterdam1602 | 0.48 | 0 | 100 | 0 |
| SCRAMBLE | london1720 | 0.05 | 38 | 100 | 0 |
| GYRUSS | paris1720 | 0.18 | 82 | 100 | 0 |
| ZAXXON | vienna1873 | 0.16 | 8 | 100 | 0 |
| VIEWPOINT | tokyo1989 | 0.18 | 0 | 100 | 0 |
| SECTION Z | berlin1923 | 0.20 | 21 | 100 | 0 |
| VANGUARD | newyork1929 | 0.37 | 53 | 93 | 0 |
| MOON PATROL | moon1969 | 0.14 | 35 | 100 | 0 |
| STATION BREACH | moscow1998 | 0.33 | 524 | 100 | 0 |
| THE HANDOFF | newyork2008 | 0.04 | 22 | 100 | 0 |
| CAPTURE LOOP | london1720 | 0.20 | 19 | 100 | 0 |
| CONTAINMENT | moscow1998 | 0.27 | 8 | 100 | 0 |
| DOGFIGHT | newyork1929 | 0.08 | 21 | 100 | 0 |
| ARMOR DUEL | chicago1893 | 0.09 | 17 | 100 | 0 |
| SEA PATROL | genoa1622 | 0.16 | 10 | 100 | 0 |
| CIRCUIT | mexico1994 | 0.54 | 157 | 87 | 0 |
| INTERCEPTOR | boston1775 | 0.34 | 14 | 100 | 0 |
| CHECKPOINT RUN | chicago1893 | 0.34 | 28 | 100 | 0 |
| THE LABYRINTH | vienna1873 | 0.19 | 12 | 100 | 0 |
| ORBITAL WATCH | tokyo1989 | 0.11 | 22 | 100 | 0 |
| GRAVITY WELL | bitcoin2026 | 0.23 | 794 | 100 | 0 |
| THE INTRUDER | boston1775 | 0.03 | 9 | 100 | 0 |
| THE AFTERMATH | berlin1923 | 0.23 | 3 | 100 | 0 |
| THE DESCENT | budapest1946 | 0.17 | 0 | 100 | 0 |
| THE INHERITANCE | genoa1622 | 0.18 | 12 | 100 | 0 |
| THE TOWER | newyork2008 | 0.11 | 0 | 100 | 0 |
| THE ISLAND | mexico1994 | 0.18 | 11 | 100 | 0 |
| CANAL RUN | amsterdam1602 | 0.16 | 155 | 100 | 0 |
| THE CROSSING | boston1775 | 0.03 | 745 | 100 | 0 |
| TRACKED COLUMN | moscow1998 | 0.04 | 156 | 100 | 0 |
| THE RELIEF | budapest1946 | 0.15 | 600 | 100 | 0 |
| CLOCKWIND | london1720 | 0.19 | 17 | 100 | 0 |
| SECOND CENTURY | newyork1929 | 0.34 | 26 | 96 | 0 |
| ORBITAL ESCORT | bitcoin2026 | 0.23 | 161 | 100 | 0 |
| DUAL FRONT | berlin1923 | 0.24 | 11 | 100 | 0 |
| DECK BATTLE | genoa1622 | 0.17 | 152 | 100 | 0 |
| ROTOR WING | moon1969 | 0.12 | 16 | 100 | 0 |
| THE FORD | boston1775 | 0.03 | 70 | 100 | 0 |
| THE ORCHARD | genoa1622 | 0.17 | 14 | 100 | 0 |
| THE KEEP | vienna1873 | 0.20 | 4 | 100 | 0 |
| THE ROUND | london1720 | 0.32 | 167 | 100 | 0 |
| THE MINE CART | chicago1893 | 0.18 | 21 | 100 | 0 |
| THE TURNSTILE | paris1720 | 0.19 | 85 | 100 | 0 |
| THE GRID | newyork1929 | 0.15 | 81 | 100 | 0 |
| THE WARP | transition | 0.31 | 0 | — | 0 |

## Findings

- The new modes boot and read in a four-second keyboard pass; the rider does not
  clear any of them in that window. THE FORD (0.03) and THE ORCHARD/KEEP are the
  thinnest first reads; they need a focused reward/legibility pass in 0.63.
- The old pragmatic findings remain: lander, zaxxon, viewpoint, loop,
  containment, armor, seapatrol, interceptor, labyrinth, intruder, aftermath,
  hive, vault, tower, island, clockwind, dualfront, rotorwing.
- **Bounds:** `node tools/boundsaudit.mjs` reports **129 positional gates, 0
  outside**, with **59 lander pads**. No clear condition is outside its movement
  rectangle.
- **Deck:** `node tools/campaigntest.mjs` reports **704 sessions, 16 eras × 44**,
  every grammar has 16 levels, every era draws all 44.
- **Boot:** `node tools/modetest.mjs` reports **44/44**, `ERRORS: none`.

## Caveats

- The probe is a commonsense keyboard rider, not a solver; a thin score is a
  legibility finding, not proof the level is unwinnable.
- No audio-by-ear, physical phone or physical low-end hardware check.
- The five new historical eras, geometric bosses and seven-level Shmup patterns are
  **not** in v0.62; see `docs/EXPANSION_0.62.md`.
