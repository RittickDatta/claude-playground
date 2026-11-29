# String utils

Small string helpers with no dependencies:

- `reverse(str)` — reverses a string by user-perceived character, so emoji (👋🏽, 🇮🇳, 👨‍👩‍👧) and accented letters stay intact: `reverse('héllo') === 'olléh'`.
- `capitalize(str)` — upper-cases the first character and leaves the rest as-is: `capitalize('hello world') === 'Hello world'`.

Both throw a `TypeError` if given anything other than a string.

## Run

```powershell
node index.js
```

Prints a few example calls.

## Test

```powershell
node --test
```

## Files

| File | Purpose |
| --- | --- |
| `utils.js` | `reverse` and `capitalize` |
| `utils.test.js` | Tests (built-in `node:test` runner) |
| `index.js` | Prints example calls |
| `CLAUDE.md` | Instructions for Claude Code |
