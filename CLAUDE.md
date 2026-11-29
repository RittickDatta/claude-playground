# Claude Playground
A collection of small, independent mini projects for experimenting.

## Layout
- Each mini project lives in its own top-level folder (e.g. `simple-math/`).
- Each project has its own `CLAUDE.md` with its commands and conventions; follow that file when working inside the project.
- Projects don't share code or depend on each other.

## Adding a new project
Use the `new-mini-project` skill (`.claude/skills/new-mini-project/SKILL.md`), which covers these steps in detail:
- Create a new kebab-case folder at the root (e.g. `string-utils/`).
- Give it a short `CLAUDE.md` covering what it is, how to run it, and how to test it.
- Add a row for it to the "Mini projects" table in the root `README.md` (name linked to its folder, description, run and test commands). Keep the table in sync when a project is renamed, removed, or its commands change.

## Environment
- Windows, PowerShell. Node.js v24 (built-in `node:test` runner available).
