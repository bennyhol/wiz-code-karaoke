#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="${KARAOKE_REPO_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
CLOUDFLARED="${CLOUDFLARED_BIN:-${HOME}/.local/bin/cloudflared}"
CONFIG_FILE="${REPO_DIR}/docs/api-config.json"

mkdir -p "$(dirname "$CONFIG_FILE")"

# Start cloudflared and watch its logs for the assigned trycloudflare.com URL
"$CLOUDFLARED" tunnel --no-autoupdate --url http://127.0.0.1:8799 2>&1 | while IFS= read -r line; do
  echo "$line"
  if [[ "$line" =~ (https://[a-z0-9-]+\.trycloudflare\.com) ]]; then
    URL="${BASH_REMATCH[1]}"
    NEW_JSON=$(printf '{"apiBase":"%s"}\n' "$URL")
    OLD_JSON=$(cat "$CONFIG_FILE" 2>/dev/null || true)
    if [[ "$NEW_JSON" != "$OLD_JSON" ]]; then
      printf '%s\n' "$NEW_JSON" > "$CONFIG_FILE"
      echo "[tunnel-sync] Updated docs/api-config.json -> $URL"
      (
        cd "$REPO_DIR"
        if ! git diff --quiet -- docs/api-config.json || [[ -n "$(git status --porcelain docs/api-config.json)" ]]; then
          git add docs/api-config.json
          git commit -m "Update karaoke API tunnel endpoint" || true
          git push origin main || echo "[tunnel-sync] git push failed (will retry on next restart)"
        fi
      ) &
    fi
  fi
done
