---
name: add-paper
description: Add a research paper to the MemSkills research track. Verifies the link and metadata, assigns an ID, tags the track (MEM, ORC, SELF, EVAL), writes a structured reading note, and updates papers.md and reading-log.md. Use when the user shares a paper link, arXiv ID or PDF for the research project, or says "add this paper".
argument-hint: "[arXiv ID, URL, or attached PDF]"
---

# Add paper: $ARGUMENTS

1. **Verify.** Fetch the paper's abstract page. Record the exact title, authors, year and canonical link. If it can't be fetched, stop and ask for the PDF. Never guess metadata.
2. **De-duplicate.** Search `research/papers.md` for the title or ID. If it's already there, update its status instead of adding it again.
3. **Classify.** Pick a track: `MEM` memory · `ORC` orchestration · `SELF` self-improving · `EVAL` evaluation. Write **one line** on why it matters for MemSkills specifically.
4. **Register.** Append a row to the table in `research/papers.md` with the next `P##` ID and status `queued`.
5. **Note it** (if the user wants it read now, or a PDF was attached): copy `research/notes/_template.md` to `research/notes/P##-<slug>.md` and fill it in from the paper itself. Key ideas go in your own words, with quotes under 15 words. Set the status to `noted`.
6. **Connect.** Does it support, challenge or add to an entry in `research/hypotheses.md` or the open questions in `docs/memory-architecture.md`? Propose the edit; don't apply it silently.
7. **Log.** Add a line to the top of `research/reading-log.md`.
8. **Report** in 5 lines or fewer: ID, title, track, why it matters, and the proposed change if there is one.
