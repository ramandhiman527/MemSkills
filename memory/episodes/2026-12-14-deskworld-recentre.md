---
type: episode
topic: deskworld-recentre
summary: Re-centred embodied MemSkills on DeskWorld, studied ASPIRE/EmbodiedSWE code and new references, and added the ten-agent embodied team
verified: 2026-12-14
sources: [docs/embodied/deskworld.md, docs/adr/0002-deskworld-is-the-primary-testbed.md, research/pure-research/, .claude/agents/]
agent: Claude Code (Opus 5.5)
env: none
---
## Goal
Owner asked to add new references (EmbodiedSWE HF page, ASPIRE and EmbodiedSWE code, CoRL 2026 memory workshop, Awesome-Robotic-Benchmarks, arXiv 2607.14159), study codebases and the gaps behind results, re-centre experiments and core logic on DeskWorld (ComputerXRobot), and create ten embodied subagents.

## Outcome
Pushed to PR #7: ten agent files, DeskWorld audit and four other pure-research studies, P29, ADR 0002, deskworld.md, re-targeted roadmap, H14–H15, context updates. No CXR or PULSE file changed.

## What worked
- Four parallel general-purpose subagents, each pointed at its role file and limited to one output file, so nothing collided.
- Running DeskWorld's tests for real (89 passed) surfaced the EGL requirement and the 9-vs-13-task drift.

## What failed and why
- New `.claude/agents/*.md` files are not loadable as agent types in an already running session; used general-purpose subagents with the role file instead.
- A frontmatter description containing ": " broke YAML; validate.py caught it.

## Lessons
- Benchmarks drift from their docs: pin the commit and re-run baselines rather than cite tables.
- Keep benchmark ground truth host-side, or memory gets validated against an oracle.

## Follow-ups
- Ask CXR maintainers the four questions in docs/embodied/deskworld.md §7.
- Phase E1: DeskWorld ExperienceRecorder at the env-wrapper seam.
