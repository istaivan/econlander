# EconLander v0.67 — The Sky Claim, Crater and Local-Close Cut

Built 2026-12-06. The deck remains **16 eras × 57 grammars = 912 sessions**.
This cut closes the Moon Patrol, lander, stage-end and browser-escape reports
without changing the deck or the engine.

## Moon Patrol

- **Craters are real.** Four scrolling bowls are collision pits. A rover on the
  ground in the bowl loses a life; jumping is the only way across. The art is a
  dark broken-rim bowl with wall hatching, not a painted ellipse.
- **Boulders are solid from above.** Landing on one breaks the rock, deals 16
  damage and throws the rover back into the air. Shields absorb first; the hull
  takes what is left. Jumping over is the safe verb.
- **The sky claim.** A UFO killed by the C seeker pays **SKY CLAIM · TERTIARY
  HIT**: base 900 points × run multipliers, +8 XDR, a guaranteed rare instrument
  drop, a larger burst and shake. The ordinary trophy target remains 260 points
  and +3 XDR.

## Fourteen rare instruments

Hard targets across Moon Patrol, Sea Patrol, Containment, Loop, Icarus,
Dogfight, Assault, Rush’n, Gumshoe, Rotorwing, Gyruss, Zaxxon/Viewpoint and the
universal tiny/fast/rare cases drop one:

`EVENT HORIZON`, `TICKER LAG`, `MARGIN CALL`, `SHORT SQUEEZE`, `GHOST LEDGER`,
`REVERSE REPO`, `ARBITRAGE`, `DIVIDEND YIELD`, `TOO BIG TO FAIL`,
`NEGATIVE INTEREST`, `PHANTOM SYNDICATE`, `OPEN OUTCRY`, `BACKDATED TAPE` and
`FREE LUNCH`.

The deck is drawn without replacement for the first fourteen finds, so a long
run sees the whole cabinet before a repeat. One instrument is active at a time.
Effects are mechanical: a gravity well for pickups, hostile fire repurchased as
coin, a chart rewind, a 2.5× piercing volley, backwards echoes, two phantom
guns, a free volley, and more.

## Lander ballast

- Every coin adds **0.02 ballast**, capped at **45%**.
- Chart speed is multiplied by `1 − ballast`, down to **55%** at the cap.
- Each go-around opens a wider approach, from **42% to 68%**, and refills the
  tank, so the third or last pad cannot become an infinite tape reset.
- The HUD prints the live ballast reduction.

## Stage close

`finishLeg()` now cancels held keys, locks the keyboard for **1.7 s**, and holds
a **0.8 s** plaque before Draft or Ending. The plaque uses the market's own
language and county-scale address across fifteen locales, with era motifs,
palettes and a slight type-angle variation. Examples:

- `ÉTAPE 3 TERMINÉE` / `LA BOURSE FERME · RUE VIVIENNE`
- `ETAPPE 12 KLAAR` / `DE BEURS SLUIT`
- `ETAPPE 12 G'SCHAFFT` (Vienna) and `JESCHAFFT` (Berlin)
- `ステージ12 クリア` / `取引終了 · 兜町`
- `MISSION 538 COMPLETE` / `MARE TRANQUILLITATIS`
- `ЭТАП 12 ПРОЙДЕН`, `TAPPA 12 COMPIUTA`, `ETAPA 12 COMPLETA`

A queued fire press cannot pick the next Draft card. The redundant Draft/Hangar
locks were removed so the stage-end lock does not swallow a deliberate first
press on the next screen.

## Escape

The global key guard now handles Escape in the capture phase on keydown and
keyup: `preventDefault()`, `stopImmediatePropagation()` and
`stopPropagation()`. Splash returns cleanly to Title and a later in-page shell
listener receives the key zero times. Browser-reserved fullscreen Escape cannot
be overridden by page JavaScript.

## Verification

- **Battery:** `node tools/battery.mjs _out/battery-v0_67` → **23/23**, exit 0,
  0 failed. This includes the new `anomalytest` step, `moontest`, `landtest`,
  `uxtest`, `perftest`, `modetest` (57/57), `objectivetest` (200 checks),
  `riders` (58 planes, 0 page errors) and the 912-session campaign.
- **Desktop:** `node tools/deskcheck.mjs` → **PASS**, `VERSION = '0.67'` in the
  asar, **132** unpacked Opus twins, packaged window booted to `Title`, and the
  audio resolver chose the Opus twin with the title-music role active.
- **Performance:** `perftest` measured **46.5 fps** (Lander) and **44.5 fps**
  (Vanguard) at 4× CPU, 1280×720; floor is 24 fps.
- **Promo:** `promocheck --deep` → **PASS**, 17 releases, unique bytes and
  probed pixels; v0.67 has **93 images** (including the 630×500 cover) and **4
  MP4s**, with no page errors.
- **Takes:** `taketest` → **23/23**. Short **5,838 frames / 99.55 s** with a
  touchdown and one warp; long **15,862 frames / 294.14 s** with six cleared
  sessions, six warps, six drafts and no page errors.
- **Ship:** `node tools/ship.mjs --no-package` → **6/6**, `SHIP DONE green`.
  Four ZIPs pass magic and integrity checks; the packaged app boots `0.67`.

## Artifacts

| Artifact | Size |
|---|---:|
| `dist-desktop/EconLander-v0_67-win-portable.exe` | **530.3 MiB** (556,052,930 bytes) |
| `EconLander-v0_67-itch.zip` | **285.8 MiB** (299,692,818 bytes) |
| `EconLander-v0_67.zip` | **1.70 GiB** (1,821,642,625 bytes) |
| `EconLander-v0_67_ARCHIVE_FULL.zip` | **1.90 GiB** (2,041,948,893 bytes) |
| `EconLander-v0_67-win-unpacked.zip` | **596.2 MiB** (625,198,437 bytes) |

All five are on disk. The four archives start `PK\x03\x04` and pass
`zipfile.testzip`.

The v0.66 artifacts remain on disk by the additive-release rule. No upload or
git push is performed by the build; the checkout has no `.git` directory.
