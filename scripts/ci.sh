#!/usr/bin/env bash
# Shared CI checks. Run by hand in the work environment before each commit,
# and by .github/workflows/ci.yml on GitHub. Keep both runners on this script.
set -uo pipefail
cd "$(dirname "$0")/.."
fail=0

echo "== syntax: every tracked .js file"
if ! git ls-files -z '*.js' | xargs -0 -n 1 -P 8 sh -c 'node --check "$1" || { echo "NG syntax: $1" >&2; exit 1; }' _; then
  fail=1
fi

echo "== forbidden paths must not be tracked"
if git ls-files | grep -E '^(reference|scratchpad)/|^\.playwright-mcp/'; then
  echo "NG: private or scratch files are tracked"; fail=1
fi

echo "== index.html: local script and stylesheet references exist"
while IFS= read -r ref; do
  [ -z "$ref" ] && continue
  case "$ref" in http*|//*|data:*) continue;; esac
  if [ ! -f "$ref" ]; then echo "NG missing reference: $ref"; fail=1; fi
done < <(grep -oE '(src|href)="[^"]+"' index.html | sed -E 's/^(src|href)="//; s/"$//; s/[?#].*$//')

echo "== playtest audit (headless browser)"
# Outside GitHub Actions a passing run prints only the result lines; a failing run prints everything.
if out=$(node scripts/audit.mjs 2>&1); then
  if [ -n "${CI:-}" ]; then echo "$out"; else echo "$out" | grep -E '^(world built|AUDIT)'; fi
else
  echo "$out"; fail=1
fi

if [ "$fail" -ne 0 ]; then echo "CI: FAILED"; exit 1; fi
echo "CI: passed"
