---
type: episode
topic: research-tracker
summary: Built the eight-sheet research and development tracker workbook, re-verified status against code, and found ROSWorld as prior art for robot computer use
verified: 2026-12-14
sources: [research/MemSkills-Research-Tracker.xlsx, research/papers.md, docs/embodied/deskworld.md]
agent: Claude Code (Opus 5.5)
env: none
---
## Goal
Owner asked for one Excel workbook as the central research and development reference (overview, codebase audit, roadmap, papers, novelty and gaps, GitHub baselines, experiments, CoRL 2027 plan), with verified statuses and no invented results.

## Outcome
`research/MemSkills-Research-Tracker.xlsx` with 150 rows over 8 sheets, plus a legend, formula-driven status counts and a recheck log. PULSE (210 passed, 1 skipped) and DeskWorld (89 passed) tests re-run. All repo links resolve at the pinned commits.

## What worked
- Checking every status against code at pinned commits, and every repo link with `git cat-file -e`.
- A second pass found four factual slips (result-file count, exp09 figure, a line range, a year).

## What failed and why
- A web search for a related benchmark turned up ROSWorld (arXiv:2611.27467), which already puts a robot on a live desktop. Our earlier novelty line relied on one curated list that does not include it.
- Firecrawl credits ran out, so seed-paper details (P02–P15, P22–P28) stay Not Verified.

## Lessons
- "Not in list X" is not "not in the field": search the open web for the core idea before writing a novelty claim.
- Re-running tests needs the repo's dev extras (`pip install -e .[dev]` for PULSE, `requirements.txt` for DeskWorld).

## Follow-ups
- Read ROSWorld's full text before any CoRL 2027 positioning.
- Owner to decide where the PULSE-in-the-loop DeskWorld adapter lives (needed for the safety-invariance claim).
