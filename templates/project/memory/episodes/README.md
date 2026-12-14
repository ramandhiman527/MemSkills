# episodes/ (M1 episodic memory)

One file per session, PR or incident: `YYYY-MM-DD-<slug>.md`, written by `/remember` from the session log in `notes/sessions/`. Consolidated weekly by `/consolidate` into `knowledge/`, rules and skills, then archived after about 90 days.

Frontmatter: `type: episode`, `topic`, `summary` (goes in INDEX.md), `verified`, `sources`, `agent`. Optional: `env: sim | real | both | none` and `robot: <name>` for robotics work, so `recall` can tell sim results from hardware results. Body: `## Goal`, `## Outcome`, `## What worked`, `## What failed and why`, `## Lessons`, `## Follow-ups`, in under 40 lines. `python3 memory/lint.py` checks all of this.
