#!/usr/bin/env bash
# Start the dress-coordination Next.js dev server on a guaranteed-free port.
# Usage: bash start-server.sh          (auto-picks a free port, default base 3000)
#        PORT=3005 bash start-server.sh (try 3005 first, then climb upward)
set -uo pipefail

PROJECT_DIR="/home/runner/dress-coordination"
BASE_PATH="/dress-coordination"          # must match basePath in next.config.ts
PREFERRED_PORT="${PORT:-4010}"           # fixed project port (also set in package.json)
LOG_FILE="/tmp/dress-coordination-dev.log"

cd "$PROJECT_DIR" || { echo "ERROR: project dir not found: $PROJECT_DIR"; exit 1; }

# 1) Stop any existing dev server for THIS project so we get a clean start.
pkill -f "next dev" 2>/dev/null || true
sleep 1

# 2) Find the first free port at or above the preferred one.
is_free() { ! ss -ltn "sport = :$1" 2>/dev/null | grep -q LISTEN; }
port="$PREFERRED_PORT"
while ! is_free "$port"; do
  echo "WARN: port $port is busy — climbing to keep the server up."
  port=$((port + 1))
  if [ "$port" -gt $((PREFERRED_PORT + 50)) ]; then
    echo "ERROR: no free port found in range ${PREFERRED_PORT}-$((PREFERRED_PORT + 50))"
    exit 1
  fi
done

# 3) Start the server in the background, logging to a fixed file.
: > "$LOG_FILE"
nohup npm run dev -- -p "$port" > "$LOG_FILE" 2>&1 &
SERVER_PID=$!

# 4) Wait until Next reports ready (or timeout ~45s).
for _ in $(seq 1 45); do
  grep -qE "Ready|error|EADDRINUSE" "$LOG_FILE" 2>/dev/null && break
  sleep 1
done

URL="http://localhost:${port}${BASE_PATH}/"
# Don't follow redirects: the base path answers 308 instantly, while following
# into /login can hang on first-time compilation. A 2xx/3xx here means "up".
code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 15 "$URL" 2>/dev/null || echo "000")

echo "PID:  $SERVER_PID"
echo "PORT: $port"
echo "URL:  $URL"
echo "HTTP: $code   (200/307/308 = up)"
echo "LOG:  $LOG_FILE"

case "$code" in
  200|301|302|307|308) exit 0 ;;
  *) echo "WARN: server not responding yet — check the log: tail -n 30 $LOG_FILE"; exit 1 ;;
esac
