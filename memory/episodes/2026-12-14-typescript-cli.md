---
type: episode
topic: cli
summary: Started the TypeScript memskills CLI (doctor, index, lint); lint is a tested port of memory/lint.py from PR 4
verified: 2026-12-14
sources: [cli/, "PR 4: templates/project/memory/lint.py"]
agent: Claude (Opus 5.5) via the Claude app
---
## Goal
First version of the v0.2 `memskills` CLI in TypeScript with `doctor`, `index` and `lint`, porting the Python checks from PR #4.

## Outcome
`cli/` package (Node 22+, zero runtime deps, TypeScript 7, `node:test`). 32 tests, including a parity test that runs PR #4's `lint.py` on the same repo and requires identical output. `memskills index` rebuilt this INDEX.

## What worked
- Porting the Python tests first-class, then a parity test, instead of trusting a by-eye port.
- A flat `key: value` frontmatter parser (the same as lint.py's no-PyYAML fallback) avoids a YAML dependency.

## What failed and why
- `node --test dist/test/` fails on Node 22: it needs a glob (`"dist/test/*.test.js"`).
- Sorting same-day episodes by file name reorders a hand-written INDEX; keep INDEX order within a day.

## Lessons
- Fact: `memskills index` keeps hand-written INDEX descriptions; it only fills in `summary:` for new entries.
- Gap: the CLI reads frontmatter as flat `key: value`, so unlike lint.py with PyYAML it does not flag invalid YAML (an unquoted `#` in `sources: [...]` broke this file). Decide: add the `yaml` package, or a small flow-list check.

## Follow-ups
- Decide whether `validate.py` calls the CLI. (Rebased on develop after #2-#4 merged; the parity test now runs in CI.)
- `init`, `install` and `sync` commands; publish to npm.
