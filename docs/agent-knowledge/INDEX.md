# Malti Notes agent knowledge

Use the [repository instructions](../../AGENTS.md) for gates and the [roadmap](../roadmap.md) for priorities. Pick the note closest to the question. Paths inside backticks start at the repository root.

## Quick reference

| Need | Start here |
| --- | --- |
| Prepare, validate, publish, verify or resume a release | [Release pipeline and local handoff](deployment.md) |
| Select roles, budget or measure a task | [Agent metrics](agent-metrics.md) |
| Define scope and return evidence | [Handoff template](handoff-template.md) |
| Find an existing topic or data bank | [Content inventory](content-inventory.md) |
| Choose a shared renderer or control | [Component catalog](component-catalog.md) |
| Wire a page, Review, audio or My practice | [Implementation recipes](implementation-recipes.md) |
| Select checks for a change | [Test matrix](test-matrix.md) |

## Who does what

| Project role | Start here | Deliverable |
| --- | --- | --- |
| `malti-architect` | [Project map](project-map.md) | Component choices, file ownership, dependencies and acceptance tests |
| `malti-content-researcher` | [Content pipeline](content-pipeline.md) | Source locations, existing coverage and gaps |
| `malti-maltese-linguist` | [Grammar and vocabulary](grammar-and-vocabulary.md) | Corrections and uncertain answers by item ID |
| `malti-developer` | [Project map](project-map.md) and the affected feature | Scoped implementation and regression tests |
| `malti-tester` | [Testing](testing.md) | Observed results for each criterion with reproductions |
| `malti-reviewer` | [Review and progress](review-and-progress.md) or [Deployment](deployment.md) | Prioritized findings against the diff and remaining risks |
| `malti-knowledge-curator` | [Known issues](known-issues.md) and this index | Small updates to verified English references |

For games see [Games](games.md). For voiced words, phrases and sound effects see [Audio](audio.md). The primary agent coordinates integration and any authorized release.

## Assignments

Use a fresh task brief with the working directory, target revision, user goal, exact scope, allowed outputs and acceptance checks. Identify other writers and assign one owner per file, including generated artifacts. A read-only review can run alongside research on a separate question.

Return the outcome first, then paths or item IDs, checks actually run, failures and the next dependency. Keep raw logs and private inputs out of this directory. When a note disagrees with code, report the discrepancy with a path and symbol. Update the note once the behaviour is confirmed.

## In-Negattiv

See [the negation implementation](grammar-and-vocabulary.md#in-negattiv-pilot) for the example and exercise banks, Review bookmarks, My practice retries and the audio-only prompt.

## Configuration

Open the trusted Malti Notes repository as the project root. [Codex project agents](https://learn.chatgpt.com/docs/agent-configuration/subagents) live in `.codex/agents/`. The project sets a ceiling of three concurrently open helper threads. The primary agent chooses how many to use. The no-delegation rule for helpers is an instruction. Roles inherit session permissions. Keep global settings and credentials outside the repository.
