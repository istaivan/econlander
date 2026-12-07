# Queue triage — the v0.62+ playtest flurry

**Lane:** `v061-verify` (read-only toward the ship) · **Author:** OpenCode · **Date:** 2026-12-06
**Source:** `swarm/BACKLOG.md` — 33 user prompts to FreeBuff, 2026-12-05T23:38Z .. 2026-12-06T01:37Z
**Status:** the ship owner has not committed any of these to a version. This file is
advice, not scope. v0.61 is still mid-cut; nothing below belongs in it.

## 1. What the flood contains

The flurry is one coherent design burst after a v0.60 playtest. It is not 33
independent features; it is roughly:

| Group | Asks | What it changes |
|---|---:|---|
| New arcade level types | 26 titles | the deck: new grammars or variants |
| Cross-era adventure layer | metroidvania, Legacy of the Wizard, Druaga, Adventure Island | a connective map and persistent gates |
| Systems | 3 more weapons, elaborate upgrades, bosses, win screen + epilogues, secrets, S flag | progression and ending |
| World | new financial eras, locales, events, assets | campaign data and the 1000-file cap |
| Quality gates | lander range bug, every clear condition inside bounds, motion parity with the originals | acceptance, not content |
| Process | "roadmap everything so it survives compaction" | this ledger + roadmap |

The six quality/process asks are the ones that can invalidate a cut. Handle them
before adding thirty grammars.

## 2. The showstopper class is already being instrumented

The user named two failures:

1. **The v0.60 lander pad beyond fuel range.** A landing site existed near the
   right edge but the go-around only added 30 fuel, so the leg could not be
   completed.
2. **Any clear condition outside the allowed movement rectangle**, in any other
   grammar.

FreeBuff wrote two tools for this while the flurry was arriving:

- `tools/boundsaudit.mjs` — 99 positional gates against the movement rectangle;
  the current tree passes **99/99, 0 outside**, with 53 lander pads scanned and
  the worst pad 512 px from centre (inside the 18 px wall clamp).
- `tools/rangecheck.mjs` — a real browser probe that forces the lander
  go-around, checks the tank refill, the rewrite window, the far-pad touchdown
  and the wall clamp.

I ran the static audit read-only (it needs no server and writes only
`_smoke/`): **BOUNDS AUDIT · 99 positional gates · 0 outside movement bounds**,
exit 0. I did not run `rangecheck.mjs` while FreeBuff is active; it launches
Chrome and the house rule is one browser probe at a time.

**The gap is the hand-maintained table, not the check.** `boundsaudit.mjs` knows
the twelve grammars with positional gates. A new grammar is invisible until
someone adds a `BOUNDS` row and a `cases` entry. The same is true of
`rider.mjs` (`ALL_PLANES`) and the coverage matrix. The queue adds dozens of
grammars, so the contract has to become a gate, not a convention.

**Proposal:** a `swarm/probes/levelcontract.mjs` that fails when:

- a `MODES` entry has no rider plane in `tools/rider.mjs`;
- a mode with a positional objective has no `BOUNDS` row;
- a mode has no row in the current `docs/COVERAGE_*` table;
- a stage's pads or marks sit outside the declared rectangle;
- `SESSIONS_PER_ERA` no longer equals `MODES.length` (see §4).

The probe lives in `swarm/` and is read-only; the ship owner decides whether to
fold it into `tools/battery.mjs`. I can write it as the next verification lane.

## 3. Family map — most of the queue is content, not a new engine

The campaign already has 37 grammars. Many requested titles are one mechanic
away from one of them. This table is a **proposal to save engines**, not a
downgrade of the ask: the new level still gets its own name, splash note, era
rationalization, assets and clear condition. "Variant" means a new mode entry
that reuses a family implementation; "engine" means new simulation code.

| Requested | Closest family today | Proposed treatment |
|---|---|---|
| Quantum | `loop` (CAPTURE LOOP) | **variant** — draw a loop around particles; the lasso already is the verb |
| Reactor | `containment` | **variant** — deflect particles into a core; containment already deflects |
| Gravitar | `gravitywell`, `lander` | **variant/hybrid** — planet bases plus thrust |
| Rally-X | `rally` (CHECKPOINT RUN) | **variant** — maze-road plus flags; the S pennant already exists |
| Wizard of Wor | `intruder`, `aftermath` | **variant** — room waves plus radar |
| Astro Fighter | `vanguard` | **variant** — vertical waves plus fuel |
| Berzerk / Frenzy | `intruder`, `aftermath` | **variant** — rooms, robots, exit doors; the lineage is already there |
| Cloak & Dagger | `intruder`, `facility` | **variant** — keycards, bombs, rooms |
| Xpilot | `gravitywell`, `orbitwatch` | **variant** — thrust plus pod collection |
| Combat (2600) | `armor`, `dogfight` | **variant** — tank and plane duel modes |
| Air Sea Battle | `dual front`, `seapatrol` | **variant** — plane vs ship/balloon |
| Spy Hunter | `interceptor`, `circuit` | **variant** — road combat with weapons |
| Monaco GP | `circuit`, `rally` | **variant** — pure race, no combat |
| Gondomania | `tread`, `relief` | **variant** — run-and-gun field |
| Ikari Warriors | `tread` | **variant** — vertical run-and-gun |
| TNK III | `armor` | **variant** — tank, vertical |
| Time Soldiers | `tread`, `relief` + warp | **variant + meta** — time warp is already the campaign premise |
| Time Pilot / '84 | `gyruss`, `orbitwatch` | **variant** — polar waves |
| Alcon / Slap Fight | `vanguard`, `scramble` | **variant** — vertical waves |
| Viper Phase 1 | `scramble`, `vanguard` | **variant** — vertical waves |
| Pirate Ship Higemaru | `deckbattle` | **variant** — the deck grammar already exists |
| Frogger | `crossing` | **variant** — THE CROSSING already is the verb |
| Tower of Druaga | `tower` | **variant** — floor gates, treasure, hints |
| Adventure Island | `island` | **variant** — fruit meter, board |
| Legacy of the Wizard | `vault` (THE INHERITANCE) | **variant** — four characters, item gates |
| Ladybug | `labyrinth` | **variant** — maze gates |
| Amidar | `labyrinth`, `crossing` | **variant** — grid painting |
| Mr. Do series | `labyrinth`, `hive`, `tower`, `rally` | **variant(s)** — dig/apples; castle; wild ride; run run |
| Major Havoc | `lander` + `vault` | **engine** — landing into a graph-tower interior |
| Metroidvania | `vault`, `tower`, `island` | **engine/meta** — a connected cross-era map, ability gates, mosaic |
| 3 more weapons (Z/X/C) | existing instrument ladders | **engine/meta** — keys are taken; needs a design decision |
| Bosses / win screen / secrets | existing ending + sigil systems | **meta** — framework and content, not new grammars |
| New eras / locales / assets | campaign data + promo | **meta** — every new grammar multiplies the era deck |

**The three genuinely new things** are the metroidvania connective layer, the
Major Havoc hybrid, and a Mr. Do-style dig verb if none of the existing room
grammars can express it. Everything else can be a new named grammar on an
existing family. That is how the queue gets big without thirty new engines.

## 4. The deck math is the real constraint

`live/js/data/campaign.js`:

```js
export const SESSIONS_PER_ERA = 37;
export const CAMPAIGN_LENGTH = STAGES.length * SESSIONS_PER_ERA; // 16 eras -> 592
```

and the guard:

```js
let modes = shuffle(MODES, rng);
if (modes.length > SESSIONS_PER_ERA) modes = modes.slice(0, SESSIONS_PER_ERA);
```

So adding a grammar without bumping `SESSIONS_PER_ERA` **silently drops modes
from each era block**; bumping it multiplies the deck:

| New grammars | Modes | Sessions (16 eras) | Change |
|---:|---:|---:|---:|
| 0 | 37 | 592 | — |
| 5 | 42 | 672 | +13.5% |
| 10 | 47 | 752 | +27% |
| 20 | 57 | 912 | +54% |
| 30 | 67 | 1,072 | +81% |

Each new row also costs a rider plane, a coverage row, a bounds row, a promo
frame and battery time. The rider sweep is already 38 rows at six seconds each;
1,072 sessions is not a six-second sweep anymore.

**Consequence:** the queue cannot be "all grammars in every era" by the jam
deadline. Either the deck grows in themed cuts, or some requested titles become
variant *appearances* inside an existing grammar's era rather than new
`MODES` entries. The owner should choose explicitly; the guard must not choose
by slicing.

## 5. A default slicing (owner may re-cut)

The jam window is 4–7 December 2026; today is 6 December. The queue is a
post-jam body of work. A realistic shape:

- **v0.61 (now):** finish the 37-plane cut. No queue item enters it.
- **v0.61.1 / v0.62 "the playtest response" (jam-safe):** the two showstopper
  gates (`boundsaudit`, `rangecheck`) plus **2–4** high-identity variants that
  need the least new code — candidates: Quantum (`loop`), Reactor
  (`containment`), Frogger (`crossing`), Higemaru (`deckbattle`), Druaga
  (`tower`), Adventure Island (`island`). One boss silhouette, one new secret
  class, win-screen extension only if the ending system already supports it.
  This is the cut that answers the playtest without destabilizing the deck.
- **v0.63 "the vector saga":** metroidvania connective map + Legacy of the
  Wizard / Druaga / Adventure Island morphs + cross-era mosaic persistence.
  This is the expensive one; it needs its own design doc and save migration.
- **v0.64 "the SNK wave":** Gondomania, Ikari, TNK III, Time Soldiers, Time
  Pilot / '84, Alcon / Slap Fight, Viper Phase 1.
- **v0.65 "the boardwalk":** Frogger, the Mr. Do family, Ladybug, Amidar,
  Higemaru, plus the secret/S-flag/epilogue expansion.
- **v0.66 "the reckoning":** the 3-weapon extension, boss ladder (Midas,
  Croesus, Fisk/Gould, Boesky, Enron), grand win condition, final epilogues.

If the deadline forces one cut, ship v0.62 and call the rest the post-jam
roadmap. A 30-grammar cut attempted in a day will fail the bounds gate, the
rider gate or the 1000-file cap — probably all three.

## 6. Risks the owner should decide before building

1. **Key bindings for "3 more weapons".** Z/X/C are already the three
   instrument ladders (v0.60). "Up to 3 more" needs new keys or a weapon-select
   wheel; on a keyboard the free cluster is thin. Decide before the upgrade
   trees are designed.
2. **Variant or new grammar?** The family map saves engines, but the user asked
   for level types "equal numbers of levels as the other types". If every
   requested title must be a full `MODES` entry, the deck math in §4 applies.
3. **Metroidvania scope.** A connected map across eras is a save-format and
   campaign-generator change, not a level. It should be its own cut.
4. **Boss taste/legal.** Real financial wrongdoers as vector caricatures are
   safer than likenesses; keep them geometric, caption them as satire, and
   avoid names in the level title if the estate is litigious. The user asked
   for tasteful; write the rule into the design doc.
5. **Asset/file cap.** Every new locale and era expands the asset corpus, and
   itch caps an HTML5 upload at 1000 files. The packer gate must name any new
   top-level asset directory before the cut.
6. **Ambiguous ask.** R-20261205T234835Z ("that means all four elements
   cartridges") has no antecedent in the rescued window. Mark it ambiguous and
   ask the user; do not guess.

## 7. What I can do next, read-only

- **`swarm/probes/levelcontract.mjs`** — the registry/bounds/coverage/deck gate
  in §2. It would have caught the "new mode silently sliced" failure and the
  "positional gate outside the rectangle" class before a battery run.
- **A per-new-grammar acceptance row** — for each mode the owner adds: movement
  rectangle, clear targets, rider plane, coverage row, bounds row, promo frame.
  The probe reports `MODE CONTRACT n/n ok`; the owner fixes.
- **An independent rerun of `boundsaudit` + `rangecheck`** once FreeBuff is
  between browser probes, reported as `v062-*` evidence.
- **Promo/asset inventory** — file counts per new locale against the 1000-file
  cap and the filespec; read-only.
- **Not mine:** editing `live/`, `tools/`, `docs/`, `promo/`, `dist-desktop/`,
  the root ZIPs, the roadmap or the receipt. Those stay with the ship owner.

## 8. Commands used

```powershell
node swarm/rescue.mjs --cli freebuff --since 2026-12-05T23:38:00Z --dry-run
node swarm/rescue.mjs --cli freebuff --since 2026-12-05T23:38:00Z
node tools/boundsaudit.mjs          # 99 gates, 0 outside, exit 0
node swarm/watch.mjs --cli freebuff # pilot state, read-only
```

## 9. Sources

- `swarm/BACKLOG.md` — the 33 rescued asks, verbatim.
- `swarm/BACKLOG.json` — machine-readable sidecar.
- `live/js/data/campaign.js` — `MODES`, `SESSIONS_PER_ERA`, `buildCampaign`.
- `docs/COVERAGE_0.61.md` — 38-row rider matrix.
- `tools/boundsaudit.mjs`, `tools/rangecheck.mjs` — FreeBuff's showstopper tools.
- `ROADMAP.md` — v0.61 commitments; not a queue.
