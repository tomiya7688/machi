#!/usr/bin/env bash
# Shared CI checks. Run by hand in the work environment before each commit,
# and by .github/workflows/ci.yml on GitHub. Keep both runners on this script.
set -uo pipefail
cd "$(dirname "$0")/.."
fail=0

echo "== syntax: every tracked .js file"
while IFS= read -r f; do
  if ! node --check "$f"; then echo "NG syntax: $f"; fail=1; fi
done < <(git ls-files '*.js')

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

if [ "$fail" -ne 0 ]; then echo "CI: FAILED"; exit 1; fi
echo "CI: passed"
