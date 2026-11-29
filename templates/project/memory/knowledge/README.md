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
Each fact ends with `[src: <file:line | PR# | URL> · YYYY-MM-DD]`. Written mostly by `/consolidate`. Spec: MemSkills `docs/memory-architecture.md`.
