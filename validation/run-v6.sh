#!/bin/bash
# Browser stages run OUTSIDE the restricted Codex sandbox, one isolated process group per stage.
# all deliberately continues after a failed stage; inspect each log and result JSON.
set -uo pipefail
cd /data/home/makefun/survival || exit 2
mode=${1:-diag}
case "$mode" in diag|ecology|awakening|aggressive|cautious|all) ;; *) echo 'Usage: bash validation/run-v6.sh [diag|ecology|awakening|aggressive|cautious|all]' >&2; exit 2;; esac
if [ "$mode" = all ]; then
 status=0
 for phase in diag ecology awakening aggressive cautious; do
  bash "$0" "$phase"
  result=$?
  echo "V6_STAGE $phase exit=$result"
  if [ "$result" -ne 0 ]; then status=1; fi
 done
 exit "$status"
fi
profile_dir=$(mktemp -d /tmp/emberwild-v6.XXXXXX)
node serve.ts > /tmp/ember-v6-server.log 2>&1 &
server_pid=$!
/usr/bin/chromium --headless --no-sandbox --disable-gpu --disable-dev-shm-usage --hide-scrollbars --no-first-run --no-default-browser-check --disable-background-networking --remote-debugging-port=9222 --window-size=1280,720 --user-data-dir="$profile_dir" about:blank > /tmp/ember-v6-chromium.log 2>&1 &
browser_pid=$!
cleanup(){
 kill "$browser_pid" "$server_pid" 2>/dev/null || true
 wait "$browser_pid" 2>/dev/null || true
 wait "$server_pid" 2>/dev/null || true
 # A Chromium helper can briefly outlive its parent; cleanup failures must not replace test status.
 rm -rf "$profile_dir" 2>/dev/null || true
}
trap cleanup EXIT
status=0
run(){
 "$@"
 result=$?
 if [ "$result" -ne 0 ]; then status=1; fi
 return "$result"
}
case "$mode" in
 diag)
  run node validation/diag-v5-pause.mjs 2>&1 | tee validation/diag-v6-pause.log
  result=${PIPESTATUS[0]}; if [ "$result" -ne 0 ]; then status=1; fi
  run node validation/v6-browser.mjs 2>&1 | tee validation/v6-browser.log
  result=${PIPESTATUS[0]}; if [ "$result" -ne 0 ]; then status=1; fi
  ;;
 ecology)
  run node validation/v5-ecology-browser.mjs 2>&1 | tee validation/v6-ecology.log
  result=${PIPESTATUS[0]}; if [ "$result" -ne 0 ]; then status=1; fi
  ;;
 awakening)
  run node validation/v5-awakening-browser.mjs 2>&1 | tee validation/v6-awakening.log
  result=${PIPESTATUS[0]}; if [ "$result" -ne 0 ]; then status=1; fi
  ;;
 aggressive|cautious)
  PLAYTEST_VERSION=v6 PLAYTEST_MODE="$mode" run node validation/playtest-v4.mjs 2>&1 | tee "validation/playtest-v6-$mode.log"
  result=${PIPESTATUS[0]}; if [ "$result" -ne 0 ]; then status=1; fi
  ;;
esac
echo "V6_STAGE_RESULT $mode exit=$status"
exit "$status"
