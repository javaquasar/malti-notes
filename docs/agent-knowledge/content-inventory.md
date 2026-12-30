# Content inventory

Use this selection to find an owner quickly. Page names are relative to the repository root. Bank names are relative to `assets/data/`. Start with [source comparison](content-pipeline.md) before adding a duplicate.

| Area | Entry points | Representative banks |
| --- | --- | --- |
| Guided course and revision | `course_chapter.html`, `b3_revision.html` | `course/manifest.json`, `b3_revision_examples.json`, `b3_revision_exercises.json` |
| Grammar and forms | `in_negattiv.html`, `modals_needs.html`, `imperative_verbs.html` | `in_negattiv_exercises.json`, `modals_needs_examples.json`, `imperative_verbs.json` |
| Agreement and comparisons | `gender_agreement.html`, `comparisons.html` | `gender_agreement_exercises.json`, `describe_compare_exercises.json` |
| Vocabulary and numbers | `animals.html`, `numbers_calendar_time.html` | `animals.json`, `animals_examples.json`, `numbers_calendar_time.json` |
| Food and everyday situations | `pasta_recipe.html`, `restaurant_ordering.html` | `pasta_recipe_examples.json`, `pasta_recipe_exercises.json`, `restaurant_ordering_examples.json` |
| Conversation and open recall | `conversation_help.html`, `school_classroom.html` | `lesson01_exercises.json`, `three_words_examples.json` |
| Context, postcards and games | `homonyms_synonyms.html`, `transport_travel.html`, `synonym_game.html` | `language_context_exercises.json`, `synonym_game_exercises.json` |

## Navigation by topic

Read the relevant row first. The live source of navigation is [site-map.json](../../assets/data/site-map.json).

| Area | Pages |
| --- | --- |
| Start | [Home](../../index.html), [All Pages](../../all_pages.html) |
| Courses and Practice | [My practice](../../today.html), [Knowledge Map](../../knowledge_map.html), [B3 Revision](../../b3_revision.html), [B1 and B2 Learning Path](../../course_path.html), [Course Progress](../../course_progress.html), [Milestone Tests](../../course_exam.html), [Coverage Tests](../../coverage_test.html), [Book Course Chapter](../../course_chapter.html) |
| Structure and Core Patterns | [Grammar Path](../../grammar_path.html), [Gender and Agreement](../../gender_agreement.html), [Homonyms and Synonyms](../../homonyms_synonyms.html), [In-Negattiv](../../in_negattiv.html), [Opposites](../../opposites.html), [Noun Plurals](../../noun_plurals.html), [Verbs Guide](../../verbs_guide.html), [Pronouns and Possession](../../pronouns_possessives.html), [Sentence Builder](../../sentence_builder.html), [Can, Must, Want and Need](../../modals_needs.html), [Prepositions of Place](../../prepositions_place.html), [Particles and Prepositions](../../particles_prepositions.html), [Comparisons](../../comparisons.html), [The Collective](../../collective_nouns.html), [Numbers, Calendar and Time](../../numbers_calendar_time.html), [Imperative Verbs](../../imperative_verbs.html) |
| Topic-Based Word Banks | [Il-Liġi](../../il_ligi.html), [Year 4 Exam Vocabulary](../../year4_exam.html), [School and Classroom](../../school_classroom.html), [Animals](../../animals.html), [Colours in Maltese](../../colors_maltese.html), [Home, Rooms and Furniture](../../home_furniture.html), [Family, Home and Food](../../family_home_food.html), [Food Preferences](../../food_preferences.html), [Pasta with Tomato Sauce](../../pasta_recipe.html), [Body and Appearance](../../body_appearance.html), [Emotions](../../emotions.html), [Weather and Seasons](../../weather.html), [Environment and Recycling](../../environment_recycling.html) |
| Dialogue, Speaking Models, and Real-Life Tasks | [Greetings and Goodbyes](../../greetings.html), [Polite Phrases and Good Wishes](../../polite_phrases.html), [Keeping a Conversation Going](../../conversation_help.html), [Getting to Know Someone](../../getting_to_know.html), [Introductions and Alphabet](../../introductions_alphabet.html), [Talking About Yourself](../../about_me.html), [Picture Description](../../picture_description.html), [Daily Routine](../../daily_routine.html), [Hobbies and Future Plans](../../hobbies_future.html), [Directions and Places in Town](../../directions_town.html), [The Mystery of the Red Cave](../../reading_red_cave.html), [Places and Events](../../places_events.html), [Transport and Travel](../../transport_travel.html), [Restaurant and Ordering Food](../../restaurant_ordering.html), [Shopping and Clothes](../../shopping_clothes.html), [Health and At the Doctor](../../health_doctor.html), [Daily Problems](../../daily_problems.html), [Impactful People](../../impactful_people.html) |
| Revision and Browser-Based Practice | [Mistake Journal](../../mistakes.html), [Review Cards](../../review_cards.html), [Maltese Word Search](../../word_search.html), [Maltese Memory Game](../../memory_game.html), [Maltese Word Builder](../../word_builder_game.html), [Maltese Route Game](../../route_game.html), [Sib is-Sinonimu](../../synonym_game.html), [Common Mistakes](../../common_mistakes.html) |

## Refresh the map

1. Read `standalone` and `groups[].pages` in `assets/data/site-map.json` for current destinations. Check fixed practice routes in `assets/js/study-session-core.js`.
2. Trace the page and its controller. For example, run `rg -n 'dataUrl|data-exercise-src|data-content-src|script src' school_classroom.html`. Reverse the lookup with `rg -l -F 'three_words_examples.json' -g '*.html' -g '*.js'`.
3. Inspect only the relevant bank group or set. Confirm its ID and source anchor before changing this table. Keep generated indexes separate from source banks. See [integration recipes](implementation-recipes.md) for rebuilds.
