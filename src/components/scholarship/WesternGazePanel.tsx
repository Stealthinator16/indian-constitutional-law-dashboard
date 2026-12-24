import React, { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import { EChartBox } from '../EChartBox';
import { useFilters } from '../../context/FilterContext';
import {
  WesternGazeData,
  WesternGazeMetric,
  WesternGazeSlice,
  WesternGazeTest,
  formatNum,
  formatPValue,
  regionColor,
} from './types';

interface Props {
  data: WesternGazeData;
}

const SLICE_OPTIONS: Array<{ id: WesternGazeSlice; label: string }> = [
  { id: 'single_2020_2026_reliable', label: 'Single-Article 2020–26 Reliable' },
  { id: 'single_article', label: 'Single-Article Only' },
  { id: 'all_clean', label: 'All Clean Non-OCR' },
];

const METRIC_OPTIONS: Array<{ id: WesternGazeMetric; label: string }> = [
  { id: 'micro_rate_pct', label: 'Micro Rate %' },
  { id: 'macro_mean_pct', label: 'Doc-Mean %' },
  { id: 'constitution_pct', label: 'Constitution %' },
  { id: 'supreme_court_pct', label: 'Supreme Court %' },
  { id: 'legislature_pct', label: 'Legislature %' },
];

export const WesternGazePanel: React.FC<Props> = ({ data }) => {
  const { theme } = useFilters();
  const isDark = theme === 'dark';

  const [slice, setSlice] = useState<WesternGazeSlice>('single_2020_2026_reliable');
  const [metric, setMetric] = useState<WesternGazeMetric>('micro_rate_pct');
  const [showBluebookBound, setShowBluebookBound] = useState<boolean>(true);

  const rows = useMemo(() => {
    const raw = data.tables[slice] || [];
    return [...raw].sort((a, b) => (b[metric] ?? 0) - (a[metric] ?? 0));
  }, [data.tables, slice, metric]);

  const usControlRow = useMemo(
    () => (data.tables[slice] || []).find((r) => r.corpus_group === 'us_control'),
    [data.tables, slice],
  );

  const bluebookBound = usControlRow?.bluebook_adjusted_micro_pct ?? 9.57;

  const testsByTier = useMemo(() => {
    const map: Record<string, WesternGazeTest> = {};
    const sliceTests = data.hypothesis_tests[slice] || {};
    for (const t of Object.values(sliceTests)) {
      if (!map[t.g2] || t.g1 === 'us_control') {
        map[t.g2] = t;
      }
    }
    return map;
  }, [data.hypothesis_tests, slice]);

  const chartOption = useMemo<EChartsOption>(() => {
    const ordered = [...rows].reverse();
    const metricLabel = METRIC_OPTIONS.find((m) => m.id === metric)?.label || metric;

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const idx = (arr[0] as { dataIndex?: number })?.dataIndex ?? 0;
          const r = ordered[idx];
          if (!r) return '';
          const ht = testsByTier[r.corpus_group];
          const testHtml = ht
            ? `<div style="margin-top:6px;padding-top:4px;border-top:1px solid #8883;">
                vs <b>${ht.g1}</b>: <b>${ht.ratio_g2_over_g1.toFixed(2)}×</b><br/>
                χ² = ${ht.chi2.toFixed(1)} (p = ${formatPValue(ht.p_chi2)})<br/>
                MWU p = ${formatPValue(ht.p_mwu)}
              </div>`
            : '';
          return `
            <div style="font-weight:600;margin-bottom:4px;">${r.label}</div>
            <div>${metricLabel}: <b>${r[metric].toFixed(2)}%</b></div>
            <div>Micro: <b>${r.micro_rate_pct.toFixed(2)}%</b> · Doc-Mean: <b>${r.macro_mean_pct.toFixed(2)}%</b></div>
            <div>Constitution: ${r.constitution_pct.toFixed(1)}% · SC: ${r.supreme_court_pct.toFixed(1)}% · Legis: ${r.legislature_pct.toFixed(1)}%</div>
            <div>Docs w/ mentions: <b>${formatNum(r.docs_with_mentions)}</b> / ${formatNum(r.n_docs)}</div>
            ${testHtml}
          `;
        },
      },
      grid: { left: 205, right: 64, top: 24, bottom: 32 },
      xAxis: {
        type: 'value',
        name: `${metricLabel} (%)`,
        nameLocation: 'middle',
        nameGap: 22,
        axisLabel: { formatter: '{value}%' },
      },
      yAxis: {
        type: 'category',
        data: ordered.map((r) => r.label),
        axisLabel: { fontSize: 11, width: 190, overflow: 'truncate' },
      },
      series: [
        {
          name: metricLabel,
          type: 'bar',
          barMaxWidth: 20,
          data: ordered.map((r) => ({
            value: r[metric],
            itemStyle: {
              color: regionColor(r.region, isDark),
              borderRadius: [0, 3, 3, 0],
            },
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
          markLine:
            showBluebookBound && metric === 'micro_rate_pct'
              ? {
                  symbol: ['none', 'none'],
                  silent: false,
                  lineStyle: {
                    color: isDark ? '#E5B567' : '#9A5B04',
                    type: 'dashed',
                    width: 2,
                  },
                  label: {
                    formatter: `Adversarial Bluebook Bound (${bluebookBound.toFixed(2)}%)`,
                    position: 'insideEndTop',
                    color: isDark ? '#E5B567' : '#9A5B04',
                    fontSize: 11,
                    fontWeight: 600,
                  },
                  data: [{ xAxis: bluebookBound }],
                }
              : undefined,
        },
      ],
    };
  }, [rows, metric, isDark, showBluebookBound, bluebookBound, testsByTier]);

  return (
    <div className="space-y-5">
      {/* Validation Banner */}
      <div className="editorial-surface p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]">
              {data.verdict}
            </span>
            <span className="text-xs font-medium text-[var(--ink-secondary)]">
              Manual Precision: {data.manual_validation.domestic_accuracy_pct}% (n={data.manual_validation.sample_n}; Qualified {data.manual_validation.qualified_precision}, Unqualified {data.manual_validation.unqualified_precision})
            </span>
          </div>
          <p className="text-xs text-[var(--ink-secondary)]">
            {data.manual_validation.bluebook_sensitivity_note}
          </p>
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showBluebookBound}
            onChange={(e) => setShowBluebookBound(e.target.checked)}
            disabled={metric !== 'micro_rate_pct'}
            className="rounded"
          />
          <span>
            Adversarial Bluebook Bound ({bluebookBound.toFixed(2)}%)
          </span>
        </label>
      </div>

      {/* Controls */}
      <div className="editorial-card p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold mr-1">
              Slice:
            </span>
            {SLICE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSlice(opt.id)}
                className={`px-2.5 py-1 rounded text-xs border cursor-pointer transition-colors ${
                  slice === opt.id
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
            {METRIC_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMetric(opt.id)}
                className={`px-2.5 py-1 rounded text-xs border cursor-pointer transition-colors ${
                  metric === opt.id
                    ? 'bg-[var(--accent-crimson)] text-white border-[var(--accent-crimson)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-hairline)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <EChartBox
          option={chartOption}
          height={460}
          ariaLabel="Western Gaze domestic qualification gradient across 14 tiers"
        />
      </div>

      {/* Pairwise Hypothesis Tests Table */}
      <div className="table-wrapper" tabIndex={0}>
        <table className="editorial-table">
          <caption>
            Pairwise Hypothesis Tests ({SLICE_OPTIONS.find((s) => s.id === slice)?.label})
          </caption>
          <thead>
            <tr>
              <th>Comparison</th>
              <th>Control Micro %</th>
              <th>Indian Tier Micro %</th>
              <th>Ratio</th>
              <th>χ²</th>
              <th>p (χ²)</th>
              <th>p (MWU)</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(data.hypothesis_tests[slice] || {}).map(([key, t]) => (
              <tr key={key}>
                <th className="font-mono-code text-xs">
                  {t.g2} <span className="text-[var(--ink-muted)]">vs</span> {t.g1}
                </th>
                <td>{t.g1_micro_pct.toFixed(2)}%</td>
                <td className="font-semibold">{t.g2_micro_pct.toFixed(2)}%</td>
                <td className="font-semibold text-[var(--accent-crimson)]">
                  {t.ratio_g2_over_g1.toFixed(2)}×
                </td>
                <td>{t.chi2.toFixed(1)}</td>
                <td className="font-mono-code text-xs">{formatPValue(t.p_chi2)}</td>
                <td className="font-mono-code text-xs">{formatPValue(t.p_mwu)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
