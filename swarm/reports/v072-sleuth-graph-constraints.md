# v0.72 sleuth — are the graph lines constraints? (57-grammar survey)

**Lane:** `sleuth-v0_72` · **Owner:** claude-code (read-only; findings only, freebuff applies)
**Tree read:** `live/js/scenes/play.js` at 2026-12-07 ~15:00Z (freebuff mid-edit; cite by
function and branch, line numbers drift). **Backlog:** R-20261207T144324Z ("the financial
graphs are CONSTraints … the ship can wrongly fly through the graph lines without
losing a life"); also bears on R-20261207T144400Z ("retained their lives a little too
easily with the hull points").

**Method:** for every `draw*` projection, which chart-derived polyline it strokes
(`tape.at`, `strokeSeries`, or a helper such as `scrambleFloor`/`wallL`/`seaY`); then,
in `updateShip`, whether the ship's movement branch for that grammar tests the same
surface and what contact does.

## Summary

| Class | Grammars | Contact with the drawn chart |
|---|---|---|
| **A. Solid (kill)** | scramble, sectionz (floor + ceiling) · vanguard (walls) · breach (station hull) · seapatrol (coastline) · oblique: zaxxon, viewpoint (ridge) · the 13 FIELD_MODES (tape horizon) · lander (ground → land/crash) · moonpatrol (crater pits) | `terrainKill()` → hull 0 → `die()`; **but skipped whenever `invuln > 0`** (see S1) |
| **B. Support (walk/ride on it)** | moonpatrol/minecart ground · island ground · gyruss ring | clamps the ship onto the line; correct by design |
| **C. Soft** | circuit, interceptor, rally (road edges from `roadX`) | `damage(5, 'gravel')` once per 1.0 s off-road |
| **D. Drawn across the playfield, NO collision** | **dogfight, armor, gravitywell, orbitwatch, containment, loop, facility**; hive (chamber roofs) | the ship flies straight through the chart; only the screen-edge `clamp` applies |
| E. Chart not drawn in the playfield | labyrinth/orchard/turnstile, intruder/aftermath, vault, tower/keep, icarus, rushn, netrek, blacktiger, gauntlet/2, gyromite, vsgumshoe, munchkin, venture, arkanoid, assault/assaultplus | no line to cross (the HUD scanner and environment wash are not playfield) |

## D — the eight fly-through grammars (the human's complaint, literally)

| Grammar | What is drawn (`draw*`) | Movement branch (`updateShip`) |
|---|---|---|
| dogfight | `drawDogfight`: teal horizon `y = 300 + (1 − tape) × 180` across the full width | `wrap()` both axes, no surface test |
| armor | `drawArmor`: teal ridge `y = 300 + (1 − tape) × 150`, 1.4 px | `clamp(y, TOP+70, BOT−80)`, no surface test |
| gravitywell | `drawGravity`: contour `y = 240 + (1 − tape) × 240` | gravity toward the centre; `clamp` only |
| orbitwatch | `drawOrbitWatch`: sector line `y = 240 + (1 − tape) × 240`, 1.2 px | `clamp` only |
| containment | `drawContainment`: amber core `coreY(x)`, 2 px | `clamp` only (enemies use `coreY`; the ship ignores it) |
| loop | `drawLoopField`: field `loopY(x)` | `clamp` only |
| facility | `drawFacility`: teal plan `planY(x)`, 2 px (the briefs sit on it) | `clamp` only |
| hive | `drawHive`: chamber roofs from the tape | collides with flat `hiveFloors`, not the drawn roofs |

**Suggested fix pattern (owner decides per grammar):** the cheap, uniform one is
the field-mode pattern that already exists. Sample the same function the draw
uses at `s.x`, and if the ship crosses it from its current side, call
`terrainKill('<surface name>')`. For the two-sided ones (dogfight, gravitywell,
orbitwatch, loop, containment), make the line a **barrier**: remember which side
the ship is on (`s.chartSide = sign(s.y − lineY(s.x))`) and kill on a sign flip.
That keeps the whole field reachable but makes the graph a wall you must go
around or over. Hive's roofs can stay decorative if the drawn roofs are made to
coincide with `hiveFloors`; otherwise players will read the roof as solid.
Each function already exists, so this is roughly 5–8 lines per grammar.

## S1 — Every solid chart surface is disabled during hit i-frames  (HIGH, systemic)

All terrain kills are gated: `if (this.ship.invuln <= 0) this.terrainKill(...)`
(wall, ridge, station hull, coastline, tape horizon), and `terrainKill()` itself
early-returns with a clamp when `invuln > 0` (scramble/sectionz). Moon craters
are gated the same way (see `v072-sleuth-moon-lives.md`, M1).

But `invuln` is not only the bailout grace. **Every damage hit sets
`this.ship.invuln = this.m.phase` (1.2 s by default, `core/run.js`).** So in any
busy grammar, a player who has just been shot can scrape and ride the chart for
1.2 s with no consequence. In a dense wave they are often inside some i-frame
window. `terrainKill()`'s own comment says the grace exists for *bailouts*
("A bailout grants three seconds …"), so the hit i-frames reuse it by accident.

**Suggested fix:** split the two timers.
- `s.respawnGrace` (bailout 3 s, go-around 1.5 s): the only thing terrain,
  chart barriers and craters honour.
- `s.invuln` (hit i-frames): honoured by `damage()` only.

## S2 — The i-frames are also why lives feel cheap  (MEDIUM; R-20261207T144400Z)

With `phase: 1.2`, a burst of bullets or a ram plus a shot can land at most one
hit per 1.2 s, and a shield absorbs the first hits before hull. With S1, chart
contact during those windows is also free. If the human's "retained their lives
a little too easily" is to be addressed without rewriting the hull model, the
smallest levers are:
1. fix S1 (chart contact always counts);
2. shorten `phase` from 1.2 s to about 0.6–0.7 s;
3. respawn at 50% hull (current) but with the shield empty rather than refilled
   (`die()` bailout sets `shield = m.shieldMax`).
Each is one line; measure with `perftest`-style riders before and after.

## S3 — `terrainKill()`'s grace clamp only knows two grammars  (LOW, latent)

Inside `terrainKill()`, the `invuln > 0` branch clamps `ship.y` between the
*scramble or corridor* floor and ceiling, whatever the current grammar. Today
only scramble and sectionz call it ungated, so nothing misfires. But any new D-class
fix that calls `terrainKill()` without its own `invuln` gate (as the pattern
above would) will be clamped to a corridor that isn't on screen. Either gate
at the call site, or make the clamp grammar-aware (or drop it once S1 splits
the timers).

---

Not covered: a live probe (one browser/CDP instrument at a time; freebuff owns
it) and grammars whose platforms are *built* from the tape in `buildStage`
(tower, icarus). Their drawn platforms are collision by construction, so they are not
fly-through cases.
