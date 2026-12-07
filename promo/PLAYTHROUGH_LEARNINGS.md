# Playthrough learnings — EconLander v0.50

These are measured notes from the takes, kept so the game and the D: video
utility improve recursively. Nothing here is a claim that a failed check passed.

## 0.59 — the rider is the test, and it found real bugs

The 0.59 take stopped scripting presses and installed a keyboard-only rider
(`tools/rider.mjs`) that reads the same snapshot a player can see and chooses
keys from commonsense rules: land the next pad, lean toward money, shoot what
is in front, run from a wall. `riderprobe.mjs` flies all nine planes for six
seconds each and writes what actually happened. That recursion paid for itself
four times in one pass:

1. **Gyruss could not collect money.** Coins and commerce spawned at radius
   160 while the ship is clamped outside radius 270. The probe reported 0
   points and no paying line; the game was not hard, it was impossible. They
   now spawn on the ship's orbit (300/305).
2. **Lethal walls created a death loop.** Section Z lost all three lives in
   six seconds because a held direction key kept driving the fresh ship into
   the same wall. `terrainKill()` now respects the bailout's three-second grace
   and pushes the ship back inside instead of killing it again.
3. **A lander could clear without landing.** The tape's right edge called
   `finishLeg()` even when every pad had been missed, which made the landing
   grammar optional. The tape now holds at the last pad and offers a `GO
   AROUND`; the short take then recorded a real touchdown.
4. **A fixed spawn could kill.** The ship spawned at y=360 regardless of the
   corridor. On a session whose ceiling sat below 360 that was an instant
   terrain death. Spawn now uses the grammar's own band (corridor midpoint,
   ground, ridge).

**Learning:** a rider that can fail is worth more than a script that cannot.
The probe's notes ("did not find a paying line") are the useful signal; a
literal `await key()` tour proves only that the menu works.

**Learning:** after a key binding changes, grep the harness, not just the
game. W is thrust on the lander and rover, so the warp moved to R; both takes
and `warptest` press R, and the manual and store copy say R.

**Learning:** evidence files need distinct bytes. The long take wrote both
`RECORDER_STATE.json` and `RECORDER_STATE_Gameplay.json`, and `promocheck`
correctly flagged the folder as a duplicate. The canonical receipt is the long
tour; the short cut keeps its own per-take file.

## 1. The raw game had no recorder, but it did have a testable input path

`live/js/core/input.js` binds physical key codes on `window`, and
`window.__BLL__` exposes the live scenes and run. That was enough to build
`tools/record_take.mjs` without adding a test-only hook to the game. The only
state written by the harness is the documented run seed.

**Learning:** the game is already harness-friendly because input is centralised.
Keep it that way; do not add prompt-scraping or DOM clicks where a key exists.

## 2. Playwright's `recordVideo` was the wrong dependency

The first full take failed with Playwright's “Please run `npx playwright install
ffmpeg`” even though system `ffmpeg` was already installed. Installing the
Playwright shim would have been an unnecessary download for a tool we already
had.

**Fix:** `Page.startScreencast` over CDP, ack every frame, and pipe the JPEG
frames into system `ffmpeg`. No new dependency. The capture now reports the
real frame count and fails loudly if fewer than 30 frames arrive.

## 3. Sixty frames per second was muxed as thirty

The first CDP take produced 1,852 frames and a 61.7 s file from a roughly 31 s
session. CDP was emitting at about 60 Hz while ffmpeg assumed 30 fps, so the
video ran at half speed and every move looked robotic. Muxing at 60 fps made
the action read at human speed; that is why the 5-minute recipe uses
`-framerate 60`.

**Learning:** always measure `captureWallSeconds` versus `ffprobe` duration.
Frame count alone is not evidence of real-time playback.

## 4. The five-minute requirement is not the sixty-second jam clip

The jam page needs a short 60 s embed; the house playthrough rule needs a
5-minute video. `LONG=1 LONG_SECONDS=286` gives the long take, and
`LONG=1 LONG_SECONDS=20` is the cheap smoke test. The short take remains useful
for itch embeds but is **not** a substitute for the five-minute evidence.

The long tour deliberately mixes: title, two splash pages (and a back page),
hangar, launch, attitude/thrust impulses, fire bursts, a pause/save beat, the
draft, and the next leg. It is not fourteen identical Space presses.

## 5. One live pageerror survived the transition

Both the short and long takes recorded:

```
Cannot read properties of null (reading 'drawImage')
```

It is the Phaser 4 Text texture teardown already tracked as ROADMAP 0.51 item 1.
The video continues and the game reaches live play, but this is a real defect,
not a harness artefact. The state file records the message and the take is not
called error-free.

## 6. Store-art slug came from the folder, not the game title

`dps-playthrough storeart` wrote 45 correct images but named every file
`BitcoinLunarLanderCozyAI2DSandboxDec2026_...` after the repository folder,
even though the game is now **EconLander**. A post-pass renamed the files to
`EconLander_...`. The utility should derive the slug from `analyzeGame().title`
(or accept `--slug`) so a folder rename cannot leak the old working title onto
a store page.

## 6A. A v0.54 frame still said v0.50

The v0.54 deck's `Misc18_MidiTitle` and `Misc19_SplashMusic157` pairs both
showed **v0.50** in the bottom-right corner. They were old captures carried
forward under new filenames. `ffprobe` passed them, the filenames were valid,
and the folder was right; only looking at the pixels caught it.

**Learning:** a promo frame's version mark is part of its evidence. Recapture
the subject in the release you are shipping; do not promote an old frame because
it has the correct dimensions. The working v0.54 folder dropped those two pairs
and the v0.55 deck recaptured both subjects with `v0.55` visible.

## 6B. Duplicate bytes are not a deck

The v0.50 archive's frames 06–16 were one Amsterdam 1605 frame repeated under
seven grammar names. v0.52's `Misc16_Ending` was byte-identical to `Misc12_Draft`
at both sizes. A file count and a contact sheet both looked healthy; SHA-256
did not.

**Learning:** hash every image, not just the ones that look similar. Collapse
exact duplicates instead of relabelling them, and let the auditor name the pair.
`tools/promocheck.mjs` now fails any release folder with repeated bytes.

## 6C. Keep the short and the five-minute take separate

The package now ships both a 52.3 s short and a 299.25 s five-minute master, in
16:9 and 4:3. The short is for the itch embed; the long take is the house
evidence. They have different filenames and neither overwrites the other.

**Learning:** the two takes answer different questions. A 52-second clip can
prove the game boots and flies; it cannot prove a five-minute human-shaped tour.
Both v0.55 takes recorded with `errors: []`, so the old `drawImage` teardown did
not reproduce in this build — that is a measurement, not a claim that the
underlying Phaser lifetime risk is gone.

## 7. The packager needed a root-index switch

`tools/zipdir.py` originally required `index.html` at the root of every archive.
That is correct for the itch HTML zip, but the FULL/ARCHIVE/depot archives keep
the `live/index.html` layout. The first FULL attempt failed with “index.html
missing at archive root” even though the itch zip was valid. The writer now
takes `--require-index`; only the itch target passes it. All four archives now
begin `PK\x03\x04`.

## 8. v0.56: the lens and the success beat

- **The wheel is a lens, not a control.** `timeZoom` changes the drawn chart
  window (1–4×) and the HUD says so. It deliberately does not change
  `progress`, `sessionMinutes` or the tape rate. A take that wheels in and out
  therefore looks like a camera, not a speed hack.
- **Two axes, two jobs.** The bottom rail is time of day in 15-minute steps; the
  side is money in the market's own face, symbol and magnitude. The old rail
  mixed a date and a price into one unlabeled string, which read as decoration.
- **Discrete drawing, continuous physics.** `chartProgress` quantises the drawn
  tape to 1/96 steps. `progress` and `landingGround()` stay continuous, so the
  visible step never decides a landing.
- **One clock, not two.** `sessionMinutes` is derived from `chartProgress`
  (`step × 96 × 15`), not accumulated from wall time. Every 15-minute mark on
  the top clock is therefore exactly one slow graph tick. An independent
  `+= rate * dt * 12` clock raced through days while the graph barely moved, and
  made the labels lie about the pace.
- **A success state needs a beat.** The 1.15 s `landHold` is what makes the
  rings and rising vector `+N` legible. Without it the effect is over before the
  player looks up. The victory cue is a five-note figure, intentionally unlike
  the four-note `clear` fanfare and the low crash noise.
- **The short filename needs an explicit mode.** `record_take.mjs` always wrote
  `Gameplay`; `SHORT=1` now writes `GameplayShort`, so a short render can never
  overwrite the five-minute master.
- **Stage shifts are release-wide.** Inserting Moon Patrol at index 7 moved
  Tokyo to 9, Mexico to 10, Moscow to 11, New York 2008 to 12 and Bitcoin to 13;
  `modetest`, `wintest`, the promo Bitcoin/ending indices and all copy had to
  move together. A test that hard-codes an index is a release bug.

## 9. Next improvements (recursive)

- Fix the Phaser Text/restart lifetime (0.51 item 1); then rerun both takes and
  expect `errors: 0`.
- Have `storeart` take the title slug explicitly and emit a `slug.json` receipt.
- Add a Moon Patrol balance pass: the current UFO/rock cadence is playable but
  the first jump is the only reliably readable beat in a 60-second take.
- Consider muxing game audio into a future trailer; the current MP4s are
  video-only by design and the recipe says so.
- Add a per-beat telemetry line to `record_take.mjs` (scene, mode, held keys,
  progress) so a reviewer can see what the pilot was solving, not just the
  final state.
- Add an optional audio mux: the game's music HUD is visible, but the MP4 is
  silent. That is acceptable for the jam, not for a Steam trailer.
- Keep the 60 s and 300 s takes separate; do not let the short embed overwrite
  the five-minute evidence.

---

# 9. The design pass the take forced

Section 8 is about the recorder. This section is about the **game**, because
trying to make a purposeful five-minute take failed for reasons the recorder did
not cause. Evidence is named per point: the two play frames
(`_smoke/06-play.png`, `_smoke/07-flying.png`), the failed long take
(`_smoke/long-take.log`, `_smoke/long-take.status`), the measured artifacts in
`promo/v0.50/`, and `promo/v0.50/RECORDER_STATE.json`.

## 9.1 What the artifacts actually prove

Measured, not assumed:

- The 1280x720 16:9 master is **unreadable**: `ffprobe` reports
  `moov atom not found`. ffmpeg was never allowed to finalise it, so 2.88 MB of
  correct-looking MP4 cannot be played, uploaded, or trimmed.
- The 960x720 4:3 copy is readable: **30.27 s, 1,816 frames**, with
  `freezedetect` runs at 3.73→6.02 s and 6.02→8.57 s. The first nine seconds
  contain **4.8 s of still frame**.
- The long take exited **1** with CDP frames pinned at **2,013** from
  `t=33.51` for the rest of the log: the page died, the screencast kept
  acknowledging a frozen surface, and ffmpeg kept writing.
- `RECORDER_STATE.json` from that take: `stage: amsterdam1602`,
  `score: 32`, one `drawImage` page error, `scenes: ["Play"]`.
- `phase_marks.json` still declares `end: 300, long: true` for a take whose
  media is 30 s (4:3) and 0 s (16:9). That declaration is not backed by an
  artifact and should be treated as void until a clean take replaces it.

So the five-minute tour has **never been proven end to end**. Everything below
comes from the part that did run: the first leg, and the two short clips.

## 9.2 The first threat reads as a chart annotation

In both play frames the red ring sits at (363, 214) — identical position in
frames four in-game years apart — and the orange “coin” markers at (100, 421),
(959, 232), (1074, 318) are inert, unanimated, and drawn in the same 1 px
weight as the price line's own tick marks.

**Player cost:** a first-time player cannot separate danger from data. The
frame looks like a financial chart with circles on it, which is exactly what a
reviewer said of the build. The ship is a 20 px white outline at (640, 240); the
markers are louder than the player.

**Change:** threats get a motion signature the chart can never have — slow
pursuit, a pulse, a trail — while annotations stay static and dim. Add a 2 s
legend the first time each threat type spawns on leg 1.

**Lands in:** 0.51 content pass (visual language), no engine work.

## 9.3 The landing test happens in the busiest 40% of the screen

The skill test is a soft touchdown (“LAND UNDER 40 V-SPEED”), performed at the
bottom of the frame. That same band holds the terrain line, HULL/SHIELD/FUEL
bars, the control legend, TAPE/RATE, and the music cue. The historical caption
sits at y≈500–515 in the centre — directly in the descent corridor — and the
ship in `07-flying.png` is at y=321 flying toward it.

**Player cost:** the one moment that needs a clean readout (vertical speed,
attitude, deck) is the moment with the most competing text. The pilot watches
the bar, not the ship.

**Change:** put v-speed and attitude next to the ship as a small diegetic
readout; move the caption into the top band and fade it after 4 s; retire the
control legend after the first completed leg.

**Lands in:** 0.51.

## 9.4 The reward cadence is too thin to make a run legible

`0000010` at TAPE 53, still `0000010` at TAPE 18 in the other frame, and
`score: 32` after roughly 16 s of flight in the failed take.

**Player cost:** nothing visibly accumulates. In a five-minute video there are
about two score changes, so a viewer sees a screensaver, and the pilot has no
read on whether a decision was good.

**Change:** pay per event, not per tick. A signed verdict at each dated event —
“+18 sold the top”, “−6 caught the crash”, “held through the panic, 0” — flying
from the ship into the score. Target ten to fifteen readable pops per leg.
A negative number is better television than no number.

**Lands in:** 0.51 scoring pass (data already exists in the event table).

## 9.5 The game gives shocks, not decisions

The long tour has no in-leg choice to make. Its “human beats” are randomised key
holds plus two pause/save presses; every real decision (44 cards, 12 advisors,
12 clients) lives *between* legs. The 33 s take never left `amsterdam1602`, so
the draft beat in the recipe has never been reached from live play.

**Player cost:** a leg is minutes of steering with no decision, which is why the
recorder had to invent breathing room. There is nothing to narrate, so a
commentary track or a trailer has nothing to cut on.

**Change:** at each dated event, one two-way prompt with a 4 s window — post
collateral or liquidate, hold or hedge, ring the bell or let it run — that
changes the next 15 s of the tape. That converts ~70 shocks into ~70 decisions
using content that already ships.

**Lands in:** 0.53 (the same release as the Text-lifetime fix, since both touch
the event path).

## 9.6 The renderer dies inside the first minute of ordinary play

The freeze at `t=33.51` is ~16 s after launch, in leg 1, with no exotic input:
the recorder was doing attitude and thrust impulses. ROADMAP calls the
`drawImage` error an edge case in the harness path. The failed take says
otherwise: it is reachable in the first play session, by a pilot doing normal
things.

**Player cost:** indistinguishable from a hang. There is no error surface, no
resume, no “press R” — the same still frame a viewer would call “the game
froze”.

**Change:** a render watchdog (frame counter, not wall clock) that paints
“renderer stalled — R to re-enter” and offers a Journey load. Separately, the
harness should abort a take after 2 s without a new frame and delete the partial
MP4 instead of reporting a frame count.

**Lands in:** 0.53 (game watchdog) and `record_take.mjs` (harness guard).

## 9.7 Type is set for a monitor, delivered at thumbnail size

The HUD and legend run at roughly 8–10 px in a 1280x720 frame: the session
subtitle, the control legend, TAPE/RATE, and the music cue
(`♪ … CUE: REFLEXIVITY & BUBBLES`). The itch embed renders at 640x360, so that
type halves to 4–5 px; CRF 23 on 1 px vector strokes smears what remains.

**Player cost:** the music system — 132 curated tracks, concept-keyed — is the
most distinctive thing in the build, and its cue line is unreadable in every
delivery format. The same is true of the historical caption that carries the
game's premise.

**Change:** three sizes only (headline 28, value 16, label 11 at 1280x720), and
promote the cue to a 3 s card at leg start where it can actually be read. Mux
game audio into the trailer so the cue is heard rather than read.

**Lands in:** 0.51 (type scale), promo pass (audio mux).

## 9.8 What this pass commits us to

1. A leg must contain at least one *decision* and at least one *readable
   payout*, or a five-minute take is impossible by construction.
2. The 5-minute artifact gets a measured receipt (frames, duration, freeze
   runs, `moov` check) or it is not called evidence.
3. `phase_marks.json` is written only from a take that passed those checks;
   today's file overstates a failed take.
4. Re-run the tour after 9.2–9.6 and expect the first freeze not to appear,
   `errors: 0`, and at least two legs plus one draft inside 300 s.

*Postscript: 9.6 is fixed as of 0.52. The crash was `PlayScene.drawRails`
caching a rail `Text` on the scene instance and reusing it after restart. The
report came from the London 1719 round — the first Play re-entry — and the
leg-2 path now runs with zero page errors.*

---

# 10. Mechanics and plot: what the code says is thin

Read against the data and the scene code, not against the design notes. Each
item names the exact place the intent and the implementation disagree.

## 10.1 Event scoring is a flat ten points wearing a multiplier's name

`events.js` documents `score` as “multiplier delta for this leg (additive)”.
`play.js` does:

```js
if (f.score) this.run.score += f.score * 100;
```

That is a one-off flat bonus: `score: 0.1` pays 10 points, once. It explains the
frames exactly — `0000010` is the VOC charter's +10, still showing at tape 53
and again after the next event queue. There is no multiplier and no per-leg
curve, so the score a viewer sees barely moves for two minutes.

**Deepen:** `score` becomes a real leg multiplier applied to coin and event
payouts (`m.legScoreMult`), and a separate `bonus` key keeps flat awards. Every
payout then prints its own signed number at the ship — the readable pop §9.4
asks for, with no new content.

## 10.2 The tax takes XDR out of the score

```js
const take = this.run.xdr * f.tax;
this.run.xdr -= take;
this.run.score -= take;          // score is points; take is XDR
if (this.run.npc) this.run.npc.portfolio -= take * 0.5;
```

On a two-XDR run an 8% tax costs 0.16 points. The mechanic reads as “the state
takes your money” and plays as nothing. Worse, it confuses the two currencies
the game is built on.

**Deepen:** the tax hits XDR and the client's portfolio only, as a fraction of
banked value; the score consequence is a visible leg multiplier reduction, not
a fractional subtraction. Budapest's 20% tax should be the reason the pengő leg
is hard, not a rounding error.

## 10.3 Calm events can never calm

```js
if (f.vol) this.volMult = Math.max(this.volMult, f.vol);   // apply
this.volMult = Math.max(1, this.volMult - dt * 0.22);      // decay
```

`Math.max` on the way in and a floor of 1 on the way out means any event with
`vol < 1` — the Wisselbank opening, the Bubble Act's chill, half the “law”
entries — is a no-op. A leg can only ever accelerate. That is why the tape has
no rhythm: it is a ratchet, not a market.

**Deepen:** assign rather than maximise (`this.volMult = clamp(f.vol, 0.5, 2.8)`)
and decay toward the leg's base, so relief is a real, felt slowing of the tape.
A panic followed by a charter should *sound* different.

## 10.4 “For the rest of the leg” lasts about three seconds

`rateLock` is documented as a one-off clock-rate multiplier for the rest of the
leg. The update loop does `this.rateLock = lerp(this.rateLock, 1, dt * 0.35)`,
so a 0.7× suspension of the tulip trade is back to 1.0× in roughly three
seconds — under one tape segment.

**Deepen:** hold the lock for the remainder of the leg, or decay it over 20 s
with a visible “SUSPENDED” band on the tape. Either is fine; the docstring and
the code have to agree.

## 10.5 Two client objects, one of them decorative

`PlayScene.create` builds `this.client = clientForStage(this.stage.id)`, but the
HUD, the damage decay and the finish-leg verdict all read `this.run.npc`. The
fresh object is never used. Today they agree; the moment a client carries state
across legs they will not, and the bug will look like “the HUD lies”.

**Deepen:** delete `this.client`, keep `run.npc` as the single source, and give
it the per-leg ask (below) so the client is load-bearing rather than scenery.

## 10.6 Seventy events, zero decisions

`applyEvent` is a switch of physics impulses: volume, spawns, shield, fuel, tax,
flash. The headline is a banner. The player is never asked anything, and every
real choice (44 cards, 12 advisors, 12 clients) lives between legs.

That is the mechanical reason the five-minute take had to be padded with random
key holds: there was no decision to film.

**Deepen:** one two-way prompt per dated event, four-second window, effects that
flip sign. “NAKED SHORTING BANNED — enforce / look away”: enforce cuts spawns but
adds the tax; looking away adds coins and volatility. The event data already
carries both sides of that argument; the game just has to ask.

## 10.7 The plot is a caption, not a stake

The twelve legs are a chronology, and the headlines are well written, but the
only personal through-line is the client's floor — and it is scored silently at
leg end. Nothing in the fiction tells the pilot what to do differently.

**Deepen:** give the client a *stance* per leg, stated in the hangar and visible
in play: “hold through the crash” pays if the portfolio survives the trough;
“bank early” pays if you land before the peak. Same numbers, opposite play.
That is the difference between a history lecture and a story about someone
whose money you are flying.

## 10.8 The order this should ship in

1. 10.1 + 10.2 (units and payout visibility) — one scoring pass, no new content.
2. 10.5 + 10.7 (one client, with a stance) — the plot hook.
3. 10.6 (event choices) — the mechanics hook; 70 events already exist.
4. 10.3 + 10.4 (tape rhythm) — smallest change, largest felt difference.

The take is the acceptance test: after this, a five-minute recording should
contain at least six decisions and ten readable payouts without the recorder
inventing breathing room.

---

# 11. v0.58 — the deck pass

The ×8 campaign is the first change that could not be verified by booting
thirteen known legs. These are the lessons the harness and the takes taught.

## 11.1 A mode list is not a leg list

`modetest` used to loop `for (let i = 0; i < 13; i++)`. With the grammar chosen
independently of the era, index 7 is no longer Moon Patrol and the test silently
stops covering the feature it exists to cover. The test now loops the **eight
grammars** and asks the seeded deck for a session that draws each one. The
matrix is the contract: 8/8, with the session id printed for every row.

## 11.2 `stage.id` is the session; `stage.baseId` is the era

Every art, money, venue, event, client, coin-plate and music tie must read
`baseId`. A missed one does not throw: it silently falls back to a 2008 default
or the wrong currency face. That is exactly the class of bug a screenshot
passes and a player notices. `campaigntest` therefore asserts that
`CURRENCIES`, `UNITS`, the client table, the commerce table and the ticker all
resolve for all 104 sessions. Build the deck first, then fail loudly on any
unresolved era lookup.

## 11.3 Aggregation exposed a missing client

Grepping for stage lookups found `moon1969` had no entry in `CLIENTS`; the
ending used `CLIENTS.find(...) || CLIENTS[0]`, so Tranquility Base silently
showed the Amsterdam widow. The 104-session report made that visible because it
groups by era and prints the client per row. Miss Ellery is the thirteenth
client. Whenever a new leg is added, its client is part of the leg.

## 11.4 The warp is a scene, not an overlay

`WarpScene` pauses the playfield underneath and enters the destination through
the ordinary `Play` create path. That is why it works on all eight grammars: it
re-cuts the whole projection rather than animating a sprite inside one. It also
keeps the Phaser Text teardown away from a live HUD. The transition class is
data (`warpTransition()`), so dive/climb/era/mode are testable without looking
at a frame.

## 11.5 Pay before animating

The warp adds the bonus to score and XDR **before** the tunnel plays. The rising
seven-segment numeral is therefore the number that was actually banked.
`warptest` asserts the score delta between the pre-warp snapshot and the
moment the Warp scene is active, not the number painted on the overlay.

## 11.6 An arrival card needs three seconds

The first warp test failed for a content reason: a dated shock at the
destination's opening date fired on frame one and replaced
`WARP · ERA → ERA` with the shock's headline. The fix is sequencing, not
suppression: `arrivalHold = 3` delays event processing, and because events are
date-gated nothing is lost. A test that only checks "a banner exists" would have
passed.

## 11.7 A rover cannot hover

`commercetest` spawned a commerce object at the Moon Patrol contour and moved
the ship onto it. Two eras failed to collect because the rover is pinned to the
ground each frame and the object sat 44–124 px above it. The object is now
placed at `moonGroundAt(x) - 26`, inside the jump arc. Any pickup in a pinned
grammar has to be reachable by that grammar's verbs.

## 11.8 The take seed was decorative

`record_take.mjs` set `B.run.seed = seed` **after** the run was created, so the
104-session deck had already been built from the hangar's clock hash. The seed
was recorded in `RECORDER_STATE.json` and controlled nothing. Hangar now reads
`G.takeSeed`, and the recorder sets it before the hangar opens. A receipt seed
that cannot reproduce the order is worse than no seed.

## 11.9 Promo subjects are (era, grammar) pairs

Index-based capture arrays are now a release bug: the same index is a different
grammar under a new seed. The deck capture searches `run.stages` for
`(baseId, mode)`, so `05-lander` can only ever be the lander on Amsterdam 1602.
The same rule applies to the touchdown still: find a lander session first.

## 11.10 Next

- A 104-row session ledger (paged) for the completionist, beside the era
  aggregate.
- Warp charge as a visible meter rather than a 20% gate.
- Give commerce objects a second, hostile variant in high-volatility sessions:
  the same hardware, red, now a hazard.
