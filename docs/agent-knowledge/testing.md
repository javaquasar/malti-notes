# Testing

Record the revision, local changes under test, browser, viewport and test inputs. Share results with the next role so it can focus on gaps. The [authoring workflow](../quality/material-authoring.md) defines mandatory gates.

| Change | Useful checks from the repository root |
| --- | --- |
| Documentation or contributor instructions | `npm run docs:check`, `npm run materials:policy:check` |
| Learning material | `npm run materials:preflight` before editing, `npm run materials:check` after editing |
| UI and layout | `npm run ui:policy:check`, `npm run visual:smoke`, `npm run a11y:check` |
| Sessions, grading and retries | `npm run study:check`, `npm run functional:test -- --suite review-games` |
| Storage and offline behaviour | `npm run functional:test -- --suite progress-storage`, `npm run functional:test -- --suite offline-pwa` |
| Release and workflow | `npm run release:check`, `npm run ci:workflow:check` |

Run `npm run functional:list` for current suite names. It lists tests without executing them. On Windows use `npm.cmd` if PowerShell blocks the script shim. The accessibility and screenshot tools accept comma-separated page names in `A11Y_PAGES` and `VISUAL_PAGES` respectively. Limit these variables to the targeted run. See the [visual checklist](../quality/visual-regression-checklist.md).

For an interactive page, test a correct answer, a mistake, missing input, retry and reload. Check desktop keyboard focus and mobile taps, overflow and announcements. State whether the device was emulated. Keep failures reproducible with a page, item ID, shortest sequence and observed result. Distinguish skipped checks from passes.
