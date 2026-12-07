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

## Font tokens

Three tokens in `../theme.css` control typography:

- `--font-body` - reading text. Classic, forest and contrast use Georgia;
  valletta and valletta-night override it with a system sans-serif stack.
- `--font-heading` - `h1`-`h3`. It defaults to `var(--font-body)`, so a theme
  can give headings their own face without touching body text.
- `--font-ui` - the site chrome: header, navigation, search and theme switcher.
  It is the same system sans-serif stack in every theme.

Because the header always uses `--font-ui`, switching between serif and
sans-serif themes no longer moves the navigation. On desktop widths the header
also keeps the brand and navigation on one row with search and the theme
switcher pinned to the right edge (`../site/navigation.css`), so the right-hand
controls stay put whatever the font metrics.

The theme select uses `field-sizing: content`, so its width follows the selected
theme name instead of the longest option. Browsers without `field-sizing`
support (Firefox, Safari) size the select to the longest option.

## Pixel baselines

The component catalog and framed-group checks capture all five themes.
Linux baselines must come from CI screenshots (the `component-visual-artifacts`
artifact of the workflow run), never from another operating system.

Keep shared semantic tokens in `../theme.css`; keep only per-theme values here.
A new theme must also be registered in the switcher (`assets/js/site-header.js`),
`scripts/style_lint.js`, `scripts/theme_accessibility_check.js` and the theme
lists of the smoke/runtime checks.
