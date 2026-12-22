# Games

## Sib is-Sinonimu

Trace `synonym_game.html` through `assets/js/synonym-game.js` to the `sib-is-sinonimu` route in `assets/js/study-session-core.js`. It loads `assets/data/synonym_game_exercises.json`. The round mixes word choice, listening, matching, context, articles and rewriting. The controller shuffles within format slots.

Inspect `saveRound` and the `malti-exercise-complete` handler before changing repeat behaviour. The current round and shared retry queue are separate. A test should miss one question, finish the round, reload, open My practice and retry the same item. Check that the selected voice survives a replay and that English feedback appears only after checking.

## Route Game

Start with `route_game.html`, `assets/js/route-game-core.js` and `assets/js/route-game.js`. Trace route rules separately from DOM interaction. Test a valid path, a wrong service, undo, and route completion. For Bus to Ferry verify transfer order. For Live directions check that segments, instructions and English text stay aligned after undo. Test map touch targets at a narrow width.

Use [audio guidance](audio.md) to distinguish spoken clips from game effects and [testing](testing.md) for reproducible checks.
