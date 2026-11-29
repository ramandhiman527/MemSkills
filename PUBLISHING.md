# Make it public on GitHub

How to publish this kit, and your product and startup repos, without leaking anything.

## 1. Decide what goes public
| Repo | Public? |
|---|---|
| This kit (skills, agents, docs) | Yes. It's your public "how I build" portfolio. |
| Open-source tools, SDKs, demos, landing pages | Yes |
| Core product with paying customers, internal infra | Usually private. Publish a public `<product>-docs` or `<product>-examples` repo instead. |

Making a private repo public exposes **its entire git history**, including secrets that were committed and deleted later.

## 2. Pre-publish checklist (run in each repo)
```bash
# scan the whole history for secrets
brew install gitleaks        # or download a release binary
gitleaks git -v .            # older gitleaks versions: gitleaks detect -v

# make sure ignored files are really ignored
git ls-files | grep -Ei '\.env|secret|\.pem|\.key|settings\.local|CLAUDE\.local' && echo "REMOVE THESE"
```
- [ ] gitleaks finds nothing. If it finds a secret: **rotate the key first**, then rewrite history (`git filter-repo`) or publish a fresh repo without the history.
- [ ] `notes/` and `docs/` contain no customer data, internal URLs or private Slack quotes
- [ ] `AGENTS.md` placeholders are filled in, or clearly marked as a template
- [ ] `LICENSE` has your name (MIT is included; pick another at choosealicense.com if you prefer)
- [ ] README explains what it is in its first 3 lines

## 3. Publish

**New repo from this folder:**
```bash
cd ~/agentic-build-kit
git init -b main && git add . && git commit -m "Initial commit: agentic build kit"
gh repo create agentic-build-kit --public --source=. --push \
  --description "Claude Code skills, subagents and loops for building products with AI"
gh repo edit --add-topic claude-code,ai-agents,agent-skills,mcp,developer-tools
```

**Flip an existing private repo:**
```bash
gh repo edit <owner>/<repo> --visibility public --accept-visibility-change-consequences
```

## 4. After it's public
- **Protect main:** Settings → Branches → require a PR and passing checks. Agents should open PRs, never push to `main`.
- **Turn on** secret scanning and push protection (Settings → Code security).
- Add `SECURITY.md` with a contact for vulnerability reports.
- Pin the repo on your GitHub profile. Add a profile README (a repo named after your username) linking your products and this kit.
- For each startup repo: a demo GIF or screenshot in the README, a live link, and a "Built with" section that links this kit.

## 5. Keep it maintained
- Tag releases (`gh release create v0.1.0 --generate-notes`) so people can pin a version.
- When you write a new skill in a product repo and it's generic, copy it back here.
- A cloud scheduled task can keep it fresh: `/schedule every Sunday 10:07am, check the Claude Code changelog for changes to skills, subagents or hooks and open a PR updating docs/ if anything here is out of date`.
