# PAGE_TOPOLOGY — frontier-signal-seven.vercel.app (root page)

Source: https://frontier-signal-seven.vercel.app/ (Next.js 16 SSR + client hydration, Turbopack build dpl_GF6XNSmhA4dVDeSVK2dNnwPMABos)
Extraction method: SSR HTML (curl) + compiled CSS 84KB + JS chunks (667KB) + public API /api/history

## Site identity
"Frontier Signal — 每日 Agent 研究雷达" — daily arXiv Agent-research digest.
Visual language: warm paper/cream editorial + brutalist acid-green accents + mono labels + serif em accents.

## Section order (top → bottom)
1. `.top-strip` — ink-dark 29px strip, mono 10px letter-spaced: "FRONTIER SIGNAL · 每日 Agent 研究雷达" (+right span hidden on desktop)
2. `.site-header` — 3-col grid (1fr auto 1fr, min-height 86px): `.brand` (FS acid circle mark + "FRONTIER<br/>SIGNAL" mono 800 12px) | desktop `nav` (pill links: 今日雷达 #today / 优先阅读 #must-read / 研究信号 #trends / 全部论文 #papers / 登录 注册 /login) | `.refresh-button` (pill outline → acid hover)
3. `.mobile-nav` — sticky top, shown <960px: 今日/论文/优先读/登录 pills
4. `.hero` (#top) — 2-col grid min-height 650px, layered background (radial acid glow @84% 45% + 125deg cream gradient + 44px grid pattern masked to left 20% fade):
   - `.hero-copy`: `.eyebrow` (live-dot green pulse + "YYYY年M月D日 · 数据覆盖至 X") → `h1` clamp(58-102px) w760 "今天读什么，先看 <em serif>这三篇</em>。" → `p` 18px description → `.hero-actions` (`.primary-button` ink bg + acid hard-shadow 5px 5px, hover lifts; `.secondary-button` underlined) → `.hero-brief` (3-col top-border strip: 今日论文雷达 / N 篇核心 Agent 研究 / 快照说明)
   - `.hero-queue` (#must-read) — cream card, radius 12, hard shadow 12px 12px ink/8%: `.queue-heading` ink bar ("TODAY'S READING QUEUE" acid mono 9px + batch label) + 3 × `.queue-paper` rows (30px rank col | b: tier label green mono / strong: title 14px / small: reason 10px | em arrow), hover bg acid/20, click → paper card
5. `.daily-brief` (#today) — max-width 1380: `.section-heading` (`.section-index` "01 / RADAR" mono gray + h2 clamp 34-58px "今日论文雷达") + `.history-status` (`.history-control` date select + `.sync-status` pill w/ dot) → `.radar-status-grid` 4 cells (核心论文/优先阅读/证据较强/覆盖状态; each: mono 9px label, 25px strong, 9px small) → `.change-strip` (今日变化 + pill buttons + message)
6. `.trends` (#trends) — `<details class="research-signal-details">` bordered card: summary (02 / RESEARCH SIGNAL + h2 研究信号 + N/15 日 note + 展开 ↓) → body: `.trend-wait` dashed box + `.trend-layout` (1.55fr `.trend-chart` bar rows [主题 160px | bar 1fr | 篇数份额 82px] + 0.7fr `.trend-insight` INK panel: BATCH NOTE acid label + serif h3 Georgia 31px + p + `.confidence` progress bar acid on #43544c)
7. `.paper-section` (#papers) — `.section-heading.compact` (03 / PAPER FEED + h2 今日 Agent 论文流 + right p "15 秒判断 → 1 分钟 FAQ → 3 分钟全文分析") → `.filter-bar` grid 1fr 190px 120px (`.search-box` w/ rotated ⌕, sort select, ★ 收藏 N button) → `.topic-tabs` scroll-x pills (全部主题 + 15 topics; active = acid bg + ink border) → `.result-line` (mono 10px counts, ink bottom-border) → `.paper-list`:
   - `.paper-card` grid 50px 1fr 122px (rank | main | figure): `.paper-rank` mono gray → `.paper-main`: `.paper-meta` (topic tag · arXiv id · date · hotScore · change-badge/new), h3 title clamp 20-28px w/ hover underline, authors line, `.paper-summary` 13px, `.progressive-tabs` 3 tabs (15 秒判断 / 1 分钟 FAQ / 3 分钟全文) ink-active w/ acid inset underline → panels: `.quick-summary` (auto-fit cards: b mono label + p), `.agent-faq` (details rows: summary 11px bold + p 11px), deep-review card (`.deep-review` cream, ink heading bar, `.deep-review-lead` #edf2dd, sections insight/result/transfer, `.insight-list` numbered acid badges, `.method-steps` left-border steps), `.paper-footer` (links: arXiv ↗ PDF ↗ repository ↗ + actions)
8. `footer` — ink bg 130px: brand (white) + "Built for curious minds. Data from arXiv.org ↗" (acid link) + 最后抓取 · 时间 CST

## Z-index / overlay layers
- .mobile-nav sticky z-20
- .hero:before grid pattern absolute inset-0 (content above via z-1)
- No fixed header (header scrolls away; mobile-nav sticks instead)

## Data sources (public)
- GET /api/history → {days:[{day,fetchedAt,paperCount}]}
- GET /api/history?date=YYYY-MM-DD → full snapshot {papers[60], analysisMeta, dailyChanges, trends, totalMatched, coverageStatus, fetchedAt, snapshotDay, historical}
- Paper fields: id, version, title, abstract, authors, published, updated, categories, primaryCategory, link, pdf, announceType, summary(zh), topic, comments, links, hotScore(0-100), scoreParts{relevance,evidence,noveltyClaim,actionability,reliability,freshness,personalMatch}, reason(zh), repository{url,status}, analysis{label,keyContribution,agentChange,selfEvolution{label,summary},evidence[],faq{problem,mechanism,...},limitation,confidence,editorialRank,editorialScore,editorialTier,recommendationReason}
- Topics (15): Evaluation, Memory, Safety, Reasoning, Agentic RL, Multi-Agent, Data Synthesis, GUI Agent, Agent Harness, Embodied, Self-Evolving, General, Agent Infra, Multimodal, Research Agent
