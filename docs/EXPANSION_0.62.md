# EconLander 0.62 — the boardwalk cut (build contract)

**Status:** v0.62 shipped the **seven grammar / 704-session first wave**. The
five new historical eras, the geometric miniboss/end boss ladder, and the
seven-level Shmup pattern matrix are **not** in 0.62; they are deferred to 0.63
and are marked **[0.63]** below. Do not cite them as shipped.

## 1. Why the deck grows

`live/js/data/campaign.js` has **`SESSIONS_PER_ERA = 44`** and
`MODES.length = 44`. The generator slices `MODES` to the session count, so any
new grammar must raise the constant or it silently disappears from every era
block. v0.62 uses:

- **44 modes**: the 37 existing grammars + 7 new ones.
- **16 eras** (the existing historical windows), not 21.
- **44 × 16 = 704 sessions**; every era draws every grammar exactly once;
  every grammar gets 16 levels.
- `CAMPAIGN_LENGTH` and all `/704` labels derive from the constants; the old
  `/592` copy is gone from the live UI.

The new modes are full `MODES` entries, not hidden variants, because the
standing ask is equal levels per type. They reuse a family implementation but
each has its own name, objectives, rider plane, bounds row and environmental
read.

## 2. The seven new grammars

Commercial titles appear only in the splash influence notes. In-level names
are the game's own.

| New mode key | In-game name | Family / mechanic | Clear condition |
|---|---|---|---|
| `ford` | THE FORD | hopping lanes over road and river; five home slots | fill all five homes before the clock; each hop is a discrete step, not free flight |
| `orchard` | THE ORCHARD | dig-and-collect maze; fruit and pursuers | collect every fruit; a pursuer can be trapped by finishing a tunnel |
| `keep` | THE KEEP | platform keep; keys open the upper floors | carry all three keys to the top door |
| `round` | THE ROUND | looping maze; collect the circuit dots | close the round with every dot taken |
| `minecart` | THE MINE CART | rail rider; jumps, gaps and switches | reach the end of the rail with the cargo intact |
| `turnstile` | THE TURNSTILE | rotating-gate maze; gates turn on a step | collect all flowers and open the centre |
| `grid` | THE GRID | paint every corridor edge of a grid | paint the full perimeter; enemies can un-paint a line |

Family reuse is deliberate: `ford` uses the crossing field's full-width
movement; `orchard` and `turnstile` use the labyrinth wall/gap code;
`keep` uses the tower floors/ladders; `round` uses the loop/lasso capture
verb; `minecart` uses Moon Patrol's ground and jump; `grid` uses the field
movement and a painted-cell mask. The new verbs are the **discrete hop**,
**dig**, **key carry**, **gate rotation**, **rail switch** and **paint**, not
seven new physics engines.

Each mode adds, in the same change:

1. `MODE_NAMES` entry and a `MODES`-driven deck row;
2. `buildObjectives()` data;
3. `updateShip()` and clear gate;
4. draw function / glyph family;
5. HUD control hint;
6. **two** rider planes? No — exactly one `ALL_PLANES` row;
7. `tools/boundsaudit.mjs` `BOUNDS` row and objective cases;
8. coverage matrix row and a promo frame;
9. battery/rider budget: the sweep grows from 38 to 45 rows.

## 3. **[0.63]** Five new historical eras and events

The 0.62 deck stays at 16 eras; adding these five would raise the deck to 924
(21 × 44) and is deliberately not done in this cut.

The new levels need their own financial air, not a generic backdrop. Each era
is a real or semilegendary window with dated anchors and at least three
mechanical events.

| Era | Window | Justifying event(s) | New modes it can host |
|---|---|---|---|
| **PHRYGIA 700 BC** | semilegendary | Midas' gold touch; the first "everything I touch turns to money" inflation | `orchard`, `minecart` |
| **SARDIS 550 BC** | Croesus, before coinage conventions | Croesus' mint and the oracle's "a great empire will fall" | `keep`, `turnstile` |
| **NEW YORK 1869** | Gilded Age | Fisk and Gould corner gold; Black Friday | `grid`, `round` |
| **NEW YORK 1986** | junk-bond decade | Boesky/Milken arbitrage and the insider-trading prosecutions | `ford`, `round` |
| **HOUSTON 2001** | Enron collapse | mark-to-market, SPEs, the shredder | `grid`, `keep` |

The ancient eras intentionally predate stock markets. They are **mythic
financial history**, not modern exchanges: cowrie/ingot units, temple venues,
oracle events, and a barter-to-coin arc. The Gilded Age and 1986 eras link to
the existing New York 1929/2008 lineage; Houston 2001 links to the 2008 crisis.
Each new era supplies anchors, `eventsForStage` rows, currency, venue, clients,
coin plate, palette and music concept, exactly like the current 16.

## 4. **[0.63]** Minibosses and the end boss

The existing boss is one three-tranche Shadow Bank, only on an era's last
session. v0.62 replaces the single silhouette with **era-keyed geometric
villains** and a final campaign boss. They are vector constructions first:
simple polygons, arcs, rails and ledger lines, readable at 1280×720.

Design rule: the shape is the **joke about the wrongdoing**, not a likeness.
No faces, no named likeness, no corporate logos. A caption names the archetype
and the historical event; the splash influence note cites the era.

| Boss | Shape | Attack grammar | Historical hook |
|---|---|---|---|
| **THE GOLDEN TOUCH** | a hand made of five expanding concentric arcs; anything it touches becomes a rigid gold polygon | turns one lane of bullets into slow gold blocks; blocks can be shot back | Midas |
| **THE ORACLE'S MINT** | a coin press with a serpentine die | stamps expanding rings; the ring's gap is the only safe lane | Croesus |
| **THE CORNER** | two rails meeting at an acute angle, with a gold wedge in the jaws | closes the angle; the player must break the wedge, not the rails | Fisk & Gould, 1869 |
| **THE ARBITRAGEUR** | a briefcase whose handle is a prison bar and whose latch is an arrow | fires paired shots that swap lanes; the pair is the tell | Boesky / Milken |
| **THE SHREDDER** | a stack of paper with teeth and an "E" folded into a spiral | emits paper strips that become solid after a beat; the gaps are the ledger | Enron, 2001 |
| **THE END: THE CORNERED MARKET** | a Möbius ledger / Klein-bottle octagon assembled from every prior boss's polygon | cycles the five miniboss patterns, then exposes the seam where the ledger meets itself | the whole campaign |

Each miniboss closes its era's last session, as the Shadow Bank does now, but
with its own HP/tranche count, pattern clock, weak point and banner. The end
boss appears only after the **924th session** and replaces the current generic
ending gate. The win condition is explicit: clear all 21 era bosses, then the
Cornered Market; the ending names the player's client and the era they saved.

Boss implementation lives in a `BOSSES` data table plus one `updateBossPattern`
switch; the draw uses `bossGlyph` with a per-boss line recipe. No new physics.

## 5. **[0.63]** Weapon systems: the Shmup pattern matrix

The current Z/X/C ladders stop at four levels and three behaviors. v0.62 keeps
the keys and the shared-build promise, but expands each ladder to **seven
levels** and adds a **pattern family** per level, drawn from the 1970s–early
2000s shmup vocabulary:

| Pattern | Read | Vector form |
|---|---|---|
| single / twin | baseline | short teal bar(s) |
| three-way / five-way fan | spread | symmetric ticks |
| wide ring | area denial | open polygon ring with one gap |
| piercing lance | line | long amber line, no fade on hit |
| homing pair / swarm | chase | pink chevrons with a short trail |
| charge beam | hold/release | growing dotted spine |
| option pods | orbiting satellites | two small orbiting nodes that fire |
| wave / snake | timing | sine-offset dots |
| bomb / screen clear | panic | expanding ring + flash |

Implementation: `WEAPONS[kind].levels` becomes seven named rows; each row
selects a `pattern` from a small shared table and a `visual` recipe. The
existing `fireSystem()` shot objects gain `pattern` metadata; the draw branches
on the recipe. All grammars share the ladders, but mode-specific aim (up,
forward, radial, orbit-inward) is unchanged.

**Visibility bug guard.** The user report "can't see the bullets firing in
some contexts" is two different things:

1. The **Dark Pool** card intentionally makes player shots invisible until
   they hit. That is a card effect, not a render failure; v0.62 adds a
   persistent HUD chip and a muzzle-flash ring so the player knows the weapon
   is firing, without revealing the projectiles.
2. Real contrast failures: teal shots on teal tape, amber on gold, one-pixel
   lines at 6× CPU. Every pattern gets a dark halo, a minimum 2 px core and a
   contrast check against the era palette. A new `weapontest` fires every
   pattern in every palette and samples the rendered pixels; a missing bullet
   is a test failure, not a visual opinion.

No new keys: Z/X/C stay. The earlier "three more weapons" ask is satisfied by
depth, not by adding a fourth key cluster the keyboard does not have.

## 6. Win conditions and progression

**Shipped in 0.62:** a session clears by its mode's own gate (pad, hatch, door,
marks, seals, organs, core, homes, keys, dots, rail end, flowers, painted
perimeter). The campaign clears after all **704** sessions; the existing
client/era/initials flow is unchanged.

**[0.63]** An era boss gates its era; all **21** era bosses and the Cornered
Market gate the grand win; the ending reads the boss ladder and the 64-sigil
percentage; Journey saves persist boss defeats and painted-grid state, with a
save migration tested against a 0.62 save.

## 7. Acceptance contract

**Actual 0.62 gates (all green):** `campaigntest` 704 / 44 modes / 16 eras;
`modetest` 44/44; `riderprobe` 45 planes / 0 page errors; `boundsaudit` 129
gates / 0 outside / 59 pads; `rangecheck` OK; `landtest`, `wintest`, `playtest`,
`flowtest`, `uxtest` PASS; `promo` 48 frames; `ship.mjs` 6/6 after packaging.
The `battery.mjs` aggregate was not rerun end-to-end; individual gates were run
by hand (see `docs/TEST_RECEIPT.md`).

**[0.63] additional gates:** `levelcontract` (OpenCode's probe), `weapontest`
(patterns in every era palette; Dark Pool detectable as a card state), and the
five-era asset budget. The deck must stay at `SESSIONS_PER_ERA === MODES.length`.

## 8. What shipped, and what is next

The 0.62 wave is the whole boardwalk at **44 modes / 704 sessions**: all seven
grammars, the 16 existing eras, the environmental layer and the visibility
pass. No era, boss or weapon-matrix work was included.

The next cut (**0.63**) adds the five eras (raising 44 × 21 to **924**), the
boss ladder and the seven-level weapon matrix. It is one content cut, not
three micro-patches: 0.62 is complete as shipped.
