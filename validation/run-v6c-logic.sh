#!/bin/bash
# Sandbox-safe checks only. Browser stages belong to the external rerun.
set -euo pipefail
cd /data/home/makefun/survival
count=0
while IFS= read -r file; do
 node --check "$file"
 count=$((count+1))
done < <(rg --files game -g '*.js')
echo "GAME_JS_CHECK $count passed"
count=0
while IFS= read -r file; do
 node --check "$file"
 count=$((count+1))
done < <(rg --files --hidden --no-ignore validation -g '*.mjs')
echo "VALIDATION_MJS_CHECK $count passed"
node validation/static.mjs --source-only
node validation/v6-logic.mjs
node validation/v4-logic.mjs
node validation/v6b-interaction-unit.mjs
node validation/v6b-kitchen-unit.mjs
node validation/v6c-pointer-unit.mjs
node validation/v6c-gather-unit.mjs
node validation/v6c-interaction-unit.mjs
node validation/v6c-worker-unit.mjs
echo 'V6C_SANDBOX_CHECKS all passed; browser checks and new screenshots still require external rerun'
