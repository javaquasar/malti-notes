# Release pipeline and local handoff

The primary agent owns Git operations and publication. Keep the existing [material gates](../quality/material-authoring.md), [audio policy](audio.md) and [screenshot cleanup](../quality/visual-regression-checklist.md#cleanup-before-publication). The pipeline uses Git, tar, Node 24, npm dependencies and the bundled Playwright Chromium. Online operations also need GitHub CLI access to javaquasar/malti-notes. Use npm.cmd on Windows where necessary.

## Start and resume

Use separate chats for learning, architecture, development, release and audio when practical. Open the repository as the project. Read the small local handoff and confirm the current request, branch, staged paths and remote state. Choose the smallest suitable team.

| Mode | Suggested work | Helpers | Advisory total |
| --- | --- | --- | ---: |
| simple | Documentation only | Primary alone | 15,000 |
| standard | Topic or page update | Reviewer if needed | 35,000 |
| complex | Release tooling, workflow, storage or shared practice | Tester and reviewer as needed | 60,000 |

Run `npm run agents:start -- --release standard` at the first opportunity. For this project's active chat outside the repository use `npm run agents:start -- --current --release standard`. Use the same mode for the release commands. Repeat `agents:metrics` at handoffs. The [meter](agent-metrics.md) reports observed first-call cost and later work separately. Targets are experimental. A large history can exhaust a budget before a script starts. Keep required checks and save evidence for a fresh chat.

```sh
npm run agents:handoff -- --task "Publish reviewed topic" --next "Check staged paths" --risk "Keep audio local" --mode standard
```

This updates ignored `artifacts/release/handoff.md`. Optional notes persist until replaced. Pass all three fields for a new task. Use short English phrases without private data. Commands refresh the summary with local refs, path counts, recent commits and the last results. A different tree, base or mode invalidates a validation result. Local refs can be stale. A handoff never authorizes a push.

## Four commands

1. **Prepare the index.** Inspect `git status -sb`, `git diff --cached`, `git remote -v` and divergence from a refreshed origin/main. Stage only agreed files when authorized. Run `npm run release:prepare`. The input is the index including any local commits, so unstaged edits and untracked files stay out. A clean index previews HEAD. See `artifacts/release/scope.txt` for the path list. Changes to private audio, pronunciation data, local artifacts or reports in the index or any outgoing commit block this pipeline. Use a separate reviewed workflow for intentional media changes.
2. **Validate the candidate.** Run `npm run release:validate`. The immutable snapshot uses the existing Git archive verification and dependencies. Prepare and validate default to the mode inferred from paths relative to origin/main. Set `-- --mode standard` explicitly when overriding it. Review files and commit only when authorized. Multiple commits can share a final validation if the exact tree, mode and base are unchanged. Standard pre-commit and pre-push checks still run.
3. **Publish a confirmed commit.** Review `git log origin/main..HEAD` and `git diff --stat origin/main HEAD`. Only after the user requests publication, run `npm run release:publish -- --confirm FULL_SHA` with the full reviewed main SHA and the validated mode. This command never stages or commits. It requires the validated tree, the same base, an unchanged index and the expected origin. It checks GitHub CLI access, pushes that SHA to main without following tags, confirms the remote ref and waits for its push workflow. There is no force push. A nonzero exit after push may mean that the branch advanced but the deployment failed. Inspect the ref before retrying.
4. **Verify the live site.** Run `npm run release:verify -- --page il_ligi.html`. The default page is index.html. Use `--sha FULL_SHA` when watching or verifying a specific commit. The branch must still match. The check confirms the workflow jobs including WASM and deployment, verifies the release manifest, compares HTML and audio paths with Git, validates WASM bytes and opens the page in an isolated 390 × 844 Chromium touch profile. Il-Liġi also checks 38 cards, dialogue and report counts, saved bookmarks, draft and self-rating, ten answers with translations and explanations, and one deliberate error repeated after reload. Other pages get a loading and layout smoke test. Use additional topic-specific checks where needed. Emulation does not cover physical devices.

### Generated outputs

Preparation builds the vocabulary review catalog, comprehensive test bank, teaching depth report, search index and Service Worker in order. Stale outputs return exit code 2. Run `npm run release:prepare -- --apply` to copy only changed tracked generated files back to the checkout. The command refuses to overwrite edits and returns 2 when staging is required. Review and stage the listed outputs, then rerun the preview. Keep any private variant separately. Rebuild upstream course inputs with the [content pipeline](content-pipeline.md) when changing course sources.

### What gets checked

Validation runs the tooling tests where available, materials, course, visual smoke, deterministic release and accessibility checks. It checks the complete generated worker revision, catalog and unchanged audio inventory. All modes include navigation and search. Standard adds Review and visual contracts. HTML and vocabulary edits trigger these even in simple mode. Worker changes add offline tests. Complex mode and shared JS, CSS or functional changes run every functional suite. Practice changes also run the study tests. GitHub independently runs the complete Pages workflow.

### Recovery and evidence

- `npm run release:watch -- --sha FULL_SHA` resumes monitoring without a push. Polling is local, with a 45-minute workflow limit and bounded retries. Review failed jobs before attempting any fix. A newer main invalidates the result.
- New GitHub builds record the commit in release.json. For older builds without this field, the verifier explicitly reports a legacy HTML match. It cannot prove the embedded commit on those builds.
- The latest per-action JSON, timestamped logs, scope, handoff and screenshots stay in `artifacts/release/`. Check the first failing step and open only its log segment. Agent metrics stay in `artifacts/agent-metrics/`. No local report belongs in a commit.
- `npm run release:test` uses temporary repositories and simulated workflow results. It never pushes. The regular site packaging commands `release:build` and `release:check` retain their existing purpose.
