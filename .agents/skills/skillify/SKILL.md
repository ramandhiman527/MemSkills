---
name: skillify
description: Turn a workflow you've done more than once into a reusable skill or subagent, committed to the repo. Use when the user says "make this a skill", "I keep doing this", "automate this workflow", or when the same multi-step procedure has happened twice in one session.
argument-hint: "[the workflow to capture]"
---

# Skillify: $ARGUMENTS

1. **Extract the procedure** from this session (or from the user's description): trigger, inputs, steps, checks, output.
2. **Pick the right shape:**
   - Steps run in the current conversation → **skill**: `.agents/skills/<verb-noun>/SKILL.md`. This is the shared path most agents read; Claude Code reaches it through the `.claude/skills` symlink.
   - Self-contained work that would flood the context → **subagent**: `.claude/agents/<role>.md` (Claude Code; other agents can reuse the body as a role prompt)
   - Should run on its own on a timer → a skill, then schedule it with `/loop` (in-session) or `/schedule` (cloud)
3. **Name it** in kebab-case, verb-noun, short enough to type: `deploy-preview`, `seed-db`, `triage-issues`. Check it doesn't clash with an existing skill or a built-in command.
4. **Write the frontmatter:**
   - `description`: the use case first, then the trigger phrases. This is how the model decides to load it.
   - `argument-hint` if it takes input.
   - `disable-model-invocation: true` if it has side effects you only want to trigger by hand (deploys, emails, deletes). Leave it off if it should run inside `/loop`.
   - `allowed-tools` only for read-only commands the skill always needs.
   - `effort` / `model` only when it differs from the session default.
5. **Write the body:** numbered steps, explicit checks, a stop condition, and a short report format. Use `` !`cmd` `` to inject live context (git status, PR state). Keep it under ~100 lines; put long reference material in a sibling file and link to it.
6. **Test it**: run `/<name>` once, fix what was unclear, and add a row for it to the README skill table.
