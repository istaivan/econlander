# EconLander — agent brief

Before changing this game, read the house playbooks on the shelf at
`D:\DPS Phaser Projects\`. At minimum:

- `AGENTIC_SESSION_HYGIENE_PLAYBOOK.md` — disk, RAM, package staging, keep-forever.
- `PLATFORM_PRESENTATION_PLAYBOOK.md` — promo filespecs and platform sizes.
- `ELECTRON_DESKTOP_PLAYBOOK.md` — portable EXE, win-unpacked, deskcheck.
- `PLAYTHROUGH_VIDEO_HARNESS_PLAYBOOK.md` — video quality floor.
- `FREEBUFF_DEEPSEEK_PLAYBOOK.md` — the agent-specific postmortem for this repo.

State which playbooks you read in your first progress update. The shelf wins over
any convention invented in this repo.

## The swarm board is mandatory, even for a lone CLI

Before the first edit, run `node swarm/swarm.mjs status` and read
`swarm/board.json`, `swarm/CHECKLIST.md`, `swarm/reports/` and your own inbox in
`swarm/mail/<owner>/`. A single primary CLI is still a **team of one**: the board
is how it inherits queued work, stale lanes, freezes, the last verified artifact
set and the "do not redo" list without relying on chat compaction.

- If a lane is stale because its CLI hit a daily/free limit, do **not** silently
  ignore it. Read its reports and mail, then either take the lane over explicitly
  (`handoff` or a new claim under the ship owner) or record why it is dropped.
- The board beats the transcript. If the chat history and `board.json` disagree,
  inspect `swarm/log.jsonl` and the lane's report files before acting.
- Re-read the board after a long build/capture and before packaging; heartbeats,
  claims and freezes move while a take encodes.
- A lone CLI still posts its state (`beat`) and writes queued items to
  `ROADMAP.md`/`swarm/`; the next CLI must be able to resume from files alone.
- OpenCode's 2026-12-06 free-limit stop is the worked example: the ship owner
  took its promo-audit lane, reran `promocheck.mjs --deep`, and recorded the
  takeover in `swarm/reports/` rather than pretending the lane never existed.

## Promo — one folder per release

`promo/v0.50/`, `v0.52/`, `v0.53/`, `v0.54/`, `v0.55/` are self-contained. There
is no shared `promo/screenshots`, no second deck and no promo copy under `_out/`.
Run `node tools/promocheck.mjs` after any promo edit; status runs it too.

Filespec:

```
EconLander_<Subject> - <Service(s)> <W> x <H>.jpg
EconLander_Gameplay - <Service(s)> <W> x <H>.mp4
EconLander_Capsule - Steam 616 x 353.jpg
EconLander_Icon - Windows 256 x 256.png
EconLander_Title - ItchSize 630 x 500.jpg
```

The **630×500 itch cover is mandatory in every release folder**, always. It is
fit from that release's own title screen and padded on black, never cropped. The
generator writes it and `promocheck` fails any folder without it, so a future
deck cannot quietly lose the one image itch.io requires.

The version lives in the folder, not in every filename. Desktop frames are
exported as `Steam 1920 x 1080` and `Itch GameJolt 1280 x 720`; mobile frames keep
their native `430 x 860` / `932 x 430` size, and every folder carries the
mandatory `EconLander_Title - ItchSize 630 x 500.jpg` cover. `tools/promo.mjs` writes directly into
the current release folder. Screenshots must show the current version mark; a
stale frame under a new name is not evidence (v0.54's `Misc18`/`Misc19` were).

## Disk — classify before deleting

- **Keep forever:** shipped EXEs, the four release ZIPs per cut, every `promo/vX/`.
- **Working tree:** `dist-desktop/win-unpacked/` — needed by deskcheck; delete after
  the last probe and restore from the `-win-unpacked.zip`.
- **Package staging:** `_out/full`, `_out/archive`, `_out/itch`, `_out/depot` — the
  packager deletes these after the ZIPs verify. Never leave a second promo tree.
- **Cache:** `node_modules/` — remove after ship; `npm ci` restores it. Phaser is
  vendored at `vendor/phaser.min.js`; do not add the npm package back.

Audit in layers (`du -sh node_modules dist-desktop _out promo live`), not with one
project-wide `du`. Report release artifacts separately from staging and caches.

## Release discipline

- Old cuts are additive and never deleted.
- Freeze docs before the final package; recompute checksums only after the bytes stop.
- `node tools/status.mjs`, `node tools/ship.mjs`, and the receipt are the truth.
- Do not claim audio was heard; the packaged EXE/Opus resolver is probed, not listened to.
