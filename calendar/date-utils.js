/**
 * Pure date helpers for the calendar. Loaded as a plain <script> in the
 * browser (exposed as window.DateUtils) and via require() in Node tests.
 * All dates are local-time Date objects at midnight unless stated otherwise.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.DateUtils = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const LOCALE = 'en-US';
  const VIEWS = ['day', 'week', 'month', 'year'];

  /** Returns a new Date at local midnight of the same day. */
  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  /** Adds n days (negative to go back). Safe across DST changes. */
  function addDays(date, n) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
  }

  /** Number of days in a month (month is 0-based). */
  function daysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
  }

  /**
   * Adds n months, clamping the day to the target month's length
   * (e.g. Jan 31 + 1 month = Feb 28, or Feb 29 in a leap year).
   */
  function addMonths(date, n) {
    const target = new Date(date.getFullYear(), date.getMonth() + n, 1);
    const day = Math.min(date.getDate(), daysInMonth(target.getFullYear(), target.getMonth()));
    return new Date(target.getFullYear(), target.getMonth(), day);
  }

  /** Adds n years, clamping Feb 29 to Feb 28 in non-leap years. */
  function addYears(date, n) {
    return addMonths(date, n * 12);
  }

  /** First day of the week containing date. weekStartsOn: 0 = Sunday, 1 = Monday, ... */
  function startOfWeek(date, weekStartsOn = 0) {
    const diff = (date.getDay() - weekStartsOn + 7) % 7;
    return addDays(startOfDay(date), -diff);
  }

  function isSameDay(a, b) {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  /** The 7 days of the week containing date. */
  function getWeekDays(date, weekStartsOn = 0) {
    const start = startOfWeek(date, weekStartsOn);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }

  /**
   * All days shown in a month grid: whole weeks from the week containing
   * the 1st to the week containing the last day. Length is 28, 35 or 42.
   */
  function getMonthGrid(year, month, weekStartsOn = 0) {
    const start = startOfWeek(new Date(year, month, 1), weekStartsOn);
    const end = addDays(startOfWeek(new Date(year, month, daysInMonth(year, month)), weekStartsOn), 6);
    const days = [];
    for (let d = start; d <= end; d = addDays(d, 1)) {
      days.push(d);
    }
    return days;
  }

  /** Moves date one period forward (dir = 1) or back (dir = -1) for the given view. */
  function shift(date, view, dir) {
    switch (view) {
      case 'day':
        return addDays(date, dir);
      case 'week':
        return addDays(date, 7 * dir);
      case 'month':
        return addMonths(date, dir);
      case 'year':
        return addYears(date, dir);
      default:
        throw new RangeError(`Unknown view: ${view}`);
    }
  }

  /** Formats a date as YYYY-MM-DD (local time). */
  function toKey(date) {
    const y = String(date.getFullYear()).padStart(4, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  /** Parses a YYYY-MM-DD key back into a local Date. */
  function fromKey(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  /** Weekday names in display order, e.g. ['Sun', 'Mon', ...]. style: 'long' | 'short' | 'narrow'. */
  function getWeekdayNames(weekStartsOn = 0, style = 'short') {
    const fmt = new Intl.DateTimeFormat(LOCALE, { weekday: style });
    const aSunday = new Date(2023, 0, 1);
    return Array.from({ length: 7 }, (_, i) => fmt.format(addDays(aSunday, (i + weekStartsOn) % 7)));
  }

  /** Month name (month is 0-based). style: 'long' | 'short'. */
  function getMonthName(month, style = 'long') {
    return new Intl.DateTimeFormat(LOCALE, { month: style }).format(new Date(2023, month, 1));
  }

  /** e.g. 0 -> '12 AM', 13 -> '1 PM'. */
  function formatHour(hour) {
    const suffix = hour < 12 ? 'AM' : 'PM';
    const h12 = hour % 12 === 0 ? 12 : hour % 12;
    return `${h12} ${suffix}`;
  }

  /** e.g. 'Sunday, November 29, 2026'. */
  function formatFullDate(date) {
    return new Intl.DateTimeFormat(LOCALE, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  }

  /** Heading text for the period shown by a view. */
  function formatPeriod(date, view, weekStartsOn = 0) {
    switch (view) {
      case 'day':
        return formatFullDate(date);
      case 'week': {
        const days = getWeekDays(date, weekStartsOn);
        const s = days[0];
        const e = days[6];
        const sm = getMonthName(s.getMonth(), 'short');
        const em = getMonthName(e.getMonth(), 'short');
        if (s.getFullYear() !== e.getFullYear()) {
          return `${sm} ${s.getDate()}, ${s.getFullYear()} – ${em} ${e.getDate()}, ${e.getFullYear()}`;
        }
        if (s.getMonth() !== e.getMonth()) {
          return `${sm} ${s.getDate()} – ${em} ${e.getDate()}, ${e.getFullYear()}`;
        }
        return `${sm} ${s.getDate()} – ${e.getDate()}, ${e.getFullYear()}`;
      }
      case 'month':
        return `${getMonthName(date.getMonth())} ${date.getFullYear()}`;
      case 'year':
        return String(date.getFullYear());
      default:
        throw new RangeError(`Unknown view: ${view}`);
    }
  }

  return {
    VIEWS,
    startOfDay,
    addDays,
    daysInMonth,
    addMonths,
    addYears,
    startOfWeek,
    isSameDay,
    getWeekDays,
    getMonthGrid,
    shift,
    toKey,
    fromKey,
    getWeekdayNames,
    getMonthName,
    formatHour,
    formatFullDate,
    formatPeriod,
  };
});
