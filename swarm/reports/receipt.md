# receipt-delta — facts the v0.62 receipt must carry

Generated: 2026-12-06T03:11:46.144Z

## Release bytes (full sha256 in swarm/cache/hashes.json)

| File | Size | SHA-256 (first 16) |
|---|---:|---|
| `EconLander-v0_62-itch.zip` | 285.6 MB | `8e7b692b40d1700a…` |
| `EconLander-v0_62.zip` | 1077.0 MB | `e5f879629c8a9c4d…` |
| `EconLander-v0_62_ARCHIVE_FULL.zip` | 1272.0 MB | `3d79a6e245c8ec65…` |
| `EconLander-v0_62-win-unpacked.zip` | 596.1 MB | `29dd7c0fba126006…` |
| `EconLander-v0_62-win-portable.exe` | 530.1 MB | `59a34f44a9a092f0…` |

## Receipt state

`docs/TEST_RECEIPT.md` is corrected in the working tree (it names the EXE,
the release deck and the four archives). Any zip cut before that correction
still carries the old block — see `swarm/reports/stale-in-zip.md`.

The corrected block should read:

```md
- 0.62 portable EXE built: `dist-desktop/EconLander-v0_62-win-portable.exe`
  packaged desktop boots and resolves Opus (`ship.mjs` 4/6).
- 0.62 promo deck captured: release images (Steam/Itch-GameJolt pairs, mobile frames, capsule, icon),
  4 MP4 takes (Gameplay + GameplayShort, 1280×720 and 960×720), `errors: 0`.
- Four 0.62 archives cut and PKZIP-verified: itch, FULL, ARCHIVE_FULL, win-unpacked.
- Still not claimed: audio-by-ear, physical phone, physical low-end hardware.
```

`RELEASE_v0.62.md` “Not claimed” must drop the EXE and promo lines for the same reason.

## Verification summary

- Battery: 17/17 ok (`_out/battery-v0.62/SUMMARY`).
- Ship: 6/6 ok (`_out/ship-v0_62/SHIP_STATUS.txt`), deskcheck launched the packaged app.
- Campaign 592, budget 288/0, kernel 16/0 (2.22e-16), modes 37/37.

## Judgement

The receipt must be updated before the docs are frozen. If it changes after the
four archives were cut, the FULL and ARCHIVE_FULL zips carry the old receipt;
either re-cut those two (the packager is 2 minutes) or state the delta in the
release notes. Do not leave a shipped receipt calling the EXE and promo absent.
