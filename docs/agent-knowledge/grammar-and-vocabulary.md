# Grammar and vocabulary

| Scope | Existing references |
| --- | --- |
| Conjugation, negation, questions | `verbs_guide.html#past`, `verbs_guide.html#negative-questions`, `verbs_guide.html#question-patterns` |
| Modal and possession patterns | `modals_needs.html#negative`, `assets/data/modals_needs.json`, `assets/data/modals_needs_examples.json` |
| Commands | `imperative_verbs.html`, `assets/data/imperative_verbs.json` |
| Agreement and comparisons | `gender_agreement.html`, `opposites.html`, `comparisons.html`, `assets/data/describe_compare_exercises.json` |
| Cards and tables | `assets/js/render-vocab-cards.js`, `assets/js/render-vocab-table.js`, `assets/js/vocab-review-page.js` |

For each form, check the speaker, number, tense, polarity and meaning in context. Keep Maltese letters and apostrophes in display text. Exercise grading and audio lookup have different purposes. Test their normalization independently. Record linguistic evidence using [verification rules](../content-verification.md) and [verb references](../reference/maltese-verb-sources.md).

## In-Negattiv pilot

**Review.** `in_negattiv.html` uses `renderExampleBanksFromData` in `assets/js/render-example-banks.js` to display `assets/data/in_negattiv_examples.json`. Learners can save individual sentences to Review. Preserve the `in-negattiv` review prefix and each example’s slug when editing the text.

**My practice.** `today.html?level=mixed&topic=in-negattiv` loads the `in-negattiv` set from `assets/data/in_negattiv_exercises.json` through `PRACTICE_ROUTES` in `assets/js/study-session-core.js`. Keep exercise IDs stable. `recordResult` queues incorrect or assisted answers for [repeat practice](review-and-progress.md). A correct unaided retry clears that entry.

**Feedback and listening.** `assets/js/study-session.js` offers hints before checking. After checking, `showCheckedAnswer` and `showNegation` display the affirmative sentence, the correct negative, its English meaning and the labelled parts from `negativeParts`. For `neg-car`, keep the affirmative cue audio-only until checking. Reuse the existing Grace and Joseph recordings of “Ġanni mar jixtri karozza.” via `cue.maltese` and the [shared audio player](audio.md).

**Reviewing changes.** Check transformations, accepted spellings and distractors by item ID, including stem changes and commands without a particle. Flag doubtful forms under the [verification rules](../content-verification.md). Independently check grading and saved progress, including incomplete answers, reload, retry and preservation of bookmarked sentences.
