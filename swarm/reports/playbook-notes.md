# Playbook lane — the N-agent shelf (2026-12-06)

**Owner:** OpenCode · **lane:** `playbooks` · **scope:** shelf playbooks + `swarm/`
tooling · **mode:** write outside the game tree; read-only toward the ship lane.

## What the shelf now says

| File | Change |
|---|---|
| `SWARM_TANDEM_PLAYBOOK.md` | **New canonical book.** N-agent contract: roles, lanes, mail, heartbeats, freeze, version bumps, commentary pipeline, adapters, combinations, failure playbook, safety, done checklist, v0.60/v0.61 field notes. |
| `AGENTIC_SESSION_HYGIENE_PLAYBOOK.md` | Banner at the top + new section **THE SWARM BOARD — any number of CLIs, one tree** before `CROSS-AGENT RELAY`. This is the book every agent reads. |
| `GEMINI_PLAYBOOK.md` | **Your seat on the swarm board**: join/claim/beat, Gemini adapter (prompt history only), asset/reviewer role. |
| `OPENAI_ADAPTIVE_REQUESTS_PLAYBOOK.md` | **Take a seat on the swarm board**: Codex adapter, builder/verifier split, read-only monitor. |
| `COPILOT_HANDBOOK.md` | **0.4 Your seat on the swarm board**: Copilot adapter, claims, release discipline. |
| `CLAUDE_CODE_BELT_HANDOFF.md` | **Your seat on the swarm board**: Claude Code adapter, join/claim/beat, handoff vs force. |
| `OPENCODE_PLAYBOOK.md` | Tandem section points to the canonical book; `Any paired CLI` becomes **Any CLI, any number**; commands and artifact paths updated; stale-reclaim rule corrected. |
| `FREEBUFF_DEEPSEEK_PLAYBOOK.md` | Tandem section generalized to N agents; canonical pointer; doctor/roster/join/handoff commands; rules 14–15 and done items added. |
| `ARGON_PLAYBOOK.md` | **§0.5 Your seat on the swarm board**: Gemini adapter, Yacine single-writer cross-ref. |
| `TANDEM_WINDOWS_BUILD_UE5_PLAYBOOK.md` | Distinguishes the UE5+Electron tandem from the agent-board tandem; points to the canonical book. |
| `QWEN_PLAYBOOK.md` | **New.** Qwen Code had no agent brief; adds the shelf-first session, adapter, board seat, house rules. |

## The idea rescue (2026-12-06)

The user fed FreeBuff a 33-ask playtest flurry while it was mid-cut on v0.61.
The queue lived only in the console until OpenCode rescued it. The method is now
shelf-wide:

- **Canonical:** `SWARM_TANDEM_PLAYBOOK.md` **§11.5 Idea rescue — when the user
  floods one agent**. The failure, the verbatim rule, the division (rescuer
  captures, owner sets status), and the warning that rescue is not a second
  roadmap.
- **Universal:** `AGENTIC_SESSION_HYGIENE_PLAYBOOK.md` §THE SWARM BOARD carries
  the short version and the `rescue.mjs` command.
- **OpenCode:** `OPENCODE_PLAYBOOK.md` **Queue rescue — preserve the flurry
  before compaction** — the scribe duty, the triage shape, the field note.
- **FreeBuff:** `FREEBUFF_DEEPSEEK_PLAYBOOK.md` **If the user floods you — ask
  for a rescue** — mail the peer, read `BACKLOG.md` after compaction, set
  statuses, never let the rescue delay the current ship.
- **Every other seat:** Gemini, Codex, Copilot, Claude Code, Qwen, Argon and the
  UE5 tandem book each gained a short paragraph pointing at `rescue.mjs` and
  §11.5.
- **Tool:** `swarm/rescue.mjs` reads a CLI's user prompts **verbatim** (the
  adapter `fullPrompts` path, not the 200-char dashboard clip), filters the
  flood window, and appends to `swarm/BACKLOG.md` with stable `R-` ids and a
  dedupe key. Re-running is idempotent. It writes only inside `swarm/`.
- **Applied:** `swarm/BACKLOG.md` + `swarm/BACKLOG.json` hold all 33 asks
  (2026-12-05T23:38Z .. 2026-12-06T01:37Z). The triage is
  `swarm/reports/v062-queue-triage.md`: family map, deck math, risks, slicing.
  The most important finding: `SESSIONS_PER_ERA = 37` silently slices any new
  `MODE` beyond 37, so adding grammars without bumping it drops them from each
  era block.

## What the tools now do

- `swarm/adapters.mjs` — one discovery layer for nine CLIs: Freebuff, Claude
  Code, Codex, Copilot, Qwen, Gemini/Antigravity, OpenCode (passive); Cursor,
  Ollama (cooperative). Lazy SQLite load; OpenCode reads both user and assistant
  messages; Freebuff turns close on `End agent`.
- `swarm/watch-cli.mjs` / `watch.mjs --cli <id>` — read-only dashboard for any
  adapter; writes only `swarm/watch/<cli>.md` and `.log`.
- `swarm/doctor.mjs` — installed CLIs, passive/cooperative mode, project
  transcript, board lanes, heartbeat + transcript liveness, freeze, join
  commands, 6-check verdict.
- `swarm/swarm.mjs` — new `roster`, `join`, `leave`, `handoff`; `beat --cli`;
  `post --from` defaults to `SWARM_AGENT`; `claim` no longer silently reclaims a
  stale lane (handoff or explicit `--force`); refusals clean their own lock;
  empty `project` repaired to the folder name.
- `swarm/rescue.mjs` — the idea-flood scribe: verbatim user prompts in a window
  into `swarm/BACKLOG.md` + `.json`, stable `R-` ids, idempotent, writes only
  inside `swarm/`. `--cli list`, `--dry-run`, `--messages <chat-messages.json>`.
- `swarm/README.md` — rewritten for N agents and the new commands.
- `swarm/agents.example.json` — now the fallback for a CLI with no adapter.

## Validation

```text
node --check  swarm.mjs adapters.mjs watch.mjs watch-cli.mjs doctor.mjs audit.mjs tandem.mjs v061.mjs rescue.mjs   -> all ok
node --no-warnings swarm/doctor.mjs --json                                                               -> verdict OK, 6/6
  installed 9 · passive 7 · cooperative 2 · joined 2 · not joined 7
node swarm/watch.mjs --cli freebuff                                                                      -> WORKING, live step
node swarm/watch.mjs --cli opencode                                                                      -> live turn
node swarm/watch.mjs --cli list                                                                          -> 9 adapters
node swarm/rescue.mjs --cli freebuff --since 2026-12-05T23:38:00Z                                        -> 33 appended
node swarm/rescue.mjs --cli freebuff --since 2026-12-05T23:38:00Z                                        -> 0 new, 33 already in ledger
node tools/boundsaudit.mjs                                                                               -> 99 gates, 0 outside, exit 0
node swarm/tandem.mjs                                                                                    -> TANDEM DONE 7 ok / 1 not, 35%
  the one red is `preflight`: v0.61 release zips are not cut yet (expected mid-cut)
  the playbook gate is green: SWARM_TANDEM §11.5 + rescue.mjs + OPENCODE + FREEBUFF + QWEN shelf
claim semantics smoke test                                                                               -> refusal exit 1, lock released
handoff smoke test                                                                                       -> lane transferred + mail written
```

## Open items

- Freebuff is still mid-cut on `ship-v0_61` (`promo/v0.61` exists, EXE exists,
  four zips and `_out/ship-v0_61/SHIP_STATUS.txt` not yet). Re-run `v061.mjs`
  and `tandem.mjs` against the frozen bytes when it lands.
- No CLI is auto-joined. `doctor` prints the one command per adapter; joining is
  a deliberate act so an idle install does not look like a live teammate.
- Cleanup still needs the owner's sign-off. `audit.mjs` now prints
  `RECOMMENDED (needs owner sign-off)`, not `DECISION:`.
- Heartbeats: neither founding agent has beaten on a 5-minute cadence. The board
  stays safe (no auto-transfer) but `doctor` reports stale heartbeats; the
  playbooks now make `beat` a standing rule.

## Commands a new CLI runs

```powershell
node swarm/doctor.mjs
node swarm/swarm.mjs join <name> --cli <adapter> --role "verifier"
node swarm/swarm.mjs inbox <name>
node swarm/swarm.mjs claim <lane> --owner <name> --writes <exact paths> --task "..."
node swarm/swarm.mjs beat <name> --state "step 1 of N"
node swarm/watch.mjs --cli <adapter>
```

## v0.70 takeover — redundancy and desync audit (2026-12-07)

OpenCode reached its limit mid-cut; freebuff captured the session and took the
remaining lanes. The reusable lessons now sit in `SWARM_TANDEM_PLAYBOOK.md`
§18, `OPENCODE_PLAYBOOK.md` (“v0.70 takeover lessons”),
`FREEBUFF_DEEPSEEK_PLAYBOOK.md` (same heading) and
`AGENTIC_SESSION_HYGIENE_PLAYBOOK.md` (“v0.70 transfer notes”), plus
`swarm/README.md` (“Takeover lessons from v0.70”).

The concrete causes:

| Failure | Evidence | Rule |
|---|---|---|
| Duplicate ancient era bundles | `eras070_ancient.js` vs `eras070.js` | one canonical file/id; the other is research |
| Generated file hand-edited | imports in `coinplates.js` | generator writes `.base.js`; facade merges `coinplates070.js` |
| Named export drift | `person`/`personFor`; designs in plate module | dynamic import after every handoff |
| Stale board | board at v0.62, tree at v0.69 | capture + transfer at takeover |
| Hardcoded deck counts | 16/912/25/30 | derive from constants and real counts |
| BC date display | `-699-08-22` | UTC day compare + `stage.yearLabel` |
| Ledger key collision | `gresham`, `network` | namespace + uniqueness gate |
| Masked gate | `test | tail` | `set -o pipefail` |
| Count overclaim | MIDI 50/200 | report the delivered row count |
| Missing independent verify | no `v070-verify.md` | say “self-verified”, list as limitation |

Validation of this playbook edit: all four shelf files retain their existing
sections; only append-style field notes were added. `swarm/README.md` keeps the
five rules below the new lesson block.
