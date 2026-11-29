# Claude Playground

This is just a playground for getting familiar with [Claude Code](https://claude.com/claude-code) and what it can do.

The projects here are deliberately simple. The goal isn't the code itself — it's learning how to work with the tool (writing code, tests, refactors, git, project instructions and so on) before diving into more complex projects.

## Mini projects

Each mini project lives in its own folder and is independent of the others.

| Project | Description | Run | Test |
| --- | --- | --- | --- |
| [simple-math](simple-math/) | Arithmetic helpers (`add`, `subtract`, `multiply`, `divide`, `remainder`) with input validation and edge-case tests | `node index.js` | `node --test` |
| [calendar](calendar/) | Calendar website with day, week, month and year views, light/dark mode and saved preferences — plain HTML, CSS and JS | `node serve.js` (or open `index.html`) | `node --test` |
| [string-utils](string-utils/) | String helpers (`reverse`, `capitalize`) that are Unicode-aware (emoji and accents stay intact), with input validation and tests | `node index.js` | `node --test` |

Commands are run from inside each project's folder.
