# Known issues and checks

| Symptom | Check first | Safe next step |
| --- | --- | --- |
| Project roles or thread limit missing | Confirm the project root and whether Codex reports the local configuration as disabled | Use a trusted project session when authorized. Never change trust implicitly. Use the exact `malti-` names from [the index](INDEX.md). |
| Word Search style signatures differ on Windows without a CSS edit | Run `git ls-files --eol assets/css/word-search.css`. Check for LF in Git and CRLF on disk. | Reproduce in a separate clean checkout with LF line endings and the locked Playwright version. Keep policy signatures unchanged. |
| A small change causes a huge service worker diff | Inspect the added URL prefixes and compare local media with tracked files | Rebuild from the approved asset set. See [audio](audio.md). |
| A missed answer appears in Review but cannot be repeated in My practice | Trace the route, set and item IDs and the session help queue | Check [state ownership](review-and-progress.md) before changing any storage key. |
| A change works locally but is absent on Pages | Check deployment SHA, run status, asset revision and service worker state | Follow [deployment](deployment.md) before editing the source again. |

Keep only reproducible symptoms here. Link to the owning code or workflow and remove obsolete entries when the cause is resolved.
