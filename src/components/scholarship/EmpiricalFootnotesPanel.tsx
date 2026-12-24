import React, { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import { EChartBox } from '../EChartBox';
import { useFilters } from '../../context/FilterContext';
import {
  EmpiricalFootnotesData,
  TIER_DISPLAY_LABELS,
  formatNum,
  formatPValue,
  regionColor,
} from './types';

interface Props {
  data: EmpiricalFootnotesData;
}

type SubTab = 'empirical' | 'footnotes' | 'pagerank';

const CITATION_CATS = [
  { key: 'indian_judicial', label: 'Indian Judicial' },
  { key: 'foreign_judicial', label: 'Foreign Judicial' },
  { key: 'western_theorist', label: 'Western Theorists' },
  { key: 'indian_scholar', label: 'Indian Scholars' },
  { key: 'url_blog_news', label: 'URL / Blog / News' },
];

export const EmpiricalFootnotesPanel: React.FC<Props> = ({ data }) => {
  const { theme } = useFilters();
  const isDark = theme === 'dark';

  const [subTab, setSubTab] = useState<SubTab>('empirical');
  const [fnMode, setFnMode] = useState<'article_prevalence_pct' | 'citation_share_pct_all_footnotes'>('article_prevalence_pct');
  const [prTier, setPrTier] = useState<string>('india_flagship');
  const [prType, setPrType] = useState<'bipartite' | 'cocitation'>('bipartite');

  const empChartOption = useMemo<EChartsOption>(() => {
    const sorted = [...data.empirical_and_mirror.tiers]
      .sort((a, b) => b.stat_core_ge3_single_pct - a.stat_core_ge3_single_pct)
      .reverse();

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const idx = (arr[0] as { dataIndex?: number })?.dataIndex ?? 0;
          const r = sorted[idx];
          if (!r) return '';
          return `
            <div style="font-weight:600;margin-bottom:4px;">${r.label}</div>
            <div>Strict <code>stat_core ≥ 3</code>: <b>${r.stat_core_ge3_single_pct.toFixed(2)}%</b> (${r.stat_core_ge3_single_n} / ${formatNum(r.docs_single)})</div>
            <div>Broad Empirical ≥ 2: <b>${r.emp_broad_ge2_single_pct.toFixed(1)}%</b></div>
            <div>Non-US Foreign Courts: <b>${r.foreign_courts_non_us_single_pct.toFixed(2)}%</b></div>
            <div>Mentions India Law: <b>${r.mentions_india_law_single_pct.toFixed(2)}%</b></div>
          `;
        },
      },
      grid: { left: 205, right: 56, top: 16, bottom: 32 },
      xAxis: {
        type: 'value',
        name: 'Single-Article Strict Empirical Rate (stat_core ≥ 3, %)',
        nameLocation: 'middle',
        nameGap: 22,
        axisLabel: { formatter: '{value}%' },
      },
      yAxis: {
        type: 'category',
        data: sorted.map((r) => r.label),
        axisLabel: { fontSize: 11, width: 190, overflow: 'truncate' },
      },
      series: [
        {
          name: 'stat_core >= 3',
          type: 'bar',
          barMaxWidth: 20,
          data: sorted.map((r) => ({
            value: r.stat_core_ge3_single_pct,
            itemStyle: { color: regionColor(r.region, isDark), borderRadius: [0, 3, 3, 0] },
          })),
          label: {
            show: true,
            position: 'right',
            fontSize: 11,
            color: isDark ? '#A8B1BE' : '#47505E',
            formatter: (params: unknown) => {
              const v = (params as { value?: number }).value ?? 0;
              return `${v.toFixed(2)}%`;
            },
          },
        },
      ],
    };
  }, [data.empirical_and_mirror.tiers, isDark]);

  const fnChartOption = useMemo<EChartsOption>(() => {
    const tiers = ['us_control', 'india_flagship', 'india_fast_track'];
    const colors = isDark ? ['#7AA7E0', '#E07A7A', '#E5B567'] : ['#1E3A5F', '#9B2C2C', '#9A5B04'];

    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { bottom: 0 },
      grid: { left: 56, right: 24, top: 24, bottom: 48 },
      xAxis: {
        type: 'category',
        data: CITATION_CATS.map((c) => c.label),
        axisLabel: { fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        name: fnMode === 'article_prevalence_pct' ? '% of Sampled Articles' : '% of All Footnotes',
        axisLabel: { formatter: '{value}%' },
      },
      series: tiers.map((t, idx) => {
        const ts = data.footnotes_citation_colonialism.tier_summary[t];
        return {
          name: TIER_DISPLAY_LABELS[t] || t,
          type: 'bar',
          barMaxWidth: 28,
          itemStyle: { color: colors[idx], borderRadius: [3, 3, 0, 0] },
          data: CITATION_CATS.map((c) => ts?.[fnMode]?.[c.key] ?? 0),
        };
      }),
    };
  }, [data.footnotes_citation_colonialism.tier_summary, fnMode, isDark]);

  const flagshipBreakoutRows = useMemo(() => {
    return Object.entries(data.empirical_and_mirror.india_flagship_repo_breakout).sort(
      (a, b) => b[1].stat_core_ge3_pct - a[1].stat_core_ge3_pct,
    );
  }, [data.empirical_and_mirror.india_flagship_repo_breakout]);

  const activeGraph = data.footnotes_citation_colonialism.pagerank_authority_graphs[prTier];
  const activeRankList =
    prType === 'bipartite'
      ? activeGraph?.top_20_bipartite_pagerank || []
      : activeGraph?.top_20_cocitation_pagerank || [];

  return (
    <div className="space-y-5">
      {/* 3-Tab Sub-Widget Switcher */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-hairline)] pb-3">
        {(
          [
            { id: 'empirical', label: '(a) Empirical Deficit (stat_core ≥ 3)' },
            { id: 'footnotes', label: '(b) 91,152-Footnote Citation Shares' },
            { id: 'pagerank', label: '(c) Top-20 PageRank Authorities' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`px-3 py-1.5 rounded text-xs font-medium border cursor-pointer transition-colors ${
              subTab === tab.id
                ? 'bg-[var(--accent-oxford)] text-white border-[var(--accent-oxford)]'
                : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === 'empirical' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="editorial-card p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
                Generalist NLU Flagships
              </div>
              <div className="text-2xl font-serif-display font-semibold text-[var(--accent-crimson)] mt-1 tabular-nums">
                0.17% <span className="text-sm font-normal text-[var(--ink-muted)]">(1 / 579)</span>
              </div>
              <div className="text-xs text-[var(--ink-secondary)] mt-0.5">
                NUJS LR, NLUD, RMLNLU, NLU Assam combined
              </div>
            </div>
            <div className="editorial-card p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
                Specialist Outlier (GNLU GJLE)
              </div>
              <div className="text-2xl font-serif-display font-semibold text-[var(--accent-teal)] mt-1 tabular-nums">
                8.88% <span className="text-sm font-normal text-[var(--ink-muted)]">(19 / 214)</span>
              </div>
              <div className="text-xs text-[var(--ink-secondary)] mt-0.5">
                Law &amp; Economics specialist drives flagship average (2.01%)
              </div>
            </div>
            <div className="editorial-card p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
                US Control vs Fast-Track Gap
              </div>
              <div className="text-2xl font-serif-display font-semibold text-[var(--accent-oxford)] mt-1 tabular-nums">
                3.48% <span className="text-sm font-normal text-[var(--ink-muted)]">vs 0.44%</span>
              </div>
              <div className="text-xs text-[var(--ink-secondary)] mt-0.5">
                7.9× strict empirical methods deficit
              </div>
            </div>
          </div>

          <div className="editorial-card p-4">
            <h3 className="font-serif-display text-base font-semibold mb-2">
              Single-Article Strict Statistical Methods Rate (stat_core ≥ 3)
            </h3>
            <EChartBox
              option={empChartOption}
              height={440}
              ariaLabel="Strict empirical methods rate across 14 scholarship tiers"
            />
          </div>

          <div className="table-wrapper" tabIndex={0}>
            <table className="editorial-table">
              <caption>India Flagship Repository Breakout: Generalist NLU vs. Specialist Journals</caption>
              <thead>
                <tr>
                  <th>Repository</th>
                  <th>Category</th>
                  <th>Single Articles</th>
                  <th>stat_core ≥ 3 (n)</th>
                  <th>stat_core ≥ 3 (%)</th>
                  <th>Broad Empirical ≥ 2 (%)</th>
                </tr>
              </thead>
              <tbody>
                {flagshipBreakoutRows.map(([repo, r]) => (
                  <tr key={repo}>
                    <th className="font-mono-code text-xs">{repo}</th>
                    <td>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                          r.category === 'specialist'
                            ? 'bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]'
                            : 'bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)]'
                        }`}
                      >
                        {r.category}
                      </span>
                    </td>
                    <td>{formatNum(r.docs_single)}</td>
                    <td>{r.stat_core_ge3_n}</td>
                    <td className="font-semibold">{r.stat_core_ge3_pct.toFixed(2)}%</td>
                    <td>{r.emp_broad_ge2_pct.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'footnotes' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(['us_control', 'india_flagship', 'india_fast_track'] as const).map((tk) => {
              const ts = data.footnotes_citation_colonialism.tier_summary[tk];
              if (!ts) return null;
              return (
                <div key={tk} className="editorial-card p-3.5">
                  <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
                    {TIER_DISPLAY_LABELS[tk]}
                  </div>
                  <div className="text-2xl font-serif-display font-semibold tabular-nums mt-1">
                    {ts.mean_footnotes_per_article.toFixed(1)}{' '}
                    <span className="text-xs font-normal text-[var(--ink-muted)]">fns / article</span>
                  </div>
                  <div className="text-xs text-[var(--ink-secondary)] mt-0.5 tabular-nums">
                    {formatNum(ts.total_footnotes)} total fns ({ts.n_articles_sampled} PDFs) · {ts.mean_footnotes_per_1k_words.toFixed(1)} / 1k words
                  </div>
                </div>
              );
            })}
          </div>

          <div className="editorial-card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-serif-display text-base font-semibold">
                  91,152-Footnote Citation Share &amp; Directional Asymmetry
                </h3>
                <p className="text-xs text-[var(--ink-secondary)]">
                  32.3% of India Flagship articles cite foreign apex courts vs. 1.67% of US Control articles citing Indian courts (~19× directional asymmetry).
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setFnMode('article_prevalence_pct')}
                  className={`px-2.5 py-1 rounded border cursor-pointer ${
                    fnMode === 'article_prevalence_pct'
                      ? 'bg-[var(--accent-oxford)] text-white border-[var(--accent-oxford)]'
                      : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-hairline)]'
                  }`}
                >
                  Article Prevalence %
                </button>
                <button
                  type="button"
                  onClick={() => setFnMode('citation_share_pct_all_footnotes')}
                  className={`px-2.5 py-1 rounded border cursor-pointer ${
                    fnMode === 'citation_share_pct_all_footnotes'
                      ? 'bg-[var(--accent-oxford)] text-white border-[var(--accent-oxford)]'
                      : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-hairline)]'
                  }`}
                >
                  Share of All Footnotes %
                </button>
              </div>
            </div>

            <EChartBox
              option={fnChartOption}
              height={360}
              ariaLabel="Footnote citation share comparison across US control, India flagship, and India fast-track PDFs"
            />
          </div>

          <div className="table-wrapper" tabIndex={0}>
            <table className="editorial-table">
              <caption>Footnote Density Mann-Whitney U Statistical Tests</caption>
              <thead>
                <tr>
                  <th>Comparison</th>
                  <th>Fns/Art MWU p</th>
                  <th>Cohen&apos;s d</th>
                  <th>Fns/1k Words MWU p</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(data.footnotes_citation_colonialism.statistical_tests).map(
                  ([k, st]) => (
                    <tr key={k}>
                      <th className="font-mono-code text-xs">{k}</th>
                      <td className="font-mono-code text-xs">{formatPValue(st.footnotes_per_article_p)}</td>
                      <td className="font-semibold">{st.footnotes_per_article_cohens_d.toFixed(2)}</td>
                      <td className="font-mono-code text-xs">{formatPValue(st.footnotes_per_1k_words_p)}</td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'pagerank' && activeGraph && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['india_flagship', 'us_control', 'india_fast_track'] as const).map((tk) => (
                <button
                  key={tk}
                  type="button"
                  onClick={() => setPrTier(tk)}
                  className={`px-2.5 py-1 rounded text-xs border cursor-pointer ${
                    prTier === tk
                      ? 'bg-[var(--accent-oxford)] text-white border-[var(--accent-oxford)]'
                      : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-hairline)]'
                  }`}
                >
                  {TIER_DISPLAY_LABELS[tk]}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setPrType('bipartite')}
                className={`px-2.5 py-1 rounded border cursor-pointer ${
                  prType === 'bipartite'
                    ? 'bg-[var(--accent-crimson)] text-white border-[var(--accent-crimson)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-hairline)]'
                }`}
              >
                Bipartite PageRank
              </button>
              <button
                type="button"
                onClick={() => setPrType('cocitation')}
                className={`px-2.5 py-1 rounded border cursor-pointer ${
                  prType === 'cocitation'
                    ? 'bg-[var(--accent-crimson)] text-white border-[var(--accent-crimson)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-hairline)]'
                }`}
              >
                Co-Citation PageRank
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="table-wrapper" tabIndex={0}>
              <table className="editorial-table">
                <caption>
                  Top-20 Authorities — {TIER_DISPLAY_LABELS[prTier]} ({activeGraph.n_unique_authorities} nodes, density {activeGraph.cocitation_density.toFixed(3)})
                </caption>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Authority</th>
                    <th>Type</th>
                    <th>PageRank</th>
                    <th>Articles</th>
                    <th>Fns</th>
                  </tr>
                </thead>
                <tbody>
                  {activeRankList.map((a, idx) => (
                    <tr key={`${a.authority}-${idx}`}>
                      <td className="text-xs text-[var(--ink-muted)]">{idx + 1}</td>
                      <th className="text-xs">{a.authority}</th>
                      <td>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                            a.type === 'indian_scholar'
                              ? 'bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]'
                              : 'bg-[var(--accent-oxford-soft)] text-[var(--accent-oxford)]'
                          }`}
                        >
                          {a.type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="font-mono-code text-xs">{a.pagerank.toFixed(4)}</td>
                      <td>{a.article_count}</td>
                      <td>{a.footnote_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="table-wrapper" tabIndex={0}>
              <table className="editorial-table">
                <caption>Top-15 Co-Citation Pairs ({TIER_DISPLAY_LABELS[prTier]})</caption>
                <thead>
                  <tr>
                    <th>Authority A</th>
                    <th>Authority B</th>
                    <th>Co-Cited Arts</th>
                  </tr>
                </thead>
                <tbody>
                  {activeGraph.top_15_cocitation_pairs.map((p, idx) => (
                    <tr key={`${p.authority_a}-${p.authority_b}-${idx}`}>
                      <th className="text-xs">{p.authority_a}</th>
                      <td className="text-xs">{p.authority_b}</td>
                      <td className="font-semibold">{p.co_cited_articles}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
