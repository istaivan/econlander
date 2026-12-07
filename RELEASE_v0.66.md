# EconLander v0.66 — The Syndicate, Gallery and Wide-City Cut

Built 2026-12-06. The deck remains **16 eras × 57 grammars = 912 sessions**.
This cut fixes the three reported gameplay defects and ships the escort,
backdrop and gallery pass that was already in the working tree after the v0.65
artifact cut.

## The three reported defects

### Vanguard descends

The walled vertical grammar was spawning its formation above the visible frame,
so an opening session could read as an empty corridor. The wave now spawns at
`TOP + 16`, is guaranteed by `vanguardWaveT`, and is capped at **14** live
enemies. A live probe measured **13–14 enemies, all below the top edge, moving
an average of +27.5 px downward over 2.2 s**.

### Arkanoid has a ball and a wall

The wall existed as a spawn target but had no ball, no serve and no brick
destruction. The leg now has a **radius-9 ball with a trail**, launch velocity
±135 / −455, brick collision, a wall-cleared state, and a serve on Space. The
paddle gun and Z/X/C aim up the pledged column. A probe took the wall from
**45 to 44 bricks** in one instrument shot; a served ball moved **236 → 278 px**
and cleared seven bricks in half a second.

### Road legs have a pedal and tangent fire

Up and Down now change real speed: **0.0018** progress/s braking, **0.0608**
after 2.2 s accelerating, ceiling **0.075**. The global tape crawl is disabled
for road modes, so the pedal is the thing moving the world. Space, Z and X fire
along `roadHeading()`; a probe bullet at `(50, −678)` matched the tangent, and
the old perpendicular path is gone.

## Syndicate options

Three cards join the deck:

- **Syndicate Call** — +1 escort.
- **Covered Option** — +1 escort, +1 hull for every escort, 20% harder escort
  fire.
- **Escrow Ring** — +1 escort, +1 hull, one screen per escort; a destroyed
  escort pays **120 points**.

Escorts are rebuilt at the top of each leg, are capped at **3**, fire a share of
the volley, are hit by enemy bolts and rams, and are destroyed for the rest of
the leg. A visible field token adds an option or repairs the existing ones.
The HUD prints `SYNDICATE n/3`.

The between-leg Karma check now hashes `run.seed` rather than the Hangar's
wall-clock presentation seed, so the same Journey asks the same questions after
a reload or replay. The check is still skipped or answered before a leg begins.

The Ledger adds **syndication**, **risk pooling** and **escrow**. The mechanics
follow the definitions: a syndicate divides a commitment without abolishing it,
pooling lowers variance rather than expected loss, and escrow separates title
from control until a named condition is met.

## Wide backdrop

The plan space rises from **32 to 128 per era**, or **2,048 compositions** across
the deck. Each era walks 57 plans. All three tiers vary across the width:

- the far tier cycles four era-specific skyline idioms over two depth rows;
- the landmark row is posted five ways and surrounded by a secondary district;
- the near rail mixes four period props with its lamps.

The A/B mid-tier screens take opposite halves and `streetvarietytest` covers
128 plans, 57 unique per era and A/B distinctness: **34/34**.

## Karma gallery

Two period CFOs sit in box seats above each venue panel. They sip the era's
drink, eat its snack, read folders handed up by clerks, auditors and couriers,
and heckle in short seeded lines. Gestures include sip, snack, folder, whisper,
laugh, stamp, read and idle. Visitors arrive with manila folders; the folder
transfers at the handoff.

Karma changes the room:

- **MARKET** — green, ticker tape, price lines;
- **CREDIT** — gold, coins, covenant lines;
- **STATE** — blue, stamp pad, audit lines;
- **COMMONS** — violet, shared bowl, mutual-aid lines.

Conviction raises visitor frequency. The date plate prints the desk and tier.
The early-modern market eras use a subscription book instead of a ticker.

## Verification

- Full battery: **22/22**, exit 0.
- Cards: **129/129** assertions, **67 cards**.
- Street variety: **34/34**.
- Riders: **58 planes / 0 page errors**.
- Modes: **57/57**, no page errors.
- Objectives: **200 checks** across 57 grammars.
- Perf after the 20 Hz gallery repaint: **60.5 / 60.5 fps** at 4× CPU.
- Live probes: `critic3` and `galleryprobe`, zero page errors.

The v0.65 table in `docs/TEST_RECEIPT.md` is historical; the v0.66 section is
this cut.

## Artifacts

- `dist-desktop/EconLander-v0_66-win-portable.exe` — **530.3 MB**
- `EconLander-v0_66-itch.zip` — **286 MB**
- `EconLander-v0_66.zip` — **1.6 GB**
- `EconLander-v0_66_ARCHIVE_FULL.zip` — **1.8 GB**
- `EconLander-v0_66-win-unpacked.zip` — **597 MB**

The older v0.65 artifacts remain on disk by the additive-release rule. No upload
or git push is performed by the build.
