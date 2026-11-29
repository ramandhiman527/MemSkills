# AGENTS.md

Rules for every coding agent in this repo: Claude Code, Codex, Gemini CLI, Antigravity, Cursor, Kimi Code, OpenCode, Hermes, DeepSeek Harness, Prime Agent. Keep this file under ~150 lines. Details go in `docs/` or `memory/knowledge/`, with a one-line pointer here.

> **Template from [MemSkills](https://github.com/ramandhiman527/MemSkills).** Replace every `<…>` placeholder.

## Project
- **What:** <one sentence: who it's for and what it does>
- **Stack:** <e.g. TypeScript, React (Vite), Node/Hono API, Postgres, Tailwind>
- **Domain rules:** `docs/domain.md`. Read it before changing business logic.
- **Decisions:** `docs/adr/`

## Commands
```bash
<pnpm install>        # install
<pnpm dev>            # run locally
<pnpm test>           # unit tests (must pass before "done")
<pnpm typecheck>      # types
<pnpm lint>           # lint
<pnpm build>          # production build
```

## Memory (MemSkills)
1. **Before non-trivial work:** read `memory/INDEX.md` and open only the files relevant to the task, or run the `recall` skill.
2. **Before finishing a session or PR:** run the `remember` skill to write an episode to `memory/episodes/`.
3. **When the user corrects you:** run `update-rules` so the correction becomes a rule here.
4. **Weekly:** run `consolidate`, which turns episodes into knowledge, proposes rules and skills, and archives old entries.
5. Memory is a hint, not ground truth. If the code disagrees with memory, trust the code and fix the memory.
6. Never write secrets or customer data into `memory/` or `notes/`.

## How we work
1. **Plan before code** for anything touching 3+ files: write `notes/plan-<slug>.md` with a verification step for every change.
2. **"Done" means verified.** Run the tests, typecheck and the real flow, and show the output. Never claim a pass you didn't see.
3. **Small diffs.** One concern per commit. Log drive-by refactors in `notes/followups.md` instead of doing them.
4. **Fix root causes**, not symptoms. Reproduce first, then add a regression test.
5. **Boring tech.** Use the existing stack and libraries. A new dependency needs a one-line reason in the PR.
6. **Same error twice → stop.** Re-read the plan and change approach.

## Skills (in `.agents/skills/`)
`recall` · `remember` · `consolidate` · `orchestrate` · `plan-first` · `hill-climb` · `fix-bug` · `ship-check` · `babysit-pr` · `techdebt` · `update-rules` · `skillify` · `unstick` · `sync-context` · `cluster-feedback` · `domain-brief` · `stack-decide` · `moat-check` · `query-data`

## Code style
- <naming, file layout, error-handling pattern, test style>
- Match the surrounding code over personal preference.

## Never
- Commit secrets, or read `.env*` files
- Push to `main`, force-push shared branches, or merge without review
- Delete or skip tests to make a build pass
- Run destructive database commands outside a migration
