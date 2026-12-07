# v0.62 promo audit — OpenCode lane taken over

**Date:** 2026-12-06 (PT)
**Owner:** freebuff (OpenCode hit its daily free limit at ~02:41Z)
**Folder:** `promo/v0.62`
**Deck:** **52 images + 4 videos**
**Gate:** `node tools/promocheck.mjs --deep` → **PROMOCHECK OK**, exit 0
**Filespec/pixels:** `promo folders: … v0.62(52i/4v)`, 12 releases, unique bytes,
one folder each, probed pixels.

## What was inherited and finished

OpenCode's `v061-verify` lane had last audited the **v0.61** deck (52i/4v,
promocheck exit 0) and was stale for 4,233 s when the free limit stopped it. The
short-lived v0.62 capture was interrupted at **39 images / 0 videos**.

freebuff took the lane via `node swarm/swarm.mjs handoff v061-verify --to
freebuff`, recaptured the whole deck on the current tree, and recorded both
takes:

| Take | Duration | Result |
|---|---:|---|
| `EconLander_Gameplay - Y8 Itch GameJolt 1280 x 720.mp4` | **293.07 s** | 0 page errors, songs/beats sampled, warp pressed |
| `EconLander_Gameplay - Y8 960 x 720.mp4` | 293.07 s | crop of the same take |
| `EconLander_GameplayShort - Y8 Itch GameJolt 1280 x 720.mp4` | **74.42 s** | 0 page errors, lander + rover + warp |
| `EconLander_GameplayShort - Y8 960 x 720.mp4` | 74.42 s | crop of the same take |

`node tools/taketest.mjs` → **23 passed / 0 failed**. It verifies real frames,
real-time cadence, telemetry samples, an actually flown tape, scene coverage, a
warp key, score, beats, no NaN, and matching take/run seeds.

## What the current frames show

The deck is the **0.62** build: title mark `DPS · 0.62`, splash/readme 704
sessions and 44 grammars, and the recaptured lander frame carries the new
composited coin plate and the larger tape/tick labels. The capsule and Windows
icon are the unchanged brand assets carried from v0.61; promocheck reports the
deck clean and all bytes unique **within** the release.

## Caveats

- This is a file/spec/pixel audit, not a human aesthetic review. The coin plate
  read at gameplay scale and the HUD dot pitch still need a human look on the
  packaged EXE and a phone.
- Old lane reports remain in `swarm/reports/` as v0.61 history; they were not
  rewritten into v0.62 evidence.
