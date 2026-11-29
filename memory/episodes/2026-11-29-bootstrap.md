---
type: episode
topic: bootstrap
summary: Created MemSkills from agentic-build-kit; designed the memory model; seeded research; wired 10 agents
verified: 2026-11-29
sources: [git log v0.1.0]
agent: Claude (Opus 5.5) via the Claude app
---
## Goal
Turn a Claude Code skills kit into MemSkills: a portable, multi-agent skills + memory project with a research track, published at github.com/ramandhiman527/MemSkills.

## Outcome
Shipped v0.1.0: 20 skills, 6 subagents, a 5-layer memory model, 10-agent setup docs, a research scaffold with 15 verified papers, CI validation.

## What worked
- Researching each agent's real skill paths first. It revealed that `.agents/skills/` is a shared path, which avoided maintaining 10 copies.
- Verifying every arXiv ID before citing it.

## What failed and why
- A viral screenshot's "JEV fork layer" isn't a real Claude Code feature. Don't build on claims from social posts without checking the docs.
- `${ARGUMENTS:-default}` shell syntax inside a SKILL.md `!` command can abort the whole skill when the argument is empty. Use plain `$ARGUMENTS` and fallbacks with `||`.
- The first push failed: the Claude GitHub App needed access to the repo.

## Lessons
- Rule candidate: verify tool and feature claims against official docs before writing them into skills or docs.
- Rule candidate: SKILL.md dynamic commands must never fail; always end them with `|| echo "<fallback>"`.
- Fact: DeepSeek Harness and Prime Agent skills paths still need verification.

## Follow-ups
- Verify the skills paths for DeepSeek Harness and Prime Agent.
- Test the installer on macOS and on Windows (WSL vs native symlinks).
- Owner to fill in the motivation paragraph in README in his own words.
