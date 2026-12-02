#!/usr/bin/env bash
# Runs all three end-to-end checks against scratch servers, as CI does. Needs a Redis on REDIS_PORT
# (default 6390) whose databases 5 to 8 may be wiped, plus curl, python3 and openssl.
#   npm run build && scripts/e2e-ci.sh      (run from backend/)
set -uo pipefail
cd "$(dirname "$0")/.."
export REDIS_PORT=${REDIS_PORT:-6390}
export KEY=${KEY:-testkey-$(openssl rand -hex 8)}
PORT=3310
FAILED=0

flush() { (exec 3<>/dev/tcp/127.0.0.1/$REDIS_PORT; printf "SELECT $1\r\nFLUSHDB\r\nQUIT\r\n" >&3; timeout 2 cat <&3) >/dev/null; }

# One scratch server per script, each on its own empty database, so one script's data or login brake
# cannot change another's result.
against_server() { # db script
  local db=$1 script=$2 log=/tmp/bf-e2e-$PORT.log
  flush "$db"
  env PORT=$PORT HOST=127.0.0.1 REDIS_DB=$db STORAGE_PATH=/tmp/bf-media-e2e JWT_SECRET=test-$(openssl rand -hex 8) \
    BUILDFLOW_API_KEY=$KEY node dist/server.js >"$log" 2>&1 &
  local pid=$!
  for _ in $(seq 1 60); do curl -sf "http://127.0.0.1:$PORT/health" >/dev/null && break; sleep 0.5; done
  if ! curl -sf "http://127.0.0.1:$PORT/health" >/dev/null; then
    echo "FAIL - the backend did not start for $script"; cat "$log"; FAILED=1
  else
    echo "== $script"
    BASE=$3 "scripts/$script" || { FAILED=1; echo "--- server log"; cat "$log"; }
  fi
  kill "$pid" 2>/dev/null; wait "$pid" 2>/dev/null
  flush "$db"
}

echo "== e2e-auth.sh"
scripts/e2e-auth.sh || FAILED=1
against_server 6 e2e-builder.sh "http://127.0.0.1:$PORT/api/v1"
against_server 5 e2e-field.sh "http://127.0.0.1:$PORT"
rm -rf /tmp/bf-media-e2e

[ "$FAILED" = 0 ] && echo "e2e: all passed" || { echo "e2e: SOME FAILED"; exit 1; }
