---
name: query-data
description: Answer a product or business question from data by querying a datastore through its CLI, MCP server or API (Postgres via psql, BigQuery via bq, Supabase, PostHog, Stripe…), then reporting numbers with the exact queries used. Use for metrics, funnels, cohorts, revenue, usage questions, or "how many / how much / what changed".
argument-hint: "[the question]"
---

# Query data: $ARGUMENTS

1. **Find the source.** Check `docs/data.md` for known tables and metric definitions. If it doesn't exist, discover the schema (`\d` in psql, `bq ls` / `bq show`, or the MCP server's list tools) and create it.
2. **Define the metric** in one sentence before writing SQL. Example: "Active user = at least one session in the last 7 days, excluding internal accounts."
3. **Query read-only.** Explore with `LIMIT`, then run the real query. Save it to `queries/<slug>.sql`.
4. **Sanity-check**: row counts, nulls, duplicates, timezone, and whether test or internal accounts are excluded.
5. **Report**: the answer first, then a small table, the caveats, and the path to the saved query. Mention a chart if one would help.

## Rules
- Never run `UPDATE`, `DELETE`, `DROP` or `INSERT`, and never use a write-capable credential.
- Never print raw personal data. Aggregate it.
- Add any new metric definition to `docs/data.md`.
