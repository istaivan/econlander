# EconLander — v0.71

A 2D vector arcade history of everybody's money, from Gordion in 700 BC to Bitcoin in 2026. One market-tape engine, **fifty-seven grammars**, **twenty-one eras**, **1,197 sessions**, and a serious economic idea behind every mountain.

Made for the **Cozy AI 2D Sandbox ($0 Tools)** jam, December 2026.

**0.71 is the presentation cut.** The splash deck now opens with a five-station loop diagram, a worked first-leg example, a full command-reference page and a troubleshooting page before the older manual pages. The same reference is a modal, scrollable **H** overlay from the flight, the pause menu and the splash. Warp destinations are large selectable cards with era, year, grammar, objective, session, client, budget, a real tape thumbnail and transition class. Long pages across the splash, Ledger, command reference and campaign report are clipped scroll surfaces with vertical bars (and a horizontal bar only when a table is genuinely wider); the global type scale lifts the old 7–10 px labels to arm's-length reading sizes. The ship grammars that had no guaranteed descending formation — Gravity Well, Breach, Capture Loop, Dogfight, Netrek, Scramble, Section Z, Zaxxon, Viewpoint and the field family — now get a real wave entering from the top. The 150 generated CC0 house MIDIs are gone: the cabinet now carries **84 real Mutopia classical, romantic, march and ragtime/piano-roll sequences**, each tied by hand to the market ids it belongs to instead of a loose year test. **N** shuffles the cabinet. No era, card, economy or grammar was changed.

**0.70 is the eightfold-deepening cut.** Five new eras — **Phrygia 700 BC, Sardis 550 BC, New York 1869, New York 1986 and Houston 2001** — extend the deck to **21 × 57 = 1,197 sessions**. Inside a session the variety multiplies: **144 enemy identities** (18 rigs × 8 houses), **72 friendly people** (9 roles × 8 looks), **32 near props** (8 themes × 4 parts), **8 conditions** with three drawn per session, **1,024 street plans per era**, and **200 public-domain/CC0 MIDI scores**. The Ledger gains 40 entries (**187 total, 1,496 derived links**), the Long Tape adds the 1500–2050 equity curve, and the Moon remains a special non-economic level. `eraaudit --full` closes **21/21 eras, 0 gaps**, with two named provenance seams. All 200 MIDI rows parse; the main itch payload is **314 MB**.

**0.69 was the wayfinding cut.** Every objective grammar — **38 of the 57** — now marks its nearest live target with a pulsing ring and a dim dotted tether, and the HUD names it and its distance (`NEXT RELIC 240PX`). The cue is computed from the same arrays as the counters, so a room with four relics is a route rather than a guess, and containment's core is anchored. `beacontest` proves both cue states across all 38 grammars (**385 checks**) and then flies a keyboard-only pilot that can see only the cue: it closes **110 → 10 px** in the Aftermath and takes objectives in Intruder, Vault, Netrek and Hive within 3.2 s. The deck is unchanged.

**0.68 was the full money-catalog cut.** Every depicted market now carries **twelve to fifteen** period coin and banknote designs — **213 designs in all**, **168** cut from public-domain or CC0 Commons photography — instead of the two-or-three silhouettes that used to repeat. Each plate is trimmed in Chrome canvas to a transparent disc or a feathered note rectangle, normalised, and embedded as a WebP. `CurrencyField` and `CoinRain` choose a fresh ten-to-fourteen-design subset per scene and draw it without replacement, so a level never shows fewer than ten designs and a replay does not show the same set or order. Paired obverse/reverse scans are cut to the same 112 px disc and swap only at the edge-on frame, so the coin turns as one disc, not two rectangles. Public-domain sources, licences and every engraved reserve are listed in `docs/COINAGE.md`.

**0.67 was the sky-claim, crater and local-close cut.** Moon Patrol now has real scrolling craters that kill a rover that will not jump, boulders that damage the rover when it lands on them, and a named **SKY CLAIM · TERTIARY HIT** for a rare UFO killed by the C seeker. Hard targets across the other grammars drop one of **fourteen rare instruments** with strange, one-at-a-time effects. The lunar lander gains **ballast**: every coin slows the chart, capped at 45%, and each go-around opens a wider approach window so the last pad cannot become an infinite tape reset. Stages close on a **short local-language plaque** — French, Dutch, Viennese and Berlin German, Hungarian, Japanese, Spanish, Russian, Italian, NASA and more — while queued fire keys are cancelled. Escape is now captured by the game before a browser/itch shell can take it.

**0.66 was the syndicate, gallery and wide-city cut.** The vanguard formation descends instead of spawning above the frame, Arkanoid has a real ball and a wall of shootable bricks, road legs respond to Up/Down and fire along the road tangent, and three cards add **destructible side-ship options**. The city widens to **128 plans per era** and the Karma-reactive **gallery** sits above every venue panel. **0.65 was the thirteen-grammar, living-city cut.** **KID ICARUS / THE ASCENT**, **ARKANOID / THE COLLATERAL WALL**, **ASSAULT / THE ARMOURED CLAIM** and **ASSAULT PLUS** open the wave. Then **RUSH’N ATTACK / THE BEACHHEAD**, **NETREK / THE CLEARING FLEET**, **BLACK TIGER / THE BLACK HOARD**, **GAUNTLET / THE FOUR-WAY SPLIT**, **GAUNTLET II / THE SECOND LIEN**, **GYROMITE / THE TWO-COLUMN LIFT** (hand-raised columns, no robot), **VS. GUMSHOE / THE LIGHT-GUN COLLECTION**, **K.C. MUNCHKIN / THE LIQUIDITY MAZE** and **VENTURE / THE DUNGEON CLAIM** complete it. Each brings its own dated financial event, its own plot rationalization, its own objective sentence with live counters, a bespoke control line, a rider plane and a splash card. Every one of the 57 grammars now carries the same visible contract. The deck is **57 × 16 = 912 sessions**.

**The between-leg Karma check.** The eight-question opener is unchanged. Between cleared sessions the deck may now ask **zero, one, two or three** further situations — most often none — drawn from a **thirty-six**-question pool, half of it philosophy of economics and adjacent disciplines. Each answer seeds a school at **+0.5**, half an early card. The draw is hashed from the run seed and the cleared-leg count, persisted with the Journey, and cannot be rerolled by reloading the hangar.

**The city has depth now.** Every era owns **one hundred and twenty-eight street plans** (2,048 compositions), salted by run seed and walked across its fifty-seven sessions. The Chicago waterfront is rebuilt with four wheel postings, three radii, a pavilion on the opposite bank, lagoon boats and a warehouse row. Three parallax tiers — far skyline, landmark row, near rail and life — all tick on the **chart's own 96-step clock**, at 5, 14 and 26 pixels per step. Each tier now changes across the width instead of repeating one silhouette: the far tier cycles four era-specific skyline idioms over two depth rows, the landmark row is posted five ways and surrounded by a secondary district, and the near rail mixes four period props with its lamps. Hidden **lookouts** peek from every tier: period- and locale-appropriate figures with spyglasses, ledgers, cameras or clipboards. Their incidence rises with karma, buffs, score, pickup tallies, curios and weapon levels. Shoot or click one and it ducks for the rest of the leg, once per figure, for a small easter-egg payout.

**The syndicate flies beside you.** Three new cards — **Syndicate Call**, **Covered Option** and **Escrow Ring** — add **destructible side-ship options**. Each carries a share of your volley, has its own hull and screen, and can be shot down or rammed for the leg; the lead ship flies on. The field also drops a visible syndicate token that adds or repairs an option, so a player who has not drafted the cards can still meet one. The economics is explicit in the Ledger: **syndication** divides a commitment without abolishing it, **risk pooling** lowers variance rather than expected loss, and **escrow** separates title from control until a named condition is met. Losing a covered option pays an escrow release. The deck is **67 cards** and the Ledger **147 entries**.

**The gallery has a view.** Above each static venue panel, two period CFOs now sit in a box seat: they sip the era's drink, eat its snack, read folders handed up by clerks, auditors and couriers, and heckle the market in short lines. The seats are live vector overlays, seeded by the session and run, so the gestures, props, visitors and quips are not the same twice. **Karma changes the room**: a MARKET desk gets a green awning, ticker tape and price heckles; CREDIT gets gold, coins and covenant jokes; STATE gets blue, a stamp pad and audit lines; COMMONS gets violet, a shared bowl and mutual-aid lines. Conviction raises how often the clerks arrive. The date plate under the panel prints the desk and tier.

**0.64 also adds Theory Karma, the rare-law layer and the expensive-animation fixes.** A run now opens with **THE INTAKE**: eight situations, two answers each, the old role-playing personality battery with a finance department in the room. Answers seed four schools — **MARKET, CREDIT, STATE, COMMONS** — and every card taken later adds to the same continuous alignment, weighted so early picks stick. The HUD prints the school, conviction tier **I/II/III** and the real score dividend; the chain multiplier is shaped by the school (credit is convex, the market lets a quote stand). The draft is never filtered. A settled school sends its own hazards — a faster arbitrageur, a leveraged position that detonates, an auditor whose shot taxes the bank, a mutual that shields its neighbours — with odds and magnitudes rising by deck position. Late and fully settled, the **Llama Run** crosses the tape: an original vector menagerie with rainbow echoes, a friendly stampede and a 1980s arcade homage. One hidden **counter-thesis pamphlet** per settled run records the opposing school without changing a card offer. Sixteen eras now hide one dated **rare instrument** (charter, decree, treaty, lending ceiling) whose spawn odds follow the drafted build and whose collection prints the actual rule plus its corollary. Coin obverse and reverse are trimmed to alpha-correct 128 px discs and swap at edge-on; the coin rain is 2.5× brighter. Every substantial explosion plays from a cached vector burst sheet instead of redrawing its shards each frame. Road modes get a progressive Up pedal, Down brakes and fire along the road tangent.

**0.64 is the living-street cut.** Ladders in **THE TOWER** and **THE KEEP** are now a real state: entered within 18 px, climbed at 220 px/s, reversible mid-rail, and descendable so a missed seal is still collectable; `laddertest` proves up, reverse and down **8/8**. **Uncle Pennybags** gains a four-beat run, idle, jump, fall and hand-over-hand climb frame set. Every one of the sixteen eras lays its own street behind the tape — canal houses, coffee house, bourse, Ringstrasse, tenements, skyscrapers, baths, Tranquility Base, neon, the Zócalo, kiosk row, glass, containers, harbour, wharves, the World's Fair — with period pedestrians and a period vehicle, changing venue for road modes, Sea Patrol, the lander and the empty hive. Eras without a public-domain plate now carry an engraved device (ship, arms, bust, monogram, gear, scales, star, tower) inside the coin or note face. Spawn caps and a 0.42 s cooldown stop Rotor Wing and Breach stacking a wall on the spawn rail, and `gfxaudit` fails the build if any of the 15 enemy kinds loses its glyph.

**0.62 was the boardwalk cut.** Seven new named grammars — **THE FORD, THE ORCHARD, THE KEEP, THE ROUND, THE MINE CART, THE TURNSTILE, THE GRID** — reuse the existing families but are full modes with their own objectives, friendly guides and hostile traffic. The deck rises to **44 grammars × 16 eras = 704 sessions**, with `SESSIONS_PER_ERA` finally equal to `MODES.length` so a new grammar cannot be silently sliced away. The rail rider, maze fruit, keep keys, fort homes, turnstile gates and painted grid each add a different environmental read: passive terrain, hostile traffic, and one green friendly hand that refills shield. The bullet pass adds a dark halo and muzzle flash, and the HUD names the intentional **DARK POOL** state instead of leaving the player wondering why the shots vanished. The imported public-domain coin and banknote plates are now actually composited inside the vector rim/border (they had been imported but unused), and the character-following ticker/date rail/rover ticks were enlarged from 6–6.5 px to 8–9 px. Full matrix: `docs/COVERAGE_0.62.md`.

**0.63 field kit (shipped as the partway cut).** One Gyruss session in five becomes **THE STAR EXCHANGE**: three counter-rotating rings of twelve two-hit sections around the era’s financial facade, a core drawn as that era’s own currency symbol, and an outward beam that fires only when a tunnel is open through all three rings; the tape will not close while the core still has a bid. The middle-button wheel now spans **0.1× to 40×** — ten times farther in and out than the old 1–4 lens — while a top-right **whole-leg scanner** keeps the large-scale trend visible when the lens is close. On-foot grammars draw a running **Uncle Pennybags** with top hat, monocle, watch chain and cane, and fixed-forward side and room grammars now reverse facing and fire with the last horizontal input. Sixteen seeded **environment regimes** and sixteen **enemy heraldic mutations** ride every level type. The manual gains **THE FIELD KIT** and **THE GRAMMARS IV** pages; the 44-grammar matrix, win flow, campaign, bounds and UX gates pass, and focused rider probes report zero page errors.

**0.61 was the all-planes cut.** The keyboard rider flies **all forty-four grammars** now (45 planes including the warp); the original sweep covered 37 and reported zero page errors. The v0.61 hotfix also fixed the lander go-around range: the old +30 fuel could not reach a 0.9 pad 952 px away; it now refills the tank and rewinds a full approach.

**0.60 was the long-ledger cut.** The deck is now **592 sessions**: sixteen eras, each drawing **all thirty-seven grammars** once, so every grammar gets sixteen levels. Ten of the new readings are full-canvas field missions (CANAL RUN, THE CROSSING, TRACKED COLUMN, THE RELIEF, CLOCKWIND, SECOND CENTURY, ORBITAL ESCORT, DUAL FRONT, DECK BATTLE, ROTOR WING); ARMOR DUEL and SEA PATROL were widened to two axes after a motion audit, and the Moon Patrol rover and the oblique lane now use the whole width. **Z, X and C** fire three shared instrument ladders — PULSE (single→twin→fan→five-way pierce), LANCE (beam→twin→triple→sustained) and SEEKER (seeker→pair→cluster→swarm) — and upgrade cores drop in every grammar. **64 secret sigils** hide in the deck: a faint cow in the clouds in every session, rare gold counterparties, and the triangular S pennant above the rally road. The hive records a **64-cell metroidvania mosaic** across the eras. The WASM tape kernel now ships with a JavaScript twin and a parity test. The ending chooses one of four epilogues from the percentage of sigils found.

**0.59 was the quality and budget cut.** Every one of the 104 sessions now carries a real session budget: a par score, an exchange fee paid on close, a client floor that scales across the era's eight sessions, and a pressure dial that raises hazard cadence and coin flow across the deck. The hangar prints the budget before launch; the HUD carries par, fee and pressure while you fly; the clear card reports whether par was met. The run starts with **three extra lives** and awards more on a widening 2,000 / 5,000 / 9,000 / 14,000… points ladder. Scramble and Section Z now use the **whole field**, Gradius-style, and both the ceiling and the floor are lethal. The warp moved from W to **R**, because W is thrust on the lander and the rover. Under the hood, the 18 card and advisor effects that were advertised but never read are now wired, the Gyruss money is on the ship's own orbit, and the playthrough harness flies a keyboard-only rider that lands pads and records what it actually did. The manual gains **The Session Budget** and **Lives and the Points Ladder** pages, plus the eight missing Ledger entries the deck cited.

**0.58 was the deck cut.** The campaign is now **104 sessions**: every one of the thirteen eras is played eight times, the eras arrive in a seeded order, and each era draws **all eight grammars** in its own shuffled sequence. A session is a window of that era's dated anchors, so the same market is flown as eight different days rather than one long leg. Inside any playfield, **R warps** (W in 0.58) to another unplayed session through a vector tunnel — surface→underground, underground→surface, era→era, mode→mode — paying a rising seven-segment bonus computed from the jump. The era's **commerce hardware** drifts through the field as collectable vector objects (umbrella, ledger, abacus, wheelbarrow, telegraph, press, stamp, slide rule, key…), each mapped to the market that actually used it, each with a mechanical effect. A live **ticker ribbon** prints the era's own symbols, jokes included. Everything from 0.57 remains: the wheel chart lens, 15-minute axes in the market's own money and typeface, the touchdown success state, and one clock derived from the graph step.

- **Play:** `live/index.html` (a local web server is recommended; `npm run serve` → http://127.0.0.1:8080/)
- **Desktop:** `dist-desktop/EconLander-v0_71-win-portable.exe` (the v0.71 cut includes the new manual, command reference, warp cards, scroll surfaces and descending waves)
- **Version:** 0.71
- **Manual:** press **H** from the title, splash, flight or pause menu; **X/Z** page the splash deck.
- **Copyright:** © 2026 Douglas P. Stoothoff. All rights reserved.

## Controls

| Verb | Key |
|---|---|
| Fly / aim | Arrows or WASD |
| Drive: progressive gas / brake | Up / Down (road modes) |
| Fire | Space |
| PULSE / LANCE / SEEKER instruments | Z / X / C |
| Bomb / drift | B |
| Chart lens (0.1×–40×; the scanner keeps the whole leg visible) | Mouse wheel |
| Warp to another unplayed session (after 20% of the leg) | R |
| Pause | P or Esc |
| Journey save / load | J / K |
| Music / shuffle | M / N |
| Ledger (encyclopedia) | L |
| Attract deck | X forward, Z back; dots and the contents page jump |
| Start | Space or Enter on the title |

The game binds the keys it uses and suppresses the browser default only for those keys. Letters in the high-score entry are captured by the game, not by the page. A new run opens with **THE INTAKE** — eight two-answer situations that seed Theory Karma. Between cleared sessions the deck may ask **zero to three** further situations from a 36-question pool; most legs get none. **1** / **2** answer; **S** skips the battery or the current check and starts eclectic.

## The shape of the run

Twenty-one eras, each an exchange at a real date and a real place, played as fifty-seven sessions apiece. The deck is generated from the run seed: the era blocks are shuffled, and inside a block the sessions walk forward through that market's dated anchors while drawing all fifty-seven grammars in a shuffled order. The terrain is that session window's curve, normalised to the screen. In the lander sessions the curve is the ground; in Scramble it is floor and ceiling; in Section Z it is a corridor; in Gyruss it is a ring; in Vanguard it is a vertical pair of walls; in Zaxxon/Viewpoint it is an oblique ridge; in Moon Patrol it is the contour under a rover. Volatility sets the clock: a crash runs faster than a calm tape.

Every market pays in its own money, banked as XDR at a purchasing-power weight. The Budapest pengő pays almost nothing for a paper fortune; that is the lesson made mechanical. Cards (roguelike capital), advisors, a client with a floor to protect, sudden real legislation, and a final boss made of tranches give the run its decisions. The score is yours. The client outcome is theirs.

Clearing all 1,197 sessions completes the voyage: the win screen aggregates by era, counting sessions cleared and client mandates saved, then hands the run to the existing initials board. A warp re-orders the remaining deck rather than skipping it, so the win still means every session was flown. From the board, the title, and a fresh Start, the next voyage deals a new order from a new seed.

Each session is also an underwriting decision. **Par** is the score a competent session should clear; **fee** is paid in XDR when it closes and counts toward the client; **floor** is the client's target, scaled across the block because the stake is re-staked each session; **pressure** is the single difficulty dial, rising with deck position, volatility and a boss. The first session of a run is gentle — roughly 0.9× pressure, a par in the high hundreds — and the last block is around 1.5× with a par above 1,700. The budget audit checks all 1,197 on three seeds.

The arcade contract is explicit. A run begins with **three extra lives**. An extra life is awarded at 2,000 points, then 5,000, 9,000, 14,000, 20,000, 27,000, 35,000 and 44,000; the interval widens by a thousand each time and the reserve caps at nine. A bailout returns the ship to the centre of the corridor, not onto the surface that killed it. In Scramble and Section Z the full field is flyable and the floor and ceiling are lethal; touching either closes the position.

Behind the playfield, era-stamped coins turn and drift on the tape's slope, with a second, cooler layer of coin silhouettes falling gently under every grammar. The warm gold pickups stay in front; the ghost money is scenery.

## Accessibility and quality of life

- **Flash intensity** is a saved options setting (0–100%). At 0% a law still changes the rules; it does not strobe the frame.
- **Reduced motion** stops the attract deck's idle cycling and the title cascade.
- **CRT scanlines** can be turned off.
- **Touch controls** auto-show on touch devices and are scoped to flight: they disappear on pause and return on resume.
- The high-score board stores 24 runs and shows them eight at a time with PREV/NEXT or ←/→.

## Repository

```
live/            the shippable web game (vendor/phaser.min.js, no network)
live/js/data/    markets, concepts, events, cards, NPCs, generated music catalogue
live/js/scenes/  boot, title, splash, hangar, play, warp, draft, pause, scores, library, ending
live/js/systems/ tape spline, vector glyphs, currency field, coin rain, music HUD, touch controls
desktop/         Electron main + preload; points at live/, never copies it
tools/           music selector/encoder, dev server, smoke/flow/mode/win/UI/perf tests
docs/            credits, jam compliance, data method, music policy, test receipt
promo/           one self-contained folder per release (v0.61/ etc.), plus copy and the take recipe
```

## Data method

No tick archive is stored. Each market is an **Anchor & Tick** document: 15–21 dated closes plus a monotone cubic spline in log-price and a seeded microstructure layer. A few hundred numbers carry four centuries. The path between anchors is explicitly a reconstruction; the game's HUD says `LIVE TAPE` because that is what the arcade promises, and the splash manual explains the method.

## Music

132 tracks from Douglas P. Stoothoff's own catalogue, each filed under an academic economic concept, plus **84 real public-domain/CC-licensed MIDI scores** (Baroque, classical, romantic, march and ragtime/piano-roll sequences) rendered live by the house Moog. The generated house studies are removed; every remaining score is tied to specific market ids. Instrumental only: no vocals, no lyric sheets, no commercial game/film covers, no political material. The high-score list and entry have their own cue. Ogg Vorbis q3 ships in the itch zip; 64 kbps Opus ships in the Electron wrap. Masters are untouched. Full policy, MIDI licences and the audit: `docs/MUSIC.md`, `docs/music-audit.txt`, `live/assets/midi/LICENSES.md`.

## Build and checks

```bash
npm run serve      # local server on 8080
npm run smoke      # title → attract → hangar → play → pause → journey
npm run modes      # all fifty-seven grammars in separate pages
node tools/flowtest.mjs   # draft → scores → library → ending → splash → mobile
node tools/wintest.mjs    # draft → leg 3, last-pad win → initials → table → title
node tools/uxtest.mjs     # contents, paging, flash setting, hangar HUD, chart lens
node tools/moontest.mjs   # leg 8 rover, local marks, jump, fire, wheel lens
node tools/landtest.mjs   # correct touchdown: rings, vector +N, hold, no crash path
node tools/perftest.mjs   # 6× CPU-throttled frame measurement
node tools/budgettest.mjs # 592 session budgets on three seeds
node tools/kerneltest.mjs # WASM tape kernel vs its JavaScript twin
node tools/cardtest.mjs   # every card effect is read by the engine
node tools/riderprobe.mjs # nine-plane keyboard rider telemetry
node tools/taketest.mjs   # the MP4 takes prove real play, not a menu tour
node tools/battery.mjs    # syntax + all browser suites + status
node tools/deskcheck.mjs  # packaged EXE boots and selects Opus
node tools/linecount.mjs  # regenerate ROADMAP line-count block
npm run dist       # Windows portable EXE
```

The test receipt with actual results and limitations is `docs/TEST_RECEIPT.md`.

## Free tools only

The game was built with free AI assistance and free software: Phaser 4 (MIT), Node.js, ffmpeg, Python/Pillow, Playwright/Chrome, and the Freebuff coding agent. No paid asset packs, no paid AI services, no runtime CDN. Every visible asset is drawn procedurally in code or generated from the game's own vector vocabulary.
