# Test matrix

Choose rows by what can break. Run commands from the repository root. These checks complement the [required gates](../../AGENTS.md). Use [testing notes](testing.md) for filtering pages and recording evidence.

| Change or risk | Targeted checks | Inspect directly |
| --- | --- | --- |
| Agent policy, reporting or roles | `npm run agents:check`, `npm run docs:check`, `npm run materials:policy:check` | Verify role budgets, privacy, turn isolation and project hook discovery. |
| Documentation, links, instructions | `npm run docs:check`, `npm run materials:policy:check` | Follow the edited link to the intended heading. |
| Bank shape, identity or doubtful content | `npm run schema:check`, `npm run content:model:check`, `npm run content:verify` | Match IDs to rendered items. Look for excluded material in derived banks. |
| Grading, session or hint logic | `npm run study:core:check` for logic, `npm run study:check` for core and browser coverage | Try blank, partial, wrong, assisted and unaided answers. Reload and clear one queued item. |
| Review cards or games | `npm run functional:test -- --suite review-games` | Save and reopen a card. Check its source and any game handoff. |
| Persistence or migration | `npm run functional:test -- --suite progress-storage` | Start with old data in a disposable profile. Preserve unrelated progress. |
| Shared controls or layout | `npm run ui:policy:check`, `npm run visual:catalog`, `npm run visual:smoke`, `npm run a11y:check` | Check themes, keyboard focus, touch, overflow and spoken feedback. |
| Page discovery, audio or offline cache | `npm run search:check`, `npm run pwa:check`, `npm run functional:test -- --suite offline-pwa` | Open the result, revisit offline, play the intended clip and try a missing clip. |
| Release packaging | `npm run release:check`, `npm run ci:workflow:check` | Inspect [release contents](deployment.md) for unintended local assets. |

Use `npm run functional:list` to confirm suite coverage. A listed test has not necessarily run. For new interactions, add a direct reproduction when existing suites omit the new route or state.
