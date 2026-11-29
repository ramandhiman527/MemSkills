#!/usr/bin/env bash
# agentic-build-kit installer
#
#   ./install.sh --global            skills + agents into ~/.claude (all your projects)
#   ./install.sh --project <path>    full kit into one repo (skills, agents, settings, hooks,
#                                    loop.md, AGENTS.md, CLAUDE.md, notes/)
#
# Never overwrites a file that already exists. Re-run it safely after pulling updates.
set -euo pipefail

KIT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

copy_tree() {  # copy_tree <src> <dst>: copies files, skips existing ones
  local src="$1" dst="$2"
  (cd "$src" && find . -type f) | while read -r rel; do
    rel="${rel#./}"
    if [ -e "$dst/$rel" ]; then
      echo "  skip   $dst/$rel (exists)"
    else
      mkdir -p "$(dirname "$dst/$rel")"
      cp "$src/$rel" "$dst/$rel"
      echo "  add    $dst/$rel"
    fi
  done
}

copy_file() {  # copy_file <src> <dst>
  if [ -e "$2" ]; then echo "  skip   $2 (exists)"; else mkdir -p "$(dirname "$2")"; cp "$1" "$2"; echo "  add    $2"; fi
}

case "${1:-}" in
  --global)
    DEST="$HOME/.claude"
    echo "Installing skills and agents into $DEST"
    copy_tree "$KIT/.claude/skills" "$DEST/skills"
    copy_tree "$KIT/.claude/agents" "$DEST/agents"
    echo
    echo "Done. Start a new 'claude' session and type / to see the skills."
    echo "Settings are not changed globally. To use the model team everywhere, run inside claude:"
    echo "  /model opus   /effort high   /advisor fable"
    ;;
  --project)
    DEST="${2:?usage: ./install.sh --project <path-to-repo>}"
    DEST="$(cd "$DEST" && pwd)"
    echo "Installing the kit into $DEST"
    copy_tree "$KIT/.claude" "$DEST/.claude"
    copy_tree "$KIT/notes" "$DEST/notes"
    copy_file "$KIT/AGENTS.md" "$DEST/AGENTS.md"
    copy_file "$KIT/CLAUDE.md" "$DEST/CLAUDE.md"
    chmod +x "$DEST/.claude/hooks/"*.sh 2>/dev/null || true
    if [ -f "$DEST/.gitignore" ]; then
      for line in ".claude/settings.local.json" "CLAUDE.local.md" ".claude/agent-memory-local/" ".env" ".env.*"; do
        grep -qxF "$line" "$DEST/.gitignore" || { echo "$line" >> "$DEST/.gitignore"; echo "  .gitignore += $line"; }
      done
    else
      copy_file "$KIT/.gitignore" "$DEST/.gitignore"
    fi
    echo
    echo "Done. Next: fill in the <placeholders> in $DEST/AGENTS.md, then run 'claude' in $DEST."
    ;;
  *)
    sed -n '2,8p' "$0"; exit 1 ;;
esac
