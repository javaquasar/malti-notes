# Component catalog

Choose by the learner’s action. The [UI guide](../reference/ui-components.md) covers markup and states. See [integration recipes](implementation-recipes.md) for wiring and [style ownership](../decisions/0003-layered-style-system.md) before extending a component.

| Need | Reusable interface | Working example |
| --- | --- | --- |
| Vocabulary cards with Review | Set `window.MaltiVocabReviewPage` with `dataUrl`, `sourcePage`, `reviewPrefix` and `groupAttribute`. `vocab-review-page.js` calls `MaltiVocabRenderer.renderFigureGroup(container, group, options)`. | `animals.html` |
| Vocabulary table | `MaltiVocabTableRenderer.renderTableGroup(container, group)` from `render-vocab-table.js` builds the table inside a container. | `numbers_calendar_time.html` |
| Typed sentence bank | `window.renderExampleBanksFromData({ dataUrl, sourcePage, reviewPrefix, groupViews })` from `render-example-banks.js`. Key `groupViews` by group ID. | `in_negattiv.html` |
| Graded exercise | `MaltiExerciseRunner.scan(root)` discovers descendant exercise targets. Use `MaltiExerciseRunner.render(container, set)` for a loaded set. | `pasta_recipe.html`, `assets/js/study-session.js` |
| Guided dialogue, open recall or mixed practice | `assets/js/topic-practice.js` binds `data-guided-scenario`, `data-open-recall` and `data-mixed-practice` respectively. | `restaurant_ordering.html`, `school_classroom.html`, `gender_agreement.html` |

For sentence banks, use `presentation: 'reading'` for bilingual text or `'correction'` for incorrect and corrected forms. The `'table'` presentation takes column definitions and a `tbody` target. For `'selfAssessment'`, persist `malti-bank-draft` and `malti-bank-rating` events and restore `state.answers` and `state.ratings`. Ratings express self-assessment only.

For static material, use `study-card` for bilingual items, `study-contrast` with labelled changes for comparisons and `study-disclosure` on native `details`. Use `action-link` for navigation and `action-button` on a typed button for a command.
