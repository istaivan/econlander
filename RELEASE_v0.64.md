# EconLander v0.64 — the living street

**Cut:** 6 December 2026 · **Deck:** 16 eras × 44 grammars = 704 sessions
**Previous cut:** v0.63, the partway cut

0.63 stopped at the ceiling and wrote the rest down as a contract. 0.64 ships
that contract. No item below is planned, deferred or partially wired.

## Ladders are climbed

The Tower and the Keep no longer snap a floor number when the player touches a
rail. A ladder is entered within **18 px**, climbed at **220 px/s** while the
direction is held, **reversed anywhere on the rail**, and left at either end.
Reversing returns to the floor the climb began from; the floor only changes on a
landing. The complete run between floors is drawn — two rails, rungs, and a
paper bracket on the live rail — instead of the old 40 px stub. Down-climbing
exists because a missed lower seal is still collectable.

`tools/laddertest.mjs` drives the real keyboard path and passes **8/8**: boots
the Tower; Up away from a rail does nothing; enters the rail; the body is
between floors; the climb completes at floor 2; a descent reverses mid-rail
without changing floors; the same rail descends to floor 1.

## Jumpman is an animation

`shipPennybags` now has a **four-beat run** (contact, pass, contact, pass), an
idle with the cane planted, distinct **jump** and **fall** poses, and a
**two-beat hand-over-hand climb**. The pose is chosen from the body's verb in
`updateShip`, not from a timer, so a jump cannot play a run cycle. The top hat,
monocle and gold watch chain are held at 1× so the character still reads on a
phone. Frames are still stroke paths; there is no bitmap atlas.

## The era's own street

Sixteen street kits, one per `baseId`, sit behind the tape:

| Era | Landmark | Vehicle |
|---|---|---|
| Amsterdam 1602 | canal houses, hoist beams | barge |
| London 1720 | coffee house, hanging sign | carriage |
| Paris 1720 | the bourse, colonnade and pediment | fiacre |
| Vienna 1873 | Ringstrasse arcade and dome | tram |
| Berlin 1923 | tenements, fire escapes, laundry | tram |
| New York 1929 | stepped skyscrapers | taxi |
| Budapest 1946 | the baths, dome and steam | tram |
| Tranquility 1969 | lunar module, flag, rover tracks | rover |
| Tokyo 1989 | neon signboards, curved tower | keicar |
| Mexico City 1994 | the Zócalo, cathedral and bandstand | Beetle |
| Moscow 1998 | kiosk row, trolleybus wires | Lada |
| New York 2008 | glass curtain walls, bracing | taxi |
| Bitcoin 2026 | container stacks, gantry crane | truck |
| Genoa 1622 | lighthouse, galleon masts | galleon |
| Boston 1775 | wharf warehouses on piles | dray |
| Chicago 1893 | the Ferris wheel, domed pavilion | carriage |

Each street carries six pedestrians on a walk cycle in period headwear (tricorn,
wig, top hat, flat cap, fedora, headscarf, ushanka, wide brim, boater, hood) and
one period vehicle. The venue changes with the grammar: **roadside crowds**
behind a barrier on the road modes, **harbour traffic** on Sea Patrol,
**mission control** consoles, a dish and two controllers on the lander, and an
**empty hive** underground. All vector, low alpha, no collision. Depth 4 behind
the tape; Sea Patrol's harbour rises to 5.2 so the boats sit on the water rather
than behind it. Normal blend: the 6× probe showed an additive full-field layer
costing several frames a second.

## Engraved faces where no plate exists

Each era names an engraved device — **ship, arms, bust, monogram, gear, scales,
star, tower** — struck into the coin or note canvas before the glyph. Seven eras
have a cleared public-domain plate; those plates are stamped over the engraving
and still win. The other nine now show a face instead of an empty rim.

## Spawn hygiene

Rotor Wing and Breach can no longer stack a dozen hazards on the spawn rail.
`MODE_ENEMY_CAP` caps concurrent hazards per grammar, a **0.42 s spawn cooldown**
stops multi-frame stacking, and `separatedY` keeps 46–52 px between hazards
entering the same edge. The session budget still owns pressure; the cap only
bites above the budget's own enemy cap.

## Theory Karma: the run as an argument

The first launch opens with **THE INTAKE**: eight situations, two answers each,
shown in the lineage of the old role-playing personality batteries. Each answer
seeds one of four schools — **MARKET, CREDIT, STATE, COMMONS**. The answers are
weighted like early card picks, so they are sticky but not deterministic; the
draft can argue with them. Skipping is allowed.

Every card cites a concept, and every concept belongs to a school. The deck is
aggregated with an early-pick weight (0.92 per pick), giving shares, a
conviction tier **I–III**, a school colour and a score dividend capped at
**+18%**. The HUD prints all of it. The draft is never filtered: every card
remains in every offer.

A settled school sends its own hazards. **Market** sends a faster arbitrageur
that drops an extra claim; **Credit** sends a leveraged position with an extra
hit that detonates; **State** sends an auditor whose shot taxes the bank rather
than the hull; **Commons** sends a mutual that shields its neighbours and
returns shield when broken. Odds and magnitudes rise with cleared-leg depth.
Instruments carry their school into the hit table: same school **×1.2**,
opposing **×0.82**. The chain multiplier now decays on a school-shaped
half-life and pays on coins; every tenth link banks an extra XDR and a school
flourish, so the aggregate build shows up in the combo economy as well as the
enemy table. Each school also changes the weather around the tape: market
thins the coin interval, credit raises pickup value while raising pressure,
state slows the spawn rail, commons regenerates shield and feeds the client.
Wildness scales with cleared legs: quirk odds, quirk magnitudes and a second
doctrinal orbit all rise with deck position.

At Conviction III, after five cleared legs, the **Llama Run** may cross the
tape: seven original vector llamas and camels with rainbow echoes, collectable
and friendly — the cut's homage to the woolly vector menageries of the 1980s.
A settled doctrine also leaves one **counter-thesis pamphlet** in the field: the
opposing school's premise, on the record, worth 800 points and 5 XDR, changing
no card offer.

## Rare instruments

Sixteen dated financial-law artifacts, one per era, sit in the field: the
Wisselbank tally, the Bubble Act, the French halving decree, the Rentenmark,
Glass–Steagall's securities disclosure, the forint decree, the Outer Space
Treaty, Japan's lending ceiling, the Mexican band break, the GKO default, TARP,
MiCA, the Vienna exchange suspension, the Genoese salt pledge, the Continental
resolve and the Sherman repeal.
Spawn odds are biased by the drafted build; collection pays a large reward and
prints the cited rule and its corollary. The manual gains **THE RARE
INSTRUMENTS**.

## Coin faces and cached explosions

`tools/coinfaces.mjs` cuts the photographed obverse and reverse to 128 px
discs with a feathered circular alpha mask, verifies all four corners are
transparent, and rejects Paris 1720 because its only free source is two
overlapping coins side by side. London keeps a genuine two-face twirl; the face
swaps at edge-on. The backing coin rain is 2.5× brighter so the struck design
reads.

Substantial explosions now play from an 11-frame cached vector burst sheet per
colour. The four house colours are built in `create()`; other colours are built
on first use. A burst keeps a handful of live sparks for variance, but its
shards are no longer redrawn line by line every frame.

## Road controls

Up is a progressive accelerator (0.010 → 0.052 progress/s over about two
seconds), Down brakes to a 0.0015 crawl, release coasts at 0.010, and fire
travels along the road tangent at the nose rather than perpendicular to it.

## Gates

- `tools/gfxaudit.mjs` enumerates every `e.kind` in the spawn path and fails if
  `drawModeEnemy` has no glyph for it: **15 kinds, 14 explicit, 1 documented
  `drone` fallback**, final else-branch present.
- `tools/karmatest.mjs` **22/22** (intake, aggregation, stickiness, unfiltered
  draft, matchup, counter-thesis).
- `tools/coinfaces.mjs` **2 eras · 0 bad**; corners 0,0,0,0, centre 255.
- `tools/laddertest.mjs` **8/8**.
- `tools/battery.mjs` **19/20**: every gate green except the 6× CPU probe,
  which sampled 15.1 fps while the host was loaded; the standalone rerun after
  the 44-mode sweep passes at **25.9 fps** against the 24 fps floor. The
  receipt records the first pass and the re-measurement separately.
- `modetest` **44/44**, `riderprobe` **45 planes / 0 page errors**,
  `taketest` **23/23**, `promocheck` **OK**, and the four-archive ship sequence
  recorded in the receipt.

## Artifacts

Additive, as always; every earlier cut from 0.50 through 0.63 remains on disk.

1. `EconLander-v0_64-itch.zip` — Kind=HTML web build, Ogg only.
2. `EconLander-v0_64.zip` — full project archive.
3. `EconLander-v0_64_ARCHIVE_FULL.zip` — archive plus Opus twins and smoke shots.
4. `EconLander-v0_64-win-unpacked.zip` — Steam-shaped depot.
5. `dist-desktop/EconLander-v0_64-win-portable.exe` — jam download.

No upload and no git push were performed.

**Copyright:** © 2026 Douglas P. Stoothoff. All rights reserved.
