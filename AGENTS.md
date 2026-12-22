# Mandatory Authoring Instructions

These instructions apply to this entire repository, including new pages,
learning data, generated materials and scripts. Read them before editing.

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

Use project roles from `.codex/agents/` for bounded assignments. Only the primary
agent delegates. It owns scope, integration, the final answer and any requested
Git operations or publication. Keep private recordings, unpublished voice packs
and their local manifest changes out of commits unless explicitly requested.

- **Light** — Handle a small fix, explanation or routine documentation change directly.
- **Standard** — Delegate a distinct implementation or verification task when the
  handoff saves work. Use an independent tester for a new interaction.
- **Full** — For a new topic, game or shared contract, select relevant specialists
  from [the role map](docs/agent-knowledge/INDEX.md). Run independent tasks in
  parallel, at most three helpers at once. Sequence work on the same files.
  Request independent review for grading, storage, release or shared UI risks.

Prefer a fresh context for each new assignment. Supply the objective, paths,
existing evidence, allowed edits, exclusions, checks and expected handoff.
Read only the relevant topic note alongside the mandatory authoring references.
Use targeted searches and summary counts for large banks, diffs and logs.
Reuse a specialist for follow-up on the same question. Avoid duplicating an
extraction, build or check on unchanged inputs unless independent verification
or a project gate requires it.

Helpers must not spawn agents, stage, commit, push or publish. Keep routine
handoffs under 300 words and link evidence by path and item ID. Report blockers
and skipped checks. If a role is unavailable, the primary agent can cover its
task and must identify any missing independent verification. Never substitute
an unrelated personal role by name.

Write project documentation in English. Update [the knowledge index](docs/agent-knowledge/INDEX.md)
when ownership or a reusable workflow changes. Keep priorities in [the roadmap](docs/roadmap.md).
