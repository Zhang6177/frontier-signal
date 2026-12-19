#!/bin/bash
# Deploy the built static export to GitHub Pages (gh-pages branch).
# Usage: deploy-pages.sh   (expects out/ to exist; run after npm run build)
set -e

REPO_OWNER="Zhang6177"
REPO_NAME="frontier-signal"
TOKEN_FILE="$HOME/.frontier-gh-token"

if [ -f "$TOKEN_FILE" ]; then
  GITHUB_TOKEN="$(cat "$TOKEN_FILE")"
elif [ -z "$GITHUB_TOKEN" ]; then
  echo "❌ No GitHub token (set GITHUB_TOKEN or create $TOKEN_FILE)"
  exit 1
fi

cd "$(dirname "$0")/.."

if [ ! -d out ]; then
  echo "❌ out/ not found — run 'npm run build' first"
  exit 1
fi

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

git -C "$TMP" init -q
git -C "$TMP" symbolic-ref HEAD refs/heads/gh-pages
cp -r out/. "$TMP/"
touch "$TMP/.nojekyll"
git -C "$TMP" add -A
git -C "$TMP" -c user.email="hermes-cron@local" -c user.name="Hermes Cron" \
  commit -q -m "deploy: $(date '+%Y-%m-%d %H:%M') snapshot"
git -C "$TMP" push -q -f \
  "https://x-access-token:${GITHUB_TOKEN}@github.com/${REPO_OWNER}/${REPO_NAME}.git" \
  gh-pages 2>&1 | grep -v 'x-access-token' || true

echo "✅ Deployed to https://${REPO_OWNER}.github.io/${REPO_NAME}/"
