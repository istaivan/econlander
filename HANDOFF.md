# HANDOFF — EconLander v0.71

**Breadcrumb for the next interaction.** Read this first, then run
`node swarm/swarm.mjs status` and read `swarm/board.json`,
`swarm/CHECKLIST.md`, the lane reports and your inbox **even if you are the only
CLI**. A solo agent is still a team of one; the board carries queued work and
the takeover record that chat compaction loses. Then read `ROADMAP.md`,
`SHIPPING_CHECKLIST.md` (regenerated live by `node tools/status.mjs --watch`)
and `docs/TEST_RECEIPT.md`.

## State

- Version **0.71**, built 2026-12-07. Presentation cut: tutorial-led splash, modal command reference (H), selectable warp cards, readable scroll surfaces and guaranteed top-descending waves for the ship grammars that lacked them. The deck is **21 eras
  × 57 grammars = 1,197 sessions**. **0.70 is the eightfold-deepening cut**:
  five eras (Phrygia 700 BC, Sardis 550 BC, New York 1869, New York 1986,
  Houston 2001), 144 enemy identities, 72 cast, 32 props, 8 conditions with
  three drawn per session, 1,024 street plans per era, 187 Ledger entries with
  1,496 derived links, the Long Tape, and the Moon kept special and
  non-economic. **0.71 removes the 150 generated house studies**: the cabinet
  now carries 84 real Mutopia sequences, each hand-tied to its market ids;
  `midi --check` is **84/84**. `eraaudit --full` is **21/21, 0 gaps, 2 named
  seams**; `levelcontract` is **119/119**; the browser gate boots all five new
  eras with no page errors.
  The EXE and four ZIPs are rebuilt for this cut (see `RELEASE_v0.70.md` and
  `docs/TEST_RECEIPT.md`). `ship --no-package` is **6/6 green** when the
  release is complete; nothing was uploaded or pushed.
- **Previous cut 0.68** is the full money-catalog cut: every depicted market
  carries twelve to fifteen period coin and banknote designs (213 total, 168
  cut from public-domain or CC0 Commons photography), each alpha-trimmed to a
  disc or feathered note. `CurrencyField` and `CoinRain` choose a fresh
  ten-to-fourteen-design subset per scene and draw without replacement; paired
  obverse/reverse scans are normalised to one 112 px disc and swap only at
  edge-on.
- **Previous cut 0.66** is the defect-fix, syndicate and gallery cut: the
  vanguard wave descends, Arkanoid has a ball and a shootable wall, road legs
  have a real pedal and tangent fire, three cards add destructible side-ship
  options, the backdrop widens to 128 plans per era and a Karma-reactive
  gallery sits above every venue panel.
- **Previous cut 0.65** adds thirteen full grammars: KID
  ICARUS / THE ASCENT, ARKANOID / THE COLLATERAL WALL, ASSAULT / THE ARMOURED
  CLAIM, ASSAULT PLUS, RUSH’N ATTACK / THE BEACHHEAD, NETREK / THE CLEARING
  FLEET, BLACK TIGER / THE BLACK HOARD, GAUNTLET / THE FOUR-WAY SPLIT, GAUNTLET
  II / THE SECOND LIEN, GYROMITE / THE TWO-COLUMN LIFT (hand-raised columns, no
  robot), VS. GUMSHOE / THE LIGHT-GUN COLLECTION, K.C. MUNCHKIN / THE LIQUIDITY
  MAZE and VENTURE / THE DUNGEON CLAIM. Every one of the 57 grammars has an
  objective sentence with live counters, a bespoke control line, a rider plane,
  a splash card and its own dated mode event.
- **Same cut:** between-leg Karma checks (0–3, often none; pool 36; opener still
  8), three chart-clocked parallax tiers, hidden lookouts whose incidence
  follows the book, the splash pager fix and the 4× projector. The Ledger
  doubles its philosophy wing to **144 entries**, the card deck rises to **64**,
  and every raster bust is a generic 24×30 Famicom-era plate (human and
  non-human, never a likeness). Evidence is in `docs/TEST_RECEIPT.md` and the
  v0.65 release file.
- **The 0.66 cut:** the vanguard wave now descends, Arkanoid has a ball and a
  shootable wall, road legs have a real Up/Down pedal and tangent fire, and
  **destructible syndicate side-ship options** join the deck through three
  cards and three Ledger entries. The backdrop is **128 street plans per era**
  (2,048 compositions), with four skyline idioms over two far depths, a district
  fill, and four near-rail props. A seeded **gallery** of two CFO hecklers sits
  above each venue panel; Karma changes its palette, desk prop, lines, visitor
  frequency and date plate. The EXE and four ZIPs are rebuilt for this cut;
  the 0.65 artifacts remain on disk by the additive-release rule.
- **Previous cut 0.64:** the intake/karma layer, 16 dated rare instruments,
  the Llama Run, alpha coin discs, cached explosion sheets, real ladders,
  sixteen era streets and the `gfxaudit` / `laddertest` gates. All shipped.
- **Not in 0.65:** the five new historical eras, the geometric miniboss/end
  boss ladder, and the seven-level Shmup pattern matrix. They remain in
  `docs/EXPANSION_0.62.md` and `ROADMAP.md`; do not claim them shipped.
- Project root: `D:/Dps phaser projects/Bitcoin Lunar Lander Cozy AI 2D Sandbox Dec 2026`
- Dev server: `node tools/serve.mjs` → `http://127.0.0.1:8080/`
- Every earlier cut (0.50 through 0.70) is held untouched. The current
  artifact names are `EconLander-v0_71-*.zip` and
  `dist-desktop/EconLander-v0_71-win-portable.exe`.
- Music: 132 DPS Ogg/Opus twins + **84 real public-domain/CC-licensed MIDI
  scores** (216 total), all 132/132 twins verified. N shuffles the cabinet.
- Remaining human checks: listen to the packaged EXE, touch a physical phone.
  The agent launches the packaged EXE and verifies the Opus resolver, but
  cannot hear it.
- Version source of truth is `package.json`; the portable `artifactName` is
  versioned there and must be bumped with the version or the build keeps the
  old EXE name.

## What is new in 0.69

- **The objective cue.** Each objective grammar computes the nearest live,
  unclaimed target from the same arrays its counter already reads. A pulsing
  ring marks it; a dim dotted tether runs from the ship to it; the HUD appends
  `NEXT RELIC 240PX`. The cue updates on the existing 20 Hz HUD tick and uses
  one Graphics object, so it adds no per-frame sprite work.
- **A fixed camera changes the answer.** The first draft drew an edge chevron
  for off-screen objectives. In a fixed 1280×720 field every objective is
  already on screen, so that branch was dead code; the tether is the mark that
  actually helps in a cluttered room. The chevron is retained for a future
  scrolling projection, but it is not claimed as the working case.
- **Containment has an anchor.** The one defensive grammar with no collectable
  target now rings its core, which is the thing the objective sentence asks the
  pilot to keep.
- **The gate.** `tools/beacontest.mjs`: **385 checks, BEACON PASS** over 38
  grammars, including target counts, HUD label and distance, ring/no-tether at
  close range, ring/tether at long range, and the one-line width. Five free-field
  grammars are then flown by a pilot that can see only the cue: Aftermath closed
  **110 → 10 px**; Intruder, Vault, Netrek and Hive each took one or two
  objectives in 3.2 s. The battery is now **25 steps**.

## What is new in 0.68

- **Every market gets a real money cabinet.** The old two-or-three reused
  silhouettes are replaced by **213 designs across the fifteen depicted
  markets**, 12–15 per market. **168** are public-domain/CC0 Commons plates;
  the rest are engraved reserves in the period's own devices, listed row by row
  in `docs/COINAGE.md`.
- **Alpha is cut, not faked.** Notes are found by printed-block edge density and
  feathered; coins by a border flood, largest component and feathered ellipse.
  Every plate is audited for transparent corners, opaque coverage and mean
  luminance before it can enter `live/js/data/coinplates.js`.
- **The scene chooses a subset.** `CurrencyField` and `CoinRain` shuffle the
  era catalog, take a 10–14 design bag and draw it without replacement. A level
  therefore has at least ten distinct designs, and the next level/session gets
  a different bag and order.
- **A flip is one disc.** Paired obverse/reverse scans are normalised to the
  same 112 px diameter and centred; the texture swaps at the edge-on frame. No
  rectangular half-coin or split-composite rectangle reaches the playfield.
- **A new gate.** `tools/moneytest.mjs` decodes every plate in Chrome, asserts
  the alpha, disc geometry, per-market counts, pair integrity and shuffled
  diversity, and is step 13 of the battery.
- **Evidence is frozen.** The full battery is **24/24** (exit 0), including
  `moneytest`, `uxtest` (alpha 0.244–0.420), `perftest` (**45.7 / 39.7 fps** at
  4×), `modetest` 57/57 and `riders` 58 planes / 0 page errors. `deskcheck`
  passes on the packaged 0.68 app, `promocheck --deep` sees **93 images / 4
  videos**, `taketest` is **23/23**, and `ship --no-package` is **6/6 green**.
  The 532.2 MiB portable EXE and four ZIPs are on disk; nothing was uploaded or
  pushed.

## What is new in 0.67

- **Moon Patrol hazards are real.** Four scrolling craters are collision bowls;
  a rover that stays on the ground in the bowl loses a life. A boulder is solid
  from above: landing on it breaks the rock, deals 16 damage and bounces the
  rover. Both are drawn as stage reads, not hitboxes.
- **The sky claim.** A C-seeker UFO kill pays the named **SKY CLAIM · TERTIARY
  HIT**, base 900 points × run multipliers, +8 XDR, a guaranteed rare
  instrument, a larger burst and shake. The ordinary trophy target still pays
  260 points and +3 XDR.
- **Fourteen rare instruments.** `EVENT HORIZON`, `TICKER LAG`, `MARGIN CALL`,
  `SHORT SQUEEZE`, `GHOST LEDGER`, `REVERSE REPO`, `ARBITRAGE`, `DIVIDEND
  YIELD`, `TOO BIG TO FAIL`, `NEGATIVE INTEREST`, `PHANTOM SYNDICATE`, `OPEN
  OUTCRY`, `BACKDATED TAPE` and `FREE LUNCH`. Hard targets in ten named
  grammars plus universal tiny/fast/rare targets drop one; the run deals all
  fourteen before repeating, and one is active at a time.
- **Lander ballast.** Every coin adds 0.02 ballast, capped at 45%, multiplying
  the chart speed down to 55%. The go-around window grows from 42% to 68% and
  refills the tank, so the last pad cannot become an endless tape reset.
- **Local stage close.** `finishLeg()` cancels held input, locks the keyboard
  for 1.7 s, and holds a 0.8 s plaque before Draft or Ending. Fifteen locales
  carry the market's own words and county-scale address; the motif, palette
  and type angle vary. A queued Space cannot choose the next Draft card.
- **Escape.** The key guard now calls `preventDefault`,
  `stopImmediatePropagation` and `stopPropagation` on Escape keydown/keyup in
  the capture phase. Splash returns to Title, and a later in-page shell listener
  never sees the key; browser-reserved fullscreen Escape is outside page
  control.

## What is new in 0.65

- **Thirteen grammars.** Kid Icarus, Arkanoid, Assault, Assault Plus, Rush'n
  Attack, Netrek, Black Tiger, Gauntlet, Gauntlet II, Gyromite, Vs. Gumshoe,
  K.C. Munchkin and Venture. Each is a distinct contract on an existing engine,
  with its own objective counters, control line, rider plane, splash card, dated
  mode event and plot rationalization; the older 44 were audited to the same
  standard. Gyromite raises red/blue pension columns by hand on Z/X and has no
  robot. Venture is a dungeon-claim grammar, distinct from the existing
  `vault`/THE INHERITANCE.
- **Karma between legs.** `hangar.js` draws 0–3 questions from
  `MIDRUN_QUESTIONS` after a cleared leg, with a deterministic 50% chance of
  none. Answers add 0.5 to the chosen school; `karmaMidDone` / `karmaAsked`
  travel in the Journey save. The opener remains `INTAKE` (8).
- **Backdrop.** `streetPlan` gives 128 plans per era, salted by run seed;
  `streetOffsets` derives far/mid/near distances from the chart's 96-step
  clock; `drawStreetFar`, `drawStreetNear`, `drawDistrict` and
  `drawStreetWatchers` add the depth and easter eggs. `streetvarietytest` gates
  34 checks.
- **Legibility and perf.** Objective HUD at `(14, 54)`, pager dots bounded left
  of the copyright, 4× projector, 20 Hz ambient repaint. Latest `perftest`:
  **60.1 fps minimum at 4×** (splash reference 60.5).

## What is new in 0.64

- **Ladders.** Tower/Keep climb state: 18 px entry, 220 px/s, reversible,
  descendable, full rail drawn. `tools/laddertest.mjs` passes 8/8 and is in the
  battery. Reversing never changes the floor until a landing is reached.
- **Jumpman.** Four-beat run, idle, jump, fall and two-beat climb frames in
  `shipPennybags`; pose is chosen from the body's verb in `updateShip`.
- **Streets.** `STREETS` / `drawStreetStatic` / `drawStreetLife` in
  `systems/diversity.js`; sixteen landmark kits, period pedestrians and
  vehicles; venue varies by grammar. Street graphics are depth 4 (Sea Patrol
  5.2), normal blend, behind the tape.
- **Faces.** `DEVICE` + `drawDevice` in `systems/currency.js`; the plate still
  wins when present.
- **Spawn hygiene.** `MODE_ENEMY_CAP`, 0.42 s `SPAWN_COOLDOWN` and
  `separatedY` in `scenes/play.js`.
- **Theory Karma.** `data/doctrine.js`: the 8-question INTAKE seeds four
  schools; card concepts aggregate with early-pick weight into shares,
  conviction I–III and a score dividend. Karma is displayed in the HUD, shapes
  the chain half-life, enemy quirks, school weather and weapon matchups (same
  ×1.2, opposite ×0.82), and spawns one counter-thesis pamphlet per settled
  run. `draftCards()` never reads it, so the deck is not narrowed.
- **Rare instruments.** `data/curios.js` + `systems/curios.js`: 16 dated
  financial-law artifacts, one per era, spawn odds biased by the drafted
  build; collection pays and prints the cited rule/corollary. Manual page THE
  RARE INSTRUMENTS.
- **Llama Run.** `systems/menagerie.js`, triggered once late at Conviction III
  after five cleared legs; original vector llamas/camels with rainbow echoes.
  Homage only; no borrowed sprites.
- **Coin discs.** `tools/coinfaces.mjs` → `data/coinfaces.js`; alpha-trimmed
  obverse/reverse discs, Paris rejected as a composite, face swap at edge-on,
  coin-rain alpha 2.5×.
- **Cached explosions.** `ensureBurstSheet` in `scenes/play.js`; 11-frame
  vector burst textures per colour, played as one sprite, live sparks kept for
  variance.
- **Road.** Up progressive pedal, Down brake, tangent fire in `scenes/play.js`.
- **Gates.** `tools/gfxaudit.mjs` (15 kinds), `tools/laddertest.mjs` and
  `tools/karmatest.mjs` (22 checks) are in `tools/battery.mjs`;
  `tools/coinfaces.mjs` is the standalone alpha gate (2 eras, 0 bad). The
  shipping-status flow gate still checks the flow tests.

## What was new in 0.62

- **Seven named grammars, one deck.** `MODE_NAMES` and `MODES` carry THE FORD
  (five homes), THE ORCHARD (fruit maze), THE KEEP (three keys), THE ROUND
  (three posts), THE MINE CART (rail), THE TURNSTILE (rotating gates) and THE
  GRID (four painted corners). `SESSIONS_PER_ERA` is now **44**, equal to
  `MODES.length`; the deck was **704** and every era drew all 44 once.
- **Environmental reads.** Ford water/lane ticks and five banks, orchard trees,
  keep banners, mine-cart rails, turnstile rotating bars and grid cells are
  drawn in the existing vector language. Each new grammar also has a green
  **friendly guide** that grants +18 shield; hostile traffic uses the shared
  family spawner. Bullets gained a dark halo and a muzzle flash.
- **Dark Pool is named.** The stealth card still hides projectiles by design,
  but the HUD now says `DARK POOL: SHOTS INVISIBLE · THE MUZZLE FLASH IS THE
  RECEIPT`, so the effect cannot be mistaken for a render failure.
- **Coin/note plates actually composite.** `CURRENCY_PLATES` had been imported
  but unused; each public-domain raster is now stamped inside the vector coin
  rim or note border, clipped, and texture-refreshed asynchronously. The
  character-following ticker, date rail, rover ticks, axis caption and proximity
  hint went from 6–6.5 px to 8–9 px with higher contrast.
- **Rider and bounds gates grew with the deck.** `riderprobe` is **45 planes /
  0 page errors**; `boundsaudit` is **129 positional gates / 0 outside**, with
  **59 lander pads** scanned. `modetest` boots **44/44**.

## What was new in 0.61

- **All thirty-seven grammars were probed in 0.61.** `tools/rider.mjs` owns
  `ALL_PLANES` (37 grammars + warp at that cut; 57 + warp in 0.65), each with a representative era and a
  control family. `tools/riderprobe.mjs` flies every one, writes
  `_smoke/riders.json`, and fails if a grammar has no plane. Final sweep: **38
  rows, 0 page errors**; `docs/COVERAGE_0.61.md` carries the matrix.
- **Two placement bugs fixed.** Road modes spawned coins at `y=400` while the
  car is at `y=520`, outside the 60 px magnet; they now spawn at `roadX(520)`.
  Intruder/Aftermath placed pickups on `ridgeAt(x)`, which their room grammar
  never draws; they now use open floor-plan coordinates. Focused re-probe:
  Interceptor 0 → 23–24, Rally 120 → 1,048–1,133, Circuit 130 → 208–257.
- **Tandem audit is version-driven.** `swarm/audit.mjs` and
  `swarm/tandem.mjs` no longer hardcode v0.60 paths; the checklist adds an
  all-37 gate, and opencode's verifier reports are versioned
  (`swarm/reports/v061-*.md`) so the battery cannot overwrite them.
- **Shipped docs are re-cut after the receipt.** The v0.61 FULL and
  ARCHIVE_FULL ZIPs are built from the corrected receipt, closing the 0.60
  stale-in-zip finding.

## What is new in 0.59

- **The session budget.** `live/js/systems/budget.js` derives `par`, `fee`,
  `clientGoal`, `pressure`, `coinEvery`, `commerceEvery`, `enemyCap` and the
  hazard cadence from the stage alone. Par rises from the high hundreds to
  1,700+; pressure from ~0.9 to ~1.5. The hangar prints it, the HUD carries
  `PAR / FEE / PRESS`, and `finishLeg` pays the fee, the par bonus and the
  client target it names. `tools/budgettest.mjs` audits all 104 on three seeds.
- **Lives and the arcade ladder.** `run.lives` starts at 3. Extra lives arrive
  at 2,000, 5,000, 9,000, 14,000, 20,000, 27,000, 35,000 and 44,000 points
  (interval +1,000 each time, cap 9). `checkExtraLives()` runs every frame; the
  HUD prints the reserve and the next threshold. A bailout repositions the
  ship to the corridor centre with three seconds of grace.
- **Full-field horizontal grammars.** Scramble and Section Z move across the
  whole screen. The ceiling and floor are the tape and are lethal; the grace
  window pushes the ship back inside instead of killing it twice.
- **Warp is R.** W remains thrust on lander and rover. `warptest` presses R.
- **Wired cards.** `crit`, `stealthShots`, `forecast`, `tobin`, `hysteresis`,
  `multiplier`, `guidance`, `lastResort`, `capability`, `contrarian`,
  `efficient`, `knowledge`, `narrative`, `incentive`, `effectiveDemand`,
  `rampage`, `edgePenalty`, `carryRisk`, `deathPenalty`, `volCap`, `commit`,
  `npcShield`, `volScore`, plus one-time `repair`, `destroyFor`, `convertScore`
  and `reroll`, are resolved in play, run or draft. `tools/cardtest.mjs` is the
  gate.
- **Gyruss money fixed.** Coins and commerce now spawn on the ship's orbit
  (radius 300/305) instead of unreachable radius 160.
- **Ledger.** Eight missing entries added (106 → 114), covering the card
  vocabulary from counterparty to fiscal multiplier.
- **Harness.** `tools/rider.mjs` is a keyboard-only rider; `record_take.mjs`
  uses it and writes per-take telemetry; `riderprobe.mjs` flies the nine planes
  and records where a commonsense pilot fails; `taketest.mjs` validates the
  take receipts.

## What is new in 0.58

- **The deck.** `live/js/data/campaign.js` builds `buildCampaign(seed)` → 104
  stage objects. Era blocks are shuffled by seed; inside a block the eight
  sessions stay in historical order and the eight grammars are shuffled. Each
  session is a 3–7 anchor window of the era's tape, so the block tells the era's
  story while every session is its own flight. `run.stages` is the run's own
  deck; `stageFor(run)` is the one accessor. `stage.id` is unique per session,
  `stage.baseId` owns every era lookup (currency, subunits, venue, events,
  clients, coin plates, music ties).
- **The warp.** `live/js/scenes/warp.js`, key **R** after 20% of a leg (W in
  0.58; moved because W is thrust). It picks
  an unplayed session, derives the transition from the two stages, pays the
  bonus before animating, and enters Play through the ordinary create path. It
  re-orders the remaining deck rather than skipping it, so 104 cleared still
  means 104 flown. `warpTransition()` returns dive/climb (surface↔underground),
  era, mode and session classes; the scene layers rings, bands and a rotating
  polygon accordingly.
- **Commerce objects and the ticker.** `live/js/systems/commerce.js` maps each
  era to three objects it actually used, with vector line art and a mechanical
  effect (shield, XDR, points, big nominal, void nearby positions, reveal the
  next shock, fuel). `tickerAt()` prints four era symbols with deterministic
  moves. `tools/commercetest.mjs` proves the object is collectable and the
  ticker is live.
- **Scaled UI.** Hangar/draft/pause/HUD show `LEG n OF 104 · Sn/8 · ERA k/13`;
  the ending aggregates by era (sessions cleared and mandates saved per era);
  the board stores `/104`; the title and splash say thirteen eras, 104 sessions.
- **A real gap closed.** `moon1969` had no client: the ending was silently
  showing the Amsterdam widow for Tranquility Base. Miss Ellery, Apollo budget
  comptroller, is the thirteenth client.

## What is new in 0.57

- **One clock.** `play.js` now sets `sessionMinutes = chartProgress * 96 * 15`
  every update. `chartProgress` is the drawn step; the clock is therefore exactly
  15 minutes per step. The old `+= rate * dt * 12` made the top clock spin
  through days while the graph crawled, which contradicted the labelled axes.
- **Clock test.** `tools/moontest.mjs` checks the derived value,
  `floor(progress*96)/96*1440`, and that a 1.2 s sample changes by a multiple of
  15. The bottom rail and top `SESSION HH:MM` share the same source.
- **Promo rebuilt.** `promo/v0.57/` is a fresh 21-subject deck with the corrected
  clock, the touchdown still (without the leg-title overlay) and both takes.
  `promo/v0.56/` remains as its own historical cut.

## What is new in 0.56

- **Moon Patrol is a real leg.** `live/js/data/markets.js` has `moon1969` at
  index 7; `subunits.js` carries its 1961–1972 Apollo outlay tape and
  `$`/billions unit; `vectors.js` has `moonRover`, `moonRock`, `moonUfo` and
  `earthCrescent`; `play.js` has the moon terrain, jump/fire physics, rocks, UFO
  fire, landing rail and HUD hint. The campaign has thirteen legs; later stage
  indices and `n` values shifted by one.
- **Middle-wheel chart lens.** Every playfield binds a wheel handler that scales
  `timeZoom` 1–4×. The tape window lengthens; the gameplay clock does not. HUD
  `CHART ×N` and `timeZoom` in the recorder tests make it auditable.
- **Axes.** X is a seven-mark bottom rail stamped in 15-minute session times
  (`D1 09:30`), plus a caption with the historical date. Y uses `formatUnits()`
  and the era face from `currency.js`; the Moon phrase is `$4.4B`, not a bare
  number. Drawing advances in discrete `1/96` chart steps while physics stays
  continuous.
- **Touchdown is a success state.** `audio.play('landSuccess')` is a five-note
  figure; `land()` freezes for 1.15 s and pushes a `landFx` ring + vector `+N`;
  the banner says `TOUCHDOWN` with points and XDR. `crash()` remains red and
  damaging. `tools/landtest.mjs` asserts the difference.
- **Tests and promo.** `modetest` 13/13, `wintest` 13-stage win, `uxtest` wheel
  lens, new `moontest`/`landtest`; `promo.mjs` has `Misc20_MoonPatrol` and
  `Misc21_Touchdown`; `record_take` uses `SHORT=1` for the short filename and
  includes a correct landing and a wheel beat in the short take.

## What shipped in 0.55

- **Promo gate.** `tools/promocheck.mjs` reads every `promo/v*/` folder: exact
  filespec names, unique SHA-256 bytes, ≥17 images, ≥2 MP4s, one icon and one
  capsule. `--deep` probes pixels. `tools/status.mjs` runs the shallow audit on
  every scan, so a drifted folder cannot hide behind a green checklist.
- **Five release folders, 195 unique images.** v0.50, v0.52, v0.53, v0.54 and
  v0.55 each own their deck. v0.52's duplicate Ending and v0.50's repeated
  Amsterdam archive frames were collapsed; v0.54's `Misc18`/`Misc19` pairs were
  dropped because both showed the old `v0.50` mark.
- **Truthful v0.55 deck.** 19 subjects at `Steam 1920 x 1080` and
  `Itch GameJolt 1280 x 720`, two mobile frames, capsule, icon — 48 files. The
  MIDI-title and music-system subjects were recaptured from this build.
- **Both takes ship separately.** `GameplayShort` 52.32 s / 3,139 frames;
  `Gameplay` 299.25 s / 17,955 frames; each in 1280×720 and 960×720. Both show
  `errors: []`, so the old `drawImage` teardown did not reproduce.
- **Measured:** playtest, flowtest, wintest 19/19, uxtest 21/21, modetest 12/12;
  Amsterdam 35.2 fps and New York 1929 44.9 fps at 6× CPU throttle.

## What shipped in 0.54 (baseline)

- **Coin rain under every grammar.** `CoinRain` in `systems/currency.js`: 20
  era-stamped silver coins at 10–18% alpha, slow fall, sway, tumble, depth 1.
  It is deliberately cool/dim against the warm gold pickups. The older
  `CurrencyField` still follows the tape's slope and turns to paper after 1602.
- **Flash intensity, saved.** Options row 0–100%; scales both the event wash
  and the law frame in `play.js`. Volume rows now persist immediately too.
- **Board paging.** `SCORE_LIMIT = 24`, eight rows per page, PREV/NEXT and ←/→;
  old saves merge in place. `qualifies()` compares against the 24th score.
- **Deck contents.** `Splash` page 2 (`CONTENTS`) lists twelve sections with
  page numbers and clickable rows. Promo/flow indices moved accordingly.
- **Hangar HUD.** Moved from bottom-left to top-right; no longer overlaps the
  advisor screen's TITLE button.
- **How-this-was-made page corrected.** The old page claimed C→WASM, Rust
  polyitch and an NP build that never shipped. It now lists the real
  JavaScript/Node/Python/HTML/Electron stack and states the deferrals.
- **Desktop proof.** `tools/deskcheck.mjs` reads the asar for the current
  `VERSION = '0.54'`, counts 132 unpacked Opus files, launches
  `dist-desktop/win-unpacked/EconLander.exe` with `BLL_PROBE=1`, and verifies
  over CDP that the game boots, sees `__DPS_DESKTOP__`, and resolves `.opus`.
  **The working tree and `node_modules` were removed after the final pass** to
  stop the repo carrying duplicate Electron payloads. To re-run deskcheck: run
  `npm ci`, extract `EconLander-v0_54-win-unpacked.zip` to
  `dist-desktop/win-unpacked/`, then `node tools/deskcheck.mjs`.
- **Performance measurement.** `tools/perftest.mjs`: two projections, 6× CPU
  throttle, 1280×720, three 3-second samples per leg, median reported. Last run:
  Amsterdam 35.2 fps, New York 1929 49.0 fps, no page errors
  (`_smoke/perf.json`). The spread is real; treat it as a floor, not a
  benchmark.
- **Battery is twenty-three steps now**: syntax, campaign, budget, kernel,
  cards, karma, streetvariety, riders, playtest, flowtest, wintest, uxtest,
  perftest, modetest, laddertest, objectivetest, gfxaudit, moontest,
  anomalytest, landtest, warptest, commerce, status. `uxtest` includes the
  Escape-isolation assertions; `moontest` covers the crater/rock/sky/cabinet
  cases; `anomalytest` covers the rare-instrument grammar and local close.

## What is verified in this build

- **The campaign still ends correctly.** `tools/wintest.mjs`: 19/19, draft →
  `FLY LEG 3` → Paris, physical last-pad touchdown → win screen → initials →
  victory table → title → fresh advisor screen, no page errors.
- **The full v0.67 battery is green:** `node tools/battery.mjs _out/battery-v0_67`
  → **23/23**, exit 0. Includes `campaign` (912 sessions), `cards` 129/129,
  `streetvariety` 34/34, `riders` 58 planes / 0 page errors, `modetest` 57/57,
  `objectivetest` 200 checks, and all six focused gameplay gates.
- **Focused fixes:** `moontest` proves crater death, boulder damage/consumption,
  the C-seeker sky claim (+1800 PTS / +8 XDR), fourteen unique instruments and
  the Moon close; `anomalytest` proves ten-grammar trophy coverage, cross-mode
  drops, active effects, the Paris plaque and input-lock expiry; `landtest`
  proves ballast and go-around; `uxtest` proves Escape isolation.
- **Desktop:** `deskcheck` passes on the packaged `0.67` app — asar version,
  132 unpacked Opus twins, Title boot, Opus selection and title music.
- **Promo/takes:** `promocheck --deep` passes 17 releases; v0.67 has 93 images
  and 4 MP4s. `taketest` passes 23/23 (short 5,838 frames, long 15,862).
- **Ship:** `ship.mjs --no-package` → **6/6 green**; all four ZIPs verify, and
  the 530.3 MB portable EXE is present.
- MIDI: 25 tracks, Wall Street Rag 1,346 notes, shared AudioContext, HUD credit.
- Graphics colour compatibility: Phaser 4 needs integer colours;
  `installColorCompat()` in `core/theme.js` converts CSS strings at the Graphics
  boundary. Without it the vector game renders black. Do not remove.
- Keyboard is owned by `core/input.js` on `window`; scenes subscribe with
  `bindKeys(scene, {KeyX: fn})` and auto-unsubscribe on shutdown.

## MIDI system — where it lives

- `live/assets/midi/*.mid` + `LICENSES.md` — 25 sources and their licences.
- `tools/midi.mjs` — metadata table + base64 generator. Run
  `node tools/midi.mjs` after adding/removing a score.
- `live/js/data/midi.js` — generated; never hand-edit.
- `live/js/data/allmusic.js` — merges DPS catalogue + MIDI for player/HUD/splash.
- `live/js/systems/midisynth.js` — house Moog player reused from *The
  Machinist's Boots*.
- `live/js/core/audio.js` — `playMidi()` / `stopMidi()` branch; shared context.
- `live/js/systems/musicdisplay.js` — MIDI badge, composer/year, credit, no
  streaming buttons.
- `live/js/scenes/play.js` — 34% deterministic period tie at leg start.

## Priority open items

1. **Human audio and launch** — the agent now launches the packaged EXE and
   verifies Opus, but a person must listen on a clean Windows profile and record
   it in `docs/TEST_RECEIPT.md`.
2. **Physical phone** — 430×860 and 932×430 are captured and the touch overlay
   is tested in an emulated touch page; no real device yet.
3. **Thin planes — closed in 0.69 for objective grammars.** The 0.65 probe
   covered every grammar and recorded containment, aftermath, tower, island and
   relief as legibility findings. 0.69 gives 38 grammars a live nearest-objective
   ring, tether and `NEXT` readout, and `beacontest` proves a blind pilot can use
   it. Island, Scramble and Sea Patrol remain progress-and-defense grammars with
   no discrete target; their cue is the `% TAPE` line, which is the honest state.
4. **WASM kernel** — shipped in 0.60 (`live/js/vendor/tape.wasm`, parity
   2.22e-16). No longer deferred; do not describe it as absent.
5. **Music curation loop** — regenerate/encode after any catalogue change, then
   `node tools/prune-music.mjs --write`, then package.
6. **Size discipline** — keep `package-lock.json`; `node_modules` can be removed
   after a build and restored with `npm ci`. `_out` is staging and is deleted by
   the packager; `dist-desktop/win-unpacked` is a working tree and can be removed
   after deskcheck. Promo is one self-contained folder per release (`promo/vX/`),
   never a shared `screenshots/` or a copy under `_out/`. See `AGENTS.md`.
7. **Line count** — regenerate the ROADMAP block with `node tools/linecount.mjs`.
8. **Agent orientation** — read `AGENTS.md` and the D: playbooks before changing
   promo, packaging or the desktop output.

## Suggested next prompt (paste as-is)

> Continue EconLander from HANDOFF.md. Launch the v0.69 portable EXE on a clean
> profile and listen to the Opus track and MIDI HUD. Read the final
> `docs/TEST_RECEIPT.md`; use `tools/riderprobe.mjs` as the judge for any
> legibility pass, and keep the registry guard intact. Update TEST_RECEIPT.md,
> the live SHIPPING_CHECKLIST.md and the ROADMAP line count. Do not add
> unrequested features.

## Next-session parameters

- Current version: **0.69** is the wayfinding cut: 38 objective grammars with a
  live nearest-objective ring, tether and `NEXT` readout, gated by 385 checks.
  0.68 is the full money-catalog cut: 213 period coin and note designs,
  alpha-cut plates, one-disc obverse/reverse pairs and a shuffled 10–14 design
  bag per scene. 0.67 is the sky-claim / crater / ballast / rare-instrument /
  local-close cut. The next candidate remains the roadmap's five historical eras
  and the two human checks (packaged audio, physical phone). 0.51 was skipped,
  not lost.
- Do not touch: the copyright cascade concept (unique), the six-projection
  mapping, the Anchor & Tick method, the no-vocal/no-cover/no-politics gate.
- Always regenerate: `docs/music-audit.txt`, ROADMAP line count, promo shots,
  `docs/TEST_RECEIPT.md`, `node tools/status.mjs`.
- Keep the jam’s free-tools rule: no paid AI, no paid assets, no runtime CDN.
- Do not re-add any track named in `tools/music.mjs` `BLOCK`; the master’s
  political/vocal columns are facts, and the brief decides eligibility.
