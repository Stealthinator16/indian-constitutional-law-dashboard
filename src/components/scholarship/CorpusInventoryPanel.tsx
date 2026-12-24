import React, { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import { EChartBox } from '../EChartBox';
import { useFilters } from '../../context/FilterContext';
import {
  CorpusInventoryData,
  formatNum,
  regionColor,
} from './types';

interface Props {
  data: CorpusInventoryData;
}

export const CorpusInventoryPanel: React.FC<Props> = ({ data }) => {
  const { theme } = useFilters();
  const isDark = theme === 'dark';

  const [selectedTier, setSelectedTier] = useState<string>('');
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [repoSearch, setRepoSearch] = useState<string>('');

  const filteredTiers = useMemo(() => {
    const list =
      regionFilter === 'ALL'
        ? data.tiers
        : data.tiers.filter((t) => t.region === regionFilter);
    return [...list].sort((a, b) => b.n_docs - a.n_docs);
  }, [data.tiers, regionFilter]);

  const chartOption = useMemo<EChartsOption>(() => {
    const ordered = [...filteredTiers].reverse();
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const p = arr[0] as { dataIndex?: number };
          const idx = p?.dataIndex ?? 0;
          const t = ordered[idx];
          if (!t) return '';
          const relPct = ((t.n_pub_date_reliable / Math.max(1, t.n_docs)) * 100).toFixed(1);
          return `
            <div style="font-weight:600;margin-bottom:4px;">${t.label}</div>
            <div>Region: <b>${t.region}</b> · Type: <b>${t.venue_type}</b></div>
            <div>Documents: <b>${formatNum(t.n_docs)}</b> (${t.n_repos} repos)</div>
            <div>Volume: <b>${t.total_chars_millions.toFixed(1)}M</b> chars</div>
            <div>Length (p10 / p50 / p90): <b>${formatNum(t.p10_chars)}</b> / <b>${formatNum(t.p50_chars)}</b> / <b>${formatNum(t.p90_chars)}</b></div>
            <div>Reliable Pub Dates: <b>${relPct}%</b> · Volume Bundles: <b>${formatNum(t.n_volume_bundles)}</b></div>
          `;
        },
      },
      grid: { left: 200, right: 64, top: 16, bottom: 28 },
      xAxis: {
        type: 'value',
        name: 'Documents',
        nameLocation: 'middle',
        nameGap: 20,
      },
      yAxis: {
        type: 'category',
        data: ordered.map((t) => t.label),
        axisLabel: { fontSize: 11, width: 185, overflow: 'truncate' },
      },
      series: [
        {
          name: 'Documents',
          type: 'bar',
          barMaxWidth: 20,
          data: ordered.map((t) => ({
            value: t.n_docs,
            tierKey: t.corpus_group,
            itemStyle: {
              color: regionColor(t.region, isDark),
              opacity:
                selectedTier && selectedTier !== t.corpus_group ? 0.35 : 0.92,
              borderRadius: [0, 3, 3, 0],
            },
          })),
          label: {
            show: true,
            position: 'right',
            fontSize: 11,
            color: isDark ? '#A8B1BE' : '#47505E',
            formatter: (params: unknown) => {
              const val = (params as { value?: number }).value ?? 0;
              return formatNum(val);
            },
          },
        },
      ],
    };
  }, [filteredTiers, isDark, selectedTier]);

  const activeTierObj = useMemo(
    () => data.tiers.find((t) => t.corpus_group === selectedTier) || null,
    [data.tiers, selectedTier],
  );

  const filteredRepos = useMemo(() => {
    const q = repoSearch.trim().toLowerCase();
    return data.repos
      .filter((r) => {
        if (selectedTier && r.corpus_group !== selectedTier) return false;
        if (q && !r.source_repo.toLowerCase().includes(q) && !r.corpus_group.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.n_docs - a.n_docs);
  }, [data.repos, selectedTier, repoSearch]);

  const handleBarClick = (params: unknown) => {
    const p = params as { data?: { tierKey?: string } };
    const key = p?.data?.tierKey;
    if (key) {
      setSelectedTier((prev) => (prev === key ? '' : key));
    }
  };

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="editorial-card p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
            Post-P0 Corpus
          </div>
          <div className="text-2xl font-serif-display font-semibold tabular-nums mt-1">
            {formatNum(data.summary.total_docs)}
          </div>
          <div className="text-xs text-[var(--ink-secondary)] mt-0.5 tabular-nums">
            {formatNum(data.summary.indian_docs)} Indian · {formatNum(data.summary.control_docs)} US/UK
          </div>
        </div>
        <div className="editorial-card p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
            Text Volume
          </div>
          <div className="text-2xl font-serif-display font-semibold tabular-nums mt-1">
            {data.summary.total_chars_billions.toFixed(3)}B
          </div>
          <div className="text-xs text-[var(--ink-secondary)] mt-0.5">
            characters ({data.summary.year_min}–{data.summary.year_max})
          </div>
        </div>
        <div className="editorial-card p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
            Repositories & Tiers
          </div>
          <div className="text-2xl font-serif-display font-semibold tabular-nums mt-1">
            {data.summary.n_repos} <span className="text-base font-normal text-[var(--ink-muted)]">/ {data.summary.n_tiers} tiers</span>
          </div>
          <div className="text-xs text-[var(--ink-secondary)] mt-0.5 tabular-nums">
            {data.summary.indian_repos} Indian · {data.summary.control_repos} US/UK controls
          </div>
        </div>
        <div className="editorial-card p-3.5">
          <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
            Hygiene Flags
          </div>
          <div className="text-2xl font-serif-display font-semibold tabular-nums mt-1">
            {((data.summary.pub_date_reliable_docs / data.summary.total_docs) * 100).toFixed(1)}%
          </div>
          <div className="text-xs text-[var(--ink-secondary)] mt-0.5 tabular-nums">
            reliable dates · {formatNum(data.summary.volume_bundle_docs)} bundles · {formatNum(data.summary.needs_ocr_docs)} OCR
          </div>
        </div>
      </div>

      {/* Controls & Horizontal Bar Chart */}
      <div className="editorial-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h3 className="font-serif-display text-lg font-semibold">
              14-Tier Corpus Inventory (Click any bar or table row to drill down)
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              Color-coded by region: Crimson = India, Oxford Blue = US Control, Teal = UK/Comparative Control.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            {(['ALL', 'India', 'US', 'UK_Comparative'] as const).map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => setRegionFilter(reg)}
                className={`px-2.5 py-1 rounded border cursor-pointer transition-colors ${
                  regionFilter === reg
                    ? 'bg-[var(--accent-oxford)] text-white border-[var(--accent-oxford)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                }`}
              >
                {reg === 'ALL' ? 'All Regions' : reg === 'UK_Comparative' ? 'UK / Comp.' : reg}
              </button>
            ))}
            {selectedTier && (
              <button
                type="button"
                onClick={() => setSelectedTier('')}
                className="px-2.5 py-1 rounded border border-[var(--accent-crimson)] text-[var(--accent-crimson)] bg-[var(--accent-crimson-soft)] cursor-pointer"
              >
                Clear Tier Filter
              </button>
            )}
          </div>
        </div>

        <EChartBox
          option={chartOption}
          height={Math.max(300, filteredTiers.length * 30 + 48)}
          onChartClick={handleBarClick}
          ariaLabel="14-tier legal scholarship corpus document counts"
        />
      </div>

      {/* Tier Drill-Down Table */}
      <div className="table-wrapper" tabIndex={0}>
        <table className="editorial-table">
          <caption>
            Tier-Level Length Distributions (p10 / p50 / p90 Characters) &amp; Hygiene Coverage
          </caption>
          <thead>
            <tr>
              <th>Tier</th>
              <th>Region</th>
              <th>Repos</th>
              <th>Docs</th>
              <th>Chars (M)</th>
              <th>p10 / p50 / p90 Chars</th>
              <th>Volume Bundles</th>
              <th>Pub Date Reliable</th>
            </tr>
          </thead>
          <tbody>
            {filteredTiers.map((t) => {
              const relPct = (t.n_pub_date_reliable / Math.max(1, t.n_docs)) * 100;
              const isSelected = selectedTier === t.corpus_group;
              return (
                <tr
                  key={t.corpus_group}
                  onClick={() => setSelectedTier((prev) => (prev === t.corpus_group ? '' : t.corpus_group))}
                  className="cursor-pointer"
                  style={isSelected ? { backgroundColor: 'var(--accent-oxford-soft)' } : undefined}
                >
                  <th>
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: regionColor(t.region, isDark) }}
                      />
                      <span>{t.label}</span>
                    </div>
                  </th>
                  <td className="text-xs text-[var(--ink-secondary)]">{t.region}</td>
                  <td>{t.n_repos}</td>
                  <td className="font-medium">{formatNum(t.n_docs)}</td>
                  <td>{t.total_chars_millions.toFixed(1)}M</td>
                  <td className="font-mono-code text-xs">
                    {formatNum(t.p10_chars)} / <b>{formatNum(t.p50_chars)}</b> / {formatNum(t.p90_chars)}
                  </td>
                  <td>
                    {t.n_volume_bundles > 0 ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]">
                        {formatNum(t.n_volume_bundles)} bundles
                      </span>
                    ) : (
                      <span className="text-xs text-[var(--ink-muted)]">0</span>
                    )}
                  </td>
                  <td>
                    <span
                      className={`text-xs font-medium ${
                        relPct < 80
                          ? 'text-[var(--accent-amber)]'
                          : 'text-[var(--accent-teal)]'
                      }`}
                    >
                      {relPct.toFixed(1)}%
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Repo-Level Drill-Down */}
      <div className="editorial-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif-display text-base font-semibold">
              {activeTierObj
                ? `Repositories in ${activeTierObj.label} (${filteredRepos.length})`
                : `All ${filteredRepos.length} Repositories`}
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              Showing median document length, date span, volume-bundle counts, and reliable publication-date coverage per repository.
            </p>
          </div>
          <input
            type="search"
            value={repoSearch}
            onChange={(e) => setRepoSearch(e.target.value)}
            placeholder="Filter repositories..."
            className="px-3 py-1.5 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] w-56"
          />
        </div>

        <div className="table-wrapper max-h-80" tabIndex={0}>
          <table className="editorial-table">
            <thead>
              <tr>
                <th>Repository</th>
                <th>Tier</th>
                <th>Docs</th>
                <th>Median Chars</th>
                <th>Year Span</th>
                <th>Bundles</th>
                <th>Reliable Dates</th>
              </tr>
            </thead>
            <tbody>
              {filteredRepos.slice(0, 100).map((r) => {
                const relPct = (r.n_pub_date_reliable / Math.max(1, r.n_docs)) * 100;
                return (
                  <tr key={`${r.corpus_group}-${r.source_repo}`}>
                    <th className="font-mono-code text-xs">{r.source_repo}</th>
                    <td className="text-xs text-[var(--ink-secondary)]">{r.corpus_group}</td>
                    <td>{formatNum(r.n_docs)}</td>
                    <td className="font-mono-code text-xs">{formatNum(r.p50_chars)}</td>
                    <td className="text-xs">
                      {r.min_year ?? '—'}–{r.max_year ?? '—'}
                    </td>
                    <td>
                      {r.n_volume_bundles > 0 ? (
                        <span className="px-1.5 py-0.5 rounded text-[11px] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]">
                          {r.n_volume_bundles}
                        </span>
                      ) : (
                        <span className="text-xs text-[var(--ink-muted)]">0</span>
                      )}
                    </td>
                    <td className="text-xs">{relPct.toFixed(0)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredRepos.length > 100 && (
          <p className="text-xs text-[var(--ink-muted)]">
            Showing top 100 of {filteredRepos.length} repositories by document count. Use the search box or click a tier above to narrow.
          </p>
        )}
      </div>
    </div>
  );
};
