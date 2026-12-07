# v0.70 — THE CABINET PACK

**Rule:** every cabinet is *morphed into the plot*, not skinned onto it. The
arcade original supplies a **grammar** — arena doors, a pushable maze, a
vertical runner — and the game supplies the market, the ledger and the people.
No original cabinet name, logo, character or likeness appears in the game. The
inspiration is credited in this design note and in the credits roll.

The pack is a set of **cabinet doors**, not eight new deck slots. The 0.70 deck
stays 21 eras × 57 grammars = **1,197 sessions**. A cabinet door opens from a
matching era (or a rare Easter-egg target), plays one complete level, and
returns to the run. That keeps every existing campaign, budget and win gate
valid while still adding the levels.

## Already in the tree

| Cabinet | State | Gate |
|---|---|---|
| **Rush'n Attack** | Mode `rushn` already existed: three landings and an extraction. The humanoid now has a real **down-arrow crouch** with a lowered muzzle and half-speed ground movement. | `tools/crouchtest.mjs` — 7/7 PASS |
| **Moon Patrol** | Already had four scrolling craters, a boulder that damages the rover, and the sky-claim trophy. Craters remain the level's jump test. | `moontest` |
| **Pengo joke** | Not yet playable. The spec below forces the door to be *likely* in Budapest 1946, the hyperinflation era. | pending |

## The eight doors

| # | Inspiration (year, maker) | In-world name | Plot morph | Grammar | Era hook |
|---|---|---|---|---|---|
| 1 | **Smash T.V.** (1990, Williams) | **THE OPEN OUTCRY** | A televised exchange floor. Each room is an auction pit; the “contestants” are bankrupt brokers; the prizes are instrument cards and bearer chips. Twin-stick waves, doors, and a running camera. | arena | `newyork1986` |
| 2 | **Total Carnage** (1992, Midway) | **TOTAL RECOURSE** | The sequel broadcast: rescue seized auditors, recover the bearer keys, then escape the clearing house. Keys open the vault doors; hostages are clients, not scenery. | arena + keys | `houston2001` |
| 3 | **Trog** (1990, Bally/Williams) | **THE TROGLODYTE LEDGER** | The oldest debt. One-screen maze; collect eight fossil eggs (the first bearer bonds) while bone-masked clerks hatch. Four doors, one screen, no scrolling. | maze | `phrygia700bc` / `sardis550bc` |
| 4 | **Pengo** (1982, Sega) | **PENGŐ** | Budapest 1946: the pengő is the punchline. Push **frozen banknote blocks** across the ice to crush inflation mites; line up three blocks for a dividend. The level is deliberately likely here. | push-maze | `budapest1946` |
| 5 | **Son Son** (1984, Capcom) | **SON SON** | A vertical ledger runner. Two ledger clerks climb the exchange shelves, collecting commodity sacks and staff charms; the screen auto-scrolls, so standing still is a loss. | vertical runner | a trade-era wharf |
| 6 | **Pirate Ship Higemaru** (1984, Capcom) | **HIGEMARU** | A bullion barge. Push coin kegs across the deck to pin creditors; the deck edges are open water. Same push grammar as Pengő, different board and stakes. | push-maze | a maritime era |
| 7 | **Route 16** (1984, Sun Electronics) | **ROUTE 16** | A maze highway of toll roads. Collect gold bars and fuel; the auditors’ cars cut off exits. The maze is the map, the car is the run. | maze-drive | `newyork1929`-adjacent |
| 8 | **Crush Roller** (1981, Alpha Denshi) | **CRUSH ROLLER** | A consolidation roller paints the exchange floor one tile at a time while debt collectors chase it. Paint every tile to close the book; the roller cannot reverse. | paint-maze | `newyork1869` / `newyork1986` |

## Why these fit the premise

- **Arena** cabinets are the exchange floor as blood sport: the crowd, the
  camera, the prizes and the doors are already in the game's vocabulary.
- **Maze** cabinets are the ledger as architecture: walls are spreads, eggs are
  bearer instruments, blocks are frozen notes.
- **Runner** cabinets are the trade route: shelves, decks and roads are the
  same fixed-camera vector language, moved vertically or sideways.
- The **economic situation stays graphical**: hills, walls, ice, vault doors,
  ledgers and coin kegs — never a spreadsheet with a health bar.

## Engines (three, not eight)

1. **`arena`** — rooms, waves, doors, keys, hostages. Serves The Open Outcry
   and Total Recourse. Reuses the existing enemy projectiles, HUD and scoring.
2. **`maze`** — grid, pushables, chasers, exits. Serves Trog, Pengő, Higemaru,
   Route 16 and Crush Roller as rulesets over one board.
3. **`runner`** — auto-scroll, platforms, pickups, one-hit hazards. Serves Son
   Son and reuses the Rush'n Attack humanoid, including crouch.

Each cabinet gets: `MODE_NAMES` label, `MODE_OBJECTIVE` line, `PAR_BY_MODE`
target, a deterministic board seed, a 20-second tutorial card, and a return
door to the run. No cabinet joins the 57-slot deck.

## Pengő probability

`cabinetDoorFor(run, stage)` is deterministic from the run seed. When the stage
is Budapest 1946, the Pengő door is offered with **70%** probability; otherwise
the era's normal cabinet door is used. The joke lands often, but a replay can
still miss it. No reroll farming: the door is decided once per stage.

## Acceptance

- `tools/cabinet.mjs` — every door opens from its era, returns to the same run,
  and never changes `CAMPAIGN_LENGTH`.
- `tools/pengotest.mjs` — Budapest 1946 offers Pengő at the documented rate over
  1,000 seeds; block push, crush and dividend all score.
- `tools/crouchtest.mjs` — existing humanoid crouch (7/7 PASS).
- `tools/moontest.mjs` — existing crater jump and boulder damage.
- `tools/budgettest.mjs` — cabinet doors add no new Ogg and no raster sheets.

## Lane

`arcade-v0_70` (opencode, research): plot hooks, era fits, per-cabinet rule
sheets in `swarm/reports/v070-arcade.md`. Implementation stays in `ship-v0_70`.
