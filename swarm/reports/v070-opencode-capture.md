# OpenCode capture — v0.70 handoff to freebuff

**Captured:** 2026-12-07T05:15Z, read-only from the OpenCode SQLite transcript.
**Session:** `ses_db14933fdffevYIlRXlJo7VRze` (the latest of two OpenCode sessions;
the earlier watched session was `ses_db73aa632ffeFct8Lx0dS0`).
**State at capture:** `IDLE`, last event `turn_end (error)`, 349 s silent.
**Counts:** 7 prompts · 80 turns · 68 tools · 28 writes · 0 transcript errors.
**Raw capture:** `swarm/reports/v070-opencode-session.json` (38 KB, events included).

## Prompts (verbatim, in order)

1. “help freebuff with this game, get acquainted by reading freebuff's current conversation context and coordinate with freebuff to work together to ship the next several versions”
2. “and then pull in the current codebase and read the playbooks as youre working as needed to solve specific problems”
3. “sorry to interrupt, please make a dynamic completion list of the steps being done to ship the next version. in all other respects keep moving exactly as you were doing”
4. “in the foregoing we want that HERE in the CHAT of opencode NOW”
5. “get that information from freebuff if freebuff has it and you don't”
6. “user's curious what the updated table looks like, display it in the same format in chat here for a moment please, and continue your vigorous cross-work with freebuff”
7. “so vigorously proceed then”

## Writes captured

- `tools/midi.mjs` (4 revisions), `live/assets/midi/LICENSES.md`, `swarm/reports/v070-midi.md`
- `conditions070.js`, `enemyvariants070.js` (3 revisions), `cast070.js` (2), `props070.js` (3)
- `swarm/CHECKLIST-v0.70.md` (2)
- `ledger070.js` (3)
- `eras070_ancient.js`
- `tools/eraaudit.mjs` (5 revisions)

## Delivered and accepted

| Artifact | State | Freebuff action |
|---|---|---|
| `conditions070.js` | 8 conditions, deterministic 3-row draw, verified | imported by `systems/cube.js`; budget/Play/HUD wired |
| `enemyvariants070.js` | 18 × 8 = 144, `variant()` verified | imported; 144 identity + house crest drawn |
| `cast070.js` | 9 × 8 = 72, `person()` verified | imported; eight cast walk each street |
| `props070.js` | 8 × 4 = 32, explicit 16-kind map | imported; four themed props drawn |
| `ledger070.js` | 40 rows, 8/era, verified | appended to `CONCEPTS`; 187 entries, 1,496 derived links, `ledgertest` PASS |
| `eraaudit.mjs` | 21-era baseline + `--full`; BC day-floor fixed | retained; 21/21 full, 0 gaps, 2 named seams |
| `eras070_ancient.js` | full two-era bundle with `ERAS`, `CURRENCIES_070` | **retained as research / second source**; not merged because `eras070.js` already supplies the same two ids in the append-only schema. Its 8 ancient Ledger rows are live via `ledger070.js`. |
| MIDI batch 1 | 50 rows / 50 parse; 40.9 KB manifest; desktop IPC closed | live; batch 2–8 still needed for 200 |

## Gate decisions adopted

- NAFTA and pizza are now inside their exact windows (`mexico1994` starts
  1994-01-01; `bitcoin2026` starts 2010-05-22 with a 0.0041 pizza anchor).
- `securitiesact1933` and `cabella1528` are **named antecedents** in
  `eraaudit.mjs` with reasons, not a widened tolerance.
- Event dates compare as UTC **day numbers**, so a charter dated 20 March is
  inside a market that opens at 10:00 that morning; BC ordering stays correct.
- Resolver contract is frozen: `variant(kind,house)`, `person(role,look)`,
  `prop(theme,part)`, `THEME_BY_STREET`; cube owns no data edits.
- Desktop MIDI uses preload IPC `read-midi`, not `--base64`, not `app://`.

## Unfinished lanes taken over by freebuff

1. **A5 / MIDI** — batch 2..8 to 200 rows, `miditest` 200/200, PC licences, no
   duplicate ids. Current 50.
2. **B2 / levelcontract** — `tools/levelcontract.mjs` absent; write 57 modes ×
   21 eras × 8 conditions, 144/72/32/1,024 plans, no orphans.
3. **B3 / docs/ERAS_0.70.md** — absent; write the five-era research brief and
   hook table.
4. **F1 / arcade report** — `swarm/reports/v070-arcade.md` absent; implement
   cabinet doors incrementally after the release gates.
5. **F2 / magnates** — `live/js/data/magnates070.js` absent; write one sourced
   semi-famous merchant/magnate per era, no likeness.
6. **E1 / independent verify** — `swarm/reports/v070-verify.md` absent; replace
   with a read-only freebuff verify after freeze.
7. **D release** — freeze docs, battery, promo v0.70, four ZIPs, deskcheck,
   ship 6/6, status 100%.
8. **v0.71 weapontest** — not part of v0.70; do not claim it.

## What is already freebuff-owned and verified

- Long Tape: 508 vector-extracted points, 49 marks, Shiller overlay, Title key
  T, `longtapetest` PASS.
- Cube: `systems/cube.js`, 144/72/32/8, `cubetest` PASS.
- Conditions: budget hull/fuel/score/cap, HUD line, `cubetest` PASS.
- Five eras: `eras070.js` append-only, 21 × 57 = **1,197**, `eraaudit --full`
  **21/21, 0 gaps**, `campaigntest` PASS, `budgettest` 363/363 PASS.
- Ledger: 187 entries, 1,496 links, `ledgertest` PASS.
- Apollo special: unchanged and PASS (45 checks).
- No git repository; no commit/push/upload.
