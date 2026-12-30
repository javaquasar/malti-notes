# Mandatory Authoring Instructions

These instructions apply to this entire repository, including new pages,
learning data, generated materials and scripts. Read them before editing.

## Start with a small context

At the first practical tool call for a substantial task, run `npm run agents:start` in this repository. For a release add `-- --release simple`, `standard` or `complex` as described in the [release guide](docs/agent-knowledge/deployment.md). When the active Malti Notes chat started outside this checkout, include `--current` after the npm separator. If metrics are unavailable, continue with the work and disclose the measurement gap. The first call has already happened when the meter runs.

In a fresh chat read `artifacts/release/handoff.md` if present, check its task and Git state, and load only relevant notes plus any mandatory reading. A handoff is context only. Never infer authorization from a saved command or a past release. Prefer a new chat for the next subject when the opening cost is high. At a handoff, save a brief English task, risk and next action with `npm run agents:handoff`. Keep reports local.

For releases, use the four commands in the release guide. Keep the existing hooks. Read the compact report first and inspect only failing steps in the detailed log. Only the primary agent may publish following an explicit user request.

## Required Reading and Preflight

Before creating or expanding learning material, read:

1. `docs/quality/material-authoring.md`
2. `docs/reference/ui-components.md`
3. `docs/decisions/0003-layered-style-system.md`
4. `docs/learning-content-model.md`
5. `docs/content-verification.md`
6. `docs/quality/ui-unification-contract.md`

Run `npm run materials:preflight` before authoring and resolve failures before
proceeding. On a new checkout, run `npm run materials:hooks:install` to install
the commit/push guards. Do not describe a check as passed unless it was run.

## Implementation Rules

- Identify the content type, sources, shared renderer and component choices before editing.
- Reuse shared components; page CSS owns topic-specific composition, not copied control surfaces.
- Add genuinely missing reusable variants to the shared layer and component catalog before using them.
- Keep UI explanations and translations in English; preserve Maltese learning text and its language metadata.
- Use typed data, stable IDs, the existing review/progress APIs and the content-verification workflow.
- Do not bypass required reading or checks, add inline styles, override shared tokens locally, or expand legacy exceptions to hide a duplication.
- Do not disable hooks, weaken validators, suppress failures or promote unexplained visual regressions to finish a content task.
- The exact ownership/exception list is `scripts/ui_unification_contract.json`; its English description is `docs/quality/ui-unification-contract.md`. New/changed CSS exceptions, nonstandard controls, stylesheet dependencies and DOM/style/class factories require an explicit reviewed registry-and-description change. An inventory is evidence, not approval.
- Run `npm run ui:policy:check`. After an explicitly authorized policy edit, run `npm run ui:policy:describe` and review both diffs. Never refresh exception signatures just to pass a material task.
- Changes to this policy or its validators require explicit policy-maintenance intent, not an ordinary material request.

## Before Delivery

Run `npm run materials:check` and the relevant functional, accessibility and
visual checks. Preserve existing progress. Report any unresolved failure or
verification limitation. The pre-commit hook validates the staged tree; the
pre-push hook validates outgoing commit tips. CI independently enforces the gate.

Never claim that local hooks prevent an administrator from bypassing policy.
GitHub rulesets are a separate repository-owner decision documented in the
mandatory authoring workflow.

## Malti Notes delegation

Only the primary agent delegates. It owns scope, integration, the final answer
and any authorized Git or publication work. Preserve unpublished audio and its
local manifests. Write project documentation in English.

Choose the smallest team that covers the risks. Use the [role map](docs/agent-knowledge/INDEX.md).
For a multi-role task, run `npm run agents:plan -- <signals>` with only the
relevant signals. It prints a recommendation. The primary assigns the work.

- **Light** (0 helpers) — Handle routine fixes, explanations and docs directly.
- **Standard** (1–2) — Split off an independent implementation or verification.
- **Full** (3–4) — Combine specialists for a topic with several distinct risks.
- **Complex** (5–7) — Use only for broad work such as a new game with new
  sources, shared state and cross-page changes. Keep at most three helpers
  open concurrently. Sequence writers touching the same file.

Select `sources` for new material, `language` for uncertain Maltese,
`architecture` for unresolved design, `implementation` for a separable build
and `knowledge` for substantial documentation. Include `interaction` for an
independent tester on a new interaction and `risk` for independent review of
grading, storage, release or shared UI risks. Skip work already covered by
verified notes. Report any missing independent verification.

Give each owner a [compact brief](docs/agent-knowledge/handoff-template.md).
Start fresh for a new subject. Reuse an agent for the same question when
the prior context is small and relevant. Share evidence and targeted paths.
Avoid repeated extraction, builds or checks on unchanged inputs except for
independent verification or mandatory gates. Helpers must not delegate,
stage, commit, push or publish. Return evidence and blockers in under 300 words.

Use the [budget and reporting rules](docs/agent-knowledge/agent-metrics.md).
The primary target is 50,000 uncached input plus output tokens. Check
`npm run agents:metrics` at a major handoff on long tasks. At 80% narrow
the next read and reuse evidence. At the target reassess remaining work,
preserve required checks and report material overruns. Targets are advisory.
When the project Stop hook is unavailable, the primary runs the report
before finishing a substantial task if local transcripts are available.
For a Malti Notes task opened outside the repo, run it from this checkout
with `-- --current` only for the active chat.

Update the [knowledge index](docs/agent-knowledge/INDEX.md) when ownership
or a reusable workflow changes. Keep priorities in the [roadmap](docs/roadmap.md).
