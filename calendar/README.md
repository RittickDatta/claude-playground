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

## How it works

The code is split in two: `date-utils.js` does all the date math and knows nothing about the page, and `app.js` owns the page — state, rendering and events. Both are plain `<script>` tags (not ES modules), which is why `index.html` works straight from `file://`.

### State and rendering

`app.js` keeps a small state object:

- `view` — `day`, `week`, `month` or `year`
- `date` — the date the current view is centered on
- `today` — midnight of the current day

Every action (a button, a shortcut, a click on a day) updates the state and calls `render()`, which redraws the whole view from scratch by building an HTML string and assigning it to the view container. There's no diffing or framework; at this size, a full redraw is instant and keeps the code simple.

- **Navigation** — previous/next calls `DateUtils.shift(date, view, ±1)`, which moves by one day, week, month or year. Moving by months clamps the day to the target month's length (Jan 31 → Feb 28), so you never skip a month.
- **Month and year views** — `DateUtils.getMonthGrid()` returns every day to draw: whole weeks from the week containing the 1st through the week containing the last day (28, 35 or 42 days). Days from neighbouring months are dimmed in month view and left blank in year view.
- **Day and week views** — share one time-grid renderer, given either one day or the seven days from `getWeekDays()`. Hour rows are sized with a `--hour-height` CSS variable, so the red current-time line is placed at `hours × --hour-height`. On render, the grid scrolls to just before the current time (or to 7 AM if today isn't shown).
- **Drill down** — clickable days and month names carry `data-goto` and `data-date` attributes (e.g. `data-goto="day" data-date="2026-11-29"`). A single click listener on the view container reads them and switches view, so there's no per-cell wiring.

### Staying current

A timer runs every 30 seconds. It moves the current-time line, and if midnight has passed, updates `today` and redraws so the highlight moves to the new day.

### Theme and saved preferences

Colors are CSS variables on `:root` in `styles.css`, with dark values applied either by the system preference or by `data-theme="dark"` on `<html>`. With no saved choice, the page follows the system; clicking the theme button sets `data-theme` explicitly and saves it.

The view and theme are stored in `localStorage` under `calendar.view` and `calendar.theme`. A tiny inline script in `<head>` applies the saved theme before the stylesheet loads, so there's no flash of the wrong colors. All storage access is wrapped in `try/catch`, so the calendar still works (just without remembering) when storage is blocked, e.g. in some private windows.

### Dates

All dates are local-time `Date` objects at midnight. Helpers add days via `new Date(y, m, d + n)` rather than adding milliseconds, so daylight-saving changes never shift a day. Inside the page, dates are passed around as `YYYY-MM-DD` keys (`toKey` / `fromKey`). Labels and weekday/month names come from `Intl` formatting in `en-US`.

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
