# Malti Notes Roadmap

This is the only project roadmap. It records active priorities and durable completion history; detailed audits, proposals, and architectural decisions live in their dedicated sections under `docs/`.

## Now

### 1. Continue content verification

- Resolve remaining `pendingClaims` against books, dictionaries, and corpora.
- Add source metadata for confirmed grammar, vocabulary, and verb forms.
- Keep unverified material quarantined from public exercises, search, and review.

### 2. Finish structured-content migration

- Move remaining hand-authored phrase and question banks into the typed learning-content model.
- Preserve explicit `translation`, `example`, `questionAnswer`, and `rule` semantics.
- Remove legacy renderer aliases only after every owning page uses the shared contract.

Teaching-depth coverage is now enforced for all course targets. The generated report distinguishes simple presence from the complete learning chain: meaning, explanation, example, recognition, production, and review.

The page-by-page evidence is maintained in the [phrase-bank audit](analysis/phrase-bank-audit.md) and [review connection inventory](analysis/review-connections.md).

### 3. Improve review depth

- Add clearer review entry points for words, verb forms, sentences, and visual prompts.
- Expand verb recognition drills for pronoun, tense, polarity, and topic.
- Continue surfacing weak and due material through the knowledge map and Today queue.

## Next

### 4. Strengthen lexical coverage

- Curate missing course verbs using the documented [Maltese verb sources](reference/maltese-verb-sources.md).
- Reduce the [unreachable course verb](analysis/verbs-course-unreachable.md) inventory.
- Review useful gaps identified by the [word-search PDF comparison](analysis/word-search-pdf-coverage.md).

### 5. Prepare language-neutral boundaries

- Separate generic storage, review, exercise, and rendering code from Maltese-specific behavior.
- Introduce a language adapter only when a second language prototype is ready to validate the abstraction.
- Keep Maltese verb morphology pluggable instead of forcing it into a universal schema.

The design remains a proposal until that validation work begins: [multi-language framework proposal](proposals/multi-language-framework.md).

### 6. Practise questions, negation and past events in everyday situations

**Status** — Stages 1 and 2 are implemented. Stages 3–6 remain planned. Build the first four stages before combining their skills in the detective game.

#### 1. In-Negattiv — Negation

[In-Negattiv](../in_negattiv.html) connects the patterns in Verbs Guide and Modals and Needs. It covers present and past verbs, forms of *kien*, possession, modal verbs, *hemm* and negative commands. See the [pilot notes](agent-knowledge/grammar-and-vocabulary.md#in-negattiv-pilot) for the ten Review examples, ten My practice questions and the two voices used for listening.

- Turn an affirmative sentence into a negative one, choose the correct verb form and repair a mistake.
- Reorder words to build a negative sentence, turn a command into a prohibition and negate a sentence heard aloud.
- After checking, show the original and corrected forms together. Mark the negative particle, stem changes and ending with text labels as well as colour.

#### 2. Il-Liġi — Law and Justice

[Il-Liġi](../il_ligi.html) covers 38 words and expressions for people, places, offences, rights, obligations, evidence and actions. Six entries reuse existing Review cards, including *xhud*, *qorti* and *avukat*.

An original police station dialogue and incident report follow Lea's missing bicycle wheel. [My practice](../today.html?level=mixed&topic=il-ligi) includes one role matching task, four gaps and five reading questions. Learners can also draft an opinion about a park closing time and compare it with a bilingual model.

#### 3. Kliem Interrogattiv and Il-Passat — Questions and past tense

- Create an interactive Question Words page linked from Verbs Guide. Cover *min*, *fejn*, *meta*, *għaliex*, *kif*, *kemm*, *liema* and *xiex*. Give learners an answer and ask them to form a question about a highlighted detail. Accept equivalent questions where appropriate.
- Extend the existing Verbs Guide with a conjugation table that switches between present and past, affirmative and negative. Practise matching verb endings to subjects, correcting errors and writing a short account of yesterday.

#### 4. Veru jew Falz — Listening game

Write six original stories about a grandparent, shopping, a holiday, a police station, a daily routine and a friend. Let the learner hear a story and mark each statement true or false. After each check, replay the passage that supports the answer and show its Maltese transcript, English translation and a short explanation. For a false statement, identify the detail that needs correcting.

#### 5. Id-Ditektiv — Detective game

Start with *Il-Basket Mitluf* (The Missing Bag). The learner reads an incident description, chooses questions for witnesses, listens to their replies, checks statements and spots a contradiction. Finish with a short report in the past tense. Offer a bilingual model and a checklist for the report. Link mistakes to the relevant practice from stages 1–4.

#### 6. Extend existing practice

| Existing page | Addition |
| --- | --- |
| Opposites | New adjective pairs in context |
| Comparisons | Correct comparative and superlative errors |
| Picture Description | Describe a scene using specified adjectives with the right agreement |
| Imperative Verbs | Change positive instructions into prohibitions |
| Sentence Builder | Assemble questions and negative sentences |
| Common Mistakes | Explain recurring errors in negation and past-tense agreement |
| Daily Problems | Report lost property and describe an incident as a witness |
| My practice | Mix questions, past forms and negative sentences in one round |

#### Acceptance criteria for each stage

- Keep documentation, interface text and explanations in English. Mark Maltese learning text with its language and omit lesson numbers from the public site.
- Write original stories, prompts and examples. Verify forms and record sources through the [content verification workflow](content-verification.md). Use newly recorded or generated audio for original scripts.
- Reuse [shared components](reference/ui-components.md), [typed learning data and stable IDs](learning-content-model.md). Preserve existing progress and avoid duplicate review cards.
- For listening tasks, verify that Grace and Joseph play the same content and that switching voices preserves the current answer. Check that evidence playback matches the selected voice.
- Reveal the English translation and explanation after checking. Save vocabulary to Review and make missed exercises available in My practice. Verify that a learner can reopen a mistake after reload and retry it successfully.
- Test each flow on a phone and with a keyboard, including playback, answer feedback and retry. Check that narrow screens keep controls and feedback readable.

## Later

- Build one small second-language prototype to test the proposed framework boundaries.
- Add deeper learning analytics only where they produce a concrete next study action.
- Revisit offline storage budgets as generated banks grow.

## Completed Foundations

- Shared tokenized and layered CSS, three themes, print styles, style linting, component catalog, and visual baselines.
- Typed learning-content model with source and verification metadata.
- Shared vocabulary, sentence, verb, and mistake-review flows.
- Full-content search, adaptive coverage tests, milestone tests, backup/import, and knowledge map.
- Chapter-scoped B1/B2 book route without duplicating complete topic libraries.
- Full-page accessibility checks, semantic tables, parallel functional suites, and visual CI.
- PWA update notification and on-demand caching for large assessment banks.

## Maintenance Rules

1. Add priorities here, not in a new `*_PLAN.md` or `*_ROADMAP.md` file.
2. Put page-by-page findings in `docs/analysis/`.
3. Put unaccepted designs in `docs/proposals/`.
4. Record accepted, durable technical choices in `docs/decisions/`.
5. Put executable workflow instructions in `docs/tools/` and keep their scripts under `scripts/`.

## Consolidation Record

The following former root documents were consolidated in September 2026:

| Former document | Canonical destination |
| --- | --- |
| `SITE_IMPROVEMENT_ROADMAP.md` | This roadmap |
| `REVIEW_AND_LEARNING_PLAN.md` | This roadmap |
| `SHARED_REVIEW_CONNECTION_ROADMAP.md` | This roadmap and decision 0002 |
| `REVIEW_PAGE_CONNECTION_PLAN.md` | Review connection inventory |
| `PHRASE_BANK_REFACTOR_ROADMAP.md` | Phrase-bank audit |
| `MULTI_LANGUAGE_FRAMEWORK_PLAN.md` | Multi-language proposal |
| `STYLE_NEXT_STEPS_ROADMAP.md` | Completed foundations and decision 0003 |
| `STYLE_THEME_REFACTOR_PLAN.md` | Decision 0003 |
| `WORD_SEARCH_PDF_COVERAGE.md` | Word-search analysis |
