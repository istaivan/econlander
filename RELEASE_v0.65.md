# EconLander v0.65 — the thirteen-grammar, living-city cut

**Release:** 0.65 · **Date:** 6 December 2026 · **Author:** Douglas P. Stoothoff
**Deck:** 16 eras × 57 grammars = **912 sessions**
**Basis:** closes the v0.64 concerns, adds thirteen requested grammars, doubles
the philosophy wing of the Ledger, and raises every raster portrait to a
Famicom-era pixel standard.

## The thirteen new grammars

| Grammar | In-game name | The read | New financial event |
|---|---|---|---|
| `icarus` | **THE ASCENT** | Five ledges climbed on foot; three laurels (collateral, charter, coin); the altar opens only when all three are carried. | **THE HAIRCUT** at 52%: the lender marks the collateral down mid-climb; tax +2 spawns. |
| `arkanoid` | **THE COLLATERAL WALL** | A paddle, a ball and three tranches of 45 bricks. Three balls; the wall is pledged collateral and the paddle is the clearing line. | **THE COLLATERAL CALL** at 50%: a dated call re-cuts a row of the wall. |
| `assault` | **THE ARMOURED CLAIM** | Three cumulative waves at 4/9/15 kills. A tank hull with a tracking turret; the waves are margin calls. | **THE ARMOURED CALL** at 50%: two more hulls roll out, fully collateralised. |
| `assaultplus` | **THE ARMOURED CLAIM · PLUS** | Five waves at 4/9/15/22/30 kills, faster reload, four-hit tanks, and a forced conversion. | **THE FORCED CONVERSION** at 50%: tax +3 hulls; the Plus tranche converts at the issuer's option. |
| `rushn` | **THE BEACHHEAD** | A flat beach platformer: run, jump, touch three landing cages, then reach the extraction. | **THE HOSTILE BOOK** at 55%: a raider squad bids for the beachhead; +3 spawns, tax. |
| `netrek` | **THE CLEARING FLEET** | Free flight around three clearing planets, then return to the central starbase once all three agree. | **THE CLEARING PACT** at 55%: two more hulls join the pact and the central counterparty repairs 10. |
| `blacktiger` | **THE BLACK HOARD** | A cave platformer: three bearer relics on rising ledges, then the redemption gate at the right edge. | **THE HOARD AUDIT** at 55%: two more guards arrive to check the serials; collateral tax. |
| `gauntlet` | **THE FOUR-WAY SPLIT** | A top-down guild vault: three keys, four creditors, guards, then the right-hand exit. | **THE GUILD SPLIT** at 50%: three guards, tax, every share a separate claim. |
| `gauntlet2` | **THE SECOND LIEN** | The same hoard pledged twice: four keys, faster guards, a second lien. | **THE SECOND LIEN** at 50%: four more guards protect a claim already pledged twice. |
| `gyromite` | **THE TWO-COLUMN LIFT** | A pension corridor with two hand-raised columns (Z red, X blue), three charges, one exit. **No robot.** | **THE PENSION LIFT** at 50%: a contribution holiday re-cuts the two-column path; +2 spawns. |
| `vsgumshoe` | **THE LIGHT-GUN COLLECTION** | A free-moving light-gun room; three drifting collection bags must be shot before the enforcers close. | **THE COLLECTION CALL** at 52%: two more enforcers arrive to make sure nothing is missed. |
| `munchkin` | **THE LIQUIDITY MAZE** | A top-down dot maze: twelve dots, three power pellets, four ghosts. Every dot is a claim; power makes the old creditors answerable. | **THE LIQUIDITY DRAIN** at 50%: the maze pays the spread; +2 ghosts. |
| `venture` | **THE DUNGEON CLAIM** | Three treasure rooms and a winged warden with its own rounds. The exit opens only after all three treasures and the warden. | **THE DUNGEON CALL** at 55%: the warden calls all three rooms; +2 guards, repair 8. |

All thirteen have: name, objective sentence with live counters, bespoke control
line, rider plane and lore, splash grammar card, era placement, in-game
financial event, and full plot rationalization in the mode text. The older 44
grammars were audited for the same visible contract. Every one of the 57 now
carries it.

## Jump is a real verb

The platformer grammars had thrust on Up/W but no dedicated jump edge; Space
was fire only. v0.65 adds `takeJumpPress()`: in every gravity platformer **Up/W
and Space are edge-triggered jumps**, so a held trigger cannot become a pogo
stick. Space still fires; the same press jumps. Icarus's jump impulse is 460
px/s, which clears a 100 px ledge under 900 px/s² gravity. Gyromite's columns
are raised by hand with Z/X; there is no R.O.B. proxy and no robot character.

## Karma between the legs

- The opening **INTAKE** remains **8** questions.
- **28** between-session questions; the total pool is **36**.
- The new twelve are philosophy and adjacent disciplines: fact/value, justice,
  Knightian uncertainty, gift obligation, care, ecological limits, discounting,
  performativity, moral limits, liberty, exploitation and complexity.
- After a cleared leg, the hangar asks **0, 1, 2 or 3** questions. The draw is
  hashed from the run seed and the cleared-leg count; **50% of legs get none**.
- Each answer seeds its school at **+0.5**, half an early card.
- `karmaMidDone` and `karmaAsked` travel with the Journey save. The UI is the
  same two-answer deck as the opener, marked **THE KARMA CHECK**.

## The Ledger doubles its philosophy wing

- **144 Ledger entries** (from 114): 30 new entries across philosophy of
  economics and adjacent disciplines — fact/value, positive/normative,
  bounded rationality, Knightian uncertainty, justice, liberty, exploitation,
  alienation, commodification, utilitarianism, virtue ethics, care ethics,
  money as a social institution, discounting, moral limits, embeddedness,
  performativity, the gift, moral economy, prospect theory, present bias, law
  and economics, constitutional political economy, cliometrics, the archaeology
  of debt, complexity, ecological economics, degrowth, feminist economics and
  neuroeconomics.
- **64 cards** (from 46): 18 new cards, each the playable consequence of a new
  entry. They use the existing effect vocabulary, so every card is wired:
  card cost, event fuel, shield, volatility score, hull, client protection,
  pickup multiplier, damage taken, split coins, magnet, score, enemy aim,
  critical chance, armor, repair, interest, fuel burn and reroll.
- **4 new dated events**: THE JUST PRICE (Amsterdam 1610), THE CHARITY SERMON
  (London 1720), THE SOCIAL QUESTION (Berlin 1923) and THE MORAL LIMITS
  (New York 2008). Each has a real effect on the leg.
- The Ledger is four splash pages longer and the card pool is thirty-nine per
  cent larger; no lore entry is decorative and no card cites an unwired idea.

## Portraiture: 24×30 Famicom-era plates

- `portraits.js` is rewritten: the old 20×24 four-rectangle face becomes a
  24×30 raster with brow, sclera and pupil, nose bridge, mouth, jaw shade,
  hairline, ears, spectacles, beard, collar and period headwear.
- Human busts use a seeded palette of six skins, six hair colours, four eye
  colours and five coats. Headwear styles: ruff, wig, long wig, top hat,
  bowler, cap, fur and hood.
- **Non-human busts** are a first-class family: bull, bear, whale, owl,
  serpent, crab, ghost and llama. Card subjects choose a species from the
  concept hash, so a card about a bubble can be a bull and a card about
  liquidity can be a whale. Humanoid or not, the raster grammar is the same.
- The no-likeness rule is intact. The faces are generic archetypes assembled
  from a seed; no real person's likeness is measured, traced or implied. The
  name and the idea stay in type beside the plate.
- Venue plaques also gain hairline, ears, sclera/pupil, nose shade and mouth;
  crowd figures gain a hairline and an eye pixel.

## The city has depth

- **32 street plans per era**, salted by run seed: **512** distinct
  compositions across the deck. Every era walks all 32 across its 57 sessions.
- **Three parallax tiers**, all on the chart's own **96-step** clock:
  far skyline **5 px/step**, landmark row **14**, near rail/life **26**.
- **Chicago's waterfront** is rebuilt: four wheel postings, three radii, the
  domed pavilion opposite, lagoon boats and a warehouse row that changes with
  the plan.
- **Hidden lookouts** at every tier wear the era's hat and carry a period tool.
  Incidence rises with karma, buffs, career score, pickup tallies, curios and
  weapon levels. Shoot or click one for **+45 PTS / +1 XDR**.
- `streetvarietytest` **29/29**.

## Legibility and performance

- **Objective HUD** at `(14, 54)` for every grammar, updated with live
  counters (bricks, wave, laurels, stamina, dots, treasures, lifts, bags, keys).
- **Splash pager** bottom label removed; dots end at **x=734**, copyright
  begins at **x=955**.
- **Perf projector** at 4×. Live measurement remains above 60 fps; see the
  battery's `perftest` log for the exact run.
- Ambient scenery repaints at 20 Hz; off-screen pedestrians and vehicles are
  culled; HUD text updates at 20 Hz.

## Deck correctness

`SESSIONS_PER_ERA` is **57**, equal to `MODES.length`, so every era draws every
grammar once and no mode is sliced away. Short eras fill their 57 sessions with
masked interior-anchor windows that keep the first and last dated price but
walk a different inside path. Where two paths share the same open, close,
middle and return statistics, the brief names the session index as the
uniqueness witness. There is no one-anchor fallback; every session is a
distinct dated window and every brief is unique.
`budgettest` **288/288** across three seeds; `campaigntest` PASS.

## Gates and artifacts

- `campaigntest` PASS · `budgettest` 288/288 · `karmatest` all checks
- `streetvarietytest` 29/29 · `objectivetest` PASS · `modetest` all 57
- `riderprobe` all 58 planes including the warp · `uxtest` PASS
- `perftest` — exact result in `docs/TEST_RECEIPT.md`
- Full battery, EXE, four archives and `ship.mjs`: see
  `docs/TEST_RECEIPT.md` and `SHIPPING_CHECKLIST.md` in this cut.

## Controls added

- Every gravity platformer: **↑/W or Space = jump**; Space also fires.
- Gyromite: **Z** raises the red pension column, **X** the blue one.
- K.C. Munchkin: arrows move, Space fires; eat every dot, then take the exit.
- Venture: arrows move, Space fires; three treasures, then the warden.
- Vs. Gumshoe: arrows move, Space shoots the nearest uncollected bag.
- Netrek: arrows fly, Space fires; three planets, then the starbase.
- Between-leg Karma: **1 / 2** answer, **S** skips.

## What is not in 0.65

The five new historical eras, the geometric miniboss/end-boss ladder and the
seven-level shmup pattern matrix remain roadmap items. They are not claimed
shipped. Human-only checks remain listening to the packaged EXE and a physical
phone pass.

## Post-cut working-tree additions (not in the v0.65 archives)

This section records the fixes and features added after the v0.65 artifacts
were cut. The EXE and four ZIPs remain the thirteen-grammar v0.65 cut; rebuild
with `npm run dist` and `node tools/package.mjs` before re-uploading.

- **Vanguard is a descending formation.** `vanguardWaveT` seeds a guaranteed
  3–4 enemy formation at `TOP + 16`; the cap is 14. A live probe found 13
  enemies below the top edge and an average descent of **+27.5 px over 2.2 s**.
- **Arkanoid has a real ball and a shootable wall.** The ball is a 9 px claim
  with a trail, launch velocity ±135 / −455, brick collision and a wall-clear
  state. Z/X/C aim up the pledged column and break bricks, and the paddle gun
  fires clearing shots. Probe: 45 bricks → 44 from one instrument shot; a served
  ball moved 236→278 px and cleared seven bricks in half a second.
- **The road has a pedal and a tangent gun.** Up builds toward 0.075 progress/s,
  Down brakes to 0.0018, release coasts at 0.012; the global tape crawl is
  skipped on road legs. Probe: 0.0018 braking vs. 0.061 accelerating after
  2.2 s. Space and Z/X/C now use `roadHeading()`, so shots follow the road, not
  the verge. The HUD gas denominator is the real 0.075 ceiling.
- **Destructible syndicate options.** `this.escorts` is built from
  `m.escort` at the top of every leg, capped at 3. Each option has hull, an
  optional one-shot escrow screen, a share of the player's volley and a real
  death. Enemy bolts and rams hit options before the lead. A field token adds or
  repairs one. Three cards (`syndicate_call`, `covered_option`, `escrow_ring`)
  and three Ledger entries (`syndication`, `risk_pooling`, `escrow`) supply the
  rationale; losing a covered option pays 120 points as an escrow release.
- **The backdrop is four times wider.** 128 plans per era, 2,048 across the
  deck: 16 block rhythms × 4 landmark postings × 2 far depths. An era walks 57
  of the 128; the A/B mid-tier screens take opposite halves. Four era-specific
  skyline idioms over two far rows, a four-structure district fill behind the
  landmark, and four period props on the near rail. `streetvarietytest` is now
  **34/34**.
- **The gallery.** Two box seats sit directly above each venue panel. The
  clerks sip, snack, read, stamp, whisper, laugh and receive manila folders from
  visitors, on a seeded schedule. Karma selects the school palette, desk prop
  (ticker tape, coins, stamp pad or bowl), line deck and visitor frequency; the
  desk/tier is printed on the date plate. `SCHOOL_GALLERY` is the data table.
- **Docs/counts.** The deck is **67 cards** and the Ledger **147 entries** in
  this working tree. The v0.65 artifacts remain at 64/144.
- **Focused live probes.** `_smoke/critic3.mjs` and `_smoke/galleryprobe.mjs`
  ran with **0 page errors**. No upload or push was performed.
