const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const D = require('./date-utils');

/** Shorthand: local date with a 1-based month. */
const date = (y, m, d) => new Date(y, m - 1, d);
const key = D.toKey;

describe('startOfDay', () => {
  test('strips the time of day', () => {
    const result = D.startOfDay(new Date(2026, 10, 29, 15, 42, 7, 123));
    assert.equal(result.getTime(), date(2026, 11, 29).getTime());
  });

  test('does not mutate its input', () => {
    const input = new Date(2026, 10, 29, 15, 0);
    D.startOfDay(input);
    assert.equal(input.getHours(), 15);
  });
});

describe('addDays', () => {
  test('moves forward and back', () => {
    assert.equal(key(D.addDays(date(2026, 11, 29), 1)), '2026-11-30');
    assert.equal(key(D.addDays(date(2026, 11, 29), -1)), '2026-11-28');
  });

  test('crosses month and year boundaries', () => {
    assert.equal(key(D.addDays(date(2026, 11, 30), 1)), '2026-12-01');
    assert.equal(key(D.addDays(date(2026, 12, 31), 1)), '2027-01-01');
    assert.equal(key(D.addDays(date(2027, 1, 1), -1)), '2026-12-31');
  });

  test('handles leap days', () => {
    assert.equal(key(D.addDays(date(2028, 2, 28), 1)), '2028-02-29');
    assert.equal(key(D.addDays(date(2027, 2, 28), 1)), '2027-03-01');
  });

  test('lands on midnight even across a DST change', () => {
    const result = D.addDays(date(2026, 3, 7), 1);
    assert.equal(result.getHours(), 0);
    assert.equal(key(result), '2026-03-08');
  });
});

describe('daysInMonth', () => {
  test('returns the right length for each kind of month', () => {
    assert.equal(D.daysInMonth(2026, 0), 31);
    assert.equal(D.daysInMonth(2026, 3), 30);
    assert.equal(D.daysInMonth(2026, 1), 28);
    assert.equal(D.daysInMonth(2028, 1), 29);
    assert.equal(D.daysInMonth(2100, 1), 28); // divisible by 100, not 400
    assert.equal(D.daysInMonth(2000, 1), 29); // divisible by 400
  });
});

describe('addMonths', () => {
  test('moves forward and back', () => {
    assert.equal(key(D.addMonths(date(2026, 11, 15), 1)), '2026-12-15');
    assert.equal(key(D.addMonths(date(2026, 11, 15), -1)), '2026-10-15');
  });

  test('crosses year boundaries', () => {
    assert.equal(key(D.addMonths(date(2026, 12, 15), 1)), '2027-01-15');
    assert.equal(key(D.addMonths(date(2026, 1, 15), -1)), '2025-12-15');
    assert.equal(key(D.addMonths(date(2026, 1, 15), 25)), '2028-02-15');
  });

  test('clamps the day to the end of shorter months', () => {
    assert.equal(key(D.addMonths(date(2026, 1, 31), 1)), '2026-02-28');
    assert.equal(key(D.addMonths(date(2028, 1, 31), 1)), '2028-02-29');
    assert.equal(key(D.addMonths(date(2026, 3, 31), -1)), '2026-02-28');
    assert.equal(key(D.addMonths(date(2026, 5, 31), 1)), '2026-06-30');
  });

  test('adding zero months returns the same day', () => {
    assert.equal(key(D.addMonths(date(2026, 11, 29), 0)), '2026-11-29');
  });
});

describe('addYears', () => {
  test('moves forward and back', () => {
    assert.equal(key(D.addYears(date(2026, 11, 29), 1)), '2027-11-29');
    assert.equal(key(D.addYears(date(2026, 11, 29), -1)), '2025-11-29');
  });

  test('clamps Feb 29 to Feb 28 in non-leap years', () => {
    assert.equal(key(D.addYears(date(2028, 2, 29), 1)), '2029-02-28');
    assert.equal(key(D.addYears(date(2028, 2, 29), 4)), '2032-02-29');
  });
});

describe('startOfWeek', () => {
  test('finds the Sunday on or before a date', () => {
    assert.equal(key(D.startOfWeek(date(2026, 12, 2), 0)), '2026-11-29');
  });

  test('returns the same day when it already is the week start', () => {
    assert.equal(key(D.startOfWeek(date(2026, 11, 29), 0)), '2026-11-29');
  });

  test('supports Monday as the week start', () => {
    assert.equal(key(D.startOfWeek(date(2026, 11, 29), 1)), '2026-11-23');
    assert.equal(key(D.startOfWeek(date(2026, 11, 30), 1)), '2026-11-30');
  });

  test('crosses year boundaries', () => {
    assert.equal(key(D.startOfWeek(date(2027, 1, 1), 0)), '2026-12-27');
  });

  test('ignores the time of day', () => {
    const result = D.startOfWeek(new Date(2026, 11, 2, 23, 59), 0);
    assert.equal(result.getHours(), 0);
  });
});

describe('isSameDay', () => {
  test('is true for different times on the same day', () => {
    assert.ok(D.isSameDay(new Date(2026, 10, 29, 0, 0), new Date(2026, 10, 29, 23, 59)));
  });

  test('is false for different days, months or years', () => {
    assert.ok(!D.isSameDay(date(2026, 11, 29), date(2026, 11, 30)));
    assert.ok(!D.isSameDay(date(2026, 11, 29), date(2026, 10, 29)));
    assert.ok(!D.isSameDay(date(2026, 11, 29), date(2025, 11, 29)));
  });
});

describe('getWeekDays', () => {
  test('returns 7 consecutive days starting on the week start', () => {
    const days = D.getWeekDays(date(2026, 12, 2), 0).map(key);
    assert.deepEqual(days, [
      '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02',
      '2026-12-03', '2026-12-04', '2026-12-05',
    ]);
  });
});

describe('getMonthGrid', () => {
  test('November 2026 (starts on Sunday) has 5 weeks', () => {
    const grid = D.getMonthGrid(2026, 10, 0);
    assert.equal(grid.length, 35);
    assert.equal(key(grid[0]), '2026-11-01');
    assert.equal(key(grid[34]), '2026-12-05');
  });

  test('February 2026 fits exactly in 4 weeks', () => {
    const grid = D.getMonthGrid(2026, 1, 0);
    assert.equal(grid.length, 28);
    assert.equal(key(grid[0]), '2026-02-01');
    assert.equal(key(grid[27]), '2026-02-28');
  });

  test('a month needing 6 weeks returns 42 days', () => {
    // August 2026 starts on Saturday and has 31 days.
    const grid = D.getMonthGrid(2026, 7, 0);
    assert.equal(grid.length, 42);
    assert.equal(key(grid[0]), '2026-07-26');
  });

  test('always contains every day of the month, in order, starting on the week start', () => {
    for (let month = 0; month < 12; month++) {
      for (const weekStartsOn of [0, 1]) {
        const grid = D.getMonthGrid(2026, month, weekStartsOn);
        assert.equal(grid.length % 7, 0);
        assert.equal(grid[0].getDay(), weekStartsOn);
        const inMonth = grid.filter((d) => d.getMonth() === month);
        assert.equal(inMonth.length, D.daysInMonth(2026, month));
        for (let i = 1; i < grid.length; i++) {
          assert.equal(key(D.addDays(grid[i - 1], 1)), key(grid[i]));
        }
      }
    }
  });
});

describe('shift', () => {
  const start = date(2026, 11, 29);

  test('moves by one day', () => {
    assert.equal(key(D.shift(start, 'day', 1)), '2026-11-30');
    assert.equal(key(D.shift(start, 'day', -1)), '2026-11-28');
  });

  test('moves by one week', () => {
    assert.equal(key(D.shift(start, 'week', 1)), '2026-12-06');
    assert.equal(key(D.shift(start, 'week', -1)), '2026-11-22');
  });

  test('moves by one month', () => {
    assert.equal(key(D.shift(start, 'month', 1)), '2026-12-29');
    assert.equal(key(D.shift(date(2027, 1, 31), 'month', 1)), '2027-02-28');
  });

  test('moves by one year', () => {
    assert.equal(key(D.shift(start, 'year', 1)), '2027-11-29');
    assert.equal(key(D.shift(start, 'year', -1)), '2025-11-29');
  });

  test('throws for an unknown view', () => {
    assert.throws(() => D.shift(start, 'decade', 1), RangeError);
  });
});

describe('toKey / fromKey', () => {
  test('pads months and days', () => {
    assert.equal(D.toKey(date(2026, 1, 5)), '2026-01-05');
  });

  test('round-trips', () => {
    const d = date(2026, 11, 29);
    assert.equal(D.fromKey(D.toKey(d)).getTime(), d.getTime());
  });
});

describe('names and formatting', () => {
  test('weekday names start on the chosen day', () => {
    assert.deepEqual(D.getWeekdayNames(0), ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
    assert.deepEqual(D.getWeekdayNames(1), ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    assert.deepEqual(D.getWeekdayNames(0, 'narrow'), ['S', 'M', 'T', 'W', 'T', 'F', 'S']);
  });

  test('month names', () => {
    assert.equal(D.getMonthName(0), 'January');
    assert.equal(D.getMonthName(11, 'short'), 'Dec');
  });

  test('formats hours in 12-hour time', () => {
    assert.equal(D.formatHour(0), '12 AM');
    assert.equal(D.formatHour(1), '1 AM');
    assert.equal(D.formatHour(11), '11 AM');
    assert.equal(D.formatHour(12), '12 PM');
    assert.equal(D.formatHour(13), '1 PM');
    assert.equal(D.formatHour(23), '11 PM');
  });

  test('formats a full date', () => {
    assert.equal(D.formatFullDate(date(2026, 11, 29)), 'Sunday, November 29, 2026');
  });
});

describe('formatPeriod', () => {
  test('day view shows the full date', () => {
    assert.equal(D.formatPeriod(date(2026, 11, 29), 'day'), 'Sunday, November 29, 2026');
  });

  test('week view within one month', () => {
    assert.equal(D.formatPeriod(date(2026, 11, 18), 'week'), 'Nov 15 – 21, 2026');
  });

  test('week view spanning two months', () => {
    assert.equal(D.formatPeriod(date(2026, 11, 29), 'week'), 'Nov 29 – Dec 5, 2026');
  });

  test('week view spanning two years', () => {
    assert.equal(D.formatPeriod(date(2026, 12, 30), 'week'), 'Dec 27, 2026 – Jan 2, 2027');
  });

  test('month view', () => {
    assert.equal(D.formatPeriod(date(2026, 11, 29), 'month'), 'November 2026');
  });

  test('year view', () => {
    assert.equal(D.formatPeriod(date(2026, 11, 29), 'year'), '2026');
  });

  test('throws for an unknown view', () => {
    assert.throws(() => D.formatPeriod(date(2026, 11, 29), 'decade'), RangeError);
  });
});
