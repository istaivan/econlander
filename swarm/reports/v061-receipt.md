# v0.61 receipt — read-only snapshot

Generated: 2026-12-06T00:56:08.289Z · package.json 0.61.0 · exit=0

> Freebuff owns ship-v0_61. This snapshot never writes live/, tools/,
> docs/, promo/, dist-desktop/ or the root ZIPs.

---

# receipt-delta — facts the v0.61 receipt must carry

Generated: 2026-12-06T00:56:08.529Z

## Release bytes (full sha256 in swarm/cache/hashes.json)

| File | Size | SHA-256 (first 16) |
|---|---:|---|

## Receipt state

`docs/TEST_RECEIPT.md` is corrected in the working tree (it names the EXE,
the release deck and the four archives). Any zip cut before that correction
still carries the old block — see `swarm/reports/stale-in-zip.md`.

The corrected block should read:

```md
- 0.61 portable EXE built: `dist-desktop/EconLander-v0_61-win-portable.exe`
  packaged desktop boots and resolves Opus (`ship.mjs` 4/6).
- 0.61 promo deck captured: release images (Steam/Itch-GameJolt pairs, mobile frames, capsule, icon),
  4 MP4 takes (Gameplay + GameplayShort, 1280×720 and 960×720), `errors: 0`.
- Four 0.61 archives cut and PKZIP-verified: itch, FULL, ARCHIVE_FULL, win-unpacked.
- Still not claimed: audio-by-ear, physical phone, physical low-end hardware.
```

`RELEASE_v0.61.md` “Not claimed” must drop the EXE and promo lines for the same reason.

## Verification summary

- Battery: 17/17 ok (`_out/battery-v0.61/SUMMARY`).
- Ship: 6/6 ok (`_out/ship-v0_61/SHIP_STATUS.txt`), deskcheck launched the packaged app.
- Campaign 592, budget 288/0, kernel 16/0 (2.22e-16), modes 37/37.

## Judgement

The receipt must be updated before the docs are frozen. If it changes after the
four archives were cut, the FULL and ARCHIVE_FULL zips carry the old receipt;
either re-cut those two (the packager is 2 minutes) or state the delta in the
release notes. Do not leave a shipped receipt calling the EXE and promo absent.
