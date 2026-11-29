const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

/** Throws a TypeError unless the value is a string. */
function assertString(value, name) {
  if (typeof value !== 'string') {
    throw new TypeError(`${name} expects a string, got ${value === null ? 'null' : typeof value}`);
  }
}

/** Splits a string into user-perceived characters (grapheme clusters). */
function graphemes(str) {
  return Array.from(segmenter.segment(str), (s) => s.segment);
}

/**
 * Reverses a string by grapheme cluster, so emoji, flags and combining
 * accents are kept intact: reverse('héllo') === 'olléh'.
 */
function reverse(str) {
  assertString(str, 'reverse');
  return graphemes(str).reverse().join('');
}

/**
 * Upper-cases the first character and leaves the rest unchanged:
 * capitalize('hello world') === 'Hello world'.
 */
function capitalize(str) {
  assertString(str, 'capitalize');
  if (str === '') return '';
  const [first, ...rest] = graphemes(str);
  return first.toUpperCase() + rest.join('');
}

module.exports = { reverse, capitalize };
