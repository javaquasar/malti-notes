# Project map

Malti Notes is a static Maltese study site. Start at the HTML entry point and trace its script tags to data and state. The [course and topic decision](../decisions/0001-book-course-and-topic-library.md) explains how the guided book route reuses topic pages.

| Question | Entry points |
| --- | --- |
| Where can learners find a topic? | `assets/data/site-map.json`, `assets/js/site-header.js`, `all_pages.html` |
| Where does a grammar topic fit? | `grammar_path.html`, `assets/js/grammar-path.js`, `assets/data/grammar_targets.json` |
| How does a chapter link to a topic? | `course_chapter.html`, `assets/js/course-chapter.js`, `assets/data/course/manifest.json` |
| How are examples and practice rendered? | `pasta_recipe.html`, `assets/js/render-example-banks.js`, `assets/js/exercise-runner.js` |
| How do learners revisit an answer? | [Review and progress](review-and-progress.md) |
| How does a feature reach Pages? | [Deployment](deployment.md) |

Use [the UI guide](../reference/ui-components.md) and [style ownership decision](../decisions/0003-layered-style-system.md) when selecting a component. The shared stylesheet order is `theme.css`, `site.css`, `pages.css`. Check [the UI contract](../quality/ui-unification-contract.md) before introducing new UI factories.

For a new page, trace one nearby page from its link to its renderer, test and offline registration. Identify all derived files before assigning writers. A topic extension does not automatically require a new book chapter.
