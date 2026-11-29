# String utils
String helpers (`reverse`, `capitalize`) with input validation and Unicode-aware tests.

## Commands
- Run: `node index.js`
- Test: `node --test` (tests in `*.test.js`)

## Conventions
- Plain Node.js / browser JavaScript, no dependencies unless asked.
- Helpers live in `utils.js` as pure functions; `index.js` only prints examples.
- Every helper throws `TypeError` for non-string input and works on grapheme clusters (`Intl.Segmenter`), not UTF-16 code units, so emoji and accented characters stay intact.
