#!/bin/bash
# Only export owned HTML/JS needed by the class harness; never export licenses.
set -euo pipefail
cd /data/home/makefun/survival
baseline_dir=$(mktemp -d /tmp/emberwild-v6b-baseline.XXXXXX)
trap 'rm -rf "$baseline_dir"' EXIT
mkdir -p "$baseline_dir/game/src"
git --git-dir=.v6-history.git show 760b0ba:game/index.html > "$baseline_dir/game/index.html"
while IFS= read -r path; do
 git --git-dir=.v6-history.git show "760b0ba:game/$path" > "$baseline_dir/game/$path"
done < <(rg -o 'src/[a-z0-9-]+\.js' "$baseline_dir/game/index.html")
V6B_REVISION=760b0ba V6B_SOURCE_DIR="$baseline_dir" node validation/v6b-night-diagnostics.mjs > validation/v6b-night-baseline.log
node validation/v6b-night-diagnostics.mjs > validation/v6b-night-current.log
V6B_MATCHED=1 node validation/v6b-night-diagnostics.mjs > validation/v6b-night-matched.log
node validation/v6b-night-compare.mjs
