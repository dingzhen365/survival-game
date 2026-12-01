#!/bin/bash
# Run outside the Codex sandbox. All processes belong to this runner only.
set -euo pipefail
cd /data/home/makefun/survival
mode=${1:-diag}
case "$mode" in diag|ecology|awakening|aggressive|cautious|all) ;; *) echo 'Usage: bash validation/run-v5.sh [diag|ecology|awakening|aggressive|cautious|all]' >&2; exit 2;; esac
if [ "$mode" = all ]; then
 for phase in diag ecology awakening aggressive cautious; do bash "$0" "$phase"; done
 exit
fi
profile_dir=$(mktemp -d /tmp/emberwild-v5.XXXXXX)
node serve.ts > /tmp/ember-v5-server.log 2>&1 &
server_pid=$!
/usr/bin/chromium --headless --no-sandbox --disable-gpu --disable-dev-shm-usage --hide-scrollbars --no-first-run --no-default-browser-check --disable-background-networking --remote-debugging-port=9222 --window-size=1280,720 --user-data-dir="$profile_dir" about:blank > /tmp/ember-v5-chromium.log 2>&1 &
browser_pid=$!
cleanup(){ kill "$browser_pid" "$server_pid" 2>/dev/null || true; wait "$browser_pid" 2>/dev/null || true; wait "$server_pid" 2>/dev/null || true; rm -rf "$profile_dir"; }
trap cleanup EXIT
run_mode(){
 case "$1" in
 diag) node validation/diag-v5-pause.mjs 2>&1 | tee validation/diag-v5-pause.log ;;
 ecology) node validation/v5-ecology-browser.mjs 2>&1 | tee validation/v5-ecology.log ;;
 awakening) node validation/v5-awakening-browser.mjs 2>&1 | tee validation/v5-awakening.log ;;
 aggressive|cautious) PLAYTEST_MODE="$1" node validation/playtest-v4.mjs 2>&1 | tee "validation/playtest-v5-$1.log" ;;
 esac
}
run_mode "$mode"
