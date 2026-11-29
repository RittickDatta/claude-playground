const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { reverse, capitalize } = require('./utils');

const nonStrings = [
  ['undefined', undefined],
  ['null', null],
  ['a number', 42],
  ['a boolean', true],
  ['an array', ['a']],
  ['an object', { a: 1 }],
  ['a symbol', Symbol('s')],
];

describe('reverse', () => {
  test('reverses a simple word', () => {
    assert.equal(reverse('hello'), 'olleh');
  });

  test('keeps spaces and punctuation in mirrored positions', () => {
    assert.equal(reverse('ab, cd!'), '!dc ,ba');
  });

  test('returns an empty string for an empty string', () => {
    assert.equal(reverse(''), '');
  });

  test('leaves a single character and palindromes unchanged', () => {
    assert.equal(reverse('a'), 'a');
    assert.equal(reverse('racecar'), 'racecar');
  });

  test('is its own inverse', () => {
    const s = 'Mixed CASE 123 héllo 👋🏽';
    assert.equal(reverse(reverse(s)), s);
  });

  test('keeps emoji (surrogate pairs) intact', () => {
    assert.equal(reverse('a😀b'), 'b😀a');
  });

  test('keeps combining accents attached to their letter', () => {
    const decomposed = 'éa'; // "éa" with a combining acute accent
    assert.equal(reverse(decomposed), 'aé');
  });

  test('keeps multi-codepoint emoji (skin tones, flags, ZWJ) intact', () => {
    assert.equal(reverse('x👋🏽y'), 'y👋🏽x');
    assert.equal(reverse('🇮🇳🇯🇵'), '🇯🇵🇮🇳');
    assert.equal(reverse('a👨‍👩‍👧b'), 'b👨‍👩‍👧a');
  });

  for (const [label, value] of nonStrings) {
    test(`throws TypeError for ${label}`, () => {
      assert.throws(() => reverse(value), TypeError);
    });
  }
});

describe('capitalize', () => {
  test('upper-cases the first letter', () => {
    assert.equal(capitalize('hello'), 'Hello');
  });

  test('only touches the first letter of a sentence', () => {
    assert.equal(capitalize('hello world'), 'Hello world');
  });

  test('leaves the rest of the string unchanged (does not lower-case)', () => {
    assert.equal(capitalize('hELLO'), 'HELLO');
  });

  test('is a no-op on already-capitalized strings', () => {
    assert.equal(capitalize('Hello'), 'Hello');
  });

  test('returns an empty string for an empty string', () => {
    assert.equal(capitalize(''), '');
  });

  test('handles a single character', () => {
    assert.equal(capitalize('a'), 'A');
  });

  test('leaves strings starting with a non-letter unchanged', () => {
    assert.equal(capitalize('123abc'), '123abc');
    assert.equal(capitalize(' hello'), ' hello');
    assert.equal(capitalize('😀 hi'), '😀 hi');
  });

  test('capitalizes accented and non-Latin letters', () => {
    assert.equal(capitalize('élan'), 'Élan');
    assert.equal(capitalize('élan'), 'Élan');
    assert.equal(capitalize('ωmega'), 'Ωmega');
  });

  for (const [label, value] of nonStrings) {
    test(`throws TypeError for ${label}`, () => {
      assert.throws(() => capitalize(value), TypeError);
    });
  }
});
