---
type: knowledge
topic: corrections
summary: What models tend to get wrong about this project's stack, and the right answer. Read before using an unfamiliar API
verified: <YYYY-MM-DD>
sources: [<docs URLs, PRs where the mistake happened>]
---

Parametric memory (the model's training) is the one layer we can't edit, so we correct it here. `recall` reads this file at the start of every task; keep it under 80 lines.

Format: what the model tends to assume, then what's true here, with a source.
- <Models assume `<lib>` v4's `connect(url)`; we're on v5, where it's `createClient({ url })`. [src: <docs URL> · YYYY-MM-DD]>
- <Models write `npm test`; this repo uses `pnpm test` and `npm` breaks the lockfile. [src: package.json · YYYY-MM-DD]>

Add a line whenever a model (any agent) confidently uses an outdated API, a wrong version or a wrong command, and you had to correct it.
