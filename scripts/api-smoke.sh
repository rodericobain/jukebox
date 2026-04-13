#!/usr/bin/env bash
set -euo pipefail

API_BASE_URL="${API_BASE_URL:-http://127.0.0.1:8787}"

printf "[1/3] Health check...\n"
curl -sS "${API_BASE_URL}/health"
printf "\n"

printf "[2/3] Session check (anonymous expected)...\n"
curl -sS "${API_BASE_URL}/auth/session"
printf "\n"

printf "[3/3] Protected endpoint check (401 expected without session)...\n"
set +e
HTTP_CODE=$(curl -sS -o /tmp/jukebox-protected-response.json -w "%{http_code}" "${API_BASE_URL}/api/spotify/playback/current")
set -e
cat /tmp/jukebox-protected-response.json
printf "\n"
if [[ "$HTTP_CODE" != "401" ]]; then
  echo "Expected HTTP 401 for anonymous request, got ${HTTP_CODE}" >&2
  exit 1
fi

echo "API smoke completed."
