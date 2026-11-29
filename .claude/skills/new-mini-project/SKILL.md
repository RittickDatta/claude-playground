---
name: new-mini-project
description: Scaffold a new mini project in the Claude Playground repo — folder, CLAUDE.md, README.md, starter code with tests, and a row in the root README's "Mini projects" table. Use when the user asks to create, add, or start a new mini project (or "new project") in this playground.
---

# New mini project

Creates a new, self-contained mini project at the root of this repo, following the conventions in the root `CLAUDE.md`.

## 1. Settle the basics

From the user's request, work out:

- **Folder name:** kebab-case, at the repo root (e.g. `string-utils`). Check it doesn't already exist.
- **One-line description:** what the project is.
- **Run and test commands.** For plain Node projects, the defaults are `node index.js` and `node --test`.

Ask only if the request doesn't make these clear. Otherwise pick sensible defaults and state them.

## 2. Create the files

Inside the new folder:

1. **`CLAUDE.md`:** fill in [templates/CLAUDE.md](templates/CLAUDE.md). Keep it short; add project-specific conventions only if there are any.
2. **`README.md`:** what it does, how to run it, how to test it, and a short table of files.
3. **The code itself,** with at least one `*.test.js` test file using the built-in `node:test` runner.
   - No dependencies unless the user asks for them.
   - Projects must not import from other mini projects.

## 3. Register it in the root README

Add a row to the **Mini projects** table in the root `README.md`, keeping the existing column order:

```markdown
| [<folder>](<folder>/) | <description> | `<run command>` | `<test command>` |
```

Add the row below the existing ones.

## 4. Verify

- Run the test command from inside the new folder; all tests must pass.
- Run the project once (or open it, for a website) to confirm it works.
- Run `git status` and confirm the only changes are the new folder and the README row.

## 5. Report

Tell the user the folder name, what was created, the run and test commands, and the test results. Don't commit or push unless the user asks.
