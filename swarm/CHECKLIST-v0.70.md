# v0.70 ship checklist — EIGHTFOLD DEEPENING

> **Live list.** Mirrored in opencode chat with `(X/Y)` after every update.
> freebuff confirmed the 6-step ship sequence 2026-12-07T04:52Z: (1) board/mail,
> (2) data lanes, (3) freebuff integration, (4) gates, (5) freeze/promo/takes/
> package/ship, (6) verify. freebuff reports **step 2/6** now. Row granularity
> below is our lane-level breakdown of that sequence; no RELEASE_v0.70.md yet.
> Status: `[x]` closed · `[>]` active · `[ ]` queued · `[!]` blocked · `[H]` human.

## A. Data foundations (opencode)

- [x] **A1 MIDI batch 1** — 25 new PD/CC sequences, 50/50 parse, manifest 40.9 KB; freebuff wired preload IPC `read-midi` + audio resolver (desktop path closed).
- [x] **A2 Deepening tables** — 8 conditions, 18×8 variants, 9×8 people, 8×4 props; `variant`/`person`/`prop` + `THEME_BY_STREET` (16/16 kinds) verified.
- [ ] **A3 Ledger wing** — `live/js/data/ledger070.js`, 40 CONCEPTS rows (5 eras × 8), ids namespaced, `era` included.
- [ ] **A4 Ancient eras** — `eras070_ancient.js`: Phrygia 700 BC + Sardis 550 BC full bundles.
- [ ] **A5 MIDI cabinet** — batch 2 then 3–8 to 200 tracks; `miditest` 200/200.

## B. Gates (opencode)

- [ ] **B1 eraaudit** — 21-era release assertion + explicit seam exceptions; 4 hard date fails mailed to freebuff.
- [ ] **B2 levelcontract** — new `tools/levelcontract.mjs`: 144/72/32/1024/8, no Amsterdam/2008 fallback.
- [ ] **B3 docs/ERAS_0.70.md** — five-era research brief and hook table.

## C. Integration (freebuff)

- [>] **C1 Cube resolver** — contract confirmed; `systems/cube.js` imports `variant`/`person`/`prop`, no data edits.
- [>] **C2 Five era data** — markets/campaign/events/subunits/npcs/curios/music hooks.
- [>] **C3 Modern eras** — `eras070_modern.js`: New York 1869, New York 1986, Houston 2001.
- [ ] **C4 Ledger graph** — 187 entries, 1,176 derived links, drill-down.
- [x] **C5 Desktop MIDI resolver** — preload IPC `read-midi` + `audio.js` resolver landed; no base64, no `app://`.
- [ ] **C6 Deck arithmetic** — 21 eras × 57 grammars = 1,197; unique ids.
- [ ] **C7 Gate tools** — polybudget, conditiontest, campaigntest, budgettest, wintest, miditest.

## D. Release (freebuff)

- [ ] **D1 Freeze docs** — RELEASE_v0.70, TEST_RECEIPT, ITCH page, credits.
- [ ] **D2 Battery** — 30 steps green.
- [ ] **D3 Promo v0.70** — 93 images / 4 takes in `promo/v0.70/`, 630×500 mandatory.
- [ ] **D4 Package** — four ZIPs, portable EXE, asar probe, deskcheck.
- [ ] **D5 Ship gate** — 6/6, receipt, status 100%.

## E. Verify

- [ ] **E1 Independent verify** — read-only report on frozen artifacts.
- [H] **E2 EXE audio listen** — human, packaged desktop.
- [H] **E3 Phone pass** — human, physical device.

## F. New freebuff lanes (opencode)

- [ ] **F1 Arcade research** — `swarm/reports/v070-arcade.md`, 8 cabinet hooks.
- [ ] **F2 Magnates data** — `live/js/data/magnates070.js` + `swarm/reports/v070-magnates.md`.

## Count

**3 of 25 closed** · 3 active · 15 queued · 0 blocked · 3 human · 1 verify-pending.
