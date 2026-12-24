import React, { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import { EChartBox, EDITORIAL_PALETTE_DARK, EDITORIAL_PALETTE_LIGHT } from '../EChartBox';
import { useFilters } from '../../context/FilterContext';
import {
  TopicsDoctrinalData,
  VENUE_DISPLAY_LABELS,
  formatNum,
  formatPValue,
} from './types';

interface Props {
  data: TopicsDoctrinalData;
}

const DEFAULT_VENUES = [
  'iclp',
  'scobserver',
  'india_flagship',
  'india_nlu_blog',
  'high_signal_blog',
  'us_control_blog',
  'uk_comparative_blog',
];

export const TopicsDoctrinalPanel: React.FC<Props> = ({ data }) => {
  const { theme } = useFilters();
  const isDark = theme === 'dark';

  const [hideArtifact, setHideArtifact] = useState<boolean>(true);
  const [ratioKey, setRatioKey] = useState<'india_pooled_over_us' | 'india_flagship_over_us' | 'india_fast_track_over_us'>('india_pooled_over_us');
  const [doctrinalMetric, setDoctrinalMetric] = useState<'external_per_10k' | 'internal_per_10k' | 'external_share_pct'>('external_per_10k');
  const [selectedVenues, setSelectedVenues] = useState<string[]>(DEFAULT_VENUES);

  const visibleTopics = useMemo(() => {
    return data.topic_blindspots.topics
      .filter((t) => !(hideArtifact && t.is_artifact))
      .map((t) => {
        const ratio = t.india_vs_us_ratio_soft[ratioKey] ?? 1;
        const log2Ratio = Math.log2(Math.max(0.02, ratio));
        return { ...t, ratio, log2Ratio };
      })
      .sort((a, b) => a.log2Ratio - b.log2Ratio);
  }, [data.topic_blindspots.topics, hideArtifact, ratioKey]);

  const topicOption = useMemo<EChartsOption>(() => {
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const idx = (arr[0] as { dataIndex?: number })?.dataIndex ?? 0;
          const t = visibleTopics[idx];
          if (!t) return '';
          return `
            <div style="font-weight:600;margin-bottom:4px;">Topic ${t.topic_id}: ${t.label}</div>
            <div>India / US Soft Ratio: <b>${t.ratio.toFixed(2)}×</b> (log₂ = ${t.log2Ratio >= 0 ? '+' : ''}${t.log2Ratio.toFixed(2)})</div>
            <div>US Control: <b>${(t.soft_share_pct.us_control ?? 0).toFixed(2)}%</b> · India Pooled: <b>${(t.soft_share_pct.india_pooled_4tier_mean ?? 0).toFixed(2)}%</b></div>
            <div style="margin-top:6px;max-width:300px;white-space:normal;font-size:11px;opacity:0.85;">
              <b>Top Keywords:</b> ${t.top_12_keywords.join(', ')}
            </div>
          `;
        },
      },
      grid: { left: 265, right: 54, top: 20, bottom: 32 },
      xAxis: {
        type: 'value',
        name: 'log₂(India Share / US Control Share)  [← US Blind Spot | India Over-Indexed →]',
        nameLocation: 'middle',
        nameGap: 22,
      },
      yAxis: {
        type: 'category',
        data: visibleTopics.map((t) => `T${t.topic_id}: ${t.label}`),
        axisLabel: { fontSize: 11, width: 250, overflow: 'truncate' },
      },
      series: [
        {
          name: 'log2 Ratio',
          type: 'bar',
          barMaxWidth: 18,
          data: visibleTopics.map((t) => ({
            value: Number(t.log2Ratio.toFixed(3)),
            itemStyle: {
              color: t.is_artifact
                ? isDark
                  ? '#E5B567'
                  : '#9A5B04'
                : t.log2Ratio >= 0
                  ? isDark
                    ? '#E07A7A'
                    : '#9B2C2C'
                  : isDark
                    ? '#7AA7E0'
                    : '#1E3A5F',
              borderRadius: t.log2Ratio >= 0 ? [0, 3, 3, 0] : [3, 0, 0, 3],
            },
          })),
          label: {
            show: true,
            position: 'outside',
            fontSize: 10,
            color: isDark ? '#A8B1BE' : '#47505E',
            formatter: (params: unknown) => {
              const idx = (params as { dataIndex?: number }).dataIndex ?? 0;
              const t = visibleTopics[idx];
              return t ? `${t.ratio.toFixed(2)}×` : '';
            },
          },
        },
      ],
    };
  }, [visibleTopics, isDark]);

  const years = useMemo(
    () => Array.from({ length: 14 }, (_, i) => String(2013 + i)),
    [],
  );

  const doctrinalOption = useMemo<EChartsOption>(() => {
    const palette = isDark ? EDITORIAL_PALETTE_DARK : EDITORIAL_PALETTE_LIGHT;
    const metricName =
      doctrinalMetric === 'external_per_10k'
        ? 'External Institutional Realism / 10k'
        : doctrinalMetric === 'internal_per_10k'
          ? 'Internal Doctrinal Critique / 10k'
          : 'External Share of Critique (%)';

    return {
      tooltip: { trigger: 'axis' },
      legend: { type: 'scroll', bottom: 0 },
      grid: { left: 56, right: 24, top: 32, bottom: 54 },
      xAxis: {
        type: 'category',
        data: years,
      },
      yAxis: {
        type: 'value',
        name: metricName,
        nameGap: 10,
        axisLabel: {
          formatter: doctrinalMetric === 'external_share_pct' ? '{value}%' : '{value}',
        },
      },
      series: selectedVenues.map((vk, idx) => {
        const venue = data.doctrinal_abandonment.venues[vk];
        const color = palette[idx % palette.length];
        return {
          name: VENUE_DISPLAY_LABELS[vk] || vk,
          type: 'line',
          smooth: 0.15,
          connectNulls: true,
          symbolSize: 5,
          lineStyle: { width: 2, color },
          itemStyle: { color },
          data: years.map((y) => {
            const pt = venue?.yearly?.[y];
            if (!pt || pt.docs < 5) return null;
            return pt[doctrinalMetric];
          }),
          markLine:
            idx === 0
              ? {
                  symbol: ['none', 'none'],
                  silent: true,
                  lineStyle: { color: isDark ? '#E5B567' : '#9A5B04', type: 'dashed', width: 1.2 },
                  label: { fontSize: 10, color: isDark ? '#E5B567' : '#9A5B04' },
                  data: [
                    { xAxis: '2015', name: 'NJAC' },
                    { xAxis: '2019', name: '2019 Crisis' },
                    { xAxis: '2024', name: '2024–25' },
                  ],
                }
              : undefined,
        };
      }),
    };
  }, [data.doctrinal_abandonment.venues, selectedVenues, doctrinalMetric, years, isDark]);

  const toggleVenue = (vk: string) => {
    setSelectedVenues((prev) =>
      prev.includes(vk) ? (prev.length > 1 ? prev.filter((x) => x !== vk) : prev) : [...prev, vk],
    );
  };

  return (
    <div className="space-y-5">
      {/* 18-Topic Diverging Bar */}
      <div className="editorial-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif-display text-lg font-semibold">
              18-Topic NMF Blind Spots: India vs. US Control (N = {formatNum(data.topic_blindspots.metadata.total_sampled_docs)} docs)
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              Diverging log₂ ratio of topic soft-share. Hover any bar for top-12 TF-IDF keywords.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              aria-label="Select India comparison tier for topic ratio"
              value={ratioKey}
              onChange={(e) => setRatioKey(e.target.value as typeof ratioKey)}
              className="px-2.5 py-1 rounded border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
            >
              <option value="india_pooled_over_us">India Pooled vs US Control</option>
              <option value="india_flagship_over_us">India Flagship vs US Control</option>
              <option value="india_fast_track_over_us">India Fast-Track vs US Control</option>
            </select>
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none px-2 py-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <input
                type="checkbox"
                checked={hideArtifact}
                onChange={(e) => setHideArtifact(e.target.checked)}
              />
              <span>Hide Artifact Topic 9</span>
            </label>
          </div>
        </div>

        <EChartBox
          option={topicOption}
          height={Math.max(420, visibleTopics.length * 26 + 56)}
          ariaLabel="Diverging bar chart of India vs US legal scholarship topic ratios"
        />
      </div>

      {/* 2013-2026 Doctrinal Abandonment Timeline */}
      <div className="editorial-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif-display text-lg font-semibold">
              2013–2026 Internal Doctrinal vs. External Institutional-Realism Timeline
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              Years with fewer than 5 documents per venue are omitted to prevent small-N noise.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(
              [
                { id: 'external_per_10k', label: 'External Realism (/10k)' },
                { id: 'internal_per_10k', label: 'Internal Doctrinal (/10k)' },
                { id: 'external_share_pct', label: 'External Share (%)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDoctrinalMetric(opt.id)}
                className={`px-2.5 py-1 rounded border cursor-pointer ${
                  doctrinalMetric === opt.id
                    ? 'bg-[var(--accent-oxford)] text-white border-[var(--accent-oxford)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-hairline)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {Object.keys(data.doctrinal_abandonment.venues).map((vk) => {
            const active = selectedVenues.includes(vk);
            return (
              <button
                key={vk}
                type="button"
                onClick={() => toggleVenue(vk)}
                className={`px-2 py-0.5 rounded text-[11px] border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--accent-oxford-soft)] text-[var(--accent-oxford)] border-[var(--accent-oxford)] font-medium'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-muted)] border-[var(--border-hairline)]'
                }`}
              >
                {VENUE_DISPLAY_LABELS[vk] || vk}
              </button>
            );
          })}
        </div>

        <EChartBox
          option={doctrinalOption}
          height={380}
          ariaLabel="2013 to 2026 internal doctrinal vs external institutional realism timeline across legal venues"
        />
      </div>

      {/* Spearman Trend Tests Table */}
      <div className="table-wrapper" tabIndex={0}>
        <table className="editorial-table">
          <caption>Doc-Level &amp; Year-Level Spearman Trend Tests (2013–2026)</caption>
          <thead>
            <tr>
              <th>Venue</th>
              <th>Docs</th>
              <th>External Realism Doc ρ (p)</th>
              <th>Internal Doctrinal Doc ρ (p)</th>
              <th>External Share Doc ρ (p)</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(data.doctrinal_abandonment.venues).map(([vk, v]) => {
              const ext = v.spearman_doc_level.external_per_10k_vs_year;
              const intl = v.spearman_doc_level.internal_per_10k_vs_year;
              const shr = v.spearman_doc_level.external_share_pct_vs_year;
              return (
                <tr key={vk}>
                  <th className="text-xs">{VENUE_DISPLAY_LABELS[vk] || vk}</th>
                  <td>{formatNum(v.total_docs_2013_2026)}</td>
                  <td className="font-mono-code text-xs">
                    {ext ? `${ext.rho >= 0 ? '+' : ''}${ext.rho.toFixed(3)} (${formatPValue(ext.p_value)})` : '—'}
                  </td>
                  <td className="font-mono-code text-xs">
                    {intl ? `${intl.rho >= 0 ? '+' : ''}${intl.rho.toFixed(3)} (${formatPValue(intl.p_value)})` : '—'}
                  </td>
                  <td className="font-mono-code text-xs">
                    {shr ? `${shr.rho >= 0 ? '+' : ''}${shr.rho.toFixed(3)} (${formatPValue(shr.p_value)})` : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
