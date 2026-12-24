import React, { useEffect, useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import { BookOpen, FileText, Flag, Layers } from 'lucide-react';
import { EChartBox } from '../components/EChartBox';
import { useFilters } from '../context/FilterContext';
import { assetUrl } from '../utils/assetUrl';

/* ==========================================================================
   Types for /data/timeline_1950_2026.json
   ========================================================================== */

interface AnnualScRow {
  year: number;
  total: number;
  cb_count: number;
  cb_pct: number;
  writ_civil_small: number;
  vires_small: number;
  cb_median_delay: number | null;
}

interface CjiEraRow {
  cji: string;
  start: string;
  end: string;
  total_judgments: number;
  cb_count: number;
  cb_pct: number;
  active_judges: number;
  cb_participating_judges: number;
  exclusion_pct: number;
  excess_exclusion_pp: number | null;
  gini_active_pool: number | null;
  null_gini_active_pool: number | null;
  excess_gini_active_pool: number | null;
  top5_seat_share_pct: number | null;
  cji_sat_pct: number | null;
  small_n_uninformative: boolean;
}

interface ErpDriftBin {
  era: string;
  n: number;
  imp: number;
  rvs: number;
  pct_imp: number;
  pct_rvs: number;
}

interface PilYearlyRow {
  year: number;
  n: number;
  mean_pi5: number;
  informal_pct: number;
  amicus_comm_pct: number;
  cont_mand_pct: number;
}

interface FactFindingYearlyRow {
  year: number;
  n: number;
  disputed_n: number;
  exec_shortcut_n: number;
  committee_n: number;
  non_adversarial_pct: number | null;
}

interface ExecEraStat {
  pro_citizen: {
    n1: number;
    k1: number;
    rate1: number;
    n2: number;
    k2: number;
    rate2: number;
    rd: number;
    fisher_p: number;
  };
  deferential_reasoning: {
    rate1: number;
    rate2: number;
    rd: number;
    fisher_p: number;
  };
}

interface ExecYearlyRow {
  year: number;
  exec_n: number;
  exec_relief_pct: number | null;
  ord_n: number;
  ord_relief_pct: number | null;
}

interface UapaYearlyRow {
  year: number;
  k: number;
  n: number;
  grant_pct: number;
}

interface ScholarshipVenueSeries {
  total_docs_2013_2026: number;
  spearman_doc_level?: {
    external_per_10k_vs_year?: { rho: number; p_value: number; n: number };
    external_share_pct_vs_year?: { rho: number; p_value: number; n: number };
  };
  yearly: Array<{
    year: number;
    docs: number;
    internal_per_10k: number;
    external_per_10k: number;
    external_share_pct: number;
    docs_with_external_pct: number;
  }>;
}

interface LandmarkPin {
  year: number;
  date: string;
  label: string;
  study_id: string;
  note: string;
}

interface TimelineData {
  annual_sc_1950_2026: AnnualScRow[];
  cji_eras: CjiEraRow[];
  erp_h4_drift: {
    bins: ErpDriftBin[];
    logit: Array<{ var: string; or: number; p: number; ci_lo: number; ci_hi: number }>;
  };
  pil_eras: {
    summary: {
      era1_n: number;
      era2_n: number;
      era1_mean_pi5: number;
      era2_mean_pi5: number;
      prison_labour_era1_pct: number;
      prison_labour_era2_pct: number;
      env_gov_era1_pct: number;
      env_gov_era2_pct: number;
    };
    yearly: PilYearlyRow[];
  };
  fact_finding_2000_2026: {
    summary: {
      non_adversarial_pct: number;
      exec_shortcut_pro_state_pct: number;
      committee_pro_state_pct: number;
      era_2000_2013_disputed_pct: number;
      era_2014_2026_disputed_pct: number;
    };
    yearly: FactFindingYearlyRow[];
  };
  exec_court_2014_2026: {
    by_cji_era: Record<string, ExecEraStat>;
    yearly: ExecYearlyRow[];
  };
  uapa_2019_2026: {
    pre_gurwinder: { k: number; n: number; pct: number };
    post_gurwinder: { k: number; n: number; pct: number };
    yearly: UapaYearlyRow[];
  };
  doctrinal_abandonment_2013_2026: Record<string, ScholarshipVenueSeries>;
  landmarks: LandmarkPin[];
}

type ZoomPreset = 'all' | 'founding' | 'pil' | 'modern';

const VENUE_LABELS: Record<string, string> = {
  iclp: 'ICLP Blog',
  scobserver: 'SC Observer',
  india_flagship: 'India Flagship Journals',
  high_signal_blog: 'High-Signal Blogs',
  us_control_blog: 'US Control Blogs',
};

const ZOOM_RANGES: Record<ZoomPreset, [number, number]> = {
  all: [0, 100],
  founding: [0, 38],
  pil: [37, 84],
  modern: [82, 100],
};

export const TimelineView: React.FC = () => {
  const { filters, theme, openPdfDrawer, navigateToView, setMatchSummary } = useFilters();
  const [data, setData] = useState<TimelineData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [zoomPreset, setZoomPreset] = useState<ZoomPreset>('all');
  const [cjiScope, setCjiScope] = useState<'post2000' | 'all'>('post2000');
  const [showScholarshipOverlay, setShowScholarshipOverlay] = useState(true);
  const [selectedVenues, setSelectedVenues] = useState<string[]>(['iclp', 'scobserver', 'india_flagship']);

  useEffect(() => {
    let active = true;
    fetch(assetUrl('data/timeline_1950_2026.json'))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json: TimelineData) => {
        if (active) setData(json);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load timeline');
      });
    return () => {
      active = false;
    };
  }, []);

  // Sync zoom preset if user chose an era in the global filter bar
  useEffect(() => {
    if (!filters.era) setZoomPreset('all');
    else if (filters.era === '1950_1969' || filters.era === '1970_1978') setZoomPreset('founding');
    else if (filters.era === '1979_1986' || filters.era === '1987_1995' || filters.era === '1996_2013') {
      setZoomPreset('pil');
    } else {
      setZoomPreset('modern');
    }
  }, [filters.era]);

  useEffect(() => {
    if (data) {
      setMatchSummary({ studies: 8, cases: 38429 });
    }
  }, [data, setMatchSummary]);

  const isDark = theme === 'dark';
  const colors = useMemo(
    () => ({
      oxford: isDark ? '#7AA7E0' : '#1E3A5F',
      crimson: isDark ? '#E07A7A' : '#9B2C2C',
      teal: isDark ? '#5FBABA' : '#1D6F6F',
      amber: isDark ? '#E5B567' : '#9A5B04',
      plum: isDark ? '#B09AD8' : '#5A4A78',
      forest: isDark ? '#72B88A' : '#3B6E4C',
      muted: isDark ? '#7E8898' : '#6B7280',
      pin: isDark ? '#9CA3AF' : '#52525B',
    }),
    [isDark],
  );

  const toggleVenue = (key: string) => {
    setSelectedVenues((prev) =>
      prev.includes(key) ? prev.filter((v) => v !== key) : [...prev, key],
    );
  };

  /* ---- Track 1A: Art. 145(3) 5+J CB Share & Median Delay (1950-2026) ---- */
  const track1Option = useMemo<EChartsOption>(() => {
    if (!data) return {};
    const years = data.annual_sc_1950_2026.map((r) => String(r.year));
    const [startPct, endPct] = ZOOM_RANGES[zoomPreset];

    const markLines = showLandmarks
      ? data.landmarks.map((lm) => ({
          xAxis: String(lm.year),
          name: lm.label,
          label: {
            formatter: `${lm.label} (${lm.year})`,
            rotate: 90,
            position: 'insideEndTop' as const,
            fontSize: 10,
            color: colors.pin,
          },
        }))
      : [];

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross' },
        formatter: (params: unknown) => {
          const items = params as Array<{ dataIndex: number; marker: string; seriesName: string; value: number | null }>;
          if (!items.length) return '';
          const row = data.annual_sc_1950_2026[items[0].dataIndex];
          const lm = data.landmarks.find((l) => l.year === row.year);
          return [
            `<strong>${row.year}</strong> (Total SC judgments: ${row.total.toLocaleString()})`,
            `5+J CB Share: <b>${row.cb_pct.toFixed(2)}%</b> (${row.cb_count} CBs)`,
            `Median CB Wait: <b>${row.cb_median_delay != null ? `${row.cb_median_delay.toFixed(1)} yrs` : 'n/a'}</b>`,
            `Small-bench Art. 32 / Vires: <b>${row.writ_civil_small}</b> / <b>${row.vires_small}</b>`,
            ...(lm ? [`<span style="color:${colors.crimson}">★ ${lm.label}: ${lm.note}</span>`] : []),
          ].join('<br/>');
        },
      },
      legend: { top: 0, left: 0 },
      grid: { left: 12, right: 20, top: 44, bottom: 56, containLabel: true },
      dataZoom: [
        { type: 'inside', start: startPct, end: endPct },
        { type: 'slider', height: 22, bottom: 8, start: startPct, end: endPct },
      ],
      xAxis: { type: 'category', data: years },
      yAxis: [
        {
          type: 'value',
          name: '5+J CB Share (%)',
          min: 0,
          max: 55,
          axisLabel: { formatter: '{value}%' },
        },
        {
          type: 'value',
          name: 'Median Wait (yrs)',
          min: 0,
          max: 10,
          splitLine: { show: false },
          axisLabel: { formatter: '{value}y' },
        },
      ],
      series: [
        {
          name: '5+J Constitution Bench Share (%)',
          type: 'line',
          yAxisIndex: 0,
          smooth: 0.2,
          symbol: 'none',
          lineStyle: { width: 2.2, color: colors.oxford },
          areaStyle: { color: colors.oxford, opacity: 0.14 },
          data: data.annual_sc_1950_2026.map((r) => r.cb_pct),
          markLine: showLandmarks
            ? {
                symbol: ['none', 'none'],
                silent: true,
                lineStyle: { color: colors.pin, type: 'dotted', width: 1 },
                data: markLines,
              }
            : undefined,
        },
        {
          name: 'Median CB Wait (years)',
          type: 'line',
          yAxisIndex: 1,
          smooth: 0.2,
          connectNulls: true,
          symbol: 'circle',
          symbolSize: 4,
          lineStyle: { width: 2, type: 'dashed', color: colors.crimson },
          itemStyle: { color: colors.crimson },
          data: data.annual_sc_1950_2026.map((r) => r.cb_median_delay),
        },
      ],
    };
  }, [data, showLandmarks, zoomPreset, colors]);

  /* ---- Track 1B: CJI-Era Excess Gini Bar Chart ---- */
  const cjiGiniOption = useMemo<EChartsOption>(() => {
    if (!data) return {};
    const filtered = data.cji_eras.filter((c) => {
      if (c.small_n_uninformative || c.excess_gini_active_pool == null) return false;
      if (cjiScope === 'post2000') return Number(c.start.slice(0, 4)) >= 2000;
      return true;
    });
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const items = params as Array<{ dataIndex: number }>;
          if (!items.length) return '';
          const c = filtered[items[0].dataIndex];
          return [
            `<strong>CJI ${c.cji}</strong> (${c.start.slice(0, 4)}–${c.end.slice(0, 4)})`,
            `Excess Gini (Obs − Null): <b>${c.excess_gini_active_pool! >= 0 ? '+' : ''}${c.excess_gini_active_pool!.toFixed(3)}</b>`,
            `Observed Gini: ${c.gini_active_pool?.toFixed(3)} vs. Null: ${c.null_gini_active_pool?.toFixed(3)}`,
            `CBs: ${c.cb_count} (${c.cb_pct.toFixed(1)}%) · Active Judges: ${c.active_judges} · Exclusion: ${c.exclusion_pct.toFixed(1)}%`,
          ].join('<br/>');
        },
      },
      grid: { left: 10, right: 16, top: 20, bottom: 32, containLabel: true },
      xAxis: {
        type: 'category',
        data: filtered.map((c) => `${c.cji.split(' ').slice(-1)[0]} '${c.start.slice(2, 4)}`),
        axisLabel: { rotate: 38, fontSize: 10, interval: 0 },
      },
      yAxis: { type: 'value', name: 'Excess Gini', axisLabel: { formatter: (v: number) => (v > 0 ? `+${v}` : `${v}`) } },
      series: [
        {
          name: 'Excess Gini (Active Pool)',
          type: 'bar',
          barMaxWidth: 22,
          data: filtered.map((c) => ({
            value: Number(c.excess_gini_active_pool!.toFixed(3)),
            itemStyle: {
              color:
                c.excess_gini_active_pool! >= 0.19
                  ? colors.crimson
                  : c.excess_gini_active_pool! >= 0.08
                    ? colors.amber
                    : colors.oxford,
            },
          })),
        },
      ],
    };
  }, [data, cjiScope, colors]);

  /* ---- Track 2A: ERP Semantic Drift ---- */
  const erpDriftOption = useMemo<EChartsOption>(() => {
    if (!data) return {};
    const bins = data.erp_h4_drift.bins;
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const items = params as Array<{ dataIndex: number }>;
          if (!items.length) return '';
          const b = bins[items[0].dataIndex];
          return `<strong>${b.era}</strong> (n=${b.n} sentences)<br/>Importance-within-religion: <b>${b.pct_imp.toFixed(1)}%</b> (${b.imp})<br/>Religious-vs-Secular: <b>${b.pct_rvs.toFixed(1)}%</b> (${b.rvs})`;
        },
      },
      grid: { left: 10, right: 14, top: 24, bottom: 20, containLabel: true },
      xAxis: { type: 'category', data: bins.map((b) => b.era), axisLabel: { fontSize: 11 } },
      yAxis: { type: 'value', min: 0, max: 100, axisLabel: { formatter: '{value}%' } },
      series: [
        {
          name: 'Importance-Within-Religion %',
          type: 'bar',
          barMaxWidth: 28,
          itemStyle: { color: colors.crimson },
          data: bins.map((b) => Number(b.pct_imp.toFixed(1))),
        },
      ],
    };
  }, [data, colors]);

  /* ---- Track 2B: PIL Pathology (1978-1995) & Fact-Finding Shortcuts (2000-2026) ---- */
  const pilFactOption = useMemo<EChartsOption>(() => {
    if (!data) return {};
    const ffYears = data.fact_finding_2000_2026.yearly;
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
      },
      legend: { top: 0, left: 0 },
      grid: { left: 10, right: 16, top: 38, bottom: 20, containLabel: true },
      xAxis: { type: 'category', data: ffYears.map((r) => String(r.year)), axisLabel: { fontSize: 10 } },
      yAxis: [
        { type: 'value', name: 'Cases', minInterval: 1 },
        { type: 'value', name: 'Non-Adv %', max: 100, splitLine: { show: false }, axisLabel: { formatter: '{value}%' } },
      ],
      series: [
        {
          name: 'Executive Shortcuts (n)',
          type: 'bar',
          stack: 'ff',
          itemStyle: { color: colors.crimson },
          data: ffYears.map((r) => r.exec_shortcut_n),
        },
        {
          name: 'Committees / Amicus (n)',
          type: 'bar',
          stack: 'ff',
          itemStyle: { color: colors.teal },
          data: ffYears.map((r) => r.committee_n),
        },
        {
          name: 'Non-Adversarial %',
          type: 'line',
          yAxisIndex: 1,
          connectNulls: true,
          smooth: 0.2,
          lineStyle: { color: colors.oxford, width: 2 },
          itemStyle: { color: colors.oxford },
          data: ffYears.map((r) => r.non_adversarial_pct),
        },
      ],
    };
  }, [data, colors]);

  /* ---- Track 3A: Executive Court CJI-Era Relief Gaps ---- */
  const execCjiOption = useMemo<EChartsOption>(() => {
    if (!data) return {};
    const entries = Object.entries(data.exec_court_2014_2026.by_cji_era);
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const items = params as Array<{ dataIndex: number }>;
          if (!items.length) return '';
          const [eraName, st] = entries[items[0].dataIndex];
          return [
            `<strong>${eraName}</strong>`,
            `Exec Prerogative Relief: <b>${(st.pro_citizen.rate1 * 100).toFixed(1)}%</b> (${st.pro_citizen.k1}/${st.pro_citizen.n1})`,
            `Ordinary Docket Relief: <b>${(st.pro_citizen.rate2 * 100).toFixed(1)}%</b> (${st.pro_citizen.k2}/${st.pro_citizen.n2})`,
            `Gap (Exec − Ord): <b>${(st.pro_citizen.rd * 100).toFixed(1)} pp</b> · Fisher p = <b>${st.pro_citizen.fisher_p.toFixed(4)}</b>`,
          ].join('<br/>');
        },
      },
      legend: { top: 0, left: 0 },
      grid: { left: 10, right: 16, top: 38, bottom: 24, containLabel: true },
      xAxis: {
        type: 'category',
        data: entries.map(([k]) => k.replace(' (', '\n(')),
        axisLabel: { fontSize: 10, interval: 0 },
      },
      yAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
      series: [
        {
          name: 'Executive Prerogative Relief %',
          type: 'bar',
          barMaxWidth: 22,
          itemStyle: { color: colors.crimson },
          data: entries.map(([, v]) => Number((v.pro_citizen.rate1 * 100).toFixed(1))),
        },
        {
          name: 'Ordinary Docket Relief %',
          type: 'bar',
          barMaxWidth: 22,
          itemStyle: { color: colors.teal },
          data: entries.map(([, v]) => Number((v.pro_citizen.rate2 * 100).toFixed(1))),
        },
      ],
    };
  }, [data, colors]);

  /* ---- Track 3B: 2013-2026 Exec Relief + Scholarship Institutional Realism Overlay ---- */
  const track3OverlayOption = useMemo<EChartsOption>(() => {
    if (!data) return {};
    const years = Array.from({ length: 14 }, (_, i) => 2013 + i);
    const execByYear = new Map(data.exec_court_2014_2026.yearly.map((r) => [r.year, r]));
    const venueColors: Record<string, string> = {
      iclp: colors.oxford,
      scobserver: colors.amber,
      india_flagship: colors.plum,
      high_signal_blog: colors.forest,
      us_control_blog: colors.muted,
    };

    const series: EChartsOption['series'] = [
      {
        name: 'SC Exec Prerogative Relief %',
        type: 'bar',
        yAxisIndex: 0,
        barMaxWidth: 20,
        itemStyle: { color: colors.crimson, opacity: 0.32 },
        data: years.map((y) => execByYear.get(y)?.exec_relief_pct ?? null),
      },
    ];

    if (showScholarshipOverlay) {
      for (const venueKey of selectedVenues) {
        const venue = data.doctrinal_abandonment_2013_2026[venueKey];
        if (!venue) continue;
        const mapByYear = new Map(venue.yearly.map((r) => [r.year, r.external_share_pct]));
        series.push({
          name: `${VENUE_LABELS[venueKey] || venueKey} (Ext. Realism %)`,
          type: 'line',
          yAxisIndex: 1,
          smooth: 0.25,
          connectNulls: true,
          symbolSize: 6,
          lineStyle: { width: 2.2, color: venueColors[venueKey] || colors.teal },
          itemStyle: { color: venueColors[venueKey] || colors.teal },
          data: years.map((y) => mapByYear.get(y) ?? null),
        });
      }
    }

    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'cross' } },
      legend: { top: 0, left: 0 },
      grid: { left: 10, right: 18, top: 48, bottom: 20, containLabel: true },
      xAxis: { type: 'category', data: years.map(String) },
      yAxis: [
        { type: 'value', name: 'SC Relief %', max: 100, axisLabel: { formatter: '{value}%' } },
        {
          type: 'value',
          name: 'External Realism Share %',
          max: 60,
          splitLine: { show: false },
          axisLabel: { formatter: '{value}%' },
        },
      ],
      series,
    };
  }, [data, showScholarshipOverlay, selectedVenues, colors]);

  if (error) {
    return (
      <div className="editorial-card p-6 text-sm" style={{ color: 'var(--accent-crimson)' }}>
        Failed to load `data/timeline_1950_2026.json`: {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="editorial-card p-8 text-sm" style={{ color: 'var(--ink-secondary)' }}>
        Loading 76-year constitutional timeline (1950–2026)…
      </div>
    );
  }

  const erpDecadeOr = data.erp_h4_drift.logit.find((l) => l.var !== 'intercept');

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--border-hairline)' }}>
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-oxford)' }}>
            Section 2.5 · 77 Annual Cohorts (38,429 SC Judgments · 53 CJIs · 12 Landmarks)
          </p>
          <h1 className="font-serif-display mt-1 text-2xl font-semibold sm:text-3xl">
            76-Year Constitutional Timeline (1950–2026)
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            Longitudinal trajectory of Constitution Bench collapse under Article 145(3), ERP semantic drift, foundational PIL to modern writ fact-finding shortcuts, and CJI-era Executive Court relief gaps overlaid with Indian legal scholarship institutional-realism rates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLandmarks((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium transition-colors"
            style={{
              borderColor: showLandmarks ? 'var(--accent-crimson)' : 'var(--border-strong)',
              backgroundColor: showLandmarks ? 'var(--accent-crimson-soft)' : 'var(--bg-elevated)',
              color: showLandmarks ? 'var(--accent-crimson)' : 'var(--ink-secondary)',
            }}
          >
            <Flag className="h-3.5 w-3.5" />
            {showLandmarks ? 'Landmarks On (12)' : 'Show Landmarks'}
          </button>
          <button
            type="button"
            onClick={() =>
              openPdfDrawer({
                title: 'Paper 6: Article 145(3) Dead Letter & CB Delay (1950–2026)',
                subtitle: '38,429 Supreme Court judgments, 2,144 Constitution Benches, 53 CJIs',
                pdfUrl: assetUrl('downloads/p06_art145_main.pdf'),
                csvUrl: assetUrl('downloads/p06_art145_annual_series.csv'),
                studyId: 'p06_art145',
              })
            }
            className="inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--ink-primary)',
            }}
          >
            <FileText className="h-3.5 w-3.5" />
            Paper 6 PDF
          </button>
        </div>
      </header>

      {/* Era Quick-Zoom Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
            Quick Zoom:
          </span>
          {[
            { id: 'all' as const, label: 'Full 1950–2026' },
            { id: 'founding' as const, label: 'Founding (1950–1978)' },
            { id: 'pil' as const, label: 'PIL & Consolidation (1979–2013)' },
            { id: 'modern' as const, label: 'Modern Court (2014–2026)' },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setZoomPreset(btn.id)}
              className="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
              style={{
                borderColor: zoomPreset === btn.id ? 'var(--accent-oxford)' : 'var(--border-hairline)',
                backgroundColor: zoomPreset === btn.id ? 'var(--accent-oxford-soft)' : 'var(--bg-surface)',
                color: zoomPreset === btn.id ? 'var(--accent-oxford)' : 'var(--ink-secondary)',
              }}
            >
              {btn.label}
            </button>
          ))}
        </div>
        <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
          Drag slider below Track 1 to zoom any custom window
        </span>
      </div>

      {/* =====================================================================
          TRACK 1: ART. 145(3) 5+J CB SHARE, WAIT & CJI EXCESS GINI
         ===================================================================== */}
      <section className="space-y-4">
        <div className="editorial-card p-4 sm:p-5">
          <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-serif-display text-lg font-semibold">
                Track 1: Article 145(3) Constitution Bench Collapse &amp; Delay (1950–2026)
              </h2>
              <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                5+J Constitution Bench share fell from 40.4% in the 1950s to ~1.1% in the 2000s–2020s while median CB wait rose from 1.0y to 6.0y.
              </p>
            </div>
            <div className="flex gap-3 text-xs tabular-nums">
              <span className="rounded px-2 py-1 font-medium" style={{ backgroundColor: 'var(--accent-oxford-soft)', color: 'var(--accent-oxford)' }}>
                2–3J Art. 32 Share: 93.6%
              </span>
              <span className="rounded px-2 py-1 font-medium" style={{ backgroundColor: 'var(--accent-crimson-soft)', color: 'var(--accent-crimson)' }}>
                2–3J Vires Share: 93.1%
              </span>
            </div>
          </div>
          <EChartBox
            option={track1Option}
            height={360}
            ariaLabel="Annual 5+J Constitution Bench share and median wait time from 1950 to 2026"
          />

          {/* Landmark Strip */}
          {showLandmarks && (
            <div className="mt-3 flex flex-wrap gap-1.5 border-t pt-3" style={{ borderColor: 'var(--border-hairline)' }}>
              {data.landmarks.map((lm) => (
                <button
                  key={lm.label}
                  type="button"
                  title={`${lm.date}: ${lm.note}`}
                  onClick={() => navigateToView('cases', { study: lm.study_id })}
                  className="rounded border px-2 py-0.5 text-[11px] transition-colors hover:opacity-80"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  <strong className="tabular-nums" style={{ color: 'var(--ink-primary)' }}>
                    {lm.year}
                  </strong>{' '}
                  {lm.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* CJI-Era Excess Gini */}
        <div className="editorial-card p-4 sm:p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-serif-display text-base font-semibold">
                CJI-Era Roster Concentration: Excess Gini (Observed − Random Lottery Null)
              </h3>
              <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                Peaks under CJI Bobde (+0.328), Dipak Misra (+0.221), and D.Y. Chandrachud (+0.196). Small-N uninformative tenures excluded.
              </p>
            </div>
            <div
              className="inline-flex rounded border p-0.5 text-xs"
              style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-surface)' }}
            >
              <button
                type="button"
                onClick={() => setCjiScope('post2000')}
                className="rounded px-2.5 py-1 font-medium"
                style={{
                  backgroundColor: cjiScope === 'post2000' ? 'var(--accent-oxford)' : 'transparent',
                  color: cjiScope === 'post2000' ? '#FFFFFF' : 'var(--ink-secondary)',
                }}
              >
                Post-2000 CJIs
              </button>
              <button
                type="button"
                onClick={() => setCjiScope('all')}
                className="rounded px-2.5 py-1 font-medium"
                style={{
                  backgroundColor: cjiScope === 'all' ? 'var(--accent-oxford)' : 'transparent',
                  color: cjiScope === 'all' ? '#FFFFFF' : 'var(--ink-secondary)',
                }}
              >
                All CJIs (1950–2026)
              </button>
            </div>
          </div>
          <EChartBox
            option={cjiGiniOption}
            height={250}
            ariaLabel="CJI-era excess Gini bar chart for Constitution Bench seat allocation"
          />
        </div>
      </section>

      {/* =====================================================================
          TRACK 2: ERP DRIFT + PIL DOCKET MIGRATION + FACT-FINDING SHORTCUTS
         ===================================================================== */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="editorial-card p-4 xl:col-span-5">
          <div className="mb-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--accent-crimson)' }}>
              Track 2A · Paper 2 (1950–2026)
            </p>
            <h3 className="font-serif-display text-base font-semibold">
              ERP Semantic Drift: &ldquo;Essential&rdquo; → Importance-Within-Religion
            </h3>
            <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
              Logit OR = <strong className="tabular-nums">{erpDecadeOr ? erpDecadeOr.or.toFixed(2) : '1.29'}/decade</strong> (p ={' '}
              {erpDecadeOr ? erpDecadeOr.p.toFixed(4) : '0.0012'}). Rises from 60.0% (1950–56) to 96.2% (2016–26).
            </p>
          </div>
          <EChartBox
            option={erpDriftOption}
            height={250}
            ariaLabel="ERP semantic drift across six historical eras from 1950 to 2026"
          />

          {/* PIL Era 1 vs Era 2 Compact Docket Migration Card */}
          <div className="editorial-surface mt-3 p-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Track 2B · Foundational PIL Docket Migration (Paper 5)</span>
              <span className="tabular-nums" style={{ color: 'var(--accent-oxford)' }}>
                PI-5: {data.pil_eras.summary.era1_mean_pi5.toFixed(2)} → {data.pil_eras.summary.era2_mean_pi5.toFixed(2)}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              <div>
                <div style={{ color: 'var(--ink-muted)' }}>Prison / Bonded Labour</div>
                <div className="font-semibold tabular-nums">
                  {data.pil_eras.summary.prison_labour_era1_pct}% → {data.pil_eras.summary.prison_labour_era2_pct}%
                </div>
              </div>
              <div>
                <div style={{ color: 'var(--ink-muted)' }}>Environment / Governance</div>
                <div className="font-semibold tabular-nums" style={{ color: 'var(--accent-teal)' }}>
                  {data.pil_eras.summary.env_gov_era1_pct}% → {data.pil_eras.summary.env_gov_era2_pct}%
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="editorial-card p-4 xl:col-span-7">
          <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--accent-oxford)' }}>
                Track 2C · Paper 9 (2000–2026)
              </p>
              <h3 className="font-serif-display text-base font-semibold">
                Writ Fact-Finding Shortcuts &amp; Non-Adversarial Adjudication
              </h3>
              <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                {data.fact_finding_2000_2026.summary.non_adversarial_pct}% of disputed-fact writs use non-adversarial shortcuts: executive shortcuts rule{' '}
                <strong className="tabular-nums">{data.fact_finding_2000_2026.summary.exec_shortcut_pro_state_pct}% pro-State</strong> vs. committees{' '}
                <strong className="tabular-nums">{data.fact_finding_2000_2026.summary.committee_pro_state_pct}%</strong>.
              </p>
            </div>
          </div>
          <EChartBox
            option={pilFactOption}
            height={330}
            ariaLabel="Annual writ fact-finding shortcuts and non-adversarial adjudication rate from 2000 to 2026"
          />
        </div>
      </section>

      {/* =====================================================================
          TRACK 3: 2013-2026 EXECUTIVE COURT + UAPA + SCHOLARSHIP OVERLAY
         ===================================================================== */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="editorial-card p-4 xl:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--accent-crimson)' }}>
            Track 3A · Papers 7 &amp; 3 (2014–2026)
          </p>
          <h3 className="font-serif-display text-base font-semibold">
            Executive Court CJI-Era Relief Gaps
          </h3>
          <p className="mb-2 text-xs" style={{ color: 'var(--ink-secondary)' }}>
            Pro-citizen relief gap peaks under CJI Gogoi (−53.9 pp, p = 0.0078) and re-emerges under CJI Chandrachud.
          </p>
          <EChartBox
            option={execCjiOption}
            height={270}
            ariaLabel="Executive prerogative versus ordinary docket relief rates by CJI era"
          />

          {/* UAPA Pre vs Post Gurwinder Singh strip */}
          <div className="editorial-surface mt-3 flex items-center justify-between gap-2 p-3 text-xs">
            <div>
              <div className="font-semibold">UAPA Bail: Pre- vs. Post-<em>Gurwinder Singh</em> (Feb 2024)</div>
              <div style={{ color: 'var(--ink-secondary)' }}>Paper 3 decided bail orders (n = 136)</div>
            </div>
            <div className="text-right tabular-nums">
              <span className="font-semibold" style={{ color: 'var(--accent-teal)' }}>
                Pre: {data.uapa_2019_2026.pre_gurwinder.pct.toFixed(1)}%
              </span>{' '}
              ({data.uapa_2019_2026.pre_gurwinder.k}/{data.uapa_2019_2026.pre_gurwinder.n})
              <span className="mx-1.5">·</span>
              <span className="font-semibold" style={{ color: 'var(--accent-crimson)' }}>
                Post: {data.uapa_2019_2026.post_gurwinder.pct.toFixed(1)}%
              </span>{' '}
              ({data.uapa_2019_2026.post_gurwinder.k}/{data.uapa_2019_2026.post_gurwinder.n})
            </div>
          </div>
        </div>

        <div className="editorial-card p-4 xl:col-span-7">
          <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--accent-oxford)' }}>
                Track 3B · Cross-Module Overlay (2013–2026)
              </p>
              <h3 className="font-serif-display text-base font-semibold">
                SC Executive Relief &amp; Legal Scholarship Institutional Realism
              </h3>
              <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                Overlay external institutional-realism share from the Indian Legal Scholarship Audit alongside annual SC Executive Prerogative relief.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowScholarshipOverlay((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium"
              style={{
                borderColor: showScholarshipOverlay ? 'var(--accent-oxford)' : 'var(--border-strong)',
                backgroundColor: showScholarshipOverlay ? 'var(--accent-oxford-soft)' : 'var(--bg-surface)',
                color: showScholarshipOverlay ? 'var(--accent-oxford)' : 'var(--ink-secondary)',
              }}
            >
              <Layers className="h-3.5 w-3.5" />
              {showScholarshipOverlay ? 'Overlay Active' : 'Enable Scholarship Overlay'}
            </button>
          </div>

          {showScholarshipOverlay && (
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              {Object.entries(VENUE_LABELS).map(([key, label]) => {
                const active = selectedVenues.includes(key);
                const stat = data.doctrinal_abandonment_2013_2026[key]?.spearman_doc_level?.external_per_10k_vs_year;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleVenue(key)}
                    className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                    style={{
                      borderColor: active ? 'var(--accent-oxford)' : 'var(--border-hairline)',
                      backgroundColor: active ? 'var(--accent-oxford-soft)' : 'var(--bg-surface)',
                      color: active ? 'var(--accent-oxford)' : 'var(--ink-muted)',
                    }}
                  >
                    <BookOpen className="h-3 w-3" />
                    {label}
                    {stat && (
                      <span className="tabular-nums opacity-80">
                        (ρ={stat.rho >= 0 ? '+' : ''}{stat.rho.toFixed(2)})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <EChartBox
            option={track3OverlayOption}
            height={300}
            ariaLabel="Executive court annual relief rates overlaid with scholarship institutional realism rates from 2013 to 2026"
          />
        </div>
      </section>
    </div>
  );
};

export default TimelineView;
