# AGENTS.md

Rules for every coding agent working in this repo: Claude Code, Codex, Cursor, Gemini CLI, Copilot. Keep this file under ~200 lines. Put details in `docs/` and link to them.

> **Template.** Replace every `<…>` placeholder when you copy this into a project.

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

## How we work
1. **Plan before code** for anything touching 3+ files: write `notes/plan-<slug>.md` with a verification step for every change.
2. **"Done" means verified.** Run the tests, typecheck and the real flow. Show the output. Never claim a pass you didn't see.
3. **Small diffs.** One concern per commit. No drive-by refactors; log them in `notes/followups.md`.
4. **Fix root causes**, not symptoms. Reproduce first, then add a regression test.
5. **Boring tech.** Use the existing stack and libraries. A new dependency needs a one-line reason in the PR.
6. **Same error twice → stop**, re-read the plan, and change approach.

## Code style
- <naming, file layout, error-handling pattern, test style>
- Match the surrounding code over personal preference.

## Never
- Commit secrets, or read `.env*` files
- Push to `main`, force-push shared branches, or merge without review
- Delete or skip tests to make a build pass
- Run destructive DB commands outside a migration

## Memory
- Corrections become rules here (one line each). Log them in `notes/rules-changelog.md`.
- Per-project notes: `notes/`. Update them after each PR.
