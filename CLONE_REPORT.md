# Clone Completion Report — Frontier Signal

## 目标
高还原复刻 https://frontier-signal-seven.vercel.app/ 的视觉风格与产品体验，
并将 Hermes AI Paper Cron 的数据与流程完整接入。

## 上线结果
- **新站（Frontier Signal 风格）**: https://zhang6177.github.io/frontier-signal/
- **旧站（保留）**: https://zhang6177.github.io/hermes-ai-papers/
- **仓库**: https://github.com/Zhang6177/frontier-signal (gh-pages 分支自动部署)
- **自动化**: Hermes cron `dashboard-github-deploy` 每天 21:30 执行全流程

## Source → Destination 映射
| 源 | 目标路由 |
|---|---|
| https://frontier-signal-seven.vercel.app/ | frontier-signal/src/app/page.tsx → `/` |

模板初始脚手架 src/app/page.tsx 按 Skill 规则被替换（首个根路由克隆）。

## 构建统计
- Sections: 8（top-strip / site-header / mobile-nav / hero+queue / daily-brief / trends / paper-section / footer）
- Components: 3 个 React 组件（FrontierHome、PaperCard、topicMap）+ lib（data/format）
- Spec/研究产物: PAGE_TOPOLOGY.md、original-compiled.css、expanded.css、original-snapshot-sample.json（docs/ 下可审计）
- 下载资产: favicon.svg、og-v2.png、完整编译 CSS（84KB，逐字移植为 src/app/frontier.css）、真实 API 数据样本
- 字体: 与原站一致使用系统字体栈（Inter→系统回退 / Georgia+Noto Serif SC / ui-monospace），无 webfont 加载

## 视觉 QA（Playwright + getComputedStyle 程序化对比）
- 41 个关键选择器 × 21 个属性 = **871 项样式属性完全匹配**
- 仅 11 项差异，全部为**内容长度导致的容器高度差**（克隆渲染的是 Cron 数据而非原站数据），
  样式属性（颜色/字体/间距/边框/阴影/圆角/布局）0 差异
- Section 顺序与原站完全一致
- 设计令牌 100% 复刻: --ink #10211c / --paper #f4f2ea / --acid #d8ff37 / --card #fbfaf6 / --line #d8d8ce 等 12 色

## 交互模型复刻
- 15秒速览 / 1分钟FAQ / 3分钟全文 → click-driven progressive tabs（与原站一致）
- 主题筛选 pills、搜索、排序、收藏（localStorage）、历史快照切换（客户端 fetch /snapshots/）
- hero queue 锚点滚动、趋势 details/summary 折叠、trending 条形图点击联动主题筛选

## Cron 数据适配（核心改造成果）
- 新增 `generate_frontier_snapshot.py`: 宽容多格式解析器，兼容 Cron 全部 4 种历史 markdown 格式
  （A: [N] 标题粗体字段 / B: N. 标题 / C: arXiv ID bullet+blockquote / D: - **标题** 缩进字段）
- 字段映射: 一句话总结→summary、核心创新→keyContribution/evidence、方法→faq.mechanism、
  结果→faq.support、为什么重要→reason/recommendationReason、分类→topic
- 派生字段: editorialRank/Score/Tier、hotScore、scoreParts、dailyChanges（与前日快照 diff）
- 已转换 **14 天历史数据（189 篇论文）** 为 Frontier Signal 快照格式

## Build 状态
- `npx tsc --noEmit`: 0 错误
- `npm run build` (Next.js 16.3.0 static export): ✓ 成功
- 生产验证: 公开 URL HTTP 200，快照 JSON 可访问

## 已知限制
1. /login 未复刻（无后端，链接指向 #papers）
2. "3 分钟全文" 深度精读依赖 Cron 未来接入 DeepSeek 全文分析（当前显示摘要级内容）
3. GitHub Pages 静态托管，数据更新需重新构建推送（已由 cron 自动完成，约 1-2 分钟）
4. 原站 ASK THE PAPER 聊天依赖 DeepSeek Key，克隆以静态说明卡替代

## 每日自动更新链路
```
Hermes cron daily-ai-papers-summary (21:00 UTC, Agent 生成 markdown 日报)
  → dashboard-github-deploy (21:30 UTC)
      → generate_daily_data.py (legacy JSON)
      → auto-deploy.sh (旧站 hermes-ai-papers 单文件更新)
      → generate_frontier_snapshot.py (markdown → Frontier 快照)
      → sync-data.sh (public/snapshots/)
      → next build (static export)
      → deploy-pages.sh (git push gh-pages)
  → https://zhang6177.github.io/frontier-signal/ 自动更新
```
