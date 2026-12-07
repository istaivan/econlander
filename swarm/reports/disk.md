# disk — layered ledger for the tandem cut

Generated: 2026-12-06T03:11:46.207Z

| Tree | Size | Note |
|---|---:|---|
| `node_modules` | 0.43 GB | 7603 files |
| `dist-desktop` | 7.05 GB | 220 files |
| `_out` | 0.00 GB | 99 files |
| `promo` | 0.80 GB | 618 files |
| `live` | 0.45 GB | 336 files |
| `swarm` | 0.00 GB | 62 files |
| root v0.62 zips | 3.15 GB | 4 archives (keep forever) |

## Rule

Release bytes are keep-forever. `dist-desktop/win-unpacked`, `_out` stages and `node_modules` are working weight, removable after the last probe.

## Decision

RECOMMENDED (needs owner sign-off): keep the four v0.62 archives and the EXE; keep `dist-desktop/win-unpacked` while the depot archive can still be re-cut, and keep `node_modules` until the next build. Staging trees are disposable.
