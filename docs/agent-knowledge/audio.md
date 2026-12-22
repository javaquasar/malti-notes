# Audio

**Publication scope.** The additional Grace and Joseph library is local-only until the user authorizes publication. Preserve local clips, the working pronunciation map and corresponding service worker changes. Existing published audio remains supported. Do not send private recordings or unpublished text to a speech service without authorization.

| Purpose | Implementation |
| --- | --- |
| Word and phrase playback | `assets/js/word-audio.js` reads `assets/data/word_pronunciation.json` |
| Voice selection | `useVoicePicker`, `data-word-audio-voice`, preference `malti_pronunciation_voice_v1` |
| Context clues | `assets/js/context-listening.js` and `homonyms_synonyms.html` |
| Game effects | `assets/js/game-audio.js` exposes `MaltiGameAudio` via Web Audio |

The selected voice directory replaces the directory of a mapped clip while retaining its filename. Check that each voice has the expected file and that the audio actually plays. Verify switching voices during an exercise and replaying from Review. Test missing media without exposing the answer early.

**Release risk.** `scripts/build_service_worker.js` enumerates vocabulary MP3s. `scripts/build_release.js` walks the assets directory. A local build can include untracked files. Use a clean snapshot for a release with restricted audio scope and inspect the generated diff. See [deployment](deployment.md) and [audio sources and usage](../reference/maltese-audio-resources.md).
