Default `/loop` prompt for this project. It runs when you type a bare `/loop`.

Each iteration, do the first item that applies, then stop:

1. Unfinished work from this conversation → continue it.
2. This branch has a PR → run `/babysit-pr`.
3. `notes/followups.md` has an item marked `[loop-ok]` → do the smallest one, with tests.
4. Nothing pending → reply in one line: `idle: nothing to do`.

Never push to `main`, never merge, never delete branches. Keep each iteration's output under 5 lines.
