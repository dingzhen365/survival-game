#!/bin/bash
cd /data/home/makefun/survival
pkill -f 'remote-debugging-port' 2>/dev/null || true
pkill -f 'node serve.ts' 2>/dev/null || true
sleep 1
mkdir -p validation/playtest-shots
profile_dir=$(mktemp -d /tmp/emberwild-playtest.XXXXXX)
node serve.ts > /tmp/ember-server.log 2>&1 &
server_pid=$!
/usr/bin/chromium --headless --no-sandbox --disable-gpu --disable-dev-shm-usage --hide-scrollbars --no-first-run --no-default-browser-check --disable-background-networking --remote-debugging-port=9222 --window-size=1280,720 --user-data-dir="$profile_dir" about:blank > /tmp/ember-chromium.log 2>&1 &
browser_pid=$!
cleanup(){ kill "$browser_pid" "$server_pid" 2>/dev/null || true; wait "$browser_pid" 2>/dev/null || true; rm -rf "$profile_dir"; }
trap cleanup EXIT
node validation/playtest-v4.mjs 2>&1 | tee validation/playtest-v4.log
runner_status=${PIPESTATUS[0]}
echo "RUNNER_EXIT:$runner_status"
exit "$runner_status"
