# EconLander v0.72 — the constraint cut

**Released:** 7 December 2026 · **Deck:** 21 eras × 57 grammars = 1,197 sessions
**Desktop:** `dist-desktop/EconLander-v0_72-win-portable.exe`

## What this cut is

v0.72 makes the selling point true. The financial graph is a hard surface in
every grammar that draws it, a hit no longer buys a free ride through it, and
the ninth reserve ship is the last one the session will ever grant.

### The tape is a constraint

- Solid on contact: Scramble and Section Z floors/ceilings, Vanguard walls,
  Zaxxon and Viewpoint ridges, Breach station hull, Sea Patrol coastline, the
  field-mode horizon, the Moon crater footprint, and the lander ground.
- **Eight former fly-through grammars now have a two-sided chart barrier:**
  Dogfight, Armor, Gravity Well, Orbital Watch, Containment, Capture Loop and
  Facility. Crossing the drawn line costs a ship; a line scrolling under a
  stationary ship does not.
- **Hit i-frames and respawn grace are separate clocks.** Every damage hit used
  to set `invuln = 1.2 s`, and every terrain test was skipped while it ran, so a
  freshly shot ship could ride the chart for free. Terrain now honours only
  `respawnGrace` (bailout 3 s, go-around 1.5 s); hit i-frames are 0.7 s.
- **The ninth extra life retires the ladder.** `lifeCapReached` travels in the
  Journey save, so pause/quit/resume cannot re-arm the ladder and pay lives
  back to nine in one frame. HUD: `MAX · LADDER RETIRED`.
- **Moon craters are pits across their whole footprint.** A crater is no longer
  safe at the rim, the rover respawns on a clear stretch, and the pit field uses
  an integrated scroll: the wheel changes its speed, never its position.

### Flight school

- `U` from the title or any live leg opens a four-step demonstrative overlay:
  rotate, burn, fire the attitude jet, and the tape is solid. It names the real
  keys, lights them as they are used, and advances only when the verb happens.
- The tutorial uses the live physics but resets the ship instead of spending a
  reserve life; the lander's gravity is softened only inside flight school.
- The lander now fires on Space. It was the one grammar whose HUD promised
  `SPACE FIRE` but whose movement branch never forwarded the held input.

### Wheel lens

One centered `zoomP(x, span)` projection is shared by physics and drawing.
Wheel notches move the chart window 1.35× at a time from 0.1× to 40×, in and
out. It now drives the lander, oblique and eight barrier grammars, Breach,
Sea Patrol, Island, road modes, Scramble/Section Z/Zaxxon, the field family,
and the Moon.

### Presentation and content

- Pickup coins: 40 px face on a 20 px ring, with a 0.55 squash floor, so they
  read against the background rain instead of vanishing into it.
- Portraits: rendered at **72×90** with irises, nostrils, lips, jaw, hair and
  collar detail, displayed at the old size via scale compensation, preserving
  the 8/16-bit raster look. Salon and Hangar rows were re-measured around the
  larger busts.
- Music HUD: a fourth transport button, the `⇌` chemical-equilibrium shuffle
  gesture from *Riders of the Nine Planes*, with the same `N` binding.
- Karma: **72** questions (8 intake + 28 mid-run + 36 deep), all unique.
- Manual alignment: dynamic section placement and one uniform Contents title
  slot; mode-card rows measure their own text; the false horizontal scrollbar
  is gone; the footer carries the full author name clear of the pager and
  PLAY button.

## Verification

- `constrainttest`: **19/19 PASS** — eight direct surfaces, seven two-sided
  barriers, life cap, HUD retirement, Journey persistence, and a Moon crater.
- `zoomtest`: **14/14 PASS** — wheel out and back in, 13 chart-surface families.
- `tutorial-check`: four steps, **2 shots fired, 3 lives retained**, zero page
  errors.
- `playtest`, `flowtest`, `wintest`, `uxtest`, `moontest`: exit 0, zero page
  errors.
- Full battery: **42/42**, `BATTERY DONE 42 ok / 0 not`
  (`_out/battery-v0.72-ship2.log`).
- Promo deck: `promo/v0.72/`; receipt: `docs/TEST_RECEIPT.md`.

## Artifacts

| Artifact | Bytes | MiB |
|---|---:|---:|
| Portable EXE | 558,042,103 | 532.2 |
| itch ZIP | 301,702,458 | 287.7 |
| FULL ZIP | 2,469,067,545 | 2354.7 |
| ARCHIVE_FULL ZIP | 2,755,403,495 | 2627.8 |
| win-unpacked ZIP | 627,193,240 | 598.1 |

## Limits

- The Ledger economic-concept set was **not** doubled to 374. The lane was
  farmed; 187 sourced entries remain.
- The four deferred UI asks (Ledger spacing at four sizes, 16 px gameplay-font
  floor, advisor selected-pane marquee, eight warp styles) are v0.73 backlog.
- Secondary inspiration from each source game was farmed as a read-only lane
  and did not arrive before freeze.
- The wheel zooms every grammar that draws a tape surface. Pure maze/platform
  rooms (labyrinth, vault, tower, Icarus) have no chart projection to scale and
  remain on the v0.73 list.
- No `.git` on this host: nothing committed or pushed. No upload or deployment.
- Audio is probed, not heard by a human. No physical phone was tested.
