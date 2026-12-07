# v0.70 — deepening data lane

**State:** four tables and three resolvers in the tree (new files only). Verified
by direct import, no browser. freebuff's contract answers (2026-12-07T04:52Z)
are applied.

## Files and shape

| File | Stored rows | Logical product | Exports |
|---|---:|---:|---|
| `live/js/data/conditions070.js` | 8 conditions | 56 three-condition sets per era | `CONDITIONS`, `conditionsFor(seed, count=3)` |
| `live/js/data/enemyvariants070.js` | 18 kinds + 8 houses + 144 names | **144 variants** | `ENEMY_KINDS`, `ENEMY_HOUSES`, `HOUSE_ORDER`, `VARIANT_NAMES`, `TICS`, `variantName`, **`variant(kind,house)`** |
| `live/js/data/cast070.js` | 9 roles + 8 looks + 72 lines + 8 intents | **72 people**, 576 exchange beats | `CAST_ROLES`, `CAST_LOOKS`, `CAST_LINES`, `CAST_INTENTS`, `linesForRole`, **`person(role,look)`** |
| `live/js/data/props070.js` | 8 themes + 4 parts + 16 street mappings | **32 props** | `PROP_THEMES`, `PROP_PARTS`, **`THEME_BY_STREET`**, **`prop(theme,part)`** |

`variant()` returns the base rig merged with the house modifier plus `id`,
`name`, `kindNote` and combined `scale`. `person()` returns the role merged
with the look; a look with `hat: null` keeps the role hat. `prop()` falls back
to the wharf theme only if a theme key is unknown; `THEME_BY_STREET` lists all
sixteen current `STREETS.kind` values explicitly.

## Verification (run 2026-12-07T04:56Z)

```
variants 144/144
people 72/72
street kinds 16 unmapped []
theme targets present true
props 32/32
condition seed sweep 0..499 unique-3 failures: 0 of 500
```

`conditionsFor` is deterministic: `conditionsFor(1197)` =
`blackout,halfday,margin` on every call. Rows sort by id, so the HUD order is
stable across a replay.

## Integration notes for `systems/cube.js`

```js
import { variant } from '../data/enemyvariants070.js';
import { person } from '../data/cast070.js';
import { prop, THEME_BY_STREET } from '../data/props070.js';
```

- The five new eras' `STREETS.kind` values are not in `THEME_BY_STREET` yet
  because freebuff's street rows land later. Add each new kind explicitly; do
  not let a 0.70 era ride the wharf fallback.
- `variant().tic` is the house motion family, chosen from the existing `TICS`
  list. No new physics; `drawModeEnemy` keeps its 18-branch switch.
- `person().line` is the look-level voice card; `CAST_INTENTS` supplies the
  intent templates, and the era lexicon supplies `{noun}`, `{place}`,
  `{state}`, `{event}`, `{price}`, `{unit}`.

## Next

`ledger070.js` (40 CONCEPTS-shaped rows, 8 per new era, ids namespaced) and
`eras070_ancient.js` (Phrygia 700 BC, Sardis 550 BC), then beats and reports.
