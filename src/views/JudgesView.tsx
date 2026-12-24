import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { EChartsOption } from 'echarts';
import {
  AlertTriangle,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Filter,
  History,
  Info,
  Scale,
  Search,
  X,
} from 'lucide-react';
import { EChartBox } from '../components/EChartBox';
import { useFilters } from '../context/FilterContext';
import { assetUrl } from '../utils/assetUrl';

/* ==========================================================================
   TypeScript Interfaces matching /data/judges_profile.json
   ========================================================================== */

interface CorrelationStat {
  n: number;
  pearson_r: number;
  pearson_ci95: [number, number];
  pearson_perm_p: number;
  spearman_rho: number;
  spearman_ci95: [number, number];
  spearman_perm_p: number;
}

interface JudgesMeta {
  linkage_audit: {
    sc_2019_2026_judgments: number;
    canonical_judges: number;
    dedup_exec_periph_cases: number;
    dedup_core_ord_cases: number;
    dedup_total_coded_cases: number;
    judges_with_ge3_exec_periph: number;
    non_cji_with_ge3_exec_periph: number;
    judges_with_ge5_exec_periph: number;
  };
  lottery_overdispersion: {
    n_draws: number;
    n_cb_cases_2019_2026: number;
    total_cb_seats_2019_2026: number;
    all_judges: {
      n_judges: number;
      obs_var: number;
      sim_var_mean: number;
      var_mc_p: number;
      obs_gini: number;
      sim_gini_mean: number;
      gini_mc_p: number;
    };
    non_cji_judges: {
      n_judges: number;
      obs_var: number;
      sim_var_mean: number;
      var_mc_p: number;
    };
  };
  cji_vs_noncji: {
    n_cji: number;
    cji_mean_obs_cb: number;
    cji_mean_exp_cb: number;
    cji_mean_excess_cb: number;
    noncji_active_n: number;
    noncji_mean_obs_cb: number;
    noncji_mean_exp_cb: number;
    noncji_mean_excess_cb: number;
  };
  correlations: Record<string, CorrelationStat>;
  sc_uapa_decided_n: number;
}

interface JudgeProfile {
  judge_id: string;
  is_cji: boolean;
  profile_category: string;
  small_n_flag: boolean;
  first_date: string;
  last_date: string;
  active_years: number;
  total_judgments: number;
  authored_judgments: number;
  obs_cb_seats: number;
  exp_cb_seats: number;
  exp_cb_seats_sd: number;
  excess_cb_seats: number;
  cb_selection_ratio: number | null;
  obs_cb_chandrachud: number;
  excess_cb_chandrachud: number;
  cji_cobench_rate: number;
  n_exec_periph: number;
  exec_pro_state_rate: number | null;
  exec_deferential_rate: number | null;
  deference_index: number | null;
  n_exec_periph_author: number;
  author_exec_pro_state_rate: number | null;
  n_core_ord: number;
  core_pro_state_rate: number | null;
  core_periphery_gap_pp: number | null;
  p4_bench_n: number;
  p4_author_n: number;
  p4_core_liberty_pct: number | null;
  p4_periph_liberty_pct: number | null;
  p4_deferential_pct: number | null;
  p7_bench_n: number;
  p7_author_n: number;
  p7_exec_relief_pct: number | null;
  p7_ord_relief_pct: number | null;
  p7_exec_defer_pct: number | null;
}

interface HistoricalPilJudge {
  judge: string;
  authored_n: number;
  authored_mean_pi5: number;
  authored_informal_pct: number;
  authored_amicus_comm_pct: number;
  authored_pet_marg_pct: number;
  authored_cont_mand_pct: number;
  authored_non_party_pct: number;
  bench_n: number;
  bench_mean_pi5: number;
}

interface JudgesProfilePayload {
  meta: JudgesMeta;
  judges_2019_2026: JudgeProfile[];
  historical_pil_judges: HistoricalPilJudge[];
}

type XAxisMetric = 'deference_index' | 'cji_cobench_rate';
type ColorMode = 'role' | 'profile';
type MinVotesFilter = 3 | 5 | 1;
type SortKey =
  | 'judge_id'
  | 'n_exec_periph'
  | 'deference_index'
  | 'core_periphery_gap_pp'
  | 'obs_cb_seats'
  | 'excess_cb_seats'
  | 'cji_cobench_rate'
  | 'total_judgments';

const LABELED_JUDGES = new Set([
  'D.Y. CHANDRACHUD',
  'MANOJ MISRA',
  'SANJIV KHANNA',
  'HRISHIKESH ROY',
  'ABHAY S. OKA',
  'BELA M. TRIVEDI',
  'B. PARDIWALA',
  'UJJAL BHUYAN',
  'C.T. RAVIKUMAR',
  'VIKRAM NATH',
  'A.M. KHANWILKAR',
  'BHUSHAN RAMKRISHNA GAVAI',
  'HIMA KOHLI',
]);

function fmtNum(val: number | null | undefined, digits = 1, suffix = ''): string {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  return `${val.toFixed(digits)}${suffix}`;
}

function fmtSigned(val: number | null | undefined, digits = 2, suffix = ''): string {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  return `${val > 0 ? '+' : ''}${val.toFixed(digits)}${suffix}`;
}

function fmtP(p: number | null | undefined): string {
  if (p === null || p === undefined || Number.isNaN(p)) return '—';
  if (p < 0.001) return 'p < 0.001';
  return `p = ${p.toFixed(4).replace(/0+$/, '').replace(/\.$/, '')}`;
}

function shortJudgeLabel(id: string): string {
  const parts = id.split(' ');
  if (parts.length <= 2) return id;
  return `${parts[0]} ${parts[parts.length - 1]}`;
}

const JudgesView: React.FC = () => {
  const { filters, setFilter, navigateToView, theme, setMatchSummary } = useFilters();

  const [data, setData] = useState<JudgesProfilePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Interactive controls
  const [excludeCjis, setExcludeCjis] = useState(false);
  const [xAxisMetric, setXAxisMetric] = useState<XAxisMetric>('deference_index');
  const [colorMode, setColorMode] = useState<ColorMode>('role');
  const [minVotes, setMinVotes] = useState<MinVotesFilter>(3);
  const [showHistoricalPil, setShowHistoricalPil] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('excess_cb_seats');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  // Drawer state (native <dialog>)
  const [selectedJudge, setSelectedJudge] = useState<JudgeProfile | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(assetUrl('data/judges_profile.json'))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading judges_profile.json`);
        return res.json() as Promise<JudgesProfilePayload>;
      })
      .then((json) => {
        if (!active) return;
        setData(json);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load judge profiles');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Sync native <dialog> open/close state
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedJudge) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedJudge]);

  // If global filter judge matches a judge on load/change, offer quick open
  const globalMatchedJudge = useMemo(() => {
    if (!data || !filters.judge) return null;
    const needle = filters.judge.trim().toUpperCase();
    return (
      data.judges_2019_2026.find(
        (j) => j.judge_id.toUpperCase() === needle || j.judge_id.toUpperCase().includes(needle),
      ) ?? null
    );
  }, [data, filters.judge]);

  // Filtered judges for scatter plot
  const scatterJudges = useMemo(() => {
    if (!data) return [];
    return data.judges_2019_2026.filter((j) => {
      if (excludeCjis && j.is_cji) return false;
      if (j.n_exec_periph < minVotes) return false;
      if (xAxisMetric === 'deference_index' && j.deference_index === null) return false;
      return true;
    });
  }, [data, excludeCjis, minVotes, xAxisMetric]);

  // Report live match count to FilterBar
  useEffect(() => {
    if (!data) return;
    setMatchSummary({ studies: 4, cases: scatterJudges.length });
    return () => setMatchSummary(null);
  }, [data, scatterJudges.length, setMatchSummary]);

  // Active statistical correlation from meta.correlations
  const activeCorrelation = useMemo<{
    stat: CorrelationStat | null;
    label: string;
    interpretation: string;
    isSignificant: boolean;
  }>(() => {
    if (!data) {
      return { stat: null, label: '', interpretation: '', isSignificant: false };
    }
    const c = data.meta.correlations;
    if (xAxisMetric === 'cji_cobench_rate') {
      const stat = c.cji_cobench_vs_excess_noncji_n3 ?? null;
      return {
        stat,
        label: 'Non-CJI <5J CJI Co-Sitting % vs. Excess CB Seats (n >= 3)',
        interpretation:
          'Institutional roster mechanism: non-CJIs who regularly co-sit with the sitting CJI on <5J benches receive significantly more excess Constitution Bench seats.',
        isSignificant: true,
      };
    }
    const key =
      minVotes === 5
        ? excludeCjis
          ? 'deference_index_vs_excess_noncji_n5'
          : 'deference_index_vs_excess_all_n5'
        : minVotes === 1
          ? excludeCjis
            ? 'deference_index_vs_excess_noncji_n1'
            : 'deference_index_vs_excess_all_n1'
          : excludeCjis
            ? 'deference_index_vs_excess_noncji_n3'
            : 'deference_index_vs_excess_all_n3';
    const stat = c[key] ?? null;
    return {
      stat,
      label: `Deference Index vs. Excess CB Seats (${excludeCjis ? 'Non-CJIs' : 'All Judges'}, n >= ${minVotes})`,
      interpretation:
        'Honest empirical null: ideological/executive deference does not predict excess 5+J Constitution Bench allocation across any threshold or robustness specification.',
      isSignificant: false,
    };
  }, [data, xAxisMetric, excludeCjis, minVotes]);

  // Scatter plot ECharts option
  const scatterOption = useMemo<EChartsOption>(() => {
    const isDark = theme === 'dark';
    const muted = isDark ? '#A8B1BE' : '#47505E';
    const refLine = isDark ? '#4B5563' : '#9CA3AF';
    const highlightStroke = isDark ? '#FAF9F6' : '#14181F';

    const roleColors: Record<string, string> = isDark
      ? {
          'Chief Justice': '#E07A7A',
          'Non-CJI Justice': '#7AA7E0',
        }
      : {
          'Chief Justice': '#9B2C2C',
          'Non-CJI Justice': '#1E3A5F',
        };

    const profileColors: Record<string, string> = isDark
      ? {
          'Chief Justice': '#E07A7A',
          'Core-Periphery Splitter': '#E5B567',
          'Procedural-Liberty Universalist': '#5FBABA',
          'High-Deference': '#E09373',
          'Moderate / Mixed': '#7AA7E0',
          'Small-N (<5 Exec/Periph Votes)': '#9CA3AF',
        }
      : {
          'Chief Justice': '#9B2C2C',
          'Core-Periphery Splitter': '#9A5B04',
          'Procedural-Liberty Universalist': '#1D6F6F',
          'High-Deference': '#B85D3B',
          'Moderate / Mixed': '#1E3A5F',
          'Small-N (<5 Exec/Periph Votes)': '#6B7280',
        };

    const groups = new Map<string, JudgeProfile[]>();
    for (const j of scatterJudges) {
      const groupName =
        colorMode === 'role'
          ? j.is_cji
            ? 'Chief Justice'
            : 'Non-CJI Justice'
          : j.profile_category;
      const list = groups.get(groupName) ?? [];
      list.push(j);
      groups.set(groupName, list);
    }

    const xSplit = xAxisMetric === 'deference_index' ? 50 : 10;
    const xMax = xAxisMetric === 'deference_index' ? 105 : 55;

    const series = Array.from(groups.entries()).map(([groupName, list], idx) => {
      const color =
        colorMode === 'role'
          ? (roleColors[groupName] ?? '#1E3A5F')
          : (profileColors[groupName] ?? '#1E3A5F');

      return {
        name: groupName,
        type: 'scatter' as const,
        itemStyle: {
          color,
          opacity: 0.86,
        },
        emphasis: {
          focus: 'series' as const,
          itemStyle: {
            borderColor: highlightStroke,
            borderWidth: 2,
            opacity: 1,
          },
        },
        symbolSize: (val: unknown) => {
          const arr = val as [number, number, number];
          const judgments = arr[2] ?? 100;
          return Math.max(10, Math.min(40, Math.sqrt(judgments) * 1.45));
        },
        label: {
          show: true,
          position: 'top' as const,
          distance: 4,
          fontSize: 10,
          color: muted,
          formatter: (params: unknown) => {
            const p = params as { data?: { judge?: JudgeProfile } };
            const j = p.data?.judge;
            if (!j) return '';
            const isSelectedGlobal =
              globalMatchedJudge && j.judge_id === globalMatchedJudge.judge_id;
            if (isSelectedGlobal || LABELED_JUDGES.has(j.judge_id)) {
              return shortJudgeLabel(j.judge_id);
            }
            return '';
          },
        },
        data: list.map((j) => {
          const xVal =
            xAxisMetric === 'deference_index' ? (j.deference_index ?? 0) : j.cji_cobench_rate;
          const isSelectedGlobal =
            globalMatchedJudge && j.judge_id === globalMatchedJudge.judge_id;
          return {
            value: [xVal, j.excess_cb_seats, j.total_judgments],
            judge: j,
            itemStyle: isSelectedGlobal
              ? {
                  borderColor: highlightStroke,
                  borderWidth: 3,
                  opacity: 1,
                }
              : undefined,
          };
        }),
        markLine:
          idx === 0
            ? {
                silent: true,
                symbol: 'none',
                lineStyle: { color: refLine, type: 'dashed' as const, width: 1.2 },
                label: {
                  color: muted,
                  fontSize: 10,
                },
                data: [
                  {
                    yAxis: 0,
                    label: { formatter: 'Lottery Expected (0)', position: 'insideEndTop' as const },
                  },
                  {
                    xAxis: xSplit,
                    label: {
                      formatter:
                        xAxisMetric === 'deference_index' ? '50% Deference' : '10% CJI Co-Sit',
                      position: 'insideEndTop' as const,
                    },
                  },
                ],
              }
            : undefined,
      };
    });

    return {
      grid: { top: 44, right: 28, bottom: 56, left: 62 },
      legend: {
        top: 6,
        left: 'center',
      },
      tooltip: {
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { data?: { judge?: JudgeProfile } };
          const j = p.data?.judge;
          if (!j) return '';
          const smallNBadge = j.small_n_flag
            ? '<span style="color:#b45309;font-weight:600;"> (Small-N: n &lt; 5)</span>'
            : '';
          return `
            <div style="max-width:290px;line-height:1.45;">
              <div style="font-weight:700;font-size:13px;margin-bottom:2px;">${j.judge_id}</div>
              <div style="font-size:11px;opacity:0.8;margin-bottom:6px;">
                ${j.is_cji ? 'Chief Justice of India' : 'Puisne Justice'} · ${j.profile_category}${smallNBadge}
              </div>
              <div style="font-variant-numeric:tabular-nums;font-size:12px;">
                <div><strong>Excess CB Seats:</strong> ${fmtSigned(j.excess_cb_seats, 2)} (${j.obs_cb_seats} obs vs ${j.exp_cb_seats.toFixed(2)} exp)</div>
                <div><strong>Deference Index:</strong> ${fmtNum(j.deference_index, 1, '%')} (n=${j.n_exec_periph} Exec/Periph)</div>
                <div><strong>CJI Co-Sitting (&lt;5J):</strong> ${j.cji_cobench_rate.toFixed(1)}%</div>
                <div><strong>Core–Periphery Gap:</strong> ${fmtSigned(j.core_periphery_gap_pp, 1, ' pp')}</div>
                <div><strong>Total SC Judgments:</strong> ${j.total_judgments.toLocaleString()} (${j.authored_judgments} authored)</div>
              </div>
              <div style="margin-top:6px;font-size:11px;opacity:0.75;">Click bubble to open full Judge Profile Drawer</div>
            </div>
          `;
        },
      },
      xAxis: {
        type: 'value',
        name:
          xAxisMetric === 'deference_index'
            ? 'Cross-Docket Executive / Periphery Deference Index (%)'
            : 'Regular (<5J) Bench Co-Sitting Rate with Sitting CJI (%)',
        nameLocation: 'middle',
        nameGap: 32,
        min: -3,
        max: xMax,
        axisLabel: { formatter: '{value}%' },
      },
      yAxis: {
        type: 'value',
        name: 'Excess 5+J CB Seats (Obs − Lottery Exp)',
        nameLocation: 'middle',
        nameGap: 44,
        axisLabel: {
          formatter: (val: number) => (val > 0 ? `+${val}` : `${val}`),
        },
      },
      series,
    };
  }, [scatterJudges, theme, colorMode, xAxisMetric, globalMatchedJudge]);

  // Historical PIL chart for the 3 foundational architects + top peers
  const pilChartOption = useMemo<EChartsOption>(() => {
    if (!data) return {};
    const architects = data.historical_pil_judges.filter((j) =>
      ['KRISHNA IYER', 'BHAGWATI', 'RANGANATH MISRA'].includes(j.judge),
    );
    const categories = [
      'Informal Origin',
      'Amicus / Comm.',
      'Pet. Marginalized',
      'Cont. Mandamus',
      'Non-Parties Affected',
    ];
    return {
      grid: { top: 40, right: 20, bottom: 38, left: 48 },
      legend: { top: 4, left: 'center' },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        valueFormatter: (val) => `${Number(val).toFixed(1)}%`,
      },
      xAxis: {
        type: 'category',
        data: categories,
      },
      yAxis: {
        type: 'value',
        max: 100,
        axisLabel: { formatter: '{value}%' },
      },
      series: architects.map((a) => ({
        name: `${a.judge} (n=${a.authored_n}, PI=${a.authored_mean_pi5.toFixed(2)})`,
        type: 'bar' as const,
        barMaxWidth: 28,
        data: [
          a.authored_informal_pct,
          a.authored_amicus_comm_pct,
          a.authored_pet_marg_pct,
          a.authored_cont_mand_pct,
          a.authored_non_party_pct,
        ],
      })),
    };
  }, [data]);

  // Table rows (searchable + sortable)
  const tableJudges = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    const filtered = data.judges_2019_2026.filter((j) => {
      if (excludeCjis && j.is_cji) return false;
      if (q && !j.judge_id.toLowerCase().includes(q) && !j.profile_category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
    const mult = sortDir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (sortKey === 'judge_id') {
        return a.judge_id.localeCompare(b.judge_id) * mult;
      }
      const av = a[sortKey] ?? -9999;
      const bv = b[sortKey] ?? -9999;
      return (Number(av) - Number(bv)) * mult;
    });
  }, [data, excludeCjis, searchQuery, sortKey, sortDir]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'judge_id' ? 'asc' : 'desc');
    }
  };

  const handleScatterClick = (params: unknown) => {
    const p = params as { data?: { judge?: JudgeProfile } };
    if (p.data?.judge) {
      setSelectedJudge(p.data.judge);
    }
  };

  if (loading) {
    return (
      <div className="editorial-card p-8 text-sm" style={{ color: 'var(--ink-secondary)' }}>
        Loading cross-docket judicial profiles and 2,000-draw Constitution Bench lottery baselines…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div
        className="editorial-card p-6 text-sm"
        style={{ borderColor: 'var(--accent-crimson)', color: 'var(--accent-crimson)' }}
      >
        Unable to load judge data: {error ?? 'Empty payload'}
      </div>
    );
  }

  const { meta } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-wider mb-1"
            style={{ color: 'var(--accent-oxford)' }}
          >
            Section 2.2 · Papers 4, 5, 6, 7 &amp; Wave-3 Paper 12
          </p>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold">
            Interactive Judge Explorer (2019–2026)
          </h1>
          <p className="text-sm mt-1 max-w-3xl" style={{ color: 'var(--ink-secondary)' }}>
            Links {meta.linkage_audit.canonical_judges} canonical Supreme Court justices across{' '}
            {meta.linkage_audit.sc_2019_2026_judgments.toLocaleString()} judgments,{' '}
            {meta.lottery_overdispersion.n_cb_cases_2019_2026} Constitution Benches (
            {meta.lottery_overdispersion.total_cb_seats_2019_2026} seats), and{' '}
            {meta.linkage_audit.dedup_total_coded_cases} deduplicated coded constitutional rulings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {globalMatchedJudge && (
            <button
              type="button"
              onClick={() => setSelectedJudge(globalMatchedJudge)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-oxford-soft)',
                borderColor: 'var(--accent-oxford)',
                color: 'var(--accent-oxford)',
              }}
            >
              <Scale className="w-3.5 h-3.5" />
              Open Filtered: {shortJudgeLabel(globalMatchedJudge.judge_id)}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowHistoricalPil((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border cursor-pointer"
            style={{
              backgroundColor: showHistoricalPil ? 'var(--accent-oxford)' : 'var(--bg-elevated)',
              borderColor: showHistoricalPil ? 'var(--accent-oxford)' : 'var(--border-strong)',
              color: showHistoricalPil ? '#FFFFFF' : 'var(--ink-primary)',
            }}
          >
            <History className="w-3.5 h-3.5" />
            Historical PIL Judges (1979–1995)
            {showHistoricalPil ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </header>

      {/* Headline KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="editorial-card p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
            CB Lottery Over-Dispersion
          </div>
          <div className="text-xl font-semibold tabular-nums mt-1" style={{ color: 'var(--accent-crimson)' }}>
            Var {meta.lottery_overdispersion.all_judges.obs_var.toFixed(2)} vs{' '}
            {meta.lottery_overdispersion.all_judges.sim_var_mean.toFixed(2)}
          </div>
          <p className="text-xs mt-1 tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
            Gini {meta.lottery_overdispersion.all_judges.obs_gini.toFixed(3)} vs{' '}
            {meta.lottery_overdispersion.all_judges.sim_gini_mean.toFixed(3)} (2,000-draw MC{' '}
            {fmtP(meta.lottery_overdispersion.all_judges.var_mc_p)})
          </p>
        </div>

        <div className="editorial-card p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
            Deference vs. Excess CB (Null)
          </div>
          <div className="text-xl font-semibold tabular-nums mt-1" style={{ color: 'var(--ink-primary)' }}>
            r = {meta.correlations.deference_index_vs_excess_all_n3?.pearson_r.toFixed(3)}
          </div>
          <p className="text-xs mt-1 tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
            Perm {fmtP(meta.correlations.deference_index_vs_excess_all_n3?.pearson_perm_p)} (N=
            {meta.correlations.deference_index_vs_excess_all_n3?.n}); Non-CJI r ={' '}
            {meta.correlations.deference_index_vs_excess_noncji_n3?.pearson_r.toFixed(3)}
          </p>
        </div>

        <div className="editorial-card p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
            CJI Co-Sitting Mechanism
          </div>
          <div className="text-xl font-semibold tabular-nums mt-1" style={{ color: 'var(--accent-teal)' }}>
            r = +{meta.correlations.cji_cobench_vs_excess_noncji_n3?.pearson_r.toFixed(3)}
          </div>
          <p className="text-xs mt-1 tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
            Non-CJIs (N={meta.correlations.cji_cobench_vs_excess_noncji_n3?.n}):{' '}
            {fmtP(meta.correlations.cji_cobench_vs_excess_noncji_n3?.pearson_perm_p)}, ρ = +
            {meta.correlations.cji_cobench_vs_excess_noncji_n3?.spearman_rho.toFixed(3)}
          </p>
        </div>

        <div className="editorial-card p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
            CJI Mechanical Seat Premium
          </div>
          <div className="text-xl font-semibold tabular-nums mt-1" style={{ color: 'var(--accent-oxford)' }}>
            +{meta.cji_vs_noncji.cji_mean_excess_cb.toFixed(2)} seats
          </div>
          <p className="text-xs mt-1 tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
            {meta.cji_vs_noncji.n_cji} CJIs avg {meta.cji_vs_noncji.cji_mean_obs_cb.toFixed(2)} obs vs{' '}
            {meta.cji_vs_noncji.cji_mean_exp_cb.toFixed(2)} exp (Non-CJIs{' '}
            {fmtSigned(meta.cji_vs_noncji.noncji_mean_excess_cb, 2)})
          </p>
        </div>
      </section>

      {/* Historical PIL Judges Toggleable Panel (1979-1995) */}
      {showHistoricalPil && (
        <section className="editorial-card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border-hairline)' }}>
            <div>
              <h2 className="font-serif-display text-lg font-semibold">
                Historical PIL Architects &amp; Procedural Division of Labor (1979–1995)
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                Paper 5 (N = 118 foundational PILs): Krishna Iyer drove early petitioner marginalization (62.5%),
                while Bhagwati (57.1%) and Ranganath Misra (61.5%) institutionalized continuing mandamus and
                non-party directives.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateToView('cases', { study: 'p05_pil' })}
              className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded border cursor-pointer shrink-0"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--accent-oxford)' }}
            >
              Browse PIL Cases <ExternalLink className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-6">
              <div className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--ink-muted)' }}>
                Authored Procedural Pathology Profile: Three Foundational Architects
              </div>
              <EChartBox
                option={pilChartOption}
                height={290}
                ariaLabel="Grouped bar chart of Krishna Iyer, Bhagwati, and Ranganath Misra PIL procedural metrics"
              />
            </div>

            <div className="lg:col-span-6">
              <div className="table-wrapper" tabIndex={0}>
                <table className="editorial-table">
                  <thead>
                    <tr>
                      <th scope="col">Justice</th>
                      <th scope="col">Auth n</th>
                      <th scope="col">Auth PI-5</th>
                      <th scope="col">Bench n</th>
                      <th scope="col">Bench PI-5</th>
                      <th scope="col">Cont. Mand.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.historical_pil_judges.map((j) => (
                      <tr key={j.judge}>
                        <th scope="row" className="whitespace-nowrap">
                          {j.judge}
                          {j.authored_n < 5 && (
                            <span
                              className="ml-1.5 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium"
                              style={{
                                backgroundColor: 'var(--accent-amber-soft)',
                                color: 'var(--accent-amber)',
                              }}
                            >
                              n&lt;5
                            </span>
                          )}
                        </th>
                        <td>{j.authored_n}</td>
                        <td className="font-semibold">{j.authored_mean_pi5.toFixed(2)}</td>
                        <td>{j.bench_n}</td>
                        <td>{j.bench_mean_pi5.toFixed(2)}</td>
                        <td>{j.authored_cont_mand_pct.toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Quadrant Scatter Plot Card */}
      <section className="editorial-card p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-3 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
          <div>
            <h2 className="font-serif-display text-lg font-semibold">
              Constitution Bench Allocation vs.{' '}
              {xAxisMetric === 'deference_index'
                ? 'Cross-Docket Deference Index'
                : 'Regular (<5J) CJI Co-Sitting Rate'}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
              Bubble area scales with total 2019–2026 SC judgments. Click any judge bubble to open their full
              authored vs. bench dossier.
            </p>
          </div>

          {/* Interactive Controls */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* X-Axis Switcher */}
            <div
              className="inline-flex rounded border overflow-hidden"
              style={{ borderColor: 'var(--border-strong)' }}
              role="group"
              aria-label="Select X-axis metric"
            >
              <button
                type="button"
                onClick={() => setXAxisMetric('deference_index')}
                className="px-2.5 py-1.5 font-medium cursor-pointer"
                style={{
                  backgroundColor:
                    xAxisMetric === 'deference_index' ? 'var(--accent-oxford)' : 'var(--bg-elevated)',
                  color: xAxisMetric === 'deference_index' ? '#FFFFFF' : 'var(--ink-secondary)',
                }}
              >
                X: Deference Index
              </button>
              <button
                type="button"
                onClick={() => setXAxisMetric('cji_cobench_rate')}
                className="px-2.5 py-1.5 font-medium cursor-pointer border-l"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor:
                    xAxisMetric === 'cji_cobench_rate' ? 'var(--accent-teal)' : 'var(--bg-elevated)',
                  color: xAxisMetric === 'cji_cobench_rate' ? '#FFFFFF' : 'var(--ink-secondary)',
                }}
              >
                X: CJI Co-Sitting %
              </button>
            </div>

            {/* Exclude CJIs toggle */}
            <label
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border cursor-pointer select-none"
              style={{
                borderColor: excludeCjis ? 'var(--accent-oxford)' : 'var(--border-strong)',
                backgroundColor: excludeCjis ? 'var(--accent-oxford-soft)' : 'var(--bg-elevated)',
                color: excludeCjis ? 'var(--accent-oxford)' : 'var(--ink-primary)',
              }}
            >
              <input
                type="checkbox"
                checked={excludeCjis}
                onChange={(e) => setExcludeCjis(e.target.checked)}
                className="cursor-pointer"
              />
              <span className="font-medium">Exclude CJIs</span>
            </label>

            {/* Color mode */}
            <select
              aria-label="Color encoding"
              value={colorMode}
              onChange={(e) => setColorMode(e.target.value as ColorMode)}
              className="px-2.5 py-1.5 rounded border text-xs"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--ink-primary)',
              }}
            >
              <option value="role">Color: Role (CJI vs Non-CJI)</option>
              <option value="profile">Color: Judicial Profile</option>
            </select>

            {/* Min Exec/Periph votes */}
            <select
              aria-label="Minimum coded votes threshold"
              value={minVotes}
              onChange={(e) => setMinVotes(Number(e.target.value) as MinVotesFilter)}
              className="px-2.5 py-1.5 rounded border text-xs"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--ink-primary)',
              }}
            >
              <option value={3}>Sample: n ≥ 3 (Main, N=51)</option>
              <option value={5}>Sample: n ≥ 5 (Strict, N=33)</option>
              <option value={1}>Sample: n ≥ 1 (All Coded)</option>
            </select>
          </div>
        </div>

        {/* Live Statistical Callout Banner */}
        {activeCorrelation.stat && (
          <div
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3.5 py-2.5 rounded border text-xs"
            style={{
              backgroundColor: activeCorrelation.isSignificant
                ? 'var(--accent-teal-soft)'
                : 'var(--bg-surface)',
              borderColor: activeCorrelation.isSignificant
                ? 'var(--accent-teal)'
                : 'var(--border-hairline)',
            }}
          >
            <div className="flex items-start gap-2">
              <Info
                className="w-4 h-4 shrink-0 mt-0.5"
                style={{
                  color: activeCorrelation.isSignificant
                    ? 'var(--accent-teal)'
                    : 'var(--accent-oxford)',
                }}
              />
              <div>
                <span className="font-semibold">{activeCorrelation.label}: </span>
                <span className="tabular-nums font-semibold">
                  r = {fmtSigned(activeCorrelation.stat.pearson_r, 3)} (95% CI [
                  {activeCorrelation.stat.pearson_ci95[0].toFixed(3)},{' '}
                  {activeCorrelation.stat.pearson_ci95[1].toFixed(3)}],{' '}
                  {fmtP(activeCorrelation.stat.pearson_perm_p)}; Spearman ρ ={' '}
                  {fmtSigned(activeCorrelation.stat.spearman_rho, 3)})
                </span>
                <div className="mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                  {activeCorrelation.interpretation}
                </div>
              </div>
            </div>
            <div className="text-[11px] tabular-nums shrink-0 font-medium" style={{ color: 'var(--ink-muted)' }}>
              Plotted: {scatterJudges.length} judges
            </div>
          </div>
        )}

        <EChartBox
          option={scatterOption}
          height={460}
          onChartClick={handleScatterClick}
          ariaLabel="Interactive quadrant scatter plot of Supreme Court judges comparing Excess Constitution Bench seats against Deference Index or CJI Co-Sitting Rate"
        />
      </section>

      {/* Searchable & Sortable Judge Directory Table */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="font-serif-display text-lg font-semibold">
              Complete 2019–2026 Supreme Court Judge Panel ({tableJudges.length} justices)
            </h2>
            <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
              Click any row to open the Judge Profile Drawer with authored vs. bench breakdowns and direct
              Case Browser links. Amber badges flag small-N deference denominators (n &lt; 5).
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search
              className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--ink-muted)' }}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter judge or profile…"
              aria-label="Filter judges by name or profile"
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded border"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--ink-primary)',
              }}
            />
          </div>
        </div>

        <div className="table-wrapper" tabIndex={0}>
          <table className="editorial-table">
            <thead>
              <tr>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('judge_id')}
                    className="inline-flex items-center gap-1 uppercase cursor-pointer"
                  >
                    Justice <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col">Role / Profile</th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('n_exec_periph')}
                    className="inline-flex items-center gap-1 uppercase cursor-pointer"
                  >
                    Exec/Periph n <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('deference_index')}
                    className="inline-flex items-center gap-1 uppercase cursor-pointer"
                  >
                    Deference Idx <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('core_periphery_gap_pp')}
                    className="inline-flex items-center gap-1 uppercase cursor-pointer"
                  >
                    Core–Periph Gap <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('obs_cb_seats')}
                    className="inline-flex items-center gap-1 uppercase cursor-pointer"
                  >
                    CB Obs / Exp <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('excess_cb_seats')}
                    className="inline-flex items-center gap-1 uppercase cursor-pointer"
                  >
                    Excess CB <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('cji_cobench_rate')}
                    className="inline-flex items-center gap-1 uppercase cursor-pointer"
                  >
                    CJI Co-Sit % <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('total_judgments')}
                    className="inline-flex items-center gap-1 uppercase cursor-pointer"
                  >
                    Judgments <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {tableJudges.map((j) => {
                const isGlobal = globalMatchedJudge?.judge_id === j.judge_id;
                return (
                  <tr
                    key={j.judge_id}
                    onClick={() => setSelectedJudge(j)}
                    className="cursor-pointer"
                    style={
                      isGlobal
                        ? { backgroundColor: 'var(--accent-oxford-soft)' }
                        : undefined
                    }
                  >
                    <th scope="row" className="whitespace-nowrap">
                      <span className="underline decoration-dotted underline-offset-2">
                        {j.judge_id}
                      </span>
                      {j.is_cji && (
                        <span
                          className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-semibold"
                          style={{
                            backgroundColor: 'var(--accent-crimson-soft)',
                            color: 'var(--accent-crimson)',
                          }}
                        >
                          CJI
                        </span>
                      )}
                    </th>
                    <td className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                      {j.profile_category}
                    </td>
                    <td>
                      <div className="inline-flex items-center gap-1.5">
                        <span>{j.n_exec_periph}</span>
                        {j.small_n_flag && (
                          <span
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold"
                            style={{
                              backgroundColor: 'var(--accent-amber-soft)',
                              color: 'var(--accent-amber)',
                            }}
                            title="Fewer than 5 coded Executive/Periphery bench votes"
                          >
                            <AlertTriangle className="w-2.5 h-2.5" />
                            n&lt;5
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="font-medium">{fmtNum(j.deference_index, 1, '%')}</td>
                    <td>
                      <span
                        style={{
                          color:
                            j.core_periphery_gap_pp !== null && j.core_periphery_gap_pp >= 25
                              ? 'var(--accent-crimson)'
                              : j.core_periphery_gap_pp !== null && j.core_periphery_gap_pp <= -15
                                ? 'var(--accent-teal)'
                                : 'var(--ink-primary)',
                        }}
                      >
                        {fmtSigned(j.core_periphery_gap_pp, 1, ' pp')}
                      </span>
                    </td>
                    <td>
                      {j.obs_cb_seats} / {j.exp_cb_seats.toFixed(2)}
                    </td>
                    <td
                      className="font-semibold"
                      style={{
                        color:
                          j.excess_cb_seats >= 2
                            ? 'var(--accent-crimson)'
                            : j.excess_cb_seats <= -2
                              ? 'var(--accent-oxford)'
                              : 'var(--ink-primary)',
                      }}
                    >
                      {fmtSigned(j.excess_cb_seats, 2)}
                    </td>
                    <td>{j.cji_cobench_rate.toFixed(1)}%</td>
                    <td>{j.total_judgments.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Native <dialog> Judge Profile Drawer */}
      <dialog
        ref={dialogRef}
        className="editorial-dialog drawer-right"
        aria-labelledby="judge-drawer-title"
        onCancel={(e) => {
          e.preventDefault();
          setSelectedJudge(null);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            setSelectedJudge(null);
          }
        }}
      >
        {selectedJudge && (
          <div className="flex flex-col h-full">
            {/* Drawer Header */}
            <div
              className="flex items-start justify-between gap-4 px-6 py-4 border-b shrink-0"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-surface)',
              }}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 id="judge-drawer-title" className="font-serif-display text-xl font-semibold">
                    {selectedJudge.judge_id}
                  </h2>
                  {selectedJudge.is_cji && (
                    <span
                      className="px-2 py-0.5 rounded text-[11px] font-semibold"
                      style={{
                        backgroundColor: 'var(--accent-crimson-soft)',
                        color: 'var(--accent-crimson)',
                      }}
                    >
                      Chief Justice of India
                    </span>
                  )}
                  <span
                    className="px-2 py-0.5 rounded text-[11px] font-medium border"
                    style={{
                      borderColor: 'var(--border-strong)',
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    {selectedJudge.profile_category}
                  </span>
                </div>
                <p className="text-xs mt-1 tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
                  Active window: {selectedJudge.first_date} to {selectedJudge.last_date} (
                  {selectedJudge.active_years} yrs) · {selectedJudge.total_judgments.toLocaleString()}{' '}
                  SC judgments ({selectedJudge.authored_judgments.toLocaleString()} authored)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJudge(null)}
                aria-label="Close judge profile drawer"
                className="p-1.5 rounded border cursor-pointer"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--ink-secondary)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Small-N Warning Banner */}
              {selectedJudge.small_n_flag && (
                <div
                  className="flex items-start gap-2.5 p-3 rounded border text-xs"
                  style={{
                    backgroundColor: 'var(--accent-amber-soft)',
                    borderColor: 'var(--accent-amber)',
                    color: 'var(--accent-amber)',
                  }}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <strong>Small-N Denominator Warning (n = {selectedJudge.n_exec_periph} &lt; 5):</strong>{' '}
                    Percentage deference rates and Core–Periphery gaps below are noisy due to fewer
                    than 5 coded Executive/Periphery bench votes. Interpret alongside the full SC
                    judgment count and CB lottery expectation.
                  </div>
                </div>
              )}

              {/* Constitution Bench Allocation vs Lottery */}
              <div className="editorial-surface p-4 space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                  5+J Constitution Bench Allocation vs. 2,000-Draw Lottery
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Observed Seats</div>
                    <div className="text-lg font-semibold tabular-nums">{selectedJudge.obs_cb_seats}</div>
                  </div>
                  <div>
                    <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Lottery Expected</div>
                    <div className="text-lg font-semibold tabular-nums">
                      {selectedJudge.exp_cb_seats.toFixed(2)}{' '}
                      <span className="text-xs font-normal" style={{ color: 'var(--ink-muted)' }}>
                        (±{selectedJudge.exp_cb_seats_sd.toFixed(2)})
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>Excess CB Seats</div>
                    <div
                      className="text-lg font-semibold tabular-nums"
                      style={{
                        color:
                          selectedJudge.excess_cb_seats >= 0
                            ? 'var(--accent-crimson)'
                            : 'var(--accent-oxford)',
                      }}
                    >
                      {fmtSigned(selectedJudge.excess_cb_seats, 2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>CJI Co-Sitting (&lt;5J)</div>
                    <div className="text-lg font-semibold tabular-nums" style={{ color: 'var(--accent-teal)' }}>
                      {selectedJudge.cji_cobench_rate.toFixed(1)}%
                    </div>
                  </div>
                </div>
                <div className="text-xs tabular-nums flex flex-wrap gap-x-5 gap-y-1 pt-2 border-t" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-secondary)' }}>
                  <span>
                    Selection Ratio:{' '}
                    <strong>
                      {selectedJudge.cb_selection_ratio !== null
                        ? `${selectedJudge.cb_selection_ratio.toFixed(2)}×`
                        : '—'}
                    </strong>
                  </span>
                  <span>
                    Chandrachud-Era CBs:{' '}
                    <strong>
                      {selectedJudge.obs_cb_chandrachud} (excess{' '}
                      {fmtSigned(selectedJudge.excess_cb_chandrachud, 2)})
                    </strong>
                  </span>
                </div>
              </div>

              {/* Authored vs Bench Metrics + Core-Periphery Gap */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="editorial-card p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                      Cross-Docket Exec / Periphery
                    </h3>
                    {selectedJudge.n_exec_periph < 5 && (
                      <span
                        className="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                        style={{
                          backgroundColor: 'var(--accent-amber-soft)',
                          color: 'var(--accent-amber)',
                        }}
                      >
                        n={selectedJudge.n_exec_periph} &lt; 5
                      </span>
                    )}
                  </div>
                  <dl className="space-y-1.5 text-xs tabular-nums">
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>Deference Index (Bench)</dt>
                      <dd className="font-semibold">{fmtNum(selectedJudge.deference_index, 1, '%')}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>Pro-State Vote Rate (Bench)</dt>
                      <dd>{fmtNum(selectedJudge.exec_pro_state_rate, 1, '%')} (n={selectedJudge.n_exec_periph})</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>Deferential Scrutiny (Bench)</dt>
                      <dd>{fmtNum(selectedJudge.exec_deferential_rate, 1, '%')}</dd>
                    </div>
                    <div className="flex justify-between pt-1.5 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
                      <dt style={{ color: 'var(--ink-secondary)' }}>Authored Pro-State Rate</dt>
                      <dd className="font-medium">
                        {fmtNum(selectedJudge.author_exec_pro_state_rate, 1, '%')} (n=
                        {selectedJudge.n_exec_periph_author})
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="editorial-card p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                      Core vs. Periphery Gap
                    </h3>
                    {(selectedJudge.n_core_ord < 5 || selectedJudge.n_exec_periph < 5) && (
                      <span
                        className="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                        style={{
                          backgroundColor: 'var(--accent-amber-soft)',
                          color: 'var(--accent-amber)',
                        }}
                      >
                        Small-N cell
                      </span>
                    )}
                  </div>
                  <dl className="space-y-1.5 text-xs tabular-nums">
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>Exec/Periphery Pro-State</dt>
                      <dd>{fmtNum(selectedJudge.exec_pro_state_rate, 1, '%')} (n={selectedJudge.n_exec_periph})</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>Core/Ordinary Pro-State</dt>
                      <dd>{fmtNum(selectedJudge.core_pro_state_rate, 1, '%')} (n={selectedJudge.n_core_ord})</dd>
                    </div>
                    <div className="flex justify-between pt-1.5 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
                      <dt style={{ color: 'var(--ink-secondary)' }}>Periphery − Core Gap</dt>
                      <dd
                        className="font-semibold"
                        style={{
                          color:
                            selectedJudge.core_periphery_gap_pp !== null &&
                            selectedJudge.core_periphery_gap_pp >= 20
                              ? 'var(--accent-crimson)'
                              : 'var(--ink-primary)',
                        }}
                      >
                        {fmtSigned(selectedJudge.core_periphery_gap_pp, 1, ' pp')}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Paper 4 & Paper 7 Disaggregated Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="editorial-card p-4 space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                    Paper 4: Core-Periphery Docket
                  </h3>
                  <dl className="space-y-1 text-xs tabular-nums">
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>Bench Votes / Authored</dt>
                      <dd>{selectedJudge.p4_bench_n} / {selectedJudge.p4_author_n}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>Core Liberty Rate</dt>
                      <dd>{fmtNum(selectedJudge.p4_core_liberty_pct, 1, '%')}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>Periphery Liberty Rate</dt>
                      <dd>{fmtNum(selectedJudge.p4_periph_liberty_pct, 1, '%')}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>Deferential Scrutiny</dt>
                      <dd>{fmtNum(selectedJudge.p4_deferential_pct, 1, '%')}</dd>
                    </div>
                  </dl>
                </div>

                <div className="editorial-card p-4 space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                    Paper 7: Executive Court Docket
                  </h3>
                  <dl className="space-y-1 text-xs tabular-nums">
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>Bench Votes / Authored</dt>
                      <dd>{selectedJudge.p7_bench_n} / {selectedJudge.p7_author_n}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>Executive Docket Relief</dt>
                      <dd>{fmtNum(selectedJudge.p7_exec_relief_pct, 1, '%')}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>Ordinary Docket Relief</dt>
                      <dd>{fmtNum(selectedJudge.p7_ord_relief_pct, 1, '%')}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>Executive Deference</dt>
                      <dd>{fmtNum(selectedJudge.p7_exec_defer_pct, 1, '%')}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div
              className="flex flex-wrap items-center justify-between gap-2 px-6 py-4 border-t shrink-0"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-surface)',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setFilter('judge', selectedJudge.judge_id);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded border cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                }}
              >
                <Filter className="w-3.5 h-3.5" />
                Set Global Judge Filter
              </button>
              <button
                type="button"
                onClick={() => {
                  const jid = selectedJudge.judge_id;
                  setSelectedJudge(null);
                  navigateToView('cases', { judge: jid });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-oxford)',
                  color: '#FFFFFF',
                }}
              >
                Jump to CasesView for {shortJudgeLabel(selectedJudge.judge_id)}
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
};

export default JudgesView;
