#!/usr/bin/env bash
# Lighthouse for every tagged version. Usage: perf/run-lighthouse.sh [runs]
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; RUNS="${1:-3}"
for TAG in ${TAGS:-baseline opt-1-memoization opt-2-virtualization opt-3-lazy-loading opt-3b-lazy-refined}; do
  WT="/tmp/wt-$TAG"; rm -rf "$WT"; git -C "$ROOT" worktree prune; git -C "$ROOT" worktree add -f --detach "$WT" "$TAG" >/dev/null
  ln -s "$ROOT/node_modules" "$WT/node_modules"
  (cd "$WT" && VITE_MOCK_LATENCY=0 npx vite build >/dev/null 2>&1)
  node "$ROOT/perf/lighthouse.mjs" --dist "$WT/dist" --label "$TAG" --runs "$RUNS" --method "${METHOD:-simulate}" --page "${PAGE:-records}" --out "$ROOT/perf/results"
  git -C "$ROOT" worktree remove --force "$WT"
done
