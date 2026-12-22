# Content pipeline

1. **Inventory.** Group source exports by title and content. For example, slides and a PDF of those slides may describe one lesson. Keep a single record with precise locations. Flag missing audio or cropped sentences.
2. **Compare.** Search the relevant source banks for the Maltese phrase, lemma, slug and existing example IDs. Check the owning page before proposing a new one. Avoid loading the full search index or verb lookup pack into context.
3. **Prepare.** In an assigned private note, separate the source wording, suggested solution, English meaning, verification status and intended destination. Keep the original recording and personal details outside the site. Write original public examples and exercises. Omit course lesson numbers from new learner-facing content.
4. **Review.** Send only disputed items and relevant context to the linguist. Follow [content verification](../content-verification.md) for uncertain claims and examples. A plausible answer alone does not establish provenance.
5. **Integrate.** Follow [material authoring](../quality/material-authoring.md). Use [typed learning items](../learning-content-model.md) and [shared review](../decisions/0002-shared-learning-content-and-review.md). Assign one owner for generated files.

## Reference implementation

In `pasta_recipe.html`, match each `data-example-group` to a group ID in `assets/data/pasta_recipe_examples.json`. The practice container names its set and JSON file via `data-exercise-set` and `data-exercise-src`. Follow the same relationship into `assets/data/pasta_recipe_exercises.json` to inspect the answer, explanation and review card.

Use the [testing checklist](testing.md) on both correct and incorrect answers. Verify search results and offline assets using the [release notes](deployment.md).
