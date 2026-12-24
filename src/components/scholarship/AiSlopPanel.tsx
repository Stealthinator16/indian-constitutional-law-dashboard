import React, { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import { EChartBox, EDITORIAL_PALETTE_DARK, EDITORIAL_PALETTE_LIGHT } from '../EChartBox';
import { useFilters } from '../../context/FilterContext';
import {
  AiSlopData,
  TIER_DISPLAY_LABELS,
  formatNum,
  formatPValue,
  regionColor,
} from './types';

interface Props {
  data: AiSlopData;
}

const DEFAULT_SELECTED_TIERS = [
  'india_fast_track',
  'india_firm_blog',
  'india_flagship',
  'india_nlu_blog',
  'high_signal_blog',
  'us_control',
  'us_control_blog',
];

export const AiSlopPanel: React.FC<Props> = ({ data }) => {
  const { theme } = useFilters();
  const isDark = theme === 'dark';

  const [trajMetric, setTrajMetric] = useState<'llm_per_10k' | 'boil_per_10k'>('llm_per_10k');
  const [show2026Caveated, setShow2026Caveated] = useState<boolean>(false);
  const [expandedTier, setExpandedTier] = useState<string>('india_fast_track');

  const years = useMemo(
    () => (show2026Caveated ? [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026] : [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025]),
    [show2026Caveated],
  );

  const trajectoryOption = useMemo<EChartsOption>(() => {
    const palette = isDark ? EDITORIAL_PALETTE_DARK : EDITORIAL_PALETTE_LIGHT;
    const series: EChartsOption['series'] = [];

    DEFAULT_SELECTED_TIERS.forEach((tierKey, idx) => {
      const pts = data.trajectories_2018_2025[tierKey] || [];
      const ptMap = new Map(pts.map((p) => [p.year, p]));
      const color = palette[idx % palette.length];
      const name = TIER_DISPLAY_LABELS[tierKey] || tierKey;

      const mainValues = years.map((y) => {
        if (y === 2026) return null;
        return ptMap.get(y)?.[trajMetric] ?? null;
      });

      series.push({
        name,
        type: 'line',
        smooth: 0.15,
        symbolSize: 6,
        lineStyle: { width: tierKey === 'us_control' || tierKey === 'india_fast_track' ? 2.6 : 1.8, color },
        itemStyle: { color },
        data: mainValues,
        markLine:
          idx === 0
            ? {
                symbol: ['none', 'none'],
                silent: true,
                lineStyle: {
                  color: isDark ? '#E5B567' : '#9A5B04',
                  type: 'dashed',
                  width: 1.5,
                },
                label: {
                  formatter: 'Nov 2022\nChatGPT',
                  position: 'insideEndTop',
                  fontSize: 10,
                  color: isDark ? '#E5B567' : '#9A5B04',
                },
                data: [{ xAxis: '2022' }],
              }
            : undefined,
      });

      if (show2026Caveated && data.trajectories_2026_caveated[tierKey]) {
        const pt2025 = ptMap.get(2025)?.[trajMetric] ?? null;
        const pt2026 = data.trajectories_2026_caveated[tierKey][trajMetric] ?? null;
        const extData = years.map((y) => {
          if (y === 2025) return pt2025;
          if (y === 2026) return pt2026;
          return null;
        });
        series.push({
          name: `${name} (2026 caveated)`,
          type: 'line',
          symbol: 'emptyCircle',
          symbolSize: 6,
          lineStyle: { width: 1.5, type: 'dashed', color },
          itemStyle: { color },
          data: extData,
          tooltip: { show: true },
        });
      }
    });

    return {
      tooltip: { trigger: 'axis' },
      legend: {
        type: 'scroll',
        bottom: 0,
        data: DEFAULT_SELECTED_TIERS.map((k) => TIER_DISPLAY_LABELS[k] || k),
      },
      grid: { left: 54, right: 20, top: 28, bottom: 54 },
      xAxis: {
        type: 'category',
        data: years.map(String),
      },
      yAxis: {
        type: 'value',
        name: trajMetric === 'llm_per_10k' ? 'LLM Telltales / 10k words' : 'AI Boilerplate / 10k words',
        nameGap: 10,
      },
      series,
    };
  }, [data, years, trajMetric, show2026Caveated, isDark]);

  const sortedBalancedTiers = useMemo(
    () =>
      [...data.balanced_panel_tiers].sort(
        (a, b) => b.fixed_weight_llm_ratio - a.fixed_weight_llm_ratio,
      ),
    [data.balanced_panel_tiers],
  );

  const multiplierOption = useMemo<EChartsOption>(() => {
    const ordered = [...sortedBalancedTiers].reverse();
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const idx = (arr[0] as { dataIndex?: number })?.dataIndex ?? 0;
          const t = ordered[idx];
          if (!t) return '';
          return `
            <div style="font-weight:600;margin-bottom:4px;">${t.label}</div>
            <div>Balanced Repos: <b>${t.n_balanced_repos}</b> (${formatNum(t.n_docs_pre)} pre → ${formatNum(t.n_docs_post)} post)</div>
            <div>LLM Telltale Ratio: <b>${t.fixed_weight_llm_ratio.toFixed(2)}×</b> (p = ${formatPValue(t.pooled_p_llm_mwu)})</div>
            <div>AI Boilerplate Ratio: <b>${t.fixed_weight_boil_ratio.toFixed(2)}×</b> (p = ${formatPValue(t.pooled_p_boil_mwu)})</div>
            <div>DiD vs US Control: <b>+${t.did_llm_vs_us_control_10k.toFixed(2)}</b> / 10k</div>
          `;
        },
      },
      legend: { bottom: 0 },
      grid: { left: 175, right: 32, top: 20, bottom: 48 },
      xAxis: {
        type: 'value',
        name: '2024–25 / 2021–22 Multiplier',
        nameLocation: 'middle',
        nameGap: 22,
        axisLabel: { formatter: '{value}×' },
      },
      yAxis: {
        type: 'category',
        data: ordered.map((t) => t.label),
        axisLabel: { fontSize: 11, width: 165, overflow: 'truncate' },
      },
      series: [
        {
          name: 'LLM Telltales',
          type: 'bar',
          barMaxWidth: 10,
          data: ordered.map((t) => ({
            value: t.fixed_weight_llm_ratio,
            tierKey: t.corpus_group,
            itemStyle: { color: regionColor(t.region, isDark), borderRadius: [0, 2, 2, 0] },
          })),
          markLine: {
            symbol: ['none', 'none'],
            silent: true,
            lineStyle: { color: isDark ? '#7E8898' : '#6B7280', type: 'dashed' },
            label: { formatter: '1.0× (No Change)', fontSize: 10 },
            data: [{ xAxis: 1.0 }],
          },
        },
        {
          name: 'AI Boilerplate',
          type: 'bar',
          barMaxWidth: 10,
          data: ordered.map((t) => ({
            value: t.fixed_weight_boil_ratio,
            tierKey: t.corpus_group,
            itemStyle: { color: isDark ? '#E5B567' : '#9A5B04', borderRadius: [0, 2, 2, 0] },
          })),
        },
      ],
    };
  }, [sortedBalancedTiers, isDark]);

  const perRepoRows = useMemo(() => {
    return Object.values(data.per_repo_balanced_panel)
      .filter((r) => !expandedTier || r.corpus_group === expandedTier)
      .sort((a, b) => b.llm_ratio - a.llm_ratio);
  }, [data.per_repo_balanced_panel, expandedTier]);

  return (
    <div className="space-y-5">
      <div className="editorial-surface p-3.5 text-xs text-[var(--ink-secondary)] flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[var(--accent-teal-soft)] text-[var(--accent-teal)] mr-2">
            {data.verdict}
          </span>
          {data.temporal_window_note}
        </div>
      </div>

      {/* Dual-panel chart grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="editorial-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif-display text-base font-semibold">
              2018–{show2026Caveated ? '2026' : '2025'} Trajectory
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setTrajMetric('llm_per_10k')}
                className={`px-2 py-1 rounded border cursor-pointer ${
                  trajMetric === 'llm_per_10k'
                    ? 'bg-[var(--accent-oxford)] text-white border-[var(--accent-oxford)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-hairline)]'
                }`}
              >
                LLM Telltales
              </button>
              <button
                type="button"
                onClick={() => setTrajMetric('boil_per_10k')}
                className={`px-2 py-1 rounded border cursor-pointer ${
                  trajMetric === 'boil_per_10k'
                    ? 'bg-[var(--accent-oxford)] text-white border-[var(--accent-oxford)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-hairline)]'
                }`}
              >
                AI Boilerplate
              </button>
              <label className="inline-flex items-center gap-1.5 cursor-pointer ml-1">
                <input
                  type="checkbox"
                  checked={show2026Caveated}
                  onChange={(e) => setShow2026Caveated(e.target.checked)}
                />
                <span>2026 Caveated</span>
              </label>
            </div>
          </div>

          <EChartBox
            option={trajectoryOption}
            height={390}
            ariaLabel="Post-ChatGPT LLM telltale and boilerplate trajectories from 2018 to 2025"
          />
        </div>

        <div className="editorial-card p-4 space-y-3">
          <div>
            <h3 className="font-serif-display text-base font-semibold">
              Balanced-Panel Multipliers (2021–22 → 2024–25)
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              Fixed-weight within-repo DiD inside identical repositories. Click any tier bar to inspect its repositories below.
            </p>
          </div>
          <EChartBox
            option={multiplierOption}
            height={390}
            onChartClick={(params: unknown) => {
              const key = (params as { data?: { tierKey?: string } })?.data?.tierKey;
              if (key) setExpandedTier(key);
            }}
            ariaLabel="Balanced-panel within-repo post-ChatGPT multipliers across 14 tiers"
          />
        </div>
      </div>

      {/* Expandable Per-Repo Drilldown */}
      <div className="editorial-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif-display text-base font-semibold">
              Per-Repository Balanced-Panel Drilldown ({perRepoRows.length} repos)
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              Filter by tier to verify that the post-ChatGPT surge occurs inside individual repositories rather than from composition shift.
            </p>
          </div>
          <select
            aria-label="Filter balanced-panel repositories by tier"
            value={expandedTier}
            onChange={(e) => setExpandedTier(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
          >
            <option value="">All 85 Balanced Repos</option>
            {sortedBalancedTiers.map((t) => (
              <option key={t.corpus_group} value={t.corpus_group}>
                {t.label} ({t.n_balanced_repos} repos · {t.fixed_weight_llm_ratio.toFixed(2)}×)
              </option>
            ))}
          </select>
        </div>

        <div className="table-wrapper max-h-80" tabIndex={0}>
          <table className="editorial-table">
            <thead>
              <tr>
                <th>Repository</th>
                <th>Tier</th>
                <th>Pre / Post Docs</th>
                <th>LLM Pre → Post (/10k)</th>
                <th>LLM Ratio</th>
                <th>MWU p (LLM)</th>
                <th>Boilerplate Ratio</th>
              </tr>
            </thead>
            <tbody>
              {perRepoRows.map((r) => (
                <tr key={`${r.corpus_group}|${r.source_repo}`}>
                  <th className="font-mono-code text-xs">{r.source_repo}</th>
                  <td className="text-xs text-[var(--ink-secondary)]">{r.corpus_group}</td>
                  <td className="text-xs">
                    {formatNum(r.n_pre)} → {formatNum(r.n_post)}
                  </td>
                  <td className="text-xs">
                    {r.llm_pre_10k.toFixed(2)} → <b>{r.llm_post_10k.toFixed(2)}</b>
                  </td>
                  <td
                    className={`font-semibold ${
                      r.llm_ratio >= 2.0
                        ? 'text-[var(--accent-crimson)]'
                        : 'text-[var(--ink-primary)]'
                    }`}
                  >
                    {r.llm_ratio.toFixed(2)}×
                  </td>
                  <td className="font-mono-code text-xs">{formatPValue(r.p_llm_mwu)}</td>
                  <td className="text-xs">{r.boil_ratio.toFixed(2)}×</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
