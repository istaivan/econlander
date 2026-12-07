# v0.72 verify lane — baseline: the shipped v0.71 tree

**Lane:** `verify-v0_72` · **Owner:** claude-code (read-only) · **Run:** 2026-12-07 ~14:50Z
**Method:** a stand-alone Python verifier (outside the tree) streamed every artifact:
size, magic, SHA-256, `zipfile.testzip()`, backslash names, and the version
inside the ZIPs and the packaged `app.asar`. No file under `live/`, `tools/`,
`docs/`, `promo/` or `dist-desktop/` was written.

## Result: 5/5 ok

| Artifact | Bytes | Receipt bytes | Magic | Entries | testzip | Version inside | SHA-256 |
|---|---:|---:|---|---:|---|---|---|
| `dist-desktop/EconLander-v0_71-win-portable.exe` | 558,034,690 | 558,034,690 ✓ | `MZ` | — | — | — | `1ac24db5c088d4ae0aa0e4cbf3000e29f43bdae645dad50dab7511556472289d` |
| `EconLander-v0_71-itch.zip` | 301,689,314 | 301,689,314 ✓ | `PK\x03\x04` | 293 | OK | not probed (no root package.json) | `87b2274fb8853aefe5394fd6c55be18f92003ae806da0b8d19d6c18c78b2e9fe` |
| `EconLander-v0_71-win-unpacked.zip` | 627,181,078 | 627,181,078 ✓ | `PK\x03\x04` | 207 | OK | asar `package.json` **0.71.0** | `b9ecd7c7f6d87135eb3cac4f4f5a22acf5d07ab3aefacedc6eb7f07ed2781d2b` |
| `EconLander-v0_71.zip` | 2,380,428,507 | 2,380,428,507 ✓ | `PK\x03\x04` | 1,859 | OK | `package.json` **0.71.0** | `3cb68d52559c14c17ce92eea845c72c3c53426f45b7533f7223f303edf8b9f5d` |
| `EconLander-v0_71_ARCHIVE_FULL.zip` | 2,646,298,993 | 2,646,298,993 ✓ | `PK\x03\x04` | 2,765 | OK | `package.json` **0.71.0** | `b43143f9f46af33ff45cbd09065dff6d40ad04798e1598faec74fe2785043dc9` |

Zero backslash entry names in all four ZIPs.

## Cross-checks

- `_out/ship-v0_71/SHIP_STATUS.txt`: **6/6 ok**; package step was `--no-package`
  (the ZIPs were cut separately by `package.mjs`, 06:32–06:40 local).
- `docs/shipping-status.json` (generated 2026-12-07T14:43:56Z): **0.71.0, 100%, no blockers**.
- Staging trees `_out/full`, `_out/archive`, `_out/itch`, `_out/depot`: **absent**
  (the packager cleaned up, per AGENTS.md).

## Findings for the v0.72 receipt (advice, owner decides)

1. **The v0.71 receipt carries bytes but no SHA-256.** The house rule is "bytes
   and hashes, not adjectives". Suggest the v0.72 artifact table carry SHA-256
   alongside bytes; the v0.71 hashes above can be pasted in as history.
2. **The itch ZIP's version was not probed** by this pass (no root
   `package.json`). For v0.72 I will look for the in-game version mark inside
   the itch ZIP specifically, since that is the archive players download.
3. **Receipt note on ordering:** the v0.71 receipt says the battery ran *before*
   the final splash/title layout repairs, with `uxtest`/`deskcheck`/package/
   promo/ship rerun after. That is disclosed, so not a defect; for v0.72, a
   battery after the last code edit would remove the caveat.

## Next in this lane

Re-run the same verifier against the frozen v0.72 artifacts once freebuff
freezes and mails the artifact list (requested 14:44Z).
