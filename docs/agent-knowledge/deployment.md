# Deployment

Only the primary agent handles authorized Git and publishing operations. Confirm the repository, branch, remote, divergence and existing staged files before preparing a change. Treat user edits and untracked media as separate work.

1. Agree on the release scope. Use explicit paths and inspect both the staged file list and the diff. If the working tree has [private audio](audio.md), prepare derived files in a clean snapshot of the intended release.
2. Rebuild stale search and offline outputs using `npm run search:build` and `npm run pwa:build`. Check `assets/data/search-index.json` and `service-worker.js` for unexpected content or asset paths. Check [material gates](../quality/material-authoring.md) on the intended tree.
3. Before an authorized push, preserve any needed diagnostic evidence outside generated screenshot folders. The [cleanup rule](../quality/visual-regression-checklist.md#cleanup-before-publication) runs on release builds and through the installed pre-push hook for origin/main.
4. Verify the pushed SHA against the remote ref. Follow the run for that SHA in `.github/workflows/build-pages-with-wasm.yml`. The build depends on quality, functional and visual jobs. It builds `wasm-search`, packages `site-dist` and uploads the Pages artifact. Deployment depends on the build.
5. For a live verification request, check the deployed revision and target behaviour in a fresh browser session. Report remote push, Actions results and observed live behaviour separately.

If a hook fails, inspect the exact snapshot it checked. Keep validators, tests and baselines intact.
