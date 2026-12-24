import React, { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import { EChartBox } from '../EChartBox';
import { useFilters } from '../../context/FilterContext';
import {
  JudgeMetricKey,
  JudgeModelKey,
  LlmJudgeV2Data,
  formatPValue,
  regionColor,
} from './types';

interface Props {
  data: LlmJudgeV2Data;
}

const METRIC_META: Record<
  JudgeMetricKey,
  { label: string; unit: string; domain: [number, number]; higherBetter: boolean }
> = {
  originality_score: {
    label: 'Originality (1–5)',
    unit: '/ 5',
    domain: [1, 5],
    higherBetter: true,
  },
  descriptive_recap_pct: {
    label: 'Descriptive Recap %',
    unit: '%',
    domain: [30, 100],
    higherBetter: false,
  },
  explainer_tax: {
    label: 'Explainer Tax (0–2)',
    unit: '/ 2',
    domain: [0, 2],
    higherBetter: false,
  },
  foreign_audience_framing: {
    label: 'Foreign Audience Framing (Caveated)',
    unit: '/ 2',
    domain: [0, 1],
    higherBetter: false,
  },
};

export const LlmJudgePanel: React.FC<Props> = ({ data }) => {
  const { theme } = useFilters();
  const isDark = theme === 'dark';

  const [modelKey, setModelKey] = useState<JudgeModelKey>('ensemble');
  const [metricKey, setMetricKey] = useState<JudgeMetricKey>('originality_score');
  const [holmGroup, setHolmGroup] = useState<string>('indian_journals_vs_us_control');

  const sourceMap = useMemo(() => {
    if (modelKey === 'deepseek') return data.model_1_by_tier;
    if (modelKey === 'gemini') return data.model_2_by_tier;
    return data.ensemble_by_tier;
  }, [data, modelKey]);

  const rows = useMemo(() => {
    const list = data.tier_summary_flat.map((flat) => {
      const block = sourceMap[flat.corpus_group];
      const stat = block?.metrics[metricKey];
      return {
        corpus_group: flat.corpus_group,
        label: flat.label,
        region: flat.region,
        venue_type: flat.venue_type,
        n: block?.n ?? flat.n,
        distinct_repos: block?.distinct_repos ?? flat.distinct_repos,
        mean: stat?.mean ?? 0,
        ci_low: stat?.ci95_low ?? 0,
        ci_high: stat?.ci95_high ?? 0,
        sd: stat?.sd ?? 0,
      };
    });
    const meta = METRIC_META[metricKey];
    return list.sort((a, b) => (meta.higherBetter ? b.mean - a.mean : a.mean - b.mean));
  }, [data.tier_summary_flat, sourceMap, metricKey]);

  const forestOption = useMemo<EChartsOption>(() => {
    const ordered = [...rows].reverse();
    const meta = METRIC_META[metricKey];

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const idx = (arr[0] as { dataIndex?: number })?.dataIndex ?? 0;
          const r = ordered[idx];
          if (!r) return '';
          return `
            <div style="font-weight:600;margin-bottom:4px;">${r.label}</div>
            <div>${meta.label}: <b>${r.mean.toFixed(2)}</b> ${meta.unit}</div>
            <div>95% Bootstrap CI: <b>[${r.ci_low.toFixed(2)}, ${r.ci_high.toFixed(2)}]</b></div>
            <div>SD: ${r.sd.toFixed(2)} · N = ${r.n} (${r.distinct_repos} repos)</div>
          `;
        },
      },
      grid: { left: 205, right: 64, top: 20, bottom: 32 },
      xAxis: {
        type: 'value',
        min: meta.domain[0],
        max: meta.domain[1],
        name: meta.label,
        nameLocation: 'middle',
        nameGap: 22,
      },
      yAxis: {
        type: 'category',
        data: ordered.map((r) => r.label),
        axisLabel: { fontSize: 11, width: 190, overflow: 'truncate' },
      },
      series: [
        {
          name: '95% Bootstrap CI',
          type: 'custom',
          renderItem: (_params, api) => {
            const yIdx = api.value(0) as number;
            const low = api.coord([api.value(1) as number, yIdx]);
            const high = api.coord([api.value(2) as number, yIdx]);
            const row = ordered[yIdx];
            const color = regionColor(row?.region || 'India', isDark);
            const cap = 5;
            return {
              type: 'group',
              children: [
                {
                  type: 'line',
                  shape: { x1: low[0], y1: low[1], x2: high[0], y2: high[1] },
                  style: { stroke: color, lineWidth: 2.2 },
                },
                {
                  type: 'line',
                  shape: { x1: low[0], y1: low[1] - cap, x2: low[0], y2: low[1] + cap },
                  style: { stroke: color, lineWidth: 2 },
                },
                {
                  type: 'line',
                  shape: { x1: high[0], y1: high[1] - cap, x2: high[0], y2: high[1] + cap },
                  style: { stroke: color, lineWidth: 2 },
                },
              ],
            };
          },
          data: ordered.map((r, i) => [i, r.ci_low, r.ci_high]),
          z: 2,
        },
        {
          name: 'Mean',
          type: 'scatter',
          symbolSize: 10,
          data: ordered.map((r) => ({
            value: r.mean,
            itemStyle: {
              color: regionColor(r.region, isDark),
              borderColor: isDark ? '#0E1116' : '#FFFFFF',
              borderWidth: 1.5,
            },
          })),
          label: {
            show: true,
            position: 'right',
            distance: 10,
            fontSize: 11,
            color: isDark ? '#ECEAE4' : '#14181F',
            formatter: (params: unknown) => {
              const v = (params as { value?: number }).value ?? 0;
              return metricKey === 'descriptive_recap_pct'
                ? `${v.toFixed(1)}%`
                : v.toFixed(2);
            },
          },
          z: 3,
        },
      ],
    };
  }, [rows, metricKey, isDark]);

  const holmRows = useMemo(() => {
    return (data.mann_whitney_holm[holmGroup] || []).filter(
      (r) => r.metric === metricKey,
    );
  }, [data.mann_whitney_holm, holmGroup, metricKey]);

  return (
    <div className="space-y-5">
      {/* Model & Metric Controls */}
      <div className="editorial-card p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold mr-1">
              Model:
            </span>
            {(
              [
                { id: 'ensemble', label: '2-Model Ensemble' },
                { id: 'deepseek', label: 'DeepSeek V4.1 Flash' },
                { id: 'gemini', label: 'Gemini 3.1 Flash Lite' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setModelKey(opt.id)}
                className={`px-2.5 py-1 rounded text-xs border cursor-pointer ${
                  modelKey === opt.id
                    ? 'bg-[var(--accent-oxford)] text-white border-[var(--accent-oxford)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-hairline)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold mr-1">
              Metric:
            </span>
            {(['originality_score', 'descriptive_recap_pct', 'explainer_tax', 'foreign_audience_framing'] as const).map(
              (m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMetricKey(m)}
                  className={`px-2.5 py-1 rounded text-xs border cursor-pointer ${
                    metricKey === m
                      ? 'bg-[var(--accent-crimson)] text-white border-[var(--accent-crimson)]'
                      : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-hairline)]'
                  }`}
                >
                  {METRIC_META[m].label}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="text-xs text-[var(--ink-secondary)] flex flex-wrap items-center gap-2">
          <span
            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
              data.verdict[metricKey].startsWith('ROCK-SOLID')
                ? 'bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]'
                : data.verdict[metricKey].startsWith('SOLID')
                  ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                  : 'bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)]'
            }`}
          >
            {data.verdict[metricKey]}
          </span>
          <span>
            N = {data.meta.n_paired_articles} repo-stratified paired articles ({data.meta.n_tiers} tiers × 30), {data.meta.bootstrap_resamples.toLocaleString()} bootstrap resamples.
          </span>
        </div>

        <EChartBox
          option={forestOption}
          height={370}
          ariaLabel="9-tier LLM-as-a-judge forest plot with 95% bootstrap confidence intervals"
        />
      </div>

      {/* Holm-Corrected Parity Badges & Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="editorial-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif-display text-base font-semibold">
              Holm-Corrected Mann-Whitney Tests
            </h3>
            <select
              aria-label="Select Holm comparison group"
              value={holmGroup}
              onChange={(e) => setHolmGroup(e.target.value)}
              className="px-2 py-1 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
            >
              <option value="indian_journals_vs_us_control">Indian Journals vs US Control</option>
              <option value="indian_blogs_vs_us_uk_control_blogs">Indian Blogs vs US/UK Blogs (Parity)</option>
              <option value="all_indian_tiers_vs_us_control">All Indian Tiers vs US Control</option>
            </select>
          </div>

          <div className="table-wrapper" tabIndex={0}>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>Comparison</th>
                  <th>Diff</th>
                  <th>Cliff&apos;s δ</th>
                  <th>p (Holm)</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {holmRows.map((r, i) => (
                  <tr key={`${r.tier}-${r.control}-${i}`}>
                    <th className="font-mono-code text-xs">
                      {r.tier} vs {r.control}
                    </th>
                    <td>{r.diff >= 0 ? `+${r.diff.toFixed(2)}` : r.diff.toFixed(2)}</td>
                    <td>{r.cliffs_delta.toFixed(2)}</td>
                    <td className="font-mono-code text-xs">{formatPValue(r.p_holm)}</td>
                    <td>
                      {r.sig_holm_05 ? (
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)]">
                          Sig. Gap
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]">
                          Parity (ns)
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Inter-Model IRR Scorecard */}
        <div className="editorial-card p-4 space-y-3">
          <div>
            <h3 className="font-serif-display text-base font-semibold">
              Inter-Model IRR Scorecard (N = {data.inter_model_irr.n_paired} Paired)
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              Agreement between <span className="font-mono-code">{data.meta.model_1}</span> and <span className="font-mono-code">{data.meta.model_2}</span>.
            </p>
          </div>

          <div className="table-wrapper" tabIndex={0}>
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>Spearman ρ</th>
                  <th>QWK</th>
                  <th>MAE</th>
                  <th>Within Tol.</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(data.inter_model_irr.metrics) as JudgeMetricKey[]).map((m) => {
                  const irr = data.inter_model_irr.metrics[m];
                  return (
                    <tr key={m}>
                      <th className="text-xs">{METRIC_META[m].label}</th>
                      <td className="font-semibold">{irr.spearman_rho.toFixed(3)}</td>
                      <td>{irr.qwk !== null ? irr.qwk.toFixed(3) : '—'}</td>
                      <td>{irr.mae.toFixed(2)}</td>
                      <td>
                        {irr.within_tol_pct.toFixed(1)}% (±{irr.tolerance})
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
