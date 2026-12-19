#!/bin/bash
# Regenerate Frontier Signal snapshots from the Hermes cron markdown reports
# and mirror them into public/ for client-side history switching.
set -e
cd "$(dirname "$0")/.."
python3 /data02/zhangqinhan/everyday/papers/generate_frontier_snapshot.py
mkdir -p public/snapshots
cp src/data/snapshots/*.json public/snapshots/
echo "✓ Snapshots synced to public/snapshots ($(ls public/snapshots | wc -l) files)"
