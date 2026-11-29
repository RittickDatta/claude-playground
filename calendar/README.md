# Calendar

A calendar website built with plain HTML, CSS and JavaScript — no frameworks, no build step, no dependencies.

## Features

- **Four views:** day, week, month and year. Month view is shown on first visit.
- **Today is highlighted** in every view, and day/week views show a red line at the current time.
- **Navigation:** move back and forward by one day, week, month or year depending on the view, or jump back to today.
- **Drill down:** click a day (in month, week or year view) to open it in day view; click a month name in year view to open that month.
- **Remembers your choices:** the selected view and the light/dark theme are saved in `localStorage`.
- **Light and dark mode:** follows your system setting until you pick one with the theme button.
- **Responsive:** works on phone-sized screens (week view scrolls sideways when it doesn't fit).

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| `←` / `→` | Previous / next period |
| `T` | Go to today |
| `D` / `W` / `M` / `Y` | Day / week / month / year view |

## Running it

Open `index.html` directly in a browser, or serve it locally:

```powershell
node serve.js
```

Then visit http://localhost:8080.

## Testing

The date logic (navigation, month grids, week ranges, labels) lives in `date-utils.js` and is tested with Node's built-in test runner:

```powershell
node --test
```

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure: toolbar and view container |
| `styles.css` | Layout and light/dark theme colors (defined as CSS variables) |
| `date-utils.js` | Pure date helpers, shared by the browser and the tests |
| `app.js` | State, rendering of each view, navigation, theme and storage |
| `date-utils.test.js` | Tests for `date-utils.js` |
| `serve.js` | Optional zero-dependency local web server |

## Notes

- Weeks start on Sunday. Change `WEEK_STARTS_ON` in `app.js` to `1` for Monday.
- Dates and labels use the `en-US` format.
- The calendar shows dates only; there are no events.
