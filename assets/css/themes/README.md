# Theme Overrides

`theme.css` is the bundled theme entrypoint used by every page.

Use this folder for extracted theme override files when the theme system grows:

- `classic.css` - default warm paper theme note; variables live in `../theme.css`.
- `forest.css` - green/forest theme overrides.
- `contrast.css` - higher-contrast validation theme used to test token coverage.
- `valletta.css` - modern light theme: Mediterranean blue brand, Maltese red accent,
  solid white surfaces, system sans-serif font and layered soft shadows.
- `valletta-night.css` - dark counterpart of Valletta (`color-scheme: dark`). It
  redefines `--color-white`, because shared `color-mix()` tokens use it as the
  "lighten" ingredient.
- future files can define only `[data-theme="name"]` variables.

## Auto theme

The switcher also offers **Auto**. It is not a stylesheet: `site-header.js`
stores the preference `auto` and resolves it to `valletta` or `valletta-night`
from `prefers-color-scheme`, updating live when the system scheme changes.
`<html data-theme>` always holds the resolved theme and
`<html data-theme-preference>` holds the stored choice.

## Fonts differ between theme families

Classic, forest and contrast use the serif `--font-body` from `../theme.css`
(Georgia). Valletta and valletta-night override it with a system sans-serif
stack (Segoe UI Variable / system-ui). Sans-serif text is narrower, so switching
between the two families visibly shifts the site header: on a desktop width the
navigation menu shrinks by about 48px, and the search field and theme switcher,
which follow the menu instead of being pinned to the right edge, move left by
about 50px. Header height does not change, and themes within the same font
family keep identical positions.

The theme select uses `field-sizing: content`, so its width follows the selected
theme name instead of the longest option. Without it, adding "Valletta Night"
widened the switcher enough to wrap the header onto a second row on Linux
(DejaVu fonts) at 1280px in every theme. Long theme names still matter: with
valletta-night selected on Linux the header wraps to two rows. Browsers without
`field-sizing` support (Firefox, Safari) size the select to the longest option.

This is expected, not a layout bug. If the shift becomes a problem, prefer
pinning the search field and theme switcher to the right edge in
`../site/navigation.css` over forcing one font on every theme. Any new theme
that changes `--font-body` will produce the same kind of shift.

Keep shared semantic tokens in `../theme.css`; keep only per-theme values here.
A new theme must also be registered in the switcher (`assets/js/site-header.js`),
`scripts/style_lint.js`, `scripts/theme_accessibility_check.js` and the theme
lists of the smoke/runtime checks.
