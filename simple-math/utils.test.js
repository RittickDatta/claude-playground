const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { add, subtract, multiply, divide, remainder } = require('./utils');

/** Asserts two floats are equal within a small relative tolerance. */
function assertClose(actual, expected) {
  const tolerance = Number.EPSILON * Math.max(1, Math.abs(expected)) * 4;
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `expected ${actual} to be close to ${expected}`,
  );
}

/** Asserts the value is exactly -0 (strict equality can't tell 0 and -0 apart). */
function assertNegativeZero(value) {
  assert.ok(Object.is(value, -0), `expected -0, got ${Object.is(value, 0) ? '+0' : value}`);
}

/** Asserts the value is exactly +0. */
function assertPositiveZero(value) {
  assert.ok(Object.is(value, 0), `expected +0, got ${Object.is(value, -0) ? '-0' : value}`);
}

// ---------------------------------------------------------------------------
// add
// ---------------------------------------------------------------------------

describe('add: basic arithmetic', () => {
  test('adds two positive integers', () => {
    assert.equal(add(2, 3), 5);
  });

  test('adds two negative integers', () => {
    assert.equal(add(-2, -3), -5);
  });

  test('adds a positive and a negative integer', () => {
    assert.equal(add(5, -3), 2);
    assert.equal(add(-5, 3), -2);
  });

  test('is commutative', () => {
    assert.equal(add(7, 11), add(11, 7));
  });

  test('zero is the identity', () => {
    assert.equal(add(0, 0), 0);
    assert.equal(add(42, 0), 42);
    assert.equal(add(0, 42), 42);
  });

  test('a number plus its negation is zero', () => {
    assert.equal(add(9, -9), 0);
  });
});

describe('add: signed zero', () => {
  test('-0 + -0 is -0', () => {
    assertNegativeZero(add(-0, -0));
  });

  test('0 + -0 is +0', () => {
    assertPositiveZero(add(0, -0));
    assertPositiveZero(add(-0, 0));
  });
});

describe('add: floating point', () => {
  test('adds decimals (within floating-point tolerance)', () => {
    assertClose(add(0.1, 0.2), 0.3);
  });

  test('adds exactly representable decimals exactly', () => {
    assert.equal(add(0.5, 0.25), 0.75);
  });

  test('handles the smallest positive number', () => {
    assert.equal(add(Number.MIN_VALUE, 0), Number.MIN_VALUE);
    assert.equal(add(Number.MIN_VALUE, -Number.MIN_VALUE), 0);
  });
});

describe('add: large numbers and limits', () => {
  test('adds at the safe-integer boundary', () => {
    assert.equal(add(Number.MAX_SAFE_INTEGER, 0), Number.MAX_SAFE_INTEGER);
    assert.equal(add(Number.MAX_SAFE_INTEGER - 1, 1), Number.MAX_SAFE_INTEGER);
    assert.equal(add(Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER), 0);
  });

  test('overflows MAX_VALUE to Infinity', () => {
    assert.equal(add(Number.MAX_VALUE, Number.MAX_VALUE), Infinity);
    assert.equal(add(-Number.MAX_VALUE, -Number.MAX_VALUE), -Infinity);
  });
});

describe('add: Infinity', () => {
  test('Infinity plus a finite number is Infinity', () => {
    assert.equal(add(Infinity, 1), Infinity);
    assert.equal(add(-Infinity, 1), -Infinity);
  });

  test('Infinity plus Infinity is Infinity', () => {
    assert.equal(add(Infinity, Infinity), Infinity);
  });

  test('Infinity plus -Infinity is NaN', () => {
    assert.ok(Number.isNaN(add(Infinity, -Infinity)));
  });
});

// ---------------------------------------------------------------------------
// subtract
// ---------------------------------------------------------------------------

describe('subtract: basic arithmetic', () => {
  test('subtracts a smaller number from a larger one', () => {
    assert.equal(subtract(10, 4), 6);
  });

  test('gives a negative result when b is larger', () => {
    assert.equal(subtract(4, 10), -6);
  });

  test('subtracting a negative adds it', () => {
    assert.equal(subtract(5, -3), 8);
    assert.equal(subtract(-5, -3), -2);
  });

  test('is not commutative', () => {
    assert.equal(subtract(10, 4), -subtract(4, 10));
    assert.notEqual(subtract(10, 4), subtract(4, 10));
  });

  test('subtracting zero is the identity', () => {
    assert.equal(subtract(42, 0), 42);
  });

  test('a number minus itself is zero', () => {
    assert.equal(subtract(9, 9), 0);
    assert.equal(subtract(-9, -9), 0);
  });

  test('zero minus a number is its negation', () => {
    assert.equal(subtract(0, 7), -7);
  });
});

describe('subtract: signed zero', () => {
  test('-0 - 0 is -0', () => {
    assertNegativeZero(subtract(-0, 0));
  });

  test('0 - 0 and 0 - -0 are +0', () => {
    assertPositiveZero(subtract(0, 0));
    assertPositiveZero(subtract(0, -0));
  });
});

describe('subtract: floating point and limits', () => {
  test('subtracts decimals (within floating-point tolerance)', () => {
    assertClose(subtract(0.3, 0.1), 0.2);
  });

  test('subtracts at the safe-integer boundary', () => {
    assert.equal(subtract(Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER), 0);
    assert.equal(subtract(Number.MIN_SAFE_INTEGER + 1, 1), Number.MIN_SAFE_INTEGER);
  });

  test('overflows to -Infinity', () => {
    assert.equal(subtract(-Number.MAX_VALUE, Number.MAX_VALUE), -Infinity);
  });
});

describe('subtract: Infinity', () => {
  test('Infinity minus a finite number is Infinity', () => {
    assert.equal(subtract(Infinity, 1e308), Infinity);
  });

  test('a finite number minus Infinity is -Infinity', () => {
    assert.equal(subtract(1, Infinity), -Infinity);
  });

  test('Infinity minus Infinity is NaN', () => {
    assert.ok(Number.isNaN(subtract(Infinity, Infinity)));
  });

  test('Infinity minus -Infinity is Infinity', () => {
    assert.equal(subtract(Infinity, -Infinity), Infinity);
  });
});

// ---------------------------------------------------------------------------
// multiply
// ---------------------------------------------------------------------------

describe('multiply: basic arithmetic', () => {
  test('multiplies two positive integers', () => {
    assert.equal(multiply(6, 7), 42);
  });

  test('follows sign rules', () => {
    assert.equal(multiply(-6, 7), -42);
    assert.equal(multiply(6, -7), -42);
    assert.equal(multiply(-6, -7), 42);
  });

  test('is commutative', () => {
    assert.equal(multiply(3, 8), multiply(8, 3));
  });

  test('one is the identity', () => {
    assert.equal(multiply(42, 1), 42);
    assert.equal(multiply(1, 42), 42);
  });

  test('multiplying by -1 negates', () => {
    assert.equal(multiply(42, -1), -42);
  });

  test('multiplying by zero gives zero', () => {
    assert.equal(multiply(42, 0), 0);
    assert.equal(multiply(0, 42), 0);
  });
});

describe('multiply: signed zero', () => {
  test('a negative number times 0 is -0', () => {
    assertNegativeZero(multiply(-5, 0));
    assertNegativeZero(multiply(5, -0));
  });

  test('-0 times -0 is +0', () => {
    assertPositiveZero(multiply(-0, -0));
  });
});

describe('multiply: floating point and limits', () => {
  test('multiplies decimals (within floating-point tolerance)', () => {
    assertClose(multiply(0.1, 3), 0.3);
  });

  test('multiplies exactly representable decimals exactly', () => {
    assert.equal(multiply(0.5, 0.5), 0.25);
  });

  test('overflows to Infinity', () => {
    assert.equal(multiply(Number.MAX_VALUE, 2), Infinity);
    assert.equal(multiply(Number.MAX_VALUE, -2), -Infinity);
  });

  test('underflows to zero', () => {
    assertPositiveZero(multiply(Number.MIN_VALUE, 0.5));
  });
});

describe('multiply: Infinity', () => {
  test('Infinity times a positive number is Infinity', () => {
    assert.equal(multiply(Infinity, 2), Infinity);
  });

  test('Infinity times a negative number is -Infinity', () => {
    assert.equal(multiply(Infinity, -2), -Infinity);
  });

  test('Infinity times zero is NaN', () => {
    assert.ok(Number.isNaN(multiply(Infinity, 0)));
    assert.ok(Number.isNaN(multiply(0, -Infinity)));
  });
});

// ---------------------------------------------------------------------------
// divide
// ---------------------------------------------------------------------------

describe('divide: basic arithmetic', () => {
  test('divides evenly', () => {
    assert.equal(divide(20, 4), 5);
  });

  test('returns a fractional result', () => {
    assert.equal(divide(20, 8), 2.5);
    assertClose(divide(1, 3), 0.3333333333333333);
  });

  test('follows sign rules', () => {
    assert.equal(divide(-20, 4), -5);
    assert.equal(divide(20, -4), -5);
    assert.equal(divide(-20, -4), 5);
  });

  test('is not commutative', () => {
    assert.notEqual(divide(20, 4), divide(4, 20));
  });

  test('dividing by one is the identity', () => {
    assert.equal(divide(42, 1), 42);
  });

  test('a number divided by itself is one', () => {
    assert.equal(divide(7, 7), 1);
    assert.equal(divide(-7, -7), 1);
  });

  test('zero divided by a number is zero', () => {
    assertPositiveZero(divide(0, 5));
  });
});

describe('divide: signed zero', () => {
  test('zero divided by a negative number is -0', () => {
    assertNegativeZero(divide(0, -5));
    assertNegativeZero(divide(-0, 5));
  });
});

describe('divide: division by zero', () => {
  test('throws RangeError when dividing by 0', () => {
    assert.throws(() => divide(5, 0), RangeError);
  });

  test('throws RangeError when dividing by -0', () => {
    assert.throws(() => divide(5, -0), RangeError);
  });

  test('throws RangeError for 0 / 0', () => {
    assert.throws(() => divide(0, 0), RangeError);
  });

  test('throws RangeError for Infinity / 0', () => {
    assert.throws(() => divide(Infinity, 0), RangeError);
  });
});

describe('divide: limits and Infinity', () => {
  test('overflows to Infinity', () => {
    assert.equal(divide(Number.MAX_VALUE, 0.5), Infinity);
  });

  test('underflows to zero', () => {
    assertPositiveZero(divide(Number.MIN_VALUE, 2));
  });

  test('Infinity divided by a finite number is Infinity', () => {
    assert.equal(divide(Infinity, 2), Infinity);
    assert.equal(divide(Infinity, -2), -Infinity);
  });

  test('a finite number divided by Infinity is zero', () => {
    assertPositiveZero(divide(5, Infinity));
    assertNegativeZero(divide(-5, Infinity));
  });

  test('Infinity divided by Infinity is NaN', () => {
    assert.ok(Number.isNaN(divide(Infinity, Infinity)));
  });
});

// ---------------------------------------------------------------------------
// remainder
// ---------------------------------------------------------------------------

describe('remainder: basic arithmetic', () => {
  test('returns the remainder of integer division', () => {
    assert.equal(remainder(17, 5), 2);
  });

  test('returns zero when b divides a evenly', () => {
    assert.equal(remainder(10, 5), 0);
  });

  test('returns a when a is smaller than b', () => {
    assert.equal(remainder(3, 5), 3);
  });

  test('anything remainder 1 is zero for integers', () => {
    assert.equal(remainder(42, 1), 0);
  });

  test('zero remainder anything is zero', () => {
    assertPositiveZero(remainder(0, 5));
  });
});

describe('remainder: signs (result takes the sign of a)', () => {
  test('negative a, positive b', () => {
    assert.equal(remainder(-7, 3), -1);
  });

  test('positive a, negative b', () => {
    assert.equal(remainder(7, -3), 1);
  });

  test('negative a, negative b', () => {
    assert.equal(remainder(-7, -3), -1);
  });

  test('negative a that divides evenly gives -0', () => {
    assertNegativeZero(remainder(-6, 3));
  });
});

describe('remainder: floating point', () => {
  test('works with decimal operands', () => {
    assert.equal(remainder(5.5, 2), 1.5);
    assert.equal(remainder(7, 2.5), 2);
  });

  test('decimal remainder (within floating-point tolerance)', () => {
    assertClose(remainder(1, 0.3), 0.1);
  });
});

describe('remainder: division by zero', () => {
  test('throws RangeError when b is 0', () => {
    assert.throws(() => remainder(5, 0), RangeError);
  });

  test('throws RangeError when b is -0', () => {
    assert.throws(() => remainder(5, -0), RangeError);
  });

  test('throws RangeError for 0 % 0', () => {
    assert.throws(() => remainder(0, 0), RangeError);
  });
});

describe('remainder: Infinity', () => {
  test('Infinity remainder a finite number is NaN', () => {
    assert.ok(Number.isNaN(remainder(Infinity, 2)));
  });

  test('a finite number remainder Infinity is that number', () => {
    assert.equal(remainder(5, Infinity), 5);
    assert.equal(remainder(-5, -Infinity), -5);
  });
});

// ---------------------------------------------------------------------------
// Shared input validation for every function
// ---------------------------------------------------------------------------

const allFunctions = { add, subtract, multiply, divide, remainder };

const invalidValues = [
  ['NaN', NaN],
  ['a numeric string', '1'],
  ['an empty string', ''],
  ['null', null],
  ['undefined', undefined],
  ['a boolean', true],
  ['a BigInt', 1n],
  ['an array', [1]],
  ['an object', { value: 1 }],
  ['a Number wrapper object', new Number(1)], // eslint-disable-line no-new-wrappers
  ['an object with valueOf', { valueOf: () => 1 }],
  ['a function', () => 1],
  ['a Symbol', Symbol('x')],
];

for (const [name, fn] of Object.entries(allFunctions)) {
  describe(`${name}: rejects invalid input`, () => {
    for (const [label, value] of invalidValues) {
      test(`throws TypeError when the first argument is ${label}`, () => {
        assert.throws(() => fn(value, 1), TypeError);
      });

      test(`throws TypeError when the second argument is ${label}`, () => {
        assert.throws(() => fn(1, value), TypeError);
      });
    }

    test('throws TypeError when called with no arguments', () => {
      assert.throws(() => fn(), TypeError);
    });

    test('throws TypeError when called with one argument', () => {
      assert.throws(() => fn(1), TypeError);
    });

    test('names the function in the error message', () => {
      assert.throws(() => fn('x', 1), { name: 'TypeError', message: new RegExp(`^${name}:`) });
    });

    test('checks types before checking for a zero divisor', () => {
      assert.throws(() => fn('x', 0), TypeError);
    });
  });

  describe(`${name}: extra arguments`, () => {
    test('ignores arguments beyond the second', () => {
      assert.equal(fn(6, 3, 100), fn(6, 3));
    });
  });
}
