#!/usr/bin/env bash
# Builds every tagged version in a throw-away worktree and measures it. Usage: perf/run-all.sh [runs]
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
RUNS="${1:-7}"
for TAG in ${TAGS:-baseline opt-1-memoization opt-2-virtualization opt-3-lazy-loading opt-3b-lazy-refined}; do
  WT="/tmp/wt-$TAG"
  rm -rf "$WT"; git -C "$ROOT" worktree prune; git -C "$ROOT" worktree add -f --detach "$WT" "$TAG" >/dev/null
  ln -s "$ROOT/node_modules" "$WT/node_modules"
  (cd "$WT" && VITE_MOCK_LATENCY=0 npx vite build >"/tmp/build-$TAG.log" 2>&1)
  node "$ROOT/perf/measure.mjs" --dist "$WT/dist" --label "$TAG" --runs "$RUNS" --out "$ROOT/perf/results" >/dev/null
  # bundle inventory for the report
  (cd "$WT/dist/assets" && ls -l --block-size=1 | awk 'NR>1{print $5, $9}' > "$ROOT/perf/results/$TAG.assets.txt")
  git -C "$ROOT" worktree remove --force "$WT"
done
echo done
