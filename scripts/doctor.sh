#!/usr/bin/env bash
# MemSkills doctor: checks the prerequisites from PREREQUISITES.md on this machine.
# Usage: ./scripts/doctor.sh      (read-only; installs nothing)

ok=0; miss=0
check() {  # check <label> <command> [required|optional]
  if command -v "$2" >/dev/null 2>&1; then
    printf '  ✓ %-22s %s\n' "$1" "$("$2" --version 2>/dev/null | head -1)"; ok=$((ok+1))
  else
    printf '  %s %-22s not found (%s)\n' "$([ "${3:-required}" = required ] && echo ✗ || echo ·)" "$1" "${3:-required}"
    [ "${3:-required}" = required ] && miss=$((miss+1))
  fi
}

echo "Core tools"
check "git"                git
check "GitHub CLI"         gh
check "Python 3.10+"       python3
check "Node.js 18+"        node
check "jq"                 jq optional
check "ripgrep"            rg optional
check "gitleaks"           gitleaks optional
check "shellcheck"         shellcheck optional

echo "Formatters (used by the edit hook)"
check "prettier (npx)"     npx optional
check "ruff"               ruff optional

echo "Coding agents (install the ones you use)"
check "Claude Code"        claude optional
check "Codex CLI"          codex optional
check "Gemini CLI"         gemini optional
check "Kimi Code CLI"      kimi optional
check "OpenCode"           opencode optional
check "Hermes Agent"       hermes optional
check "DeepSeek Harness"   dsh optional
check "Prime Agent"        prime-agent optional
check "Cursor CLI"         cursor-agent optional

echo
if command -v gh >/dev/null 2>&1; then
  gh auth status >/dev/null 2>&1 && echo "  ✓ gh is logged in" || echo "  ✗ gh is not logged in: run 'gh auth login'"
fi
if command -v python3 >/dev/null 2>&1; then
  python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3,10) else 1)' || echo "  ✗ Python is older than 3.10"
fi
echo
[ "$miss" -eq 0 ] && echo "All required tools present." || { echo "$miss required tool(s) missing: see PREREQUISITES.md"; exit 1; }
