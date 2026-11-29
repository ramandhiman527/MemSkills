#!/usr/bin/env bash
# MemSkills installer
#
#   ./install.sh --project <path> [--agents LIST] [--pack PACKS]   install into one repo (recommended)
#   ./install.sh --global          [--agents LIST]   install personal skills for all your projects
#   ./install.sh --list                              list skills that would be installed
#
#   LIST  = all (default) | comma-separated: claude,codex,gemini,antigravity,cursor,kimi,opencode,hermes,deepseek,prime
#   PACKS = comma-separated domain packs from templates/packs/ (e.g. robotics)
#
# Never overwrites an existing file. Safe to re-run after `git pull`.
set -euo pipefail

KIT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ONLY_SKILLS=" add-paper "     # skills that only make sense inside the MemSkills repo
MODE=""; TARGET=""; AGENTS="all"; PACKS=""

usage() { sed -n '2,11p' "$0"; exit "${1:-0}"; }

while [ $# -gt 0 ]; do
  case "$1" in
    --project) MODE=project; TARGET="${2:?--project needs a path}"; shift 2 ;;
    --global)  MODE=global; shift ;;
    --agents)  AGENTS="${2:?--agents needs a list}"; shift 2 ;;
    --pack)    PACKS="${2:?--pack needs a name}"; shift 2 ;;
    --list)    MODE=list; shift ;;
    -h|--help) usage 0 ;;
    *) echo "unknown option: $1"; usage 1 ;;
  esac
done
[ -n "$MODE" ] || usage 1

packs() { local d; for d in "$KIT"/templates/packs/*/; do [ -d "$d" ] && basename "$d"; done; }
if [ -n "$PACKS" ]; then
  [ "$MODE" = project ] || { echo "--pack only works with --project"; exit 1; }
  for pack in ${PACKS//,/ }; do
    [[ "$pack" =~ ^[a-z0-9-]+$ ]] && [ -d "$KIT/templates/packs/$pack" ] || { echo "no such pack: $pack (available: $(packs | tr '\n' ' '))"; exit 1; }
  done
fi

has() { [[ ",$AGENTS," == *",all,"* || ",$AGENTS," == *",$1,"* ]]; }
say() { printf '  %-6s %s\n' "$1" "$2"; }

copy_file() {   # copy_file <src> <dst>
  if [ -e "$2" ] || [ -L "$2" ]; then say skip "$2 (exists)"
  else mkdir -p "$(dirname "$2")"; cp "$1" "$2"; say add "$2"; fi
}
copy_tree() {   # copy_tree <srcdir> <dstdir>: file by file, never overwrites
  local src="$1" dst="$2" rel
  [ -d "$src" ] || return 0
  while IFS= read -r rel; do copy_file "$src/$rel" "$dst/$rel"; done < <(cd "$src" && find . -type f | sed 's|^\./||' | sort)
}
copy_dir() {    # copy_dir <srcdir> <dst>: the whole folder, skipped if dst exists
  if [ -e "$2" ] || [ -L "$2" ]; then say skip "$2 (exists)"
  else mkdir -p "$(dirname "$2")"; cp -R "$1" "$2"; say add "$2"; fi
}
link() {        # link <target> <linkpath>
  if [ -e "$2" ] || [ -L "$2" ]; then say skip "$2 (exists)"
  else mkdir -p "$(dirname "$2")"; ln -s "$1" "$2"; say link "$2 -> $1"; fi
}
skills() {      # names of installable skills
  local d n
  for d in "$KIT"/.agents/skills/*/; do
    n="$(basename "$d")"
    [[ "$REPO_ONLY_SKILLS" == *" $n "* ]] || echo "$n"
  done
}
install_skills() {  # install_skills <dest-dir>
  local n
  for n in $(skills); do copy_dir "$KIT/.agents/skills/$n" "$1/$n"; done
}
link_each_skill() {  # link_each_skill <skills-src-dir> <dest-dir>
  local n
  for n in $(skills); do link "$1/$n" "$2/$n"; done
}
install_pack() {  # install_pack <pack> <project>: skills, knowledge, INDEX lines, AGENTS.md section, .gitignore
  local src="$KIT/templates/packs/$1" p="$2" d n f line new="" idx="$2/memory/INDEX.md"
  echo "• pack: $1"
  for d in "$src"/.agents/skills/*/; do
    [ -d "$d" ] || continue
    n="$(basename "$d")"
    copy_dir "${d%/}" "$p/.agents/skills/$n"
    # Claude Code reads a real .claude/skills folder (not our symlink) only through per-skill links
    if [ -d "$p/.claude/skills" ] && [ ! -L "$p/.claude/skills" ]; then link "../../.agents/skills/$n" "$p/.claude/skills/$n"; fi
  done
  copy_tree "$src/memory" "$p/memory"

  if [ -f "$idx" ]; then   # recall only finds knowledge that INDEX.md lists
    for f in "$src"/memory/knowledge/*.md; do
      [ -f "$f" ] || continue
      n="$(basename "$f")"
      grep -qF "](knowledge/$n)" "$idx" && continue
      line="- [knowledge/$n](knowledge/$n): $(sed -n 's/^summary: *//p' "$p/memory/knowledge/$n" | head -n 1) (template: fill in, then set verified)"
      new="$new$line"$'\n'; say add "memory/INDEX.md: knowledge/$n"
    done
    if [ -n "$new" ]; then
      NEW="$new" awk '{ print } /^## Knowledge/ && !done { printf "%s", ENVIRON["NEW"]; done = 1 }
                      END { if (!done) printf "%s", ENVIRON["NEW"] }' "$idx" > "$idx.tmp" && mv "$idx.tmp" "$idx"
      n="$(find "$p/memory/knowledge" -name '*.md' ! -name README.md | wc -l | tr -d ' ')"
      sed -E "s/^[0-9]+ knowledge files?/$n knowledge files/" "$idx" > "$idx.tmp" && mv "$idx.tmp" "$idx"
    fi
  fi

  if [ -f "$src/AGENTS.snippet.md" ] && [ -f "$p/AGENTS.md" ]; then
    line="$(head -n 1 "$src/AGENTS.snippet.md")"
    if grep -qxF "$line" "$p/AGENTS.md"; then say skip "AGENTS.md: $line (exists)"
    else { echo; cat "$src/AGENTS.snippet.md"; } >> "$p/AGENTS.md"; say add "AGENTS.md: $line"; fi
  fi
  if [ -f "$src/gitignore" ]; then
    while IFS= read -r line; do
      [ -n "$line" ] || continue
      grep -qxF "$line" "$p/.gitignore" 2>/dev/null || { echo "$line" >> "$p/.gitignore"; say add ".gitignore: $line"; }
    done < "$src/gitignore"
  fi
}
hermes_note() {
  cat <<EOF

  Hermes Agent: add the shared skills folder to ~/.hermes/config.yaml:
    skills:
      external_dirs:
        - $1
EOF
}

case "$MODE" in
list)
  skills ;;

project)
  [ -d "$TARGET" ] || { echo "no such directory: $TARGET"; exit 1; }
  P="$(cd "$TARGET" && pwd)"
  echo "MemSkills → $P  (agents: $AGENTS)"
  echo "• core: skills, rules, memory"
  install_skills "$P/.agents/skills"
  copy_file "$KIT/templates/project/AGENTS.md" "$P/AGENTS.md"
  copy_tree "$KIT/templates/project/memory" "$P/memory"
  copy_tree "$KIT/templates/project/notes"  "$P/notes"

  if has claude; then
    echo "• Claude Code"
    copy_file "$KIT/templates/project/CLAUDE.md" "$P/CLAUDE.md"
    copy_tree "$KIT/.claude/agents" "$P/.claude/agents"
    copy_tree "$KIT/.claude/hooks"  "$P/.claude/hooks"
    copy_file "$KIT/.claude/settings.json" "$P/.claude/settings.json"
    copy_file "$KIT/.claude/loop.md" "$P/.claude/loop.md"
    chmod +x "$P/.claude/hooks/"*.sh 2>/dev/null || true
    if [ -d "$P/.claude/skills" ] && [ ! -L "$P/.claude/skills" ]; then
      link_each_skill "../../.agents/skills" "$P/.claude/skills"   # keep the user's existing skills dir
    else
      link "../.agents/skills" "$P/.claude/skills"
    fi
  fi
  if has gemini; then
    echo "• Gemini CLI"
    copy_file "$KIT/templates/project/.gemini/settings.json" "$P/.gemini/settings.json"
    grep -q 'AGENTS.md' "$P/.gemini/settings.json" 2>/dev/null \
      || echo '  NOTE   add "context": {"fileName": ["AGENTS.md","GEMINI.md"]} to .gemini/settings.json'
  fi
  if has antigravity; then
    echo "• Antigravity"
    copy_file "$KIT/templates/project/.agents/rules/memskills.md" "$P/.agents/rules/memskills.md"
  fi
  if has codex || has cursor || has kimi || has opencode; then
    echo "• Codex / Cursor / Kimi Code / OpenCode: read AGENTS.md + .agents/skills natively, no extra files"
  fi
  if has deepseek || has prime; then
    echo "• DeepSeek Harness / Prime Agent: read AGENTS.md (+ CLAUDE.md). Skills path not yet verified, see docs/agents/README.md"
  fi
  if has hermes; then hermes_note "$P/.agents/skills"; fi

  if [ -f "$P/.gitignore" ]; then
    for line in ".claude/settings.local.json" "CLAUDE.local.md" ".claude/agent-memory-local/" ".env" ".env.*" \
                "notes/sessions/*" "!notes/sessions/README.md" "memory/.cache/"; do
      grep -qxF "$line" "$P/.gitignore" || { echo "$line" >> "$P/.gitignore"; say add ".gitignore: $line"; }
    done
  else
    copy_file "$KIT/.gitignore" "$P/.gitignore"
  fi
  for pack in ${PACKS//,/ }; do install_pack "$pack" "$P"; done
  echo
  echo "Done. Next: fill the <placeholders> in $P/AGENTS.md, then start your agent in $P and run the 'recall' skill."
  ;;

global)
  echo "MemSkills → your home directory  (agents: $AGENTS)"
  echo "• shared skills: ~/.agents/skills (Codex, Gemini CLI, Kimi Code, OpenCode)"
  install_skills "$HOME/.agents/skills"
  if has claude; then
    echo "• Claude Code"
    link_each_skill "$HOME/.agents/skills" "$HOME/.claude/skills"
    copy_tree "$KIT/.claude/agents" "$HOME/.claude/agents"
    echo "  TIP    inside claude: /model opus · /effort high · /advisor fable (needs Fable access)"
  fi
  if has antigravity; then
    echo "• Antigravity"
    link_each_skill "$HOME/.agents/skills" "$HOME/.gemini/config/skills"
  fi
  if has cursor; then
    echo "• Cursor: picks up ~/.claude/skills automatically (may list a skill twice)"
  fi
  if has codex; then
    echo "• Codex: reads ~/.agents/skills (USER scope), nothing else to do"
  fi
  if has hermes; then hermes_note "$HOME/.agents/skills"; fi
  echo
  echo "Done. Start a new session in any agent and ask: \"what skills do you have?\""
  ;;
esac
