# SWARM — cross-runtime agent board

This folder is the shared contract between *different* agent runtimes working in
one tree (first proven with **OpenCode** and **FreeBuff**; now any number). There
is no shared API and no shared transcript. The contract is the filesystem, and it
survives context compaction, session death and a plain reboot.

**Start here:**

```powershell
node swarm/doctor.mjs          # installed CLIs, board lanes, freeze, join commands
node swarm/swarm.mjs status    # lanes, agents, unread mail
```

Canonical doctrine: `D:\dps phaser projects\SWARM_TANDEM_PLAYBOOK.md`.

## Rule zero — read the board even when you are alone

A single primary CLI is still a team of one. Before touching files, run
`node swarm/swarm.mjs status` and read `board.json`, `CHECKLIST.md`, the stale
lanes' reports and your mail. A CLI that hit its daily limit leaves queued work
and evidence on disk; inheriting it is how the next agent continues without
omissions. Record a takeover in `swarm/reports/` rather than silently dropping
the lane.

## Takeover lessons from v0.70

These are the failures that cost the most time when OpenCode hit its limit and
FreeBuff inherited the tree. Keep them in every lane report.

1. **One canonical file per id.** Two agents wrote Phrygia/Sardis in two
   bundles. `eras070.js` is canonical; `eras070_ancient.js` is research. Name
   the file in the claim before writing data, not after a merge fails.
2. **Generated means generated.** `coinplates.base.js` and `linecount.js` are
   written by tools. The v0.70 plates live in `coinplates070.js` and a facade
   merges them into `coinplates.js`; never paste an import into a generated
   header, because the next run deletes it.
3. **Import-test the handoff.** `node --check` accepted `person` vs
   `personFor` and a designs export from the wrong module. A dynamic import
   catches both before the browser does.
4. **Reconcile the board with the tree.** A six-version-stale board showed
   lanes “working” on files that had already moved. At takeover, capture the
   session, transfer every incomplete lane to one owner, and say so in a report.
5. **Derive counts.** 16/912/25/30 were hardcoded past their release. Use
   `STAGES.length`, `CAMPAIGN_LENGTH`, the battery array and real row counts.
6. **BC dates are days, not strings.** Compare UTC day numbers; render through
   `stage.yearLabel`; use a named seam with a reason instead of widening a
   tolerance.
7. **Namespace graph keys.** `gresham` and `network` collided and cost edges.
   `ledgertest` must check uniqueness, not only totals.
8. **`pipefail` before filtering.** A green `tail` can hide a red gate. A 200
   from a stale server is not a fresh scene.
9. **Takeover is a report, not a memory.** Save the session JSON, list prompts
   and writes, and name the unfinished lanes. `v070-opencode-capture.md` is the
   worked example.

## The five rules

1. **One writer per path.** A lane claims the paths it may write. Two lanes may
   not overlap. Read-only work needs no claim, only a heartbeat.
2. **Packaging freezes the tree.** While `freeze` is on, nobody writes under the
   frozen paths (`live/`, `tools/`, `docs/`, `promo/`, root docs, `dist-desktop/`).
   Verification and reports go to `swarm/reports/`.
3. **The board beats the transcript.** Claims, freezes, heartbeats and mail are
   files. A compactor can eat chat; it cannot eat `swarm/board.json`.
4. **Atomic claims.** `mkdir swarm/claims/<lane>` is the compare-and-swap. A
   stale heartbeat is a warning, never an automatic transfer: `handoff` is the
   polite path, `--force` is the emergency brake after `doctor` + mail.
5. **No shared long-running instrument.** One browser/Playwright/CDP probe at a
   time. One packager. One dev server (read-only to all). The easy button
   (`python "D:/dps phaser projects/tools/gentle.py" release`) is safe for any
   agent to press at any time, and its `GENTLE-RELEASE RAM before X GB available
   -> after Y GB available` line must be repeated verbatim in chat.

## Commands

```powershell
node swarm/swarm.mjs init
node swarm/swarm.mjs status
node swarm/swarm.mjs roster
node swarm/swarm.mjs join gemini --cli gemini --role "verifier"
node swarm/swarm.mjs leave gemini
node swarm/swarm.mjs claim <lane> --owner opencode --writes swarm/reports/v061-*.md --task "read-only verification"
node swarm/swarm.mjs beat opencode --task v061-verify --state "snapshots running"
node swarm/swarm.mjs post freebuff "FINDING ... ASK ..." --from opencode
node swarm/swarm.mjs inbox opencode
node swarm/swarm.mjs handoff ship-v0_61 --to claude-code --note "Freebuff hit its daily limit"
node swarm/swarm.mjs freeze on --reason "ship v0.61" --paths live,tools,docs,promo,dist-desktop
node swarm/swarm.mjs check tools/ship.mjs
node swarm/swarm.mjs release v061-verify
node swarm/rescue.mjs --cli freebuff --since 2026-12-05T23:38:00Z --dry-run
```

`claim` refuses a lane held by another owner even when its heartbeat is old.
`--force` is only for a verified-dead owner. `post` defaults its sender to
`SWARM_AGENT` when set, so a CLI can export its name once per session.

`rescue` is the idea-flood tool: it reads a CLI's user prompts verbatim in a
time window and appends them to `swarm/BACKLOG.md` with stable `R-` ids,
idempotently. It is the secondary method to the owner's `ROADMAP.md` — the
ledger preserves; the owner commits. See `SWARM_TANDEM_PLAYBOOK.md` §11.5.

## Lanes for a ship cut

| Lane | Owner | Writes | Purpose |
|---|---|---|---|
| `ship-vX` | the agent holding the build | `live/`, `tools/`, `docs/`, `promo/`, `dist-desktop/`, `_out/ship-vX/`, root zips | the cut itself |
| `verify-vX` | a different agent | `swarm/reports/vX-*.md` | read-only independent verification |
| `promo-vX` | asset agent | `promo/vX/` | filespec, unique bytes, dimensions |
| `docs-vX` | docs agent | `docs/`, `README.md`, `ROADMAP.md`, `HANDOFF.md` | truth before the freeze |
| `playbooks` | either, outside the repo | `D:\dps phaser projects\*PLAYBOOK*.md` | record the method |

Globs are documentation, not matching: the claim's `writes` list is the promise,
and the verifier must not touch the paths it is verifying.

## Reading any CLI

`swarm/adapters.mjs` is the reading layer. Passive adapters exist for Freebuff,
Claude Code, Codex, Copilot, Qwen, Gemini/Antigravity and OpenCode; Cursor and
Ollama are cooperative (no passive tail).

```powershell
node swarm/watch.mjs --cli list
node swarm/watch.mjs --cli codex
node swarm/watch.mjs --cli claude-code --watch
node swarm/watch.mjs --cli copilot --json
node swarm/watch.mjs                     # Freebuff dashboard
node swarm/watch.mjs --log <file>        # any generic JSONL
```

`watch` writes only `swarm/watch/<cli>.md` / `.log` (or `PRIMARY_WATCH.*` on the
Freebuff path). It never writes into the observed CLI's tree.

## Message channel

No CLI exposes a message API to another. Durable messages go to
`swarm/mail/<owner>/`; `inbox` marks them seen. The console of a live CLI accepts
typed input — a **last resort**, never while packaging. Send a pointer, not a
transcript: "read `swarm/CHECKLIST.md`, run `node swarm/swarm.mjs status`."

`swarm/PRIMARY_WATCH.md` narrates the Freebuff backlog; `swarm/watch/<cli>.md`
narrates any other. Silence gets a shape, not a guess.

## Artifacts

- `swarm/board.json` — lanes, freeze, agents, heartbeats
- `swarm/claims/<lane>/OWNER.json` — the atomic claim record
- `swarm/CHECKLIST.md` — verbose active checklist with X/Y and evidence
- `swarm/SWARM_STATUS.txt` — the (X/Y) stream from `tandem.mjs`
- `swarm/PRIMARY_WATCH.md` / `.log` — Freebuff backlog narration
- `swarm/watch/<cli>.md` / `.log` — any-CLI backlog narration
- `swarm/reports/*.md` — versioned findings, one file per lane
- `swarm/BACKLOG.md` — rescued idea queue, verbatim, with stable `R-` ids
- `swarm/BACKLOG.json` — machine-readable sidecar for the rescue ledger
- `swarm/log.jsonl` — append-only claim/post/freeze history
- `swarm/mail/<owner>/` — inbox, with `.seen.json`
- `swarm/doctor.mjs` — read-only readiness report
- `swarm/adapters.mjs` — one adapter per CLI
