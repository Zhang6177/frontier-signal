#!/bin/bash
# Hermes Cron Job: auto-deploy both AI paper dashboards after the daily
# report is generated. Runs daily at 21:30 (job: dashboard-github-deploy).
#
#   1) Legacy single-file dashboard  → zhang6177.github.io/hermes-ai-papers/
#   2) Frontier Signal style dashboard → zhang6177.github.io/frontier-signal/

set -e
export NVM_DIR=/home/zhangqinhan/.nvm
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"

echo "🚀 [Hermes Cron] dashboard deploy started $(date '+%Y-%m-%d %H:%M:%S')"

# 1) Legacy dashboard (single embedded HTML)
if [ -x /data02/zhangqinhan/everyday/web-dashboard/auto-deploy.sh ]; then
  /data02/zhangqinhan/everyday/web-dashboard/auto-deploy.sh || echo "⚠ legacy dashboard deploy failed"
fi

# 2) Frontier Signal dashboard: regenerate snapshots → build → push gh-pages
FS=/data02/zhangqinhan/everyday/frontier-signal
bash "$FS/scripts/sync-data.sh"
cd "$FS"
npm run build
bash "$FS/scripts/deploy-pages.sh"

echo "✅ [Hermes Cron] dashboard deploy completed"
echo "🌐 https://zhang6177.github.io/frontier-signal/"
echo "🌐 https://zhang6177.github.io/hermes-ai-papers/"
