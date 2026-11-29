/**
 * Throws a TypeError unless `value` is a primitive number other than NaN.
 * Infinity and -Infinity are allowed.
 * @param {string} fnName Name of the calling function, used in the message.
 * @param {unknown} value
 * @param {string} argName
 */
function assertNumber(fnName, value, argName) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    const shown = typeof value === 'symbol' ? value.toString() : String(value);
    throw new TypeError(`${fnName}: ${argName} must be a number, got ${typeof value} (${shown})`);
  }
}

/**
 * Validates both operands of a binary operation.
 * @param {string} fnName
 * @param {unknown} a
 * @param {unknown} b
 */
function assertOperands(fnName, a, b) {
  assertNumber(fnName, a, 'a');
  assertNumber(fnName, b, 'b');
}

/**
 * Throws a RangeError if `b` is zero (including -0).
 * @param {string} fnName
 * @param {number} b
 */
function assertNonZeroDivisor(fnName, b) {
  if (b === 0) {
    throw new RangeError(`${fnName}: b must not be zero`);
  }
}

/**
 * Adds two numbers.
 * @param {number} a
 * @param {number} b
 * @returns {number} a + b
 * @throws {TypeError} If either argument is not a number, or is NaN.
 */
function add(a, b) {
  assertOperands('add', a, b);
  return a + b;
}

/**
 * Subtracts b from a.
 * @param {number} a
 * @param {number} b
 * @returns {number} a - b
 * @throws {TypeError} If either argument is not a number, or is NaN.
 */
function subtract(a, b) {
  assertOperands('subtract', a, b);
  return a - b;
}

/**
 * Multiplies two numbers.
 * @param {number} a
 * @param {number} b
 * @returns {number} a * b
 * @throws {TypeError} If either argument is not a number, or is NaN.
 */
function multiply(a, b) {
  assertOperands('multiply', a, b);
  return a * b;
}

/**
 * Divides a by b.
 * @param {number} a
 * @param {number} b
 * @returns {number} a / b
 * @throws {TypeError} If either argument is not a number, or is NaN.
 * @throws {RangeError} If b is zero.
 */
function divide(a, b) {
  assertOperands('divide', a, b);
  assertNonZeroDivisor('divide', b);
  return a / b;
}

/**
 * Returns the remainder of a divided by b. Like JavaScript's `%`,
 * the result takes the sign of a (e.g. remainder(-7, 3) === -1).
 * @param {number} a
 * @param {number} b
 * @returns {number} a % b
 * @throws {TypeError} If either argument is not a number, or is NaN.
 * @throws {RangeError} If b is zero.
 */
function remainder(a, b) {
  assertOperands('remainder', a, b);
  assertNonZeroDivisor('remainder', b);
  return a % b;
}

module.exports = { add, subtract, multiply, divide, remainder };
