# Follow-ups (prospective memory)

Things to do later, each with a trigger, so they come back by themselves. `python3 memory/lint.py --due` lists the items that are due, and `recall` shows them at the start of a session.

```
- [ ] <task> | when: YYYY-MM-DD | owner: <person or skill> | why: <reason>
- [ ] <task> | changed: <glob> | added: YYYY-MM-DD | owner: <…> | why: <…>
```
- `when:` is due on that date. `changed:` is due once a matching file changes in git after `added:` (`*` also matches `/`).
- Add `[loop-ok]` to items that are small, safe and test-covered enough for `/loop` to pick up on its own.
- Done: tick it `- [x]`. `consolidate` removes ticked items and asks about anything more than 14 days overdue.

- [ ] <example> Rename `getUsr` → `getUser` in src/api (3 call sites) [loop-ok]
- [ ] <example> Re-verify memory/knowledge/ older than 60 days | when: <YYYY-MM-DD> | owner: consolidate | why: facts go stale
- [ ] <example> Re-check the auth facts | changed: src/auth/** | added: <YYYY-MM-DD> | owner: recall | why: auth.md describes this code
