# EconLander v0.71 — the presentation cut

**Released:** 7 December 2026 · **Deck:** 21 eras × 57 grammars = 1,197 sessions
**Desktop:** `dist-desktop/EconLander-v0_71-win-portable.exe`

## What this cut is

No era, card, economy, objective or grammar was rebalanced. This is the cut that
makes the existing game readable and self-teaching, plus the music-cabinet
correction requested during the build.

### Manual and command reference

- The splash deck opens with **START HERE** (five-station loop, five things that
  matter, labelled HUD), **YOUR FIRST LEG** (a real seed-501622107 worked
  example), **COMMAND REFERENCE · H** (every key and all 57 grammar controls)
  and **WHEN THE TAPE FIGHTS BACK** (five common dead ends).
- **H** opens the same reference from active flight, the pause menu and the
  splash. It is a clipped scroll surface; H or Escape closes it and returns to
  the exact screen. A paused run stays paused.
- Every long page — splash, Help, Library, campaign report — has a visible
  vertical scrollbar and a horizontal bar only when the table is genuinely
  wider than the page.
- The global type scale lifts the smallest labels (≤9 px ×1.45, ≤12 px ×1.28,
  larger ×1.18, floor 10 px). HUD rails, Ledger, Draft, Hangar, Ending, Title,
  Long Tape and pause menu were re-spaced around the larger type.

### Warp cards

The three portals are 370×390 selectable cards with place, era, year, grammar,
objective, session, client, budget, transition class, a real destination-tape
thumbnail and a selected state. Arrows select; Enter, Space and 1/2/3 choose.
Labels now sit above the opaque card art.

### Descending enemies

Gravity Well, Breach, Capture Loop, Dogfight, Netrek, Scramble, Section Z,
Zaxxon, Viewpoint and the field family now run a real top-entry wave. The
`descending` flag stops each grammar's own movement code from turning the wave
back into side traffic. Vanguard, Orbital Watch, Containment, Assault and Sea
Patrol already had top-fed formations.

### Real music cabinet

- The **150 generated `house070-*` CC0 studies are deleted**. They were
  aimless filler and did not belong in a historical cabinet.
- The MIDI layer is **84 real Mutopia sequences**: Baroque for London and Paris
  1720; Mozart/Haydn/early Beethoven for Boston 1775; Gottschalk and Foster for
  New York 1869; the Strauss/Brahms/Liszt circle for Vienna 1873; Sousa and
  Joplin piano rolls for Chicago 1893; Holst, Debussy and Satie for Berlin,
  New York and the Moon; Russian repertoire for Moscow; Spanish guitar for
  Mexico; American march and ragtime for Houston.
- Every row is tied by hand to market ids in `ERA_TIES`; the loose composition-
  year filter is removed. The late legs draw the inherited archive rather than
  pretending a modern public-domain score exists.
- **N** shuffles the cabinet and never returns the track already playing. M
  toggles music. The manual, Help, title, pause and splash all name the key.
- Sources, sequence licences and the matching policy are in
  `live/assets/midi/LICENSES.md` and `docs/MUSIC.md`.

## Verification

- Full battery **40/40**, exit 0, `BATTERY DONE 40 ok / 0 not`
  (`_out/battery-v0.71-run.log`).
- `uxtest` **35 checks**, no page errors, including `N` shuffle; rerun after the
  final splash layout repairs.
- `warptest` **15/15**; `playtest`, `flowtest`, `wintest` exit **0**.
- `modetest` **57/57** grammars, no page errors.
- `midi --check` **84/84** parse and are era-tied; `midimatch` passes.
- All 42 splash pages reviewed at 1920×1080; the title strip, music rows,
  Ledger cells, Contents, Salon, Fly, Lives and Made pages now measure their
  rows instead of colliding. Evidence in `_smoke/pages-v071/`.
- `deskcheck` nine PASS; four PKZIPs verified; promo **109 images / 4 videos**.

| Artifact | Bytes | MiB |
|---|---:|---:|
| Portable EXE | 558,034,690 | 532.2 |
| itch ZIP | 301,689,314 | 287.7 |
| FULL ZIP | 2,380,428,507 | 2,270.2 |
| ARCHIVE_FULL ZIP | 2,646,298,993 | 2,523.7 |
| win-unpacked ZIP | 627,181,078 | 598.1 |

Promo deck: `promo/v0.71/`. Receipt: `docs/TEST_RECEIPT.md`.

## Limits

- No `.git` metadata is available on this host, so this release was not
  committed or pushed.
- Audio was synthesized and exercised in the browser, but no human listened to
  the packaged EXE.
- Touch controls were exercised at desktop viewports; a physical phone was not
  tested.
- The four promo gameplay videos are carried forward from v0.70; the v0.71
  still screenshots were regenerated. No upload or deployment was performed.
