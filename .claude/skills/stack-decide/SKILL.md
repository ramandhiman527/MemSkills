---
name: stack-decide
description: Choose a tech stack, library or service for a new product or feature, biased toward boring, widely used tech the model already knows well, and record the decision as an ADR. Use when starting a project, adding a dependency, or comparing frameworks, databases, auth or hosting options.
argument-hint: "[what needs choosing]"
---

# Stack decision: $ARGUMENTS

## Principle: pick boring tech
Models write the best code in the most widely used stacks, because that's what they've seen most. Default to these unless there's a concrete reason not to:
- **Web app:** TypeScript, React, Next.js or Vite, Tailwind
- **API:** TypeScript (Node) or Python (FastAPI)
- **Data:** Postgres. Add Redis only when there's a measured need.
- **Mobile:** React Native / Expo

## Steps
1. Write down the requirements that actually constrain the choice: scale, latency, team skills, compliance, cost ceiling, deadline.
2. Shortlist at most 3 options, with the default above always one of them.
3. Have the `researcher` subagent check current versions, maintenance activity, licence and known breaking changes.
4. Score each option: model familiarity, ecosystem size, ops burden, lock-in, cost.
5. Pick one. Write `docs/adr/NNNN-<slug>.md`:
   ```
   # NNNN: <decision>
   Status: accepted | Date: YYYY-MM-DD
   ## Context   ## Options considered   ## Decision   ## Consequences
   ```
6. Add the decision to the Stack section of `AGENTS.md` in one line.

Choosing a niche or brand-new tool? Name the cost honestly: the model will be weaker in it, and the team will need to write more of the docs into context.
