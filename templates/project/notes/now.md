---
type: working
status: idle        # idle | active | blocked | done
updated: <YYYY-MM-DD HH:MM>
target: none        # none | sim | <robot or environment name>
---
<!-- Working memory: the current task's state, small enough to re-read after every step.
     Overwrite it as things change; history goes in notes/sessions/ and memory/episodes/. -->

## Goal
<one sentence: what "done" means for this task>

## Plan
<notes/plan-<slug>.md · step <n> of <m>, or the 3-5 steps inline>

## Current step
<what you're doing right now, and the next command to run>

## Verified so far
<only things you ran and saw: "pnpm test: 41 passed", "sim: /scan at 9.8 Hz">

## Open questions / blockers
<what you're waiting on, and from whom>
