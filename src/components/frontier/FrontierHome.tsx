"use client";

import { useMemo, useState } from "react";
import type { Paper, Snapshot, SnapshotDay } from "@/types/frontier";
import { formatClock, formatDayZh } from "@/lib/format";
import { topicZh } from "./topicMap";
import { PaperCard } from "./PaperCard";

interface FrontierHomeProps {
  initialSnapshot: Snapshot;
  days: SnapshotDay[];
}

type SortMode = "signal" | "latest";

export function FrontierHome({ initialSnapshot, days }: FrontierHomeProps) {
  const [snapshot, setSnapshot] = useState<Snapshot>(initialSnapshot);
  const [selectedDay, setSelectedDay] = useState<string>("");
  const [loadingDay, setLoadingDay] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("signal");
  const [activeTopic, setActiveTopic] = useState<string>("all");
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [favOnly, setFavOnly] = useState(false);

  const historical = selectedDay !== "";
  const papers = snapshot.papers;

  const mustRead = useMemo(() => {
    const ranked = papers
      .filter((p) => p.analysis?.editorialRank)
      .sort((a, b) => (a.analysis!.editorialRank! - b.analysis!.editorialRank!));
    const top = ranked.length > 0 ? ranked : [...papers].sort((a, b) => b.hotScore - a.hotScore);
    return top.slice(0, 3);
  }, [papers]);

  const strongEvidence = useMemo(
    () => papers.filter((p) => (p.scoreParts?.evidence ?? 0) >= 55).length,
    [papers]
  );

  const topics = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of papers) counts.set(p.topic, (counts.get(p.topic) ?? 0) + 1);
    return [...counts.entries()]
      .map(([name, count]) => ({
        name,
        count,
        pct: Math.round((count / Math.max(papers.length, 1)) * 100),
        share: Math.round((count / Math.max(papers.length, 1)) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }, [papers]);

  const filtered = useMemo(() => {
    let list = papers;
    if (activeTopic !== "all") list = list.filter((p) => p.topic === activeTopic);
    if (favOnly) list = list.filter((p) => favorites.has(p.id));
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((p) =>
        [p.title, p.summary, p.abstract, p.authors.join(" ")]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    }
    return [...list].sort((a, b) =>
      sort === "latest"
        ? new Date(b.published).getTime() - new Date(a.published).getTime()
        : (b.analysis?.editorialScore ?? b.hotScore) - (a.analysis?.editorialScore ?? a.hotScore)
    );
  }, [papers, activeTopic, favOnly, favorites, query, sort]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectDay = async (day: string) => {
    if (day === "" ) {
      setSelectedDay("");
      setSnapshot(initialSnapshot);
      setActiveTopic("all");
      return;
    }
    setLoadingDay(true);
    try {
      const res = await fetch(`snapshots/daily-${day}.json`);
      if (res.ok) {
        const data = (await res.json()) as Snapshot;
        setSnapshot(data);
        setSelectedDay(day);
        setActiveTopic("all");
      }
    } finally {
      setLoadingDay(false);
    }
  };

  const queueTier = (p: Paper) => {
    const tier = p.analysis?.editorialTier;
    if (tier === "must-read") return { label: "必读优先", minutes: 3 };
    if (tier === "recommended") return { label: "推荐阅读", minutes: 2 };
    return { label: "快速浏览", minutes: 1 };
  };

  const syncText = loadingDay
    ? "正在载入历史快照…"
    : snapshot.fetchedAt
      ? `快照已同步 · ${formatDayZh(snapshot.fetchedAt)} ${formatClock(snapshot.fetchedAt)}`
      : "已同步本地快照";

  const latestPaperDate = snapshot.latestPaperAt ?? snapshot.fetchedAt;
  const coverageZh =
    snapshot.coverageStatus === "complete" ? "完整" : snapshot.coverageStatus === "partial" ? "部分" : "—";
  const trends = snapshot.trends;
  const changes = snapshot.dailyChanges;

  return (
    <main>
      <div className="top-strip">
        <span>FRONTIER SIGNAL · 每日 Agent 研究雷达</span>
        <span>{snapshot.snapshotDay}</span>
      </div>

      <header className="site-header">
        <a className="brand" href="#top" aria-label="Frontier Signal 首页">
          <span className="brand-mark">FS</span>
          <span>
            FRONTIER
            <br />
            SIGNAL
          </span>
        </a>
        <nav aria-label="主导航">
          <a className={historical ? "" : "active"} href="#today">
            今日雷达
          </a>
          <a href="#must-read">优先阅读</a>
          <a href="#trends">研究信号</a>
          <a href="#papers">全部论文</a>
          <a href="#papers">登录 / 注册</a>
        </nav>
        <a className="refresh-button" href="#papers">
          浏览论文
        </a>
      </header>

      <nav className="mobile-nav" aria-label="移动端快捷导航">
        <a href="#today">{historical ? `历史 · ${selectedDay.slice(5)}` : "今日"}</a>
        <a href="#papers">论文</a>
        <a href="#must-read">优先读</a>
        <a href="#papers">登录 / 注册</a>
      </nav>

      {historical && (
        <div className="historical-banner">
          <span>
            正在查看 {selectedDay} 历史快照；推荐、数量和论文列表均冻结在该日。
          </span>
          <button onClick={() => selectDay("")}>返回今天</button>
        </div>
      )}

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="live-dot"></span>{" "}
            {historical
              ? `${formatDayZh(`${selectedDay}T12:00:00Z`)} · 历史快照`
              : `${formatDayZh(new Date())} · 数据覆盖至 ${
                  latestPaperDate ? formatDayZh(latestPaperDate) : "待同步"
                }`}
          </div>
          <h1>
            <span>{historical ? "这天读什么，" : "今天读什么，"}</span>
            <br />
            <span className="hero-second">
              先看 <em>这三篇</em>。
            </span>
          </h1>
          <p>
            {historical
              ? "正在回看该日 Agent 核心研究。推荐、摘要、论文数量和变化说明均来自该日冻结快照。"
              : "每天快速扫过 Agent 核心研究，重点跟踪 RSI、自进化、数据与轨迹合成。每篇只回答：在做什么、核心改了什么、值不值得看。"}
          </p>
          <div className="hero-actions">
            <a
              className="primary-button"
              href={mustRead[0] ? `#paper-${mustRead[0].id}` : "#must-read"}
            >
              开始第 1 篇 ↓
            </a>
            <a className="secondary-button" href="#papers">
              浏览今日论文
            </a>
          </div>
          <div className="hero-brief">
            <span>{historical ? "该日论文雷达" : "今日论文雷达"}</span>
            <strong>{papers.length} 篇核心 Agent 研究</strong>
            <small>Hermes Cron 每日速读 · arXiv 数据源</small>
          </div>
        </div>

        <div className="hero-queue" id="must-read" aria-label="今日阅读队列">
          <div className="queue-heading">
            <span>TODAY&apos;S READING QUEUE</span>
            <b>Hermes 批次横向比较</b>
          </div>
          {mustRead.map((p, i) => {
            const tier = queueTier(p);
            return (
              <a key={p.id} href={`#paper-${p.id}`} className="queue-paper">
                <span>0{i + 1}</span>
                <div>
                  <b>
                    {tier.label} · {tier.minutes} min
                  </b>
                  <strong>{p.title}</strong>
                  <small>{topicZh(p.topic)}</small>
                </div>
                <em>↓</em>
              </a>
            );
          })}
          {mustRead.length === 0 && (
            <div className="queue-loading">正在整理真实 arXiv 候选…</div>
          )}
          {mustRead.length > 0 && (
            <div className="queue-share">
              <small>序号是批次阅读顺序，不代表论文质量。</small>
            </div>
          )}
        </div>
      </section>

      <section className="daily-brief" id="today">
        <div className="section-heading">
          <div>
            <span className="section-index">01 / {historical ? "HISTORY" : "RADAR"}</span>
            <h2>{historical ? "该日论文雷达" : "今日论文雷达"}</h2>
          </div>
          <div className="history-status">
            <select
              className="history-control"
              aria-label="选择历史快照"
              value={selectedDay}
              onChange={(e) => selectDay(e.target.value)}
            >
              <option value="">今天 · 最新快照</option>
              {days.map((d) => (
                <option key={d.day} value={d.day}>
                  {d.day} · {d.paperCount ?? "—"} 篇
                </option>
              ))}
            </select>
            <div
              className={`sync-status${loadingDay ? " loading" : ""}`}
              role="status"
              aria-live="polite"
            >
              <span></span>
              {syncText}
            </div>
          </div>
        </div>

        <div className="radar-status-grid">
          <div>
            <span>核心论文</span>
            <strong>{papers.length}</strong>
            <small>仅 AI Agent 本身</small>
          </div>
          <div>
            <span>优先阅读</span>
            <strong>{mustRead.length}</strong>
            <small>批次横向推荐</small>
          </div>
          <div>
            <span>证据较强</span>
            <strong>{strongEvidence}</strong>
            <small>摘要含可核对结果</small>
          </div>
          <div>
            <span>覆盖状态</span>
            <strong>{coverageZh}</strong>
            <small>{snapshot.totalMatched ?? papers.length} 条检索命中经严格筛选</small>
          </div>
        </div>

        <div className="change-strip" aria-label="今日变化">
          <span>今日变化</span>
          {changes && changes.status === "ready" ? (
            <>
              {changes.newCount > 0 && <span className="change-badge">+{changes.newCount} 新</span>}
              {changes.updatedCount > 0 && (
                <span className="change-badge">{changes.updatedCount} 更新</span>
              )}
              {changes.repositoryAddedCount > 0 && (
                <span className="change-badge">+{changes.repositoryAddedCount} CODE</span>
              )}
              <small>{changes.message ?? `与前一日快照比较（${changes.comparedWith}）`}</small>
            </>
          ) : (
            <small>
              {changes?.message ?? "正在积累可比较的前一日快照，暂不伪造零变化。"}
            </small>
          )}
        </div>
      </section>

      <section className="trends" id="trends">
        <details className="research-signal-details">
          <summary>
            <div>
              <span className="section-index">02 / RESEARCH SIGNAL</span>
              <h2>{trends?.status === "ready" ? "机制趋势" : "研究信号 · 积累中"}</h2>
            </div>
            <p>
              {trends?.status === "ready"
                ? "展开查看 7 日机制变化"
                : `${trends?.days ?? days.length ?? 0}/${trends?.minimumDays || 15} 日 · 样本不足时不称为趋势`}{" "}
              <b>展开 ↓</b>
            </p>
          </summary>
          <div className="research-signal-body">
            {trends?.status !== "ready" && (
              <div className="trend-wait">
                <b>为什么还没有趋势？</b>
                <p>
                  {trends?.message ??
                    `已积累 ${days.length}/15 个每日快照。先用边界快照确定 first-seen，再比较两个互不重叠的 7 日窗口。`}
                </p>
              </div>
            )}
            <div className="trend-layout">
              <div
                className="trend-chart"
                role="img"
                aria-label="最新论文批次各主题论文数量条形图"
              >
                <div className="chart-head">
                  <span>主题</span>
                  <span>相对数量</span>
                  <span>篇数 · 份额</span>
                </div>
                {topics.map((t) => (
                  <button
                    key={t.name}
                    onClick={() => {
                      setActiveTopic(t.name);
                      document.querySelector("#papers")?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    <span>{topicZh(t.name)}</span>
                    <i>
                      <b style={{ width: `${t.pct}%` }}></b>
                    </i>
                    <em>
                      {t.count} 篇 · {t.share}%
                    </em>
                  </button>
                ))}
              </div>
              <aside className="trend-insight">
                <span className="mini-label">BATCH NOTE</span>
                <h3>
                  {topics[0]
                    ? `${topicZh(topics[0].name)}是当前批次的最大主题`
                    : "正在生成批次观察"}
                </h3>
                <p>
                  这表示它在本次最新检索结果中出现最频繁。要判断持续升温仍需积累多日快照；本站不会用单日数量替代长期趋势。
                </p>
                <div className="confidence">
                  <span>候选池占用</span>
                  <b>
                    <i style={{ width: `${Math.min(100, (papers.length / 60) * 100)}%` }}></i>
                  </b>
                  <strong>{papers.length}/60</strong>
                </div>
              </aside>
            </div>
          </div>
        </details>
      </section>

      <section className="paper-section" id="papers">
        <div className="section-heading compact">
          <div>
            <span className="section-index">03 / PAPER FEED</span>
            <h2>{historical ? `${selectedDay} Agent 速读` : "今日 Agent 论文流"}</h2>
          </div>
          <p>15 秒判断 → 1 分钟 FAQ → 3 分钟全文分析</p>
        </div>

        <div className="filter-bar">
          <label className="search-box">
            <span>⌕</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索标题、摘要或作者…"
              aria-label="搜索论文"
            />
          </label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            aria-label="排序方式"
          >
            <option value="signal">按推荐分排序</option>
            <option value="latest">按发布时间排序</option>
          </select>
          <button
            className={favOnly ? "filter-active" : ""}
            aria-pressed={favOnly}
            onClick={() => setFavOnly((v) => !v)}
          >
            ★ 收藏 {favorites.size}
          </button>
        </div>

        <div className="topic-tabs" role="group" aria-label="主题筛选">
          <button
            className={activeTopic === "all" ? "active" : ""}
            onClick={() => setActiveTopic("all")}
          >
            全部主题
          </button>
          {topics.map((t) => (
            <button
              key={t.name}
              className={activeTopic === t.name ? "active" : ""}
              onClick={() => setActiveTopic(t.name)}
            >
              {topicZh(t.name)}
            </button>
          ))}
        </div>

        <div className="result-line">
          <span>
            当前显示 <strong>{filtered.length}</strong> / 已核验 {papers.length} 篇 · 原始候选池{" "}
            {snapshot.totalMatched ?? papers.length} 篇
          </span>
        </div>

        <div className="paper-list">
          {filtered.map((p, i) => (
            <PaperCard
              key={p.id}
              paper={p}
              rank={i + 1}
              newBadges={
                p.announceType === "new"
                  ? ["new", ...(p.repository?.url ? ["code"] : [])]
                  : p.repository?.url
                    ? ["code"]
                    : []
              }
              favorite={favorites.has(p.id)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
          {filtered.length === 0 && (
            <div className="empty-state">
              <strong>没有匹配的论文</strong>
              <p>换个关键词，或清空主题筛选试试。</p>
            </div>
          )}
        </div>
      </section>

      <footer>
        <div className="brand footer-brand">
          <span className="brand-mark">FS</span>
          <span>
            FRONTIER
            <br />
            SIGNAL
          </span>
        </div>
        <p>
          Built for curious minds. Data from{" "}
          <a href="https://arxiv.org" target="_blank" rel="noreferrer">
            arXiv.org ↗
          </a>
        </p>
        <span>
          最后抓取 · {snapshot.fetchedAt ? formatDayZh(snapshot.fetchedAt) : "—"}{" "}
          {snapshot.fetchedAt ? formatClock(snapshot.fetchedAt) : ""} CST
        </span>
      </footer>
    </main>
  );
}
