# memskills CLI

Status: **v0.2 work in progress**, not published to npm yet. Node 22+, no runtime dependencies.

```bash
cd cli && npm install && npm run build
node dist/src/cli.js <command> [--root <project>]
# once published: npx memskills <command>
```

| Command | What it does |
|---|---|
| `memskills doctor` | Checks the tools on this machine (the same list as `scripts/doctor.sh`) and the project: `AGENTS.md`, `memory/INDEX.md` up to date, `.claude/skills` symlink, memory lint. `--no-tools` checks the project only. |
| `memskills index` | Rebuilds the Knowledge, Recent episodes and Stats sections of `memory/INDEX.md` from the files. Keeps everything else in the file, keeps hand-written descriptions, and keeps "last consolidated". `--check` changes nothing and exits 1 if the INDEX is stale (for CI); `--stdout` prints the result. |
| `memskills lint` | All the memory checks of `templates/project/memory/lint.py`, with the same messages and exit codes. `--due` prints what needs attention at session start; `--json` for tools. |

`--root` defaults to the nearest folder upward that has `memory/` or `.git`.

## Keeping it in sync with `memory/lint.py`
`memory/lint.py` stays as the zero-install fallback for repos without Node. `src/lint.ts` is a line-by-line port of it, and `test/lint.test.ts` ports `scripts/test_memory_lint.py`. A parity test runs both linters on the same messy repo and requires identical output; it runs whenever `templates/project/memory/lint.py` exists (or set `MEMSKILLS_PY_LINT`). Change both files in the same PR.

## Development
```bash
npm test          # tsc build + node --test
```
Source is in `src/`, tests in `test/`, and `test/fixtures/project/` is a copy of the memory files from `templates/project/`.
