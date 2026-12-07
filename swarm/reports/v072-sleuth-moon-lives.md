# v0.72 sleuth — Moon Patrol craters + the extra-life cap

**Lane:** `sleuth-v0_72` · **Owner:** claude-code (read-only; findings only, freebuff applies)
**Tree read:** `live/js` at 2026-12-07 ~14:58Z (freebuff mid-edit on `play.js`; cite by
function name, line numbers drift). **Backlog:** R-20261207T144753Z (craters),
R-20261207T144428Z + R-20261207T144513Z (extra life).

---

## M1 — The rover crosses craters "with impunity" whenever `invuln > 0`  (HIGH; matches the human's report)

**Where:** `PlayScene` physics, the `moonpatrol || minecart` branch:
`if (crater && s.onGround && s.invuln <= 0 && !this.dead) this.craterFall(crater);`

**Why it happens:** `invuln` is granted generously:

- every damage hit: `this.ship.invuln = this.m.phase;` → **1.2 s** at base
  (`core/run.js` default `phase: 1.2`; any upgrade that raises `phase` lengthens it);
- every bailout: `this.ship.invuln = 3;` → **3 s**;
- every go-around: `Math.max(invuln, 1.5)`.

While it is live, the crater test is skipped and `moonGroundAt()` has no dip, so
the rover is drawn rolling flat across the black bowl. After one boulder hit,
the next crater or two (≈385 px apart on average; cycle 1540 px / 4 craters)
are free. That is exactly "walking across some crater holes with impunity".

**Repro:** Moon Patrol grammar, take one boulder hit, then drive at the next
crater without jumping. No death. Same after any bailout for 3 s.

**Suggested fix (owner decides):**
1. Drop `s.invuln <= 0` from the crater test. A pit is terrain, not an enemy;
   i-frames should protect from shots and contact, not gravity.
2. To avoid a death loop, make the moonpatrol bailout respawn crater-safe:
   pick the first `x ≥ 300` where `moonCraterAt(x)` is null for the rover's
   footprint, plus about 120 px of lead before the next crater mouth. Today it
   respawns at a fixed `x = 300`, which can be inside a bowl.
3. Optional: while `invuln > 0` over a crater, play a short "dip and bounce"
   rather than a flat roll, so the visual never shows a wheel on thin air.

## M2 — The zoom wheel teleports every crater (and can drop one under the rover)  (MEDIUM)

**Where:** `moonCraterAt()` and the crater loop in `drawMoon()` both compute
`scroll = this.progress * 2300 * this.timeZoom` **fresh every frame**. The wheel
handler multiplies `timeZoom` by 1.35 per notch (range 0.1–40) and is live in
every grammar, including moonpatrol.

**Effect:** at `progress = 0.5`, one notch from 1.0→1.35 shifts the crater
field by 0.5 × 2300 × 0.35 ≈ **400 px instantly**. A crater mouth can land under
a grounded rover; with M1 fixed, that is an instant death with no chance to
jump. The other way round, 0.1× slows the crater scroll tenfold, which
trivialises the level, and 40× makes it unjumpable. The ground contour
(`moonP()` uses `0.18 * timeZoom`) also re-shapes instantly under the wheels.

**Suggested fix:** integrate the crater scroll instead of deriving it:
`this.moonScroll += dProgress * 2300 * zoomFactor` once per frame, and have both
`moonCraterAt()` and `drawMoon()` read `this.moonScroll`. The zoom then changes
the *speed* but never teleports a pit. Consider clamping the moonpatrol crater
speed factor to something like [0.6, 2.5] so the lens stays a chart tool and
not a difficulty dial.

## L1 — The "9th extra life is the last" cap is lost on save/resume  (MEDIUM; human's explicit rule)

**Where:** `checkExtraLives()` sets `run.lifeCapReached = true`, but:

- `core/state.js` `makeJourney(run)` serialises `lives`, `nextLifeAt` and
  `lifeStep`, **not `lifeCapReached`**;
- `PlayScene.rebuildFromJourney(j)` restores those three, **not
  `lifeCapReached`**;
- journeys are written on pause (`scenes/pause.js`), on death, and at stage
  close (`makeJourney` in `play.js`), and read back by `data_.resume`.

**Effect:** reach 9 → cap set → bail out a few times (lives 6) → save and
resume. `lifeCapReached` comes back `undefined`, `this.lives < 9`, and because
`nextLifeAt` froze at the threshold where the cap fired while the score kept
climbing, the `while (score >= nextLifeAt)` loop **grants lives back to 9 in one
frame**, with a burst of EXTRA LIFE toasts. The human's rule ("the 9th one
granted being the last they ever get in the session") is broken by any resume.

**Suggested fix:** add `lifeCapReached: !!run.lifeCapReached` to
`makeJourney()` and `lifeCapReached: !!j.lifeCapReached` to
`rebuildFromJourney()`, with `lifeCapReached: false` in `createRun()`.
Optional belt and braces: if a restored journey has `score >= nextLifeAt` with
no cap, advance `nextLifeAt` past the score without granting.

**Also noted (low):** the cap compares the scene's `this.lives`, which is
`run.lives + this.m.lives` at scene start. A modifier that grants `+lives` can
therefore trip the cap at fewer than nine ladder-earned ships. That's fine if
intended; mention it in the tutorial or help text if not.

---

## Not yet covered

- The graph-line constraint survey (R-20261207T144324Z): which of the 57
  grammars treat the chart line as solid. Next in this lane.
- No live probe was run (one browser/CDP instrument at a time; freebuff owns
  it). Each repro above is from reading the code.
