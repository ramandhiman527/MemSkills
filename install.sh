#!/usr/bin/env bash
# MemSkills installer
#
#   ./install.sh --project <path> [--agents LIST]   install into one repo (recommended)
#   ./install.sh --global          [--agents LIST]   install personal skills for all your projects
#   ./install.sh --list                              list skills that would be installed
#
#   LIST = all (default) | comma-separated: claude,codex,gemini,antigravity,cursor,kimi,opencode,hermes,deepseek,prime
#
# Never overwrites an existing file. Safe to re-run after `git pull`.
set -euo pipefail

KIT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ONLY_SKILLS=" add-paper "     # skills that only make sense inside the MemSkills repo
MODE=""; TARGET=""; AGENTS="all"

usage() { sed -n '2,10p' "$0"; exit "${1:-0}"; }

while [ $# -gt 0 ]; do
  case "$1" in
    --project) MODE=project; TARGET="${2:?--project needs a path}"; shift 2 ;;
    --global)  MODE=global; shift ;;
    --agents)  AGENTS="${2:?--agents needs a list}"; shift 2 ;;
    --list)    MODE=list; shift ;;
    -h|--help) usage 0 ;;
    *) echo "unknown option: $1"; usage 1 ;;
  esac
done
[ -n "$MODE" ] || usage 1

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
  for n in $(skills); do
    if [ -e "$1/$n" ] || [ -L "$1/$n" ]; then say skip "$1/$n (exists)"
    else mkdir -p "$1"; cp -R "$KIT/.agents/skills/$n" "$1/$n"; say add "$1/$n"; fi
  done
}
link_each_skill() {  # link_each_skill <skills-src-dir> <dest-dir>
  local n
  for n in $(skills); do link "$1/$n" "$2/$n"; done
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
    for line in ".claude/settings.local.json" "CLAUDE.local.md" ".claude/agent-memory-local/" ".env" ".env.*"; do
      grep -qxF "$line" "$P/.gitignore" || { echo "$line" >> "$P/.gitignore"; say add ".gitignore: $line"; }
    done
  else
    copy_file "$KIT/.gitignore" "$P/.gitignore"
  fi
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
    echo "• Codex: if /skills doesn't list them, also run: mkdir -p ~/.codex && ln -s ~/.agents/skills ~/.codex/skills"
  fi
  if has hermes; then hermes_note "$HOME/.agents/skills"; fi
  echo
  echo "Done. Start a new session in any agent and ask: \"what skills do you have?\""
  ;;
esac
