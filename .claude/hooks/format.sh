#!/usr/bin/env bash
# PostToolUse hook: format the file Claude just edited, so CI never fails on formatting.
# Reads the hook JSON on stdin. Never blocks Claude: always exits 0.

input="$(cat)"
if command -v jq >/dev/null 2>&1; then
  f="$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty' 2>/dev/null)"
else
  f="$(printf '%s' "$input" | python3 -c 'import sys,json; print(json.load(sys.stdin).get("tool_input",{}).get("file_path",""))' 2>/dev/null)"
fi

if [ -z "$f" ] || [ ! -f "$f" ]; then
  exit 0
fi

case "$f" in
  *.ts|*.tsx|*.js|*.jsx|*.mjs|*.cjs|*.json|*.css|*.scss|*.html|*.md|*.yml|*.yaml)
    command -v npx >/dev/null 2>&1 && npx --no-install prettier --write "$f" >/dev/null 2>&1 ;;
  *.py)
    command -v ruff >/dev/null 2>&1 && ruff format "$f" >/dev/null 2>&1 ;;
  *.go)
    command -v gofmt >/dev/null 2>&1 && gofmt -w "$f" >/dev/null 2>&1 ;;
  *.rs)
    command -v rustfmt >/dev/null 2>&1 && rustfmt "$f" >/dev/null 2>&1 ;;
esac

exit 0
