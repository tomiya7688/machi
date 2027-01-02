#!/usr/bin/env bash
# Run on every prompt (.claude/settings.json). Fetches, fast-forwards a clean branch, and prints only when something needs
# attention, so a quiet run costs no context. Never merges, resets or pushes.
cd "$(dirname "$0")/.." || exit 0
timeout 20 git fetch -q --prune origin 2>/dev/null || { echo "sync: fetch failed; remote state unknown"; exit 0; }
branch=$(git rev-parse --abbrev-ref HEAD)
dirty=$(git status --porcelain | head -1)
for ref in "origin/$branch" origin/main; do
  git rev-parse -q --verify "$ref" >/dev/null || continue
  n=$(git rev-list --count "HEAD..$ref")
  [ "$n" -eq 0 ] && continue
  if [ -z "$dirty" ] && git merge -q --ff-only "$ref" 2>/dev/null; then echo "sync: updated $branch by $n commit(s) from $ref"
  elif ! git diff --quiet "HEAD...$ref"; then echo "sync: $ref has $n commit(s) not in $branch; bring them in before working"; fi
done
n=$(git rev-list --count "origin/$branch..HEAD" 2>/dev/null || echo 0)
[ "$n" -gt 0 ] && echo "sync: $n local commit(s) not pushed"
exit 0
