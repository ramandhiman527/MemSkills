# The model team: plan on high, delegate on medium, advisor on call

The idea: don't spend your strongest model's tokens on grep, file reading and routine edits. Spend them on planning, judgment and review.

```
            ┌──────────────────────────────┐
            │  Advisor (Fable)             │  consulted at key moments:
            │  reads context, never edits  │  before the plan · on repeated error · before done
            └──────────────┬───────────────┘
                           │
            ┌──────────────▼───────────────┐
            │  Main session: Opus, high    │  plans, decides, merges, reviews
            └───┬───────────┬──────────┬───┘
                │           │          │      delegate (parallel)
        ┌───────▼──┐  ┌─────▼────┐  ┌──▼────────┐
        │ explorer │  │  worker  │  │ researcher│   Sonnet · medium effort
        │ reads    │  │ edits +  │  │ pulls     │
        │ code     │  │ checks   │  │ docs      │
        └──────────┘  └──────────┘  └───────────┘
                           │
            ┌──────────────▼───────────────┐
            │  Review: Opus high + advisor │  → verifier / simplifier → ship
            └──────────────────────────────┘
```

## How each piece is configured

| Role | Where | Setting |
|---|---|---|
| Main session | `.claude/settings.json` | `"model": "opus"`, `"effortLevel": "high"`. Or per session: `/model opus`, `/effort high` |
| Advisor | `.claude/settings.json` | `"advisorModel": "fable"`. Or `/advisor fable`; `/advisor off` to stop |
| Subagents | `.claude/agents/*.md` frontmatter | `model: sonnet` and `effort: medium` per agent |
| Plan reviewer | `.claude/agents/plan-reviewer.md` | `model: opus`, `effort: high` |
| The workflow | `/orchestrate` skill | Encodes the plan → fork → delegate → merge → review order |

Model aliases (`opus`, `sonnet`, `fable`) resolve to Claude Code's built-in default version of each family, which moves forward with Claude Code releases. To pin a version, use a full model ID in `model:` (for example `claude-sonnet-5-5`).

## Requirements and caveats
- **Advisor access.** Using Fable as the advisor needs Fable access for your account or organisation, and the advisor must be at least as capable as the main model. If it isn't available to you, run `/advisor off` or remove `advisorModel`. The rest of the team works without it.
- **Cost.** Subagents start with fresh context and spend their own tokens. The saving comes from Opus not reading everything itself; delegating a 2-line edit costs more than doing it inline.
- **`effort` levels** are `low | medium | high | xhigh | max`. Use `xhigh` on the main session for gnarly design work.
- **What the viral screenshot showed that isn't a Claude Code feature.** The "JEV fork layer" that routes "1,683 forks" in code isn't in Claude Code's documentation. Treat it as the poster's illustration. The real, documented pieces are per-subagent `model`/`effort`, the advisor, and `opusplan` (Opus in plan mode, Sonnet for execution).

## Quick variants
- **Cheapest sensible:** `/model opusplan`: Opus plans, Sonnet executes, no advisor.
- **Max quality:** main `opus` at `xhigh`, advisor `fable`, verifier on every PR.
- **Solo, small repo:** skip the subagents and just use `/plan-first` + `/ship-check`.
