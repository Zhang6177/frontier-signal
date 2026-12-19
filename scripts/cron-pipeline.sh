#!/bin/bash
# Hermes AI Paper Cron → Frontier Signal dashboard: full update pipeline.
# Called by the Hermes cron job after the daily markdown report is generated.
set -e

export NVM_DIR=/home/zhangqinhan/.nvm
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"

PROJECT=/data02/zhangqinhan/everyday/frontier-signal
PAPERS=/data02/zhangqinhan/everyday/papers

echo "=== Frontier Signal cron pipeline $(date '+%F %T') ==="

echo "[1/5] Regenerate legacy JSON data..."
python3 "$PAPERS/generate_daily_data.py" --no-deploy || true

echo "[2/5] Generate Frontier snapshots from markdown reports..."
python3 "$PAPERS/generate_frontier_snapshot.py"

echo "[3/5] Sync snapshots to public/..."
mkdir -p "$PROJECT/public/snapshots"
cp "$PROJECT/src/data/snapshots/"*.json "$PROJECT/public/snapshots/"

echo "[4/5] Build static site..."
cd "$PROJECT"
npm run build

echo "[5/5] Deploy to GitHub Pages..."
"$PROJECT/scripts/deploy-pages.sh"

echo "=== Pipeline complete: https://zhang6177.github.io/frontier-signal/ ==="
