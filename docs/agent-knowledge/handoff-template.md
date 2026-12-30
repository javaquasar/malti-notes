# Task brief and handoff

The primary chooses roles using the [budget guide](agent-metrics.md). Send one short brief per owner. Use a fresh context for unrelated work. Prefer a single relevant note and precise code locations. All [required authoring checks](../../AGENTS.md) still apply to material changes.

## Brief

```text
Goal      <one observable outcome and target revision>
Owner     <role, exclusive paths, read-only areas, other writers>
Evidence  <one note, source anchors or IDs, completed checks>
Limits    <token target, exclusions, private assets>
Verify    <positive case, failure case, required evidence>
Return    <decision, paths, unresolved risks and next dependency>
```

## Handoff

For a new chat, use `npm run agents:handoff -- --task "..." --risk "..." --next "..."` to write the local summary in `artifacts/release/handoff.md`. See [release and handoff commands](deployment.md). Do not paste raw logs or private data into the notes.

```text
Result    <done, partial or blocked, plus one sentence>
Changed   <paths, public symbols or stable item IDs>
Verified  <command and result, environment, skipped checks>
Risks     <severity, reproduction, observed impact, owner>
Next      <remaining dependency or none>
```

For reviews, finish with a separate line such as `Review counts: found=2 fixed=1`. Report distinct findings and fixes you verified. When following up on the same thread, give cumulative counts for this task. Divide review areas to avoid duplicate counts. The primary can record reconciled totals after verifying fixes.

## Example assignment

Review the negative command items in `assets/data/in_negattiv_exercises.json` against the [grammar note](grammar-and-vocabulary.md). Work read-only as `malti-maltese-linguist`, targeting 15,000 tokens. The developer owns the bank. Verify one correct singular command and one plausible incorrect form. Return only item IDs, supporting forms and any uncertainty. The tester already covers browser persistence.
