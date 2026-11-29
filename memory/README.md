# memory/

MemSkills' own project memory: the [MemSkills Memory Model](../docs/memory-architecture.md) applied to this repo.

| Path | Layer | What |
|---|---|---|
| `INDEX.md` | map | Always loaded. One line per file. Under 60 lines. |
| `knowledge/` | M2 semantic | What is true about this project, with sources and `verified:` dates |
| `episodes/` | M1 episodic | One file per session or PR: goal, outcome, what failed, lessons |
| `archive/` | — | Consolidated or superseded entries (created by `/consolidate`) |

Skills: `/recall` reads it · `/remember` writes episodes · `/consolidate` merges, promotes, archives and rebuilds the INDEX.

**Public repo:** never put secrets, tokens or customer data here.
