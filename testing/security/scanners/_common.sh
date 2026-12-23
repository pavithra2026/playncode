#!/usr/bin/env bash
# Shared helpers for the scanner scripts. Source it; do not run it.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
SEC="$ROOT/testing/security"
CONF="$SEC/configurations"
RAW="$SEC/reports/raw"
mkdir -p "$RAW"

# find_tool NAME -> prints the path of NAME (PATH, then Windows winget/pip user locations) or nothing
find_tool() {
  local name="$1" p
  if p="$(command -v "$name" 2>/dev/null)"; then echo "$p"; return 0; fi
  for p in \
    "${LOCALAPPDATA:-/nonexistent}/Microsoft/WinGet/Links/$name.exe" \
    "${LOCALAPPDATA:-/nonexistent}"/Microsoft/WinGet/Packages/*/"$name.exe" \
    "${APPDATA:-/nonexistent}"/Python/Python3*/Scripts/"$name.exe" \
    "$HOME/.local/bin/$name"; do
    [ -x "$p" ] && { echo "$p"; return 0; }
  done
  return 1
}

log() { printf '[security] %s\n' "$*"; }
