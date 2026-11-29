# Publishing your repos safely

MemSkills itself is public. Use this guide when you add MemSkills to your **product and startup repos** and decide which of them to make public.

## 1. Decide what goes public
| Repo | Public? |
|---|---|
| Tools, SDKs, demos, landing pages, research | Yes |
| Core product with customers, internal infra | Usually private. Publish a `<product>-docs` or `<product>-examples` repo instead. |

Remember: **`memory/` and `notes/` are committed.** In a public repo, every episode and fact is public. Keep customer names, internal URLs and incident details out, or keep that repo private.

Making a private repo public exposes **its entire git history**.

## 2. Pre-publish checklist
```bash
gitleaks git -v .            # scan the full history (older versions: gitleaks detect -v)
git ls-files | grep -Ei '\.env|secret|\.pem|\.key|settings\.local|CLAUDE\.local' && echo "REMOVE THESE"
grep -rniE 'password|api[_-]?key|token' memory notes | head   # eyeball the memory folders
```
- [ ] gitleaks is clean. If it finds a secret: **rotate the key first**, then rewrite history (`git filter-repo`) or publish a fresh repo.
- [ ] `memory/` and `notes/` contain no customer data or internal-only detail
- [ ] LICENSE and README are in place

## 3. Flip visibility
```bash
gh repo edit <owner>/<repo> --visibility public --accept-visibility-change-consequences
```

## 4. After it's public
- **Branch protection on `main`:** require a PR and the `validate` check. Agents open PRs; they never push to `main`.
- Turn on **secret scanning and push protection** (Settings → Code security).
- Add topics: `gh repo edit --add-topic claude-code,codex,gemini-cli,agent-skills,agent-memory,ai-agents`
- Tag releases: `gh release create v0.1.0 --generate-notes`
