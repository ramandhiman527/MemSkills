#!/usr/bin/env bash
# Claude Code memory hooks: automate the memory steps in AGENTS.md (other agents do them by hand).
#   memory.sh start       SessionStart: show working memory, due follow-ups, undistilled session logs
#   memory.sh precompact  PreCompact:   tell the compaction summary to keep notes/now.md; log [compact]
#   memory.sh end         SessionEnd:   append an [end] line to today's session log
# Reads the hook JSON on stdin. Never blocks Claude: always exits 0.
# Docs: https://code.claude.com/docs/en/hooks

event="${1:-}"
input="$(cat 2>/dev/null || true)"
cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || exit 0
today="$(date +%Y-%m-%d)"

field() {   # field <name>: a top-level string from the hook JSON, or empty
  if command -v jq >/dev/null 2>&1; then
    printf '%s' "$input" | jq -r ".$1 // empty" 2>/dev/null
  else
    printf '%s' "$input" | python3 -c "import sys, json; print(json.load(sys.stdin).get('$1', ''))" 2>/dev/null
  fi
}

session_log() {   # today's newest session log, or empty
  find notes/sessions -maxdepth 1 -name "$today-*.md" 2>/dev/null | sort | tail -n 1
}

log() {   # log <tag> <text> [create]: append to today's session log; create one only if asked
  [ -d notes ] || return 0
  local f; f="$(session_log)"
  if [ -z "$f" ]; then
    [ "${3:-}" = create ] || return 0
    mkdir -p notes/sessions && f="notes/sessions/$today-session.md"
    printf -- '---\ntype: session\nstarted: %s\ndistilled: no\n---\n' "$today" > "$f"
  fi
  printf -- '- %s [%s] %s\n' "$(date +%H:%M)" "$1" "$2" >> "$f"
}

case "$event" in
  start)
    if [ -f memory/lint.py ] && command -v python3 >/dev/null 2>&1; then
      python3 memory/lint.py --due 2>/dev/null
    fi
    ;;
  precompact)
    if [ -f notes/now.md ]; then
      echo "Keep this working memory from notes/now.md in the summary, word for word:"
      sed -n '1,40p' notes/now.md
    fi
    log compact "$(field trigger) compaction" create
    ;;
  end)
    changed="$(git status --porcelain 2>/dev/null | wc -l | tr -d ' ')"
    # A session that changed files gets a log even if the agent never wrote one.
    if [ "${changed:-0}" -gt 0 ]; then mode=create; else mode=""; fi
    log end "$(field reason) · ${changed:-0} uncommitted files changed" "$mode"
    ;;
esac
exit 0
