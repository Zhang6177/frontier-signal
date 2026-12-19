"use client";

import { useMemo, useState } from "react";
import type { Paper } from "@/types/frontier";
import { formatPublished } from "@/lib/format";
import { topicColor, topicZh } from "./topicMap";

type ReadLevel = "15" | "60" | "180";

interface FaqRow {
  q: string;
  a: string;
}

interface PaperCardProps {
  paper: Paper;
  rank: number;
  newBadges: string[];
  favorite: boolean;
  onToggleFavorite: (id: string) => void;
}

/** Digest value resolver: new structured fields first, legacy analysis fallbacks second. */
function useDigest(paper: Paper) {
  return useMemo(() => {
    const a = paper.analysis ?? null;
    const faq = a?.faq ?? null;
    const motivation = paper.motivation ?? "";
    const coreProblem = paper.coreProblem ?? "";
    const contributions = paper.contributions?.length ? paper.contributions : [];
    const innovations = paper.innovations?.length ? paper.innovations : [];
    const method = paper.method || faq?.mechanism || "";
    const results = paper.results || faq?.support || "";
    const value = paper.value || paper.reason || a?.recommendationReason || "";
    const summary = paper.summary;
    return { motivation, coreProblem, contributions, innovations, method, results, value, summary };
  }, [paper]);
}

export function PaperCard({
  paper,
  rank,
  newBadges,
  favorite,
  onToggleFavorite,
}: PaperCardProps) {
  const [level, setLevel] = useState<ReadLevel>("15");
  const d = useDigest(paper);

  const analysis = paper.analysis ?? null;
  const full = Boolean(analysis && analysis.scope && analysis.scope.includes("full"));
  const label = analysis?.label ?? "Hermes 速读";

  const tier = analysis?.editorialTier ?? "";
  const score = analysis?.editorialScore ?? paper.hotScore;
  const priority =
    tier === "must-read"
      ? { tone: "deep", label: "必读" }
      : tier === "recommended"
        ? { tone: "skim", label: "推荐" }
        : { tone: "", label: "速览" };

  const faqRows: FaqRow[] = useMemo(() => {
    const rows: FaqRow[] = [];
    const problem = d.coreProblem || d.summary;
    if (problem) rows.push({ q: "这篇解决什么问题？", a: problem });
    if (d.method) rows.push({ q: "核心方法是什么？", a: d.method });
    if (d.contributions.length)
      rows.push({ q: "主要贡献有哪些？", a: d.contributions.join("；") });
    if (d.innovations.length)
      rows.push({ q: "创新点在哪里？", a: d.innovations.join("；") });
    if (d.results) rows.push({ q: "实验证据如何？", a: d.results });
    if (d.value) rows.push({ q: "为什么值得读？", a: d.value });
    const legacyFaq = analysis?.faq;
    if (rows.length <= 1 && legacyFaq) {
      return [
        { q: "这篇解决什么问题？", a: legacyFaq.problem },
        { q: "核心机制是什么？", a: legacyFaq.mechanism },
        { q: "Agent 层面改了什么？", a: legacyFaq.agentChange },
        { q: "证据可靠吗？", a: legacyFaq.support },
        { q: "与 RSI / 自进化的关系？", a: legacyFaq.rsi },
        { q: "局限与核查点在哪？", a: legacyFaq.limitation },
      ].filter((r) => r.a && r.a.trim().length > 0);
    }
    return rows;
  }, [d, analysis]);

  const insights = analysis?.evidence?.length
    ? analysis.evidence
    : [...(d.contributions.length ? [] : []), ...d.innovations, ...(d.results ? [d.results] : [])];
  const hasDeep = Boolean(
    analysis && (analysis.keyContribution || insights.length > 0 || d.method)
  );

  const version = paper.link.match(/v(\d+)$/)?.[1];

  return (
    <article className="paper-card" id={`paper-${paper.id}`}>
      <div className="paper-rank" aria-label={`排名 ${rank}`}>
        {String(rank).padStart(2, "0")}
      </div>

      <div className="paper-main">
        <div className="paper-meta">
          <span className={`topic-pill ${topicColor(paper.topic)}`.trim()}>
            {topicZh(paper.topic)}
          </span>
          {paper.primaryCategory ? <span>{paper.primaryCategory}</span> : null}
          {version ? <span>v{version}</span> : null}
          <span>{formatPublished(paper.published)} CST</span>
          <span className={`analysis-chip ${full ? "full" : "ai"}`}>{label}</span>
          <span className={`priority-pill ${priority.tone}`.trim()}>
            {priority.label} · {score}
          </span>
          {newBadges.map((b) => (
            <span key={b} className="change-badge">
              {b === "new" ? "NEW" : b === "code" ? "CODE" : `v${paper.version || "新"}`}
            </span>
          ))}
        </div>

        <h3>
          <a href={paper.link} target="_blank" rel="noreferrer">
            {paper.title}
          </a>
        </h3>

        <p className="paper-summary">
          <span>{full ? "全文一句话" : "一句话看懂"}</span>
          {d.summary}
        </p>

        <div className="progressive-tabs" role="tablist" aria-label="选择阅读深度">
          <button
            data-level="15"
            role="tab"
            aria-selected={level === "15"}
            className={level === "15" ? "active" : ""}
            onClick={() => setLevel("15")}
          >
            <b>15 秒速览</b>
            <span>情报摘要 · 快速判断</span>
          </button>
          <button
            data-level="60"
            role="tab"
            aria-selected={level === "60"}
            className={level === "60" ? "active" : ""}
            onClick={() => setLevel("60")}
          >
            <b>1 分钟理解</b>
            <span>论文专属问答</span>
          </button>
          <button
            data-level="180"
            role="tab"
            aria-selected={level === "180"}
            className={level === "180" ? "active" : ""}
            onClick={() => setLevel("180")}
          >
            <b>3 分钟全文</b>
            <span>机制、验证与证据</span>
          </button>
        </div>

        {level === "15" && (
          <div
            role="tabpanel"
            className="paper-digest progressive-panel progressive-reading-panel"
          >
            <div className="reading-source">
              <span>{label}</span>
              <small>Hermes AI Paper Cron 每日生成 · 统一情报摘要模板</small>
            </div>
            <div className="digest-grid">
              {d.motivation && (
                <div className="digest-row">
                  <div className="digest-label">研究动机</div>
                  <p>{d.motivation}</p>
                </div>
              )}
              {d.coreProblem && (
                <div className="digest-row">
                  <div className="digest-label">核心问题</div>
                  <p>{d.coreProblem}</p>
                </div>
              )}
              {d.contributions.length > 0 && (
                <div className="digest-row wide">
                  <div className="digest-label">主要贡献</div>
                  <ul>
                    {d.contributions.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
              {d.innovations.length > 0 && (
                <div className="digest-row wide mark">
                  <div className="digest-label">创新点</div>
                  <ul>
                    {d.innovations.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
              {d.method && (
                <div className="digest-row">
                  <div className="digest-label">方法概述</div>
                  <p>{d.method}</p>
                </div>
              )}
              {d.results && (
                <div className="digest-row">
                  <div className="digest-label">实验结果</div>
                  <p>{d.results}</p>
                </div>
              )}
              {d.value && (
                <div className="digest-row wide value-row">
                  <div className="digest-label">论文价值</div>
                  <p>{d.value}</p>
                </div>
              )}
              {!d.contributions.length && !d.method && (
                <div className="digest-row wide">
                  <div className="digest-label">内容概览</div>
                  <p>{paper.abstract || d.summary}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {level === "60" && (
          <div
            role="tabpanel"
            className="agent-faq progressive-panel progressive-reading-panel"
          >
            <div className="reading-source">
              <span>{label}</span>
              <small>答案来自每日 Cron 生成的结构化情报摘要</small>
            </div>
            {faqRows.map((row, i) => (
              <details key={`${row.q}-${i}`} open={i === 0}>
                <summary>{row.q}</summary>
                <p>{row.a}</p>
              </details>
            ))}
            {faqRows.length === 0 && (
              <details open>
                <summary>暂无结构化问答</summary>
                <p>{paper.abstract}</p>
              </details>
            )}
          </div>
        )}

        {level === "180" && hasDeep && (
          <div role="tabpanel" className="deep-review-workspace">
            <section className="deep-review" aria-label="全文文本精读">
              <div className="deep-review-heading">
                <span>3 分钟全文分析</span>
                <div>
                  <b>{analysis?.model ?? "Hermes Cron"}</b>
                  <small>
                    v{paper.version || 1} ·{" "}
                    {analysis?.generatedAt ? analysis.generatedAt.slice(0, 10) : "每日生成"}
                  </small>
                </div>
                <button onClick={() => setLevel("15")}>收起 ↑</button>
              </div>

              <div className="deep-review-lead">
                <b>全文核心结论</b>
                <p>{analysis?.keyContribution ?? d.summary}</p>
              </div>

              {(d.coreProblem || d.motivation) && (
                <div className="deep-review-section">
                  <span className="deep-review-index">01</span>
                  <div>
                    <b>研究背景与核心问题</b>
                    {d.motivation && <p>{d.motivation}</p>}
                    {d.coreProblem && <p>{d.coreProblem}</p>}
                  </div>
                </div>
              )}

              {(d.contributions.length > 0 || d.innovations.length > 0) && (
                <div className="deep-review-section insight-section">
                  <span className="deep-review-index">02</span>
                  <div>
                    <b>贡献与创新点</b>
                    <ol className="insight-list">
                      {d.contributions.map((c, i) => (
                        <li key={`c${i}`}>{c}</li>
                      ))}
                      {d.innovations.map((c, i) => (
                        <li key={`i${i}`}>{c}</li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}

              {(d.method || d.results) && (
                <div className="deep-review-section result-section">
                  <span className="deep-review-index">03</span>
                  <div>
                    <b>方法与证据</b>
                    {d.method && <p>{d.method}</p>}
                    {d.results && <p>{d.results}</p>}
                  </div>
                </div>
              )}

              <div className="deep-review-decision">
                <b>怎么读最划算</b>
                <p>
                  {d.value ||
                    "建议先读摘要与引言，再核对实验部分。"}
                </p>
                {analysis?.limitation && <p>{analysis.limitation}</p>}
              </div>
            </section>

            <aside className="deep-review-rail">
              <div className="paper-chat-locked">
                <span>ASK THE PAPER</span>
                <b>本地 Cron 数据快照</b>
                <p>本页数据由 Hermes AI Paper Cron 每日生成并静态部署。</p>
                <a href={paper.pdf ?? paper.link} target="_blank" rel="noreferrer">
                  打开 PDF ↗
                </a>
              </div>
              <nav className="review-rail-links" aria-label="精读快捷操作">
                {paper.pdf && (
                  <a href={paper.pdf} target="_blank" rel="noreferrer">
                    打开 PDF ↗
                  </a>
                )}
                <a href={paper.link} target="_blank" rel="noreferrer">
                  arXiv 原文 ↗
                </a>
              </nav>
            </aside>
          </div>
        )}

        {level === "180" && !hasDeep && (
          <div role="tabpanel" className="deep-review-state missing" aria-live="polite">
            <b>这篇论文暂无全文精读</b>
            <span>
              当前快照仅提供摘要级速读。全文精读会在 Cron 接入 DeepSeek 全文分析后自动补齐。
            </span>
          </div>
        )}

        <div className="paper-footer">
          <div className="paper-actions">
            <a className="action-button" href={paper.link} target="_blank" rel="noreferrer">
              arXiv ↗
            </a>
            {paper.pdf && (
              <a className="action-button" href={paper.pdf} target="_blank" rel="noreferrer">
                PDF ↗
              </a>
            )}
            {paper.repository?.url && (
              <a
                className="action-button"
                href={paper.repository.url}
                target="_blank"
                rel="noreferrer"
              >
                CODE ↗
              </a>
            )}
          </div>
          <button
            className={`action-button${favorite ? " filter-active" : ""}`}
            aria-pressed={favorite}
            onClick={() => onToggleFavorite(paper.id)}
          >
            {favorite ? "★ 已收藏" : "☆ 收藏"}
          </button>
        </div>
      </div>
    </article>
  );
}
