# Agent selection and local metrics

## Plan a task

The primary translates a request into distinct work signals, then uses the recommendation to assign exclusive responsibilities. The command plans the work without starting processes for the roles. Use [the handoff template](handoff-template.md) and [role map](INDEX.md). The [policy](../../scripts/agent_policy.json) supplies these targets.

| Signal | Assign when | Owner | Target |
| --- | --- | --- | ---: |
| Always | Scope, integration and final verification | Primary | 50,000 |
| `architecture` | Design or data ownership remains unresolved | Architect | 15,000 |
| `sources` | Extract new material or reconcile overlapping sources | Content researcher | 25,000 |
| `language` | Verify new Maltese forms or disputed alternatives | Maltese linguist | 15,000 |
| `implementation` | A developer can own a separate change and tests | Developer | 45,000 |
| `interaction` | Independently exercise a new interaction | Tester | 25,000 |
| `risk` | Check shared UI, grading, storage or release risks | Reviewer | 20,000 |
| `knowledge` | Several reference notes need coordinated updates | Knowledge curator | 10,000 |

| Mode | Helpers | Example command | Target |
| --- | ---: | --- | ---: |
| Light | 0 | `npm run agents:plan` | 50,000 |
| Standard | 1–2 | `npm run agents:plan -- interaction risk` | 95,000 |
| Full | 3–4 | `npm run agents:plan -- sources language implementation interaction` | 160,000 |
| Complex | 5–7 | `npm run agents:plan -- architecture sources language implementation interaction risk knowledge` | 205,000 |

Each distinct role gets its allowance once. The total varies with the selected signals. Schedule at most three helpers concurrently. At 80% of a target, narrow the next read, pass a short evidence summary and omit redundant checks. At 100%, finish required verification and explain any material overrun. Decisions stay with the primary. These targets do not terminate a task or change the account limit.

## Automatic reporting

Open the trusted repository as the Codex project root. Inspect [the project hook](../../.codex/hooks.json) and [collector](../../scripts/agent_metrics.js). In Codex CLI use `/hooks` to review and trust the project's Stop command. Review any later command change before enabling it. Project trust and hook trust are separate. See [Codex hooks](https://learn.chatgpt.com/docs/hooks).

At Stop the command reads local session metadata and writes one aggregate JSON file per root turn under `artifacts/agent-metrics/`. Git ignores this directory and the release builder only packages site files. The collector uses Node.js, writes no prompts, responses, commands, file paths, raw identifiers or audio, and sends nothing over the network. The filename is a digest of the local thread and turn IDs. Keep individual files local. Share only anonymized summaries.

## Check the first call

Run `npm run agents:start` near the beginning of a substantial task, before broad reads or delegation. In an active Malti Notes chat opened elsewhere use `npm run agents:start -- --current` from the checkout. This compact command refreshes the same report as `agents:metrics`. The first inference has already spent tokens by the time the command runs. It cannot change the loaded context or detect a threshold between checks.

For release work append `--release simple`, `--release standard` or `--release complex` after the npm separator on either command. For example, `npm run agents:start -- --current --release simple` selects 15,000 tokens. Standard and complex releases target 35,000 and 60,000 respectively. This separate target covers the combined usage of the entire root turn and all observed helpers. It leaves team mode and role budgets unchanged. Later checks and Stop retain the selection for that turn. Supply another tier to correct it.

If the primary's first call alone uses at least half the smaller applicable target, the compact command advises keeping reads narrow. At 80% and 100% the stronger advisories take priority. Both commands and the existing Stop hook check role, combined and selected release targets without blocking work. Check again at handoffs. For a new subject start a fresh chat and pass only the necessary evidence.

## Commands

Use `npm.cmd` on Windows if PowerShell blocks `npm`. Run from the checkout.

- `npm run agents:check` runs offline fixtures with disposable sessions and verifies role budgets.
- `npm run agents:metrics` refreshes the latest turn of the current Codex thread. Inspect the printed role totals at a handoff. Outside Codex, provide `-- --thread <thread-id> --turn <turn-id>` for a turn rooted in this project.
- `npm run agents:metrics -- --current` explicitly includes the current chat when the project was opened from another directory. Use it only for a Malti Notes task. The project hook does not run in that external workspace.
- `npm run agents:metrics -- --turn <turn-id> --found 2 --fixed 2` persists reviewed counts for one turn. Omit the counts to keep existing overrides. Automatic reviewer counts use the [handoff format](handoff-template.md). Missing counts stay unknown. Count distinct issues once across reviewers.

## Reading the report

- `used = input - cached + output`. Reasoning is included in output. Cached input remains visible separately. The unit is a token count, not a price or subscription percentage.
- `firstCall` shows input, cached input, uncached input, output and used tokens for the first observed response per participating thread in this task. It uses the first nonempty usage record and falls back to its cumulative snapshot if per-response usage is unavailable. This includes instructions, history and the request. It cannot isolate their individual costs. A late first snapshot may already include several calls.
- Role and total rows sum these first calls across distinct threads. Follow-ups within the same root turn count toward `subsequentUsed = used - firstCall.used`. Startup is already part of `used`. Missing or inconsistent snapshots can leave the breakdown unavailable. Treat partial reports as provisional.
- The collector reads the latest cumulative `turn_token_usage` from local `token_usage_record` events. It uses task boundaries, parent IDs, root turn IDs and recorded subagent activities to select helper work, including follow-ups on reused threads. The transcript format can change. Run the tests and verify a known task after a Codex upgrade.
- The mode reflects observed helper threads. Targets sum distinct observed roles. A task suffix such as `malti_reviewer_law` counts toward the same budget as `malti_reviewer`. An unidentified role or missing helper makes the combined target unavailable. Check `partial` and `missing` before comparing tasks. Unavailable or incompatible logs can prevent measurement. The hook reports problems without blocking completion.
- `checkpoint` covers an active task. `stop` is the snapshot available at the Stop event, which may precede the last write. For a final comparison refresh by turn ID after completion and require `complete` with `partial=false`. A refresh replaces the same report. Elapsed time uses the root task duration. Helper durations may overlap.
- Calls count logged function, custom tool and web search calls. A grouped command counts once. Compactions count explicit compaction events. Independent CLI sessions and work outside the recorded task tree are excluded.

## In-Negattiv baseline

The implementation and configuration verification turn used seven helpers. The later Git and deployment turn is excluded. The initial estimate based on token-count events missed 631 uncached input and 2,551 output tokens around a compaction. Cumulative usage records give the corrected values below.

| Metric | Recorded value |
| --- | ---: |
| Uncached input | 416,792 |
| Cached input | 17,603,534 |
| Output | 44,841 |
| Uncached input plus output | 461,633 |
| Primary / helpers | 184,564 / 277,069 |
| Wall time | 985 seconds |
| Calls / compactions | 178 / 1 |
| Review findings / verified fixes | 2 / 2 |

Compare several completed tasks of similar scope, test coverage and risk. Record the observed team, tokens, elapsed time, verified findings and failed checks. Keep deployment and one-time setup separate. The 205,000 target is an experiment. A smaller team on a different task cannot establish savings.
