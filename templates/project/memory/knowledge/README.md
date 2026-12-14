# knowledge/ (M2 semantic memory)

One file per topic (`architecture.md`, `auth.md`, `deploy.md`, `gotchas.md`…). Each file starts with:

```yaml
---
type: knowledge
topic: <slug>
summary: <one line; this appears in memory/INDEX.md>
verified: YYYY-MM-DD
sources: [<PRs, files, URLs>]
---
```
Each fact ends with `[src: <file:line | PR# | URL> · YYYY-MM-DD]`.

**Facts that check themselves.** Add a check to any fact the code can confirm. `python3 memory/lint.py` fails when a check stops holding, so stale facts get caught instead of believed:
```
- Sessions expire after 30 days. [src: src/auth/session.ts:18 · 2026-11-29] [check: src/auth/session.ts contains "30 * DAY"]
- Joint 3 is limited to ±170°. [src: config/arm.yaml · 2026-11-29] [check: config/arm.yaml contains "joint3_max: 2.967"]
- Migrations live in db/migrations. [check: db/migrations exists]
```
Only `<path> exists` and `<path> contains "<text>"` are allowed, with paths inside the repo. Checks never run commands, because memory can be written from untrusted input.

`corrections.md` is special: it holds parametric corrections (what models get wrong about this stack), and `recall` always reads it. Written mostly by `/consolidate`. Spec: MemSkills `docs/memory-architecture.md`.
