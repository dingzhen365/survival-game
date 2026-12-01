#!/bin/bash
set -eu
cd /data/home/makefun/survival
profile_dir=$(mktemp -d /tmp/emberwild-chromium.XXXXXX)
node serve.ts > /tmp/ember-server.log 2>&1 &
server_pid=$!
/usr/bin/chromium --headless --no-sandbox --disable-gpu --disable-dev-shm-usage --hide-scrollbars --no-first-run --no-default-browser-check --disable-background-networking --remote-debugging-port=9222 --window-size=1280,720 --user-data-dir="$profile_dir" about:blank > /tmp/ember-chromium.log 2>&1 &
browser_pid=$!
cleanup(){ kill "$browser_pid" "$server_pid" 2>/dev/null || true; wait "$browser_pid" 2>/dev/null || true; rm -rf "$profile_dir"; }
trap cleanup EXIT
if node validation/browser.mjs > validation/browser-run.log 2>&1; then
 cat validation/browser-run.log
else
 node --input-type=module - <<'JS'
import {readFileSync,writeFileSync} from 'node:fs';
writeFileSync('validation/browser-results.json',JSON.stringify({status:'failed',passed:0,checks:[],error:readFileSync('validation/browser-run.log','utf8'),serverLog:readFileSync('/tmp/ember-server.log','utf8'),browserLog:readFileSync('/tmp/ember-chromium.log','utf8')},null,2)+'\n');
JS
 cat validation/browser-run.log
 exit 1
fi

node validation/v5-awakening-browser.mjs

node validation/v5-ecology-browser.mjs
