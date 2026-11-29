# Calendar
Calendar website (day / week / month / year views) in plain HTML, CSS and JS.

## Commands
- Run: `node serve.js`, then open http://localhost:8080 (or open `index.html` directly)
- Test: `node --test` (tests in `*.test.js`)

## Conventions
- No frameworks, no build step, no dependencies. Scripts are classic `<script>` tags, not ES modules, so `index.html` works from `file://`.
- Keep date logic pure and in `date-utils.js` (UMD-style: `window.DateUtils` in the browser, `require` in Node) and cover it with tests. `app.js` handles DOM, state and storage.
- Colors are CSS variables on `:root` in `styles.css`; any new color needs both a light and a dark value (dark is defined twice: system preference and `[data-theme="dark"]`).
- Wrap every `localStorage` access in try/catch. Keys are prefixed `calendar.`.
- Update `README.md` when features, shortcuts or commands change.
