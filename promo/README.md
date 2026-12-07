# Promo — one folder per release

**There is exactly one promo folder for each version.** `promo/v0.50/`,
`promo/v0.52/` through `promo/v0.58/`, `promo/v0.59/` through `promo/v0.63/`,
and `promo/v0.64/` each hold that release's own screenshots, videos, capsule and
icon. Do not add a shared
`promo/screenshots` folder, a second deck, or a staging copy under `_out/`. The
folder is the version; filenames do not repeat it.

`node tools/promocheck.mjs` reads every release folder: filespec names, unique
bytes, at least 17 images, at least 2 MP4s, one icon and one capsule. Status runs
it on every scan. `--deep` also probes each image and fails a filename that lies
about its pixels.

## v0.64 contents

`promo/v0.64/` is the living-street + Theory Karma deck: **26 desktop subjects**
exported twice (52 images), 2 mobile frames, both gameplay cuts in both aspect
ratios, the Steam capsule, the Windows icon and the two recorder receipts — 56
images and 4 videos. The three new subjects are `Misc25_SplashTheoryKarma`
(after the card draw-order fix), `Misc26_Intake` (the first question, real
answers) and every deck capture is now taken after the intake so the run has a
seeded doctrine. The short take is 5,107 frames / 85.1 s; the long is 15,078
frames / 251.3 s; both recorded with `errors: 0`. The long take deliberately
seeds a Market intake and clears legs/drafts, so the Karma HUD, chain and
school weather appear in the footage.

## v0.58 contents

`promo/v0.58/` is the deck cut's deck: **23 desktop subjects** exported twice,
the two mobile frames, both gameplay cuts in both aspect ratios, the Steam
capsule, the Windows icon and the two recorder receipts. The new subjects are
`Misc22_Warp` (the tunnel mid-transition, with both placards and the rising
vector bonus) and `Misc23_WarpArrival` (the destination leg with the
`WARP · ERA → ERA` card). The grammar subjects are selected by
`(baseId, mode)`, not by index, so each capture is the projection it claims.
The ticker ribbon and the era-matched commerce objects appear in the play
stills.

The short take opens with a real correct pad landing and ends on Moon Patrol
after a live warp; both takes record the seeded 104-session deck through
`G.takeSeed`, so the run order replays from the seed in `RECORDER_STATE.json`.
Measured: the short is 3,858 frames / 64.30 s; the long is 17,215 frames /
286.92 s; both recorded with `errors: 0`.

## v0.57 contents

`promo/v0.57/` is the current deck: **21 desktop subjects** exported twice (the
Moon Patrol and touchdown subjects included), the two mobile frames, **two
gameplay cuts in both aspect ratios**, the Steam capsule, the Windows icon and
the two recorder receipts — 52 files. The short take opens with a real correct
pad landing and ends on Moon Patrol; both takes carry the corrected one-clock
session bar (15 minutes per slow graph tick), not the old racing clock. The
short is 3,446 frames / 57.43 s; the long is 16,816 frames / 280.25 s; both
recorded with `errors: 0`.

| Asset | Files | Filespec |
|---|---:|---|
| Steam screenshots | 19 | `EconLander_Misc01_Title - Steam 1920 x 1080.jpg` … `Misc19_SplashMusic157` |
| itch + GameJolt screenshots | 19 | the same subjects at ` - Itch GameJolt 1280 x 720.jpg` |
| Mobile browser | 2 | `EconLander_MobilePortrait - Mobile Browser 430 x 860.jpg` · `EconLander_MobileLandscape - Mobile Browser 932 x 430.jpg` |
| Five-minute gameplay | 2 | `EconLander_Gameplay - Y8 Itch GameJolt 1280 x 720.mp4` · `EconLander_Gameplay - Y8 960 x 720.mp4` |
| 52-second gameplay | 2 | `EconLander_GameplayShort - Y8 Itch GameJolt 1280 x 720.mp4` · `EconLander_GameplayShort - Y8 960 x 720.mp4` |
| Steam capsule | 1 | `EconLander_Capsule - Steam 616 x 353.jpg` |
| Windows icon | 1 | `EconLander_Icon - Windows 256 x 256.png` |

Both takes recorded with zero page errors. The long master is 17,955 frames /
299.25 s at 60 fps; the short is 3,139 frames / 52.32 s.

Subject order follows the deck: `Misc01` title, `Misc02` fly card, `Misc03`
ledger, `Misc04` hangar, `Misc05`–`Misc11` the original arcade grammars,
`Misc20` Moon Patrol, `Misc21` touchdown, `Misc12` draft, `Misc13` scores,
`Misc14` library, `Misc15` Bitcoin, `Misc16` ending, `Misc17` contents,
`Misc18` MIDI title, `Misc19` soundtrack page. Mobile frames are deliberately
outside the numbered deck.

## Filespec

`EconLander_<Subject> - <Service(s)> <W> x <H>.jpg`

- Service names and pixel dimensions are always in the filename, with spaces
  around ` - ` and ` x ` — the house convention in
  `D:\DPS Phaser Projects\PLATFORM_PRESENTATION_PLAYBOOK.md` §Filespecs.
- One frame serving two services names both: ` - Itch GameJolt 1280 x 720`.
- Desktop JPGs are quality ≥92, 4:4:4, because they carry HUD text.
- The version lives in the folder name (`v0.57/`), not in every filename.
- Never write a title that is not in the frame; never screenshot a placeholder.

## Folders

- `v0.57/` — current deck, captured from the 0.57 live build; one-clock clock,
  Moon Patrol and touchdown subjects.
- `v0.56/` — the shipped 0.56 Moon Patrol deck, 21 subjects, 52 files. Kept
  intact although its top clock still raced the graph; v0.57 is the corrected
  take.
- `v0.55/` — the shipped 0.55 evidence deck, 19 subjects, 48 files.
- `v0.54/` — the shipped deck, minus two pairs that were stale: `Misc18` and
  `Misc19` both showed `v0.50` in the frame. The shipped v0.54 ZIP retains the
  historical bytes; the working folder is now truthful. 42 files.
- `v0.53/`, `v0.52/` — each release's own 18-subject deck, recovered from its
  FULL archive, plus its two videos. v0.52's duplicate Ending pair was removed
  (it was byte-identical to Draft).
- `v0.50/` — the original hand-exported store-art set, including its banners,
  headers and Y8 sizes. Kept under the keep-forever rule; eleven archive frames
  that were one repeated Amsterdam image were collapsed, not relabelled.

The top level holds only cross-release documentation: this README, the
playthrough history/learnings/recipe and the generated `shipping.html`.

## Regenerate

```bash
node tools/serve.mjs
node tools/promo.mjs http://127.0.0.1:8080/
```

`tools/promo.mjs` writes directly into `promo/v<current>/`, exports both desktop
service sizes, and removes only the previous JPG deck — never the videos,
capsule or icon. Re-run `node tools/promocheck.mjs` afterwards.

## Rules for this folder

- One release, one folder. No shared deck, no staging copy, no `_2` variant.
- Release cuts are additive: never delete an older `vX/`.
- Re-run the capture after a visual change; do not hand-edit screenshots.
- A frame's version mark must match its folder. A stale capture is not evidence.
- The full archive carries these folders; the itch ZIP carries none of them.
