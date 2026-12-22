# Review and progress

Start at the learner action. Each destination has a separate owner.

| Learner action | Owner | Persistence |
| --- | --- | --- |
| Bookmark a card or grade it in Review | `assets/js/review-store.js`, `review_cards.html` | `malti_review_cards_v2` |
| Submit an exercise set | `assets/js/exercise-runner.js` | `malti_exercise_progress_v1` |
| Inspect the mistake journal | `assets/js/mistake-store.js`, `mistakes.html` | `malti_mistake_journal_v1` |
| Resume a session or retry missed items in My practice | `assets/js/study-session.js`, `today.html` | `malti_topic_practice_v1` |

The runner records results through `MaltiMistakeStore.recordAttempt` when the store is present. It can also save missed items with a `reviewCard` to Review. Neither action alone proves a My practice retry exists.

For a fixed practice set, trace `PRACTICE_ROUTES`, `planFixedPractice`, `recordResult` and `repeatEntries` in `assets/js/study-session-core.js`. Check the route ID, source page, bank, set ID and item ID at each step. [Sib is-Sinonimu](games.md) shows how a separate game passes missed items into `studySession.helpQueue`.

Use `assets/js/storage.js` and preserve existing identifiers. Test against a disposable profile containing an older saved item. Confirm the original card remains, the missed question survives reload, a successful retry clears the intended entry and unrelated progress remains. For state shape changes inspect `assets/js/progress-backup.js` and [sync documentation](../FIREBASE_SYNC.md).
