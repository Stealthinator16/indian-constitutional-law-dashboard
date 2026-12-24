import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ExternalLink,
  Filter,
  Info,
  MapPin,
  Scale,
  X,
} from 'lucide-react';
import { useFilters } from '../context/FilterContext';
import { assetUrl } from '../utils/assetUrl';

/* ==========================================================================
   TypeScript Interfaces matching /data/high_courts_matrix.json
   ========================================================================== */

interface UapaMetrics {
  k: number;
  n: number;
  pct: number | null;
  ci_low: number | null;
  ci_high: number | null;
  accused_k: number;
  accused_n: number;
  accused_pct: number | null;
  median_custody_months: number | null;
}

interface HcEmergencyMetrics {
  k: number;
  n: number;
  pct: number | null;
  ci_low: number | null;
  ci_high: number | null;
  safeguard_k: number;
  safeguard_pct: number | null;
  deference_k: number;
  deference_pct: number | null;
}

interface GuidelinesMetrics {
  paper_k: number;
  n: number;
  paper_pct: number | null;
  ci_low: number | null;
  ci_high: number | null;
  accountability_k: number;
  accountability_pct: number | null;
  violation_k: number;
}

interface ErpMetrics {
  ess_k: number;
  ess_n: number;
  ess_pct: number | null;
  ci_low: number | null;
  ci_high: number | null;
  total_claims: number;
  indiv_trigger_k: number;
  indiv_trigger_n: number;
  indiv_trigger_pct: number | null;
  denom_trigger_k: number;
  denom_trigger_n: number;
  denom_trigger_pct: number | null;
}

interface SerMetrics {
  zero_evid_k: number;
  n: number;
  zero_evid_pct: number | null;
  ci_low: number | null;
  ci_high: number | null;
  state_win_k: number;
  state_win_pct: number | null;
  review_entropy_norm: number | null;
}

interface CourtMatrixEntry {
  court_id: string;
  court_name: string;
  court_level: 'SC' | 'HC' | 'SA_CC' | string;
  is_benchmark: boolean;
  total_cases_across_studies: number;
  uapa: UapaMetrics;
  hc_emergency: HcEmergencyMetrics;
  guidelines: GuidelinesMetrics;
  erp: ErpMetrics;
  ser: SerMetrics;
}

interface HighCourtsMeta {
  uapa_omnibus_9hc: {
    chi2: number;
    df: number;
    p: number;
    sc_accused_pct: number;
    hc_accused_pct: number;
  };
  hc_emergency_gap: {
    hc_relief_pct: number;
    sc_relief_pct: number;
    rd_pp: number;
    p: number;
    adj_or: number;
    adj_p: number;
  };
  guidelines_gap: {
    hc_paper_pct: number;
    sc_paper_pct: number;
    rd_pp: number;
    adj_or: number;
    adj_p: number;
  };
  ser_zero_evid_gap: {
    hc_pct: number;
    sc_pct: number;
    sa_cc_pct: number;
    india_vs_sa_p: number;
    sc_vs_sa_p: number;
  };
}

interface HighCourtsPayload {
  meta: HighCourtsMeta;
  courts: CourtMatrixEntry[];
}

type MetricKey = 'uapa' | 'hc_emergency' | 'guidelines' | 'erp' | 'ser';
type SparsityThreshold = 1 | 5 | 10;
type SortColumn =
  | 'court_name'
  | 'total_cases_across_studies'
  | 'uapa'
  | 'hc_emergency'
  | 'guidelines'
  | 'erp'
  | 'ser';

interface MetricConfig {
  key: MetricKey;
  label: string;
  shortLabel: string;
  studyRef: string;
  polarity: 'higher_liberty' | 'higher_deference' | 'neutral';
  description: string;
}

const METRICS: MetricConfig[] = [
  {
    key: 'uapa',
    label: 'UAPA Bail Grant Rate (%)',
    shortLabel: 'UAPA Bail',
    studyRef: 'Paper 3',
    polarity: 'higher_liberty',
    description:
      'Overall UAPA s. 43D(5) bail grant rate (9-HC χ² = 19.25, p = 0.014; Bombay 80.0% vs. Patna 25.0%).',
  },
  {
    key: 'hc_emergency',
    label: 'HC Emergency Relief Rate (%)',
    shortLabel: 'Emergency Relief',
    studyRef: 'Paper 8',
    polarity: 'higher_liberty',
    description:
      'Substantive emergency relief outside COVID-19 (HC 59.5% vs. SC 82.4%, RD = −22.9 pp, p = 0.0272).',
  },
  {
    key: 'guidelines',
    label: 'Guidelines Paper Reiteration (%)',
    shortLabel: 'Paper Reiteration',
    studyRef: 'Paper 10',
    polarity: 'higher_deference',
    description:
      'Follow-on rulings ending in paper reiteration without officer accountability (HC 90.9% vs. SC 26.5%, adj OR = 17.97, p < 0.0001).',
  },
  {
    key: 'erp',
    label: 'ERP Essentiality Win Rate (%)',
    shortLabel: 'ERP Essentiality',
    studyRef: 'Paper 2',
    polarity: 'neutral',
    description:
      'Share of decided Essential Religious Practices claims held essential by each court.',
  },
  {
    key: 'ser',
    label: 'SER Zero-Evidence Deference (%)',
    shortLabel: 'SER Zero-Evid',
    studyRef: 'Paper 1',
    polarity: 'higher_deference',
    description:
      'Socio-economic rights rulings demanding zero evidentiary justification from the State (HC 21.9% vs. SC 11.5% vs. SA CC 5.0%).',
  },
];

/* Geographic tile-grid coordinates (col 0..6, row 0..6) for India's High Courts */
interface TileCoord {
  court_id: string;
  code: string;
  col: number;
  row: number;
}

const INDIA_HC_TILES: TileCoord[] = [
  { court_id: 'hc_jk', code: 'J&K', col: 1.5, row: 0 },
  { court_id: 'hc_hp', code: 'HP', col: 2.5, row: 0.7 },
  { court_id: 'hc_ph', code: 'P&H', col: 1.4, row: 1.1 },
  { court_id: 'hc_uttarakhand', code: 'UTK', col: 3.1, row: 1.4 },
  { court_id: 'hc_delhi', code: 'DEL', col: 2.0, row: 1.9 },
  { court_id: 'hc_rajasthan', code: 'RAJ', col: 0.9, row: 2.2 },
  { court_id: 'hc_allahabad', code: 'ALL', col: 3.0, row: 2.4 },
  { court_id: 'hc_patna', code: 'PAT', col: 4.1, row: 2.5 },
  { court_id: 'hc_sikkim', code: 'SIK', col: 5.1, row: 2.0 },
  { court_id: 'hc_gauhati', code: 'GAU', col: 6.1, row: 2.4 },
  { court_id: 'hc_tripura', code: 'TRI', col: 6.1, row: 3.4 },
  { court_id: 'hc_gujarat', code: 'GUJ', col: 0.4, row: 3.2 },
  { court_id: 'hc_mp', code: 'MP', col: 2.0, row: 3.1 },
  { court_id: 'hc_calcutta', code: 'CAL', col: 4.9, row: 3.3 },
  { court_id: 'hc_bombay', code: 'BOM', col: 1.2, row: 4.1 },
  { court_id: 'hc_orissa', code: 'ORI', col: 4.1, row: 4.0 },
  { court_id: 'hc_telangana', code: 'TEL', col: 2.4, row: 4.4 },
  { court_id: 'hc_ap', code: 'AP', col: 3.3, row: 4.9 },
  { court_id: 'hc_karnataka', code: 'KAR', col: 1.6, row: 5.1 },
  { court_id: 'hc_kerala', code: 'KER', col: 1.9, row: 6.1 },
  { court_id: 'hc_madras', code: 'MAD', col: 3.0, row: 5.9 },
];

interface ExtractedMetric {
  k: number;
  n: number;
  pct: number | null;
  ci_low: number | null;
  ci_high: number | null;
  extra: string;
}

function extractMetric(court: CourtMatrixEntry, key: MetricKey): ExtractedMetric {
  switch (key) {
    case 'uapa':
      return {
        k: court.uapa.k,
        n: court.uapa.n,
        pct: court.uapa.pct,
        ci_low: court.uapa.ci_low,
        ci_high: court.uapa.ci_high,
        extra:
          court.uapa.median_custody_months !== null
            ? `Median custody: ${court.uapa.median_custody_months.toFixed(1)} mo`
            : 'No custody duration data',
      };
    case 'hc_emergency':
      return {
        k: court.hc_emergency.k,
        n: court.hc_emergency.n,
        pct: court.hc_emergency.pct,
        ci_low: court.hc_emergency.ci_low,
        ci_high: court.hc_emergency.ci_high,
        extra:
          court.hc_emergency.safeguard_pct !== null
            ? `Safeguard enforced: ${court.hc_emergency.safeguard_pct.toFixed(1)}% · Deference: ${court.hc_emergency.deference_pct?.toFixed(1) ?? '—'}%`
            : 'No emergency relief rulings',
      };
    case 'guidelines':
      return {
        k: court.guidelines.paper_k,
        n: court.guidelines.n,
        pct: court.guidelines.paper_pct,
        ci_low: court.guidelines.ci_low,
        ci_high: court.guidelines.ci_high,
        extra:
          court.guidelines.n > 0
            ? `Officer accountability: ${court.guidelines.accountability_k}/${court.guidelines.n} (${court.guidelines.accountability_pct?.toFixed(1) ?? '0.0'}%)`
            : 'No guidelines follow-on rulings',
      };
    case 'erp':
      return {
        k: court.erp.ess_k,
        n: court.erp.ess_n,
        pct: court.erp.ess_pct,
        ci_low: court.erp.ci_low,
        ci_high: court.erp.ci_high,
        extra:
          court.erp.total_claims > 0
            ? `${court.erp.total_claims} total claims · Indiv trigger: ${court.erp.indiv_trigger_pct !== null ? `${court.erp.indiv_trigger_pct.toFixed(1)}%` : '—'}`
            : 'No ERP claims',
      };
    case 'ser':
      return {
        k: court.ser.zero_evid_k,
        n: court.ser.n,
        pct: court.ser.zero_evid_pct,
        ci_low: court.ser.ci_low,
        ci_high: court.ser.ci_high,
        extra:
          court.ser.n > 0
            ? `State win: ${court.ser.state_win_pct?.toFixed(1) ?? '—'}% · Entropy: ${court.ser.review_entropy_norm !== null ? court.ser.review_entropy_norm.toFixed(3) : '—'}`
            : 'No SER rulings',
      };
  }
}

function getTileFill(
  pct: number | null,
  n: number,
  minN: SparsityThreshold,
  polarity: MetricConfig['polarity'],
  isDark: boolean,
): { bg: string; text: string; isSparse: boolean; hasData: boolean } {
  if (n === 0 || pct === null) {
    return {
      bg: isDark ? '#1B222C' : '#F3F1EB',
      text: isDark ? '#64748B' : '#9CA3AF',
      isSparse: false,
      hasData: false,
    };
  }
  const isSparse = n < minN;
  const clamped = Math.max(0, Math.min(100, pct));

  // Editorial 5-step color ramps
  if (polarity === 'higher_liberty') {
    const ramp = isDark
      ? ['#6B2424', '#85402E', '#475569', '#236666', '#1F807A']
      : ['#C55A5A', '#D98A6C', '#CBD5E1', '#5AA3A3', '#1D6F6F'];
    const idx = clamped < 25 ? 0 : clamped < 45 ? 1 : clamped < 60 ? 2 : clamped < 75 ? 3 : 4;
    const text =
      idx === 2 ? (isDark ? '#F1F5F9' : '#14181F') : '#FFFFFF';
    return { bg: ramp[idx], text, isSparse, hasData: true };
  }

  if (polarity === 'higher_deference') {
    const ramp = isDark
      ? ['#1F807A', '#2D6B6B', '#475569', '#8C4332', '#9B2C2C']
      : ['#1D6F6F', '#66A8A8', '#CBD5E1', '#D07762', '#9B2C2C'];
    const idx = clamped < 15 ? 0 : clamped < 35 ? 1 : clamped < 55 ? 2 : clamped < 80 ? 3 : 4;
    const text =
      idx === 2 ? (isDark ? '#F1F5F9' : '#14181F') : '#FFFFFF';
    return { bg: ramp[idx], text, isSparse, hasData: true };
  }

  // Neutral Oxford blue ramp (ERP)
  const ramp = isDark
    ? ['#1E293B', '#243B5E', '#2D5285', '#4273B0', '#6B9AD6']
    : ['#DCE6F2', '#B2C8E2', '#7A9EC9', '#3D6596', '#1E3A5F'];
  const idx = clamped < 15 ? 0 : clamped < 30 ? 1 : clamped < 50 ? 2 : clamped < 75 ? 3 : 4;
  const text = isDark
    ? idx >= 4
      ? '#0E1116'
      : '#F1F5F9'
    : idx <= 1
      ? '#14181F'
      : '#FFFFFF';
  return { bg: ramp[idx], text, isSparse, hasData: true };
}

const HighCourtsView: React.FC = () => {
  const { filters, setFilter, navigateToView, theme, setMatchSummary } = useFilters();

  const [data, setData] = useState<HighCourtsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeMetric, setActiveMetric] = useState<MetricKey>('uapa');
  const [minN, setMinN] = useState<SparsityThreshold>(5);
  const [hoveredCourtId, setHoveredCourtId] = useState<string | null>(null);
  const [sortCol, setSortCol] = useState<SortColumn>('total_cases_across_studies');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [pinBenchmarks, setPinBenchmarks] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(assetUrl('data/high_courts_matrix.json'))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading high_courts_matrix.json`);
        return res.json() as Promise<HighCourtsPayload>;
      })
      .then((json) => {
        if (!active) return;
        setData(json);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load High Court matrix');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const courtMap = useMemo(() => {
    const map = new Map<string, CourtMatrixEntry>();
    if (data) {
      for (const c of data.courts) {
        map.set(c.court_id, c);
      }
    }
    return map;
  }, [data]);

  const activeMetricConfig = useMemo(
    () => METRICS.find((m) => m.key === activeMetric) ?? METRICS[0],
    [activeMetric],
  );

  // Report match summary
  useEffect(() => {
    if (!data) return;
    const totalCases = data.courts.reduce((acc, c) => acc + c.total_cases_across_studies, 0);
    setMatchSummary({ studies: 5, cases: totalCases });
    return () => setMatchSummary(null);
  }, [data, setMatchSummary]);

  const sciBenchmark = courtMap.get('sci') ?? null;
  const saBenchmark = courtMap.get('sa_cc') ?? null;

  // Focused court for map detail inspector (hovered takes priority, else global filtered court)
  const inspectedCourt = useMemo(() => {
    if (hoveredCourtId) return courtMap.get(hoveredCourtId) ?? null;
    if (filters.court) return courtMap.get(filters.court) ?? null;
    return courtMap.get('hc_bombay') ?? null;
  }, [hoveredCourtId, filters.court, courtMap]);

  // Sorted rows for multi-study matrix
  const sortedCourts = useMemo(() => {
    if (!data) return [];
    const mult = sortDir === 'asc' ? 1 : -1;

    const getSortValue = (c: CourtMatrixEntry): number | string => {
      switch (sortCol) {
        case 'court_name':
          return c.court_name;
        case 'total_cases_across_studies':
          return c.total_cases_across_studies;
        case 'uapa':
          return c.uapa.n >= minN && c.uapa.pct !== null ? c.uapa.pct : -1;
        case 'hc_emergency':
          return c.hc_emergency.n >= minN && c.hc_emergency.pct !== null ? c.hc_emergency.pct : -1;
        case 'guidelines':
          return c.guidelines.n >= minN && c.guidelines.paper_pct !== null
            ? c.guidelines.paper_pct
            : -1;
        case 'erp':
          return c.erp.ess_n >= minN && c.erp.ess_pct !== null ? c.erp.ess_pct : -1;
        case 'ser':
          return c.ser.n >= minN && c.ser.zero_evid_pct !== null ? c.ser.zero_evid_pct : -1;
      }
    };

    const comparator = (a: CourtMatrixEntry, b: CourtMatrixEntry) => {
      const av = getSortValue(a);
      const bv = getSortValue(b);
      if (typeof av === 'string' && typeof bv === 'string') {
        return av.localeCompare(bv) * mult;
      }
      return (Number(av) - Number(bv)) * mult;
    };

    if (pinBenchmarks) {
      const benchmarks = data.courts.filter((c) => c.is_benchmark);
      const hcs = data.courts.filter((c) => !c.is_benchmark).sort(comparator);
      return [...benchmarks, ...hcs];
    }
    return [...data.courts].sort(comparator);
  }, [data, sortCol, sortDir, minN, pinBenchmarks]);

  const handleSort = (col: SortColumn) => {
    if (sortCol === col) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir(col === 'court_name' ? 'asc' : 'desc');
    }
  };

  const handleCourtClick = (courtId: string) => {
    if (filters.court === courtId) {
      setFilter('court', '');
    } else {
      setFilter('court', courtId);
    }
  };

  if (loading) {
    return (
      <div className="editorial-card p-8 text-sm" style={{ color: 'var(--ink-secondary)' }}>
        Loading normalized High Court federalism matrix and Wilson 95% confidence intervals…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div
        className="editorial-card p-6 text-sm"
        style={{ borderColor: 'var(--accent-crimson)', color: 'var(--accent-crimson)' }}
      >
        Unable to load High Court matrix: {error ?? 'Empty payload'}
      </div>
    );
  }

  const isDark = theme === 'dark';
  const tileW = 76;
  const tileH = 56;
  const gapX = 10;
  const gapY = 10;

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-wider mb-1"
            style={{ color: 'var(--accent-oxford)' }}
          >
            Section 2.3 · Papers 1, 2, 3, 8 &amp; 10
          </p>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold">
            High Court Federalism Map &amp; Multi-Study Matrix
          </h1>
          <p className="text-sm mt-1 max-w-3xl" style={{ color: 'var(--ink-secondary)' }}>
            Compares 21 Indian High Courts against Supreme Court of India and South African
            Constitutional Court benchmarks across five empirical studies with exact Wilson 95%
            confidence intervals.
          </p>
        </div>

        {filters.court && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigateToView('cases', { court: filters.court })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded cursor-pointer"
              style={{ backgroundColor: 'var(--accent-oxford)', color: '#FFFFFF' }}
            >
              Open {courtMap.get(filters.court)?.court_name ?? filters.court} in CasesView
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setFilter('court', '')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded border cursor-pointer"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--ink-secondary)' }}
            >
              <X className="w-3.5 h-3.5" /> Clear
            </button>
          </div>
        )}
      </header>

      {/* SC & SA CC Benchmark Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {sciBenchmark && (
          <div
            className="editorial-card p-4 space-y-3"
            style={{ borderLeft: '3px solid var(--accent-oxford)' }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-oxford)' }}>
                  Apex Benchmark · India
                </div>
                <h2 className="font-serif-display text-lg font-semibold">
                  Supreme Court of India
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigateToView('cases', { court: 'sci' })}
                className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded border cursor-pointer"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--accent-oxford)' }}
              >
                SC Cases <ExternalLink className="w-3 h-3" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs tabular-nums">
              <div className="editorial-surface p-2">
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>UAPA Bail</div>
                <div className="font-semibold text-sm">{sciBenchmark.uapa.pct?.toFixed(1)}%</div>
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                  {sciBenchmark.uapa.k}/{sciBenchmark.uapa.n}
                </div>
              </div>
              <div className="editorial-surface p-2">
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>Emergency</div>
                <div className="font-semibold text-sm" style={{ color: 'var(--accent-teal)' }}>
                  {sciBenchmark.hc_emergency.pct?.toFixed(1)}%
                </div>
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                  {sciBenchmark.hc_emergency.k}/{sciBenchmark.hc_emergency.n}
                </div>
              </div>
              <div className="editorial-surface p-2">
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>Paper Reit.</div>
                <div className="font-semibold text-sm" style={{ color: 'var(--accent-teal)' }}>
                  {sciBenchmark.guidelines.paper_pct?.toFixed(1)}%
                </div>
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                  {sciBenchmark.guidelines.paper_k}/{sciBenchmark.guidelines.n}
                </div>
              </div>
              <div className="editorial-surface p-2">
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>ERP Ess.</div>
                <div className="font-semibold text-sm">{sciBenchmark.erp.ess_pct?.toFixed(1)}%</div>
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                  {sciBenchmark.erp.ess_k}/{sciBenchmark.erp.ess_n}
                </div>
              </div>
              <div className="editorial-surface p-2">
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>SER 0-Evid</div>
                <div className="font-semibold text-sm">{sciBenchmark.ser.zero_evid_pct?.toFixed(1)}%</div>
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                  {sciBenchmark.ser.zero_evid_k}/{sciBenchmark.ser.n}
                </div>
              </div>
            </div>
          </div>
        )}

        {saBenchmark && (
          <div
            className="editorial-card p-4 space-y-3"
            style={{ borderLeft: '3px solid var(--accent-teal)' }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-teal)' }}>
                  Comparative Benchmark · Paper 1 (SER)
                </div>
                <h2 className="font-serif-display text-lg font-semibold">
                  Constitutional Court of South Africa
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigateToView('cases', { court: 'sa_cc' })}
                className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded border cursor-pointer"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--accent-teal)' }}
              >
                SA CC Cases <ExternalLink className="w-3 h-3" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs tabular-nums">
              <div className="editorial-surface p-2">
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>SER Zero-Evidence</div>
                <div className="font-semibold text-sm" style={{ color: 'var(--accent-teal)' }}>
                  {saBenchmark.ser.zero_evid_pct?.toFixed(1)}%
                </div>
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                  {saBenchmark.ser.zero_evid_k}/{saBenchmark.ser.n} (CI [{saBenchmark.ser.ci_low?.toFixed(1)}%, {saBenchmark.ser.ci_high?.toFixed(1)}%])
                </div>
              </div>
              <div className="editorial-surface p-2">
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>SER State Win Rate</div>
                <div className="font-semibold text-sm">{saBenchmark.ser.state_win_pct?.toFixed(1)}%</div>
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                  {saBenchmark.ser.state_win_k}/{saBenchmark.ser.n} rulings
                </div>
              </div>
              <div className="editorial-surface p-2">
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>Review Entropy</div>
                <div className="font-semibold text-sm">
                  {saBenchmark.ser.review_entropy_norm?.toFixed(3)}
                </div>
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                  India vs SA p = {data.meta.ser_zero_evid_gap.india_vs_sa_p.toFixed(4)}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Interactive Controls + Tile-Grid Map Section */}
      <section className="editorial-card p-5 space-y-4">
        {/* Metric Selector & Sparsity Filter */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-3 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Select High Court metric">
            {METRICS.map((m) => {
              const active = m.key === activeMetric;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setActiveMetric(m.key)}
                  className="px-2.5 py-1.5 text-xs font-medium rounded border cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent-oxford)' : 'var(--bg-elevated)',
                    borderColor: active ? 'var(--accent-oxford)' : 'var(--border-strong)',
                    color: active ? '#FFFFFF' : 'var(--ink-primary)',
                  }}
                >
                  {m.shortLabel}{' '}
                  <span className="opacity-75 text-[10px]">({m.studyRef})</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="font-medium" style={{ color: 'var(--ink-muted)' }}>
              Sparsity Filter:
            </span>
            <div
              className="inline-flex rounded border overflow-hidden"
              style={{ borderColor: 'var(--border-strong)' }}
              role="group"
              aria-label="Minimum sample size filter"
            >
              {([1, 5, 10] as SparsityThreshold[]).map((thresh) => (
                <button
                  key={thresh}
                  type="button"
                  onClick={() => setMinN(thresh)}
                  className="px-2.5 py-1 font-medium cursor-pointer border-r last:border-r-0"
                  style={{
                    borderColor: 'var(--border-strong)',
                    backgroundColor: minN === thresh ? 'var(--accent-oxford)' : 'var(--bg-elevated)',
                    color: minN === thresh ? '#FFFFFF' : 'var(--ink-secondary)',
                  }}
                >
                  {thresh === 1 ? 'All' : `n ≥ ${thresh}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active metric description */}
        <div className="flex items-start gap-2 text-xs px-3 py-2 rounded editorial-surface">
          <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-oxford)' }} />
          <div>
            <strong>{activeMetricConfig.label}:</strong> {activeMetricConfig.description}{' '}
            <span style={{ color: 'var(--ink-muted)' }}>
              Tiles with n &lt; {minN} are dimmed. Click any High Court tile to set the global court filter.
            </span>
          </div>
        </div>

        {/* Map + Inspector Side-by-Side */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Custom SVG India High Court Tile-Grid Map */}
          <div className="lg:col-span-8 flex flex-col items-center">
            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 620 485"
                className="w-full max-w-[640px] mx-auto select-none"
                role="img"
                aria-label={`Geographic tile-grid map of India High Courts colored by ${activeMetricConfig.label}`}
              >
                {/* Subtle geographic frame caption */}
                <text
                  x="12"
                  y="20"
                  fontSize="10"
                  fill={isDark ? '#7E8898' : '#6B7280'}
                  fontWeight="600"
                  letterSpacing="0.06em"
                >
                  INDIA HIGH COURT TILE GRID (GEOGRAPHIC LAYOUT)
                </text>

                {INDIA_HC_TILES.map((tile) => {
                  const court = courtMap.get(tile.court_id);
                  if (!court) return null;
                  const metric = extractMetric(court, activeMetric);
                  const style = getTileFill(
                    metric.pct,
                    metric.n,
                    minN,
                    activeMetricConfig.polarity,
                    isDark,
                  );
                  const x = 16 + tile.col * (tileW + gapX);
                  const y = 32 + tile.row * (tileH + gapY);
                  const isSelected = filters.court === tile.court_id;
                  const isHovered = hoveredCourtId === tile.court_id;

                  return (
                    <g
                      key={tile.court_id}
                      transform={`translate(${x}, ${y})`}
                      onMouseEnter={() => setHoveredCourtId(tile.court_id)}
                      onMouseLeave={() => setHoveredCourtId(null)}
                      onClick={() => handleCourtClick(tile.court_id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleCourtClick(tile.court_id);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={`${court.court_name}: ${
                        metric.pct !== null
                          ? `${metric.pct.toFixed(1)}% (${metric.k}/${metric.n})`
                          : 'No data'
                      }`}
                      style={{
                        cursor: 'pointer',
                        opacity: style.isSparse ? 0.42 : 1,
                        transition: 'opacity 150ms ease',
                      }}
                    >
                      <rect
                        width={tileW}
                        height={tileH}
                        rx={7}
                        ry={7}
                        fill={style.bg}
                        stroke={
                          isSelected
                            ? isDark
                              ? '#FAF9F6'
                              : '#14181F'
                            : isHovered
                              ? isDark
                                ? '#7AA7E0'
                                : '#1E3A5F'
                              : isDark
                                ? '#28313F'
                                : '#C9C3B6'
                        }
                        strokeWidth={isSelected ? 2.6 : isHovered ? 2 : 1}
                      />
                      <text
                        x={tileW / 2}
                        y={18}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill={style.text}
                      >
                        {tile.code}
                      </text>
                      <text
                        x={tileW / 2}
                        y={34}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="600"
                        fill={style.text}
                        style={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        {metric.pct !== null ? `${metric.pct.toFixed(0)}%` : '—'}
                      </text>
                      <text
                        x={tileW / 2}
                        y={47}
                        textAnchor="middle"
                        fontSize="9"
                        fill={style.text}
                        opacity={0.85}
                        style={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        {metric.n > 0 ? `${metric.k}/${metric.n}` : 'n=0'}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Color Scale Legend */}
            <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] mt-2" style={{ color: 'var(--ink-secondary)' }}>
              <span className="font-medium">
                {activeMetricConfig.polarity === 'higher_liberty'
                  ? 'Low Grant / Relief'
                  : activeMetricConfig.polarity === 'higher_deference'
                    ? 'Low Impunity / Deference'
                    : 'Low Essentiality'}
              </span>
              <div className="flex items-center gap-1">
                {[10, 35, 50, 70, 90].map((v) => {
                  const s = getTileFill(v, 20, 1, activeMetricConfig.polarity, isDark);
                  return (
                    <span
                      key={v}
                      className="inline-block w-6 h-3 rounded-sm border"
                      style={{ backgroundColor: s.bg, borderColor: 'var(--border-hairline)' }}
                      title={`~${v}%`}
                    />
                  );
                })}
              </div>
              <span className="font-medium">
                {activeMetricConfig.polarity === 'higher_liberty'
                  ? 'High Grant / Relief'
                  : activeMetricConfig.polarity === 'higher_deference'
                    ? 'High Impunity / Deference'
                    : 'High Essentiality'}
              </span>
              <span className="inline-flex items-center gap-1 ml-2">
                <span
                  className="inline-block w-4 h-3 rounded-sm border"
                  style={{
                    backgroundColor: isDark ? '#1B222C' : '#F3F1EB',
                    borderColor: 'var(--border-strong)',
                  }}
                />
                No data (n=0)
              </span>
            </div>
          </div>

          {/* Interactive Hover / Selected Court Detail Card */}
          <div className="lg:col-span-4 space-y-3">
            {inspectedCourt && (() => {
              const m = extractMetric(inspectedCourt, activeMetric);
              const isSparse = m.n > 0 && m.n < minN;
              return (
                <div className="editorial-surface p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-oxford)' }}>
                        <MapPin className="w-3 h-3" />
                        {hoveredCourtId ? 'Hovered Court' : filters.court ? 'Selected Court' : 'Spotlight Court'}
                      </div>
                      <h3 className="font-serif-display text-lg font-semibold mt-0.5">
                        {inspectedCourt.court_name}
                      </h3>
                      <div className="text-xs tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                        {inspectedCourt.total_cases_across_studies} coded units across 5 HC studies
                      </div>
                    </div>
                  </div>

                  {/* Active Metric Box with exact k/n & Wilson 95% CI */}
                  <div className="editorial-card p-3 space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                      {activeMetricConfig.label}
                    </div>
                    {m.pct !== null ? (
                      <>
                        <div className="flex items-baseline gap-2 tabular-nums">
                          <span className="text-2xl font-semibold">{m.pct.toFixed(1)}%</span>
                          <span className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                            ({m.k} / {m.n})
                          </span>
                          {isSparse && (
                            <span
                              className="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                              style={{
                                backgroundColor: 'var(--accent-amber-soft)',
                                color: 'var(--accent-amber)',
                              }}
                            >
                              Sparse (n&lt;{minN})
                            </span>
                          )}
                        </div>
                        <div className="text-xs tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
                          Wilson 95% CI:{' '}
                          <strong>
                            [{m.ci_low?.toFixed(1)}%, {m.ci_high?.toFixed(1)}%]
                          </strong>
                        </div>
                        <div className="text-xs pt-1 border-t" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-secondary)' }}>
                          {m.extra}
                        </div>
                      </>
                    ) : (
                      <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                        No coded rulings in this study for {inspectedCourt.court_name}.
                      </div>
                    )}
                  </div>

                  {/* Quick 5-study summary for inspected court */}
                  <dl className="space-y-1 text-xs tabular-nums">
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>UAPA Bail (P03)</dt>
                      <dd className="font-medium">
                        {inspectedCourt.uapa.pct !== null
                          ? `${inspectedCourt.uapa.pct.toFixed(1)}% (${inspectedCourt.uapa.k}/${inspectedCourt.uapa.n})`
                          : '—'}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>Emergency Relief (P08)</dt>
                      <dd className="font-medium">
                        {inspectedCourt.hc_emergency.pct !== null
                          ? `${inspectedCourt.hc_emergency.pct.toFixed(1)}% (${inspectedCourt.hc_emergency.k}/${inspectedCourt.hc_emergency.n})`
                          : '—'}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>Guidelines Paper (P10)</dt>
                      <dd className="font-medium">
                        {inspectedCourt.guidelines.paper_pct !== null
                          ? `${inspectedCourt.guidelines.paper_pct.toFixed(1)}% (${inspectedCourt.guidelines.paper_k}/${inspectedCourt.guidelines.n})`
                          : '—'}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>ERP Essentiality (P02)</dt>
                      <dd className="font-medium">
                        {inspectedCourt.erp.ess_pct !== null
                          ? `${inspectedCourt.erp.ess_pct.toFixed(1)}% (${inspectedCourt.erp.ess_k}/${inspectedCourt.erp.ess_n})`
                          : '—'}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--ink-secondary)' }}>SER Zero-Evid (P01)</dt>
                      <dd className="font-medium">
                        {inspectedCourt.ser.zero_evid_pct !== null
                          ? `${inspectedCourt.ser.zero_evid_pct.toFixed(1)}% (${inspectedCourt.ser.zero_evid_k}/${inspectedCourt.ser.n})`
                          : '—'}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
                    <button
                      type="button"
                      onClick={() => handleCourtClick(inspectedCourt.court_id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--ink-primary)',
                      }}
                    >
                      <Filter className="w-3 h-3" />
                      {filters.court === inspectedCourt.court_id ? 'Clear Filter' : 'Set Global Filter'}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateToView('cases', { court: inspectedCourt.court_id })}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded cursor-pointer"
                      style={{ backgroundColor: 'var(--accent-oxford)', color: '#FFFFFF' }}
                    >
                      View Cases <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </section>

      {/* Sortable Multi-Study Comparison Matrix */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="font-serif-display text-lg font-semibold">
              Multi-Study High Court Comparison Matrix (All 5 Studies)
            </h2>
            <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
              Cells with fewer than {minN} observations are dimmed. Hover any cell for exact Wilson 95%
              confidence intervals; click a court name to filter or use the Cases button to inspect rulings.
            </p>
          </div>
          <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer select-none">
            <input
              type="checkbox"
              checked={pinBenchmarks}
              onChange={(e) => setPinBenchmarks(e.target.checked)}
            />
            <span>Pin SC &amp; SA CC benchmarks at top</span>
          </label>
        </div>

        <div className="table-wrapper" tabIndex={0}>
          <table className="editorial-table">
            <thead>
              <tr>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('court_name')}
                    className="inline-flex items-center gap-1 uppercase cursor-pointer"
                  >
                    Court <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('total_cases_across_studies')}
                    className="inline-flex items-center gap-1 uppercase cursor-pointer"
                  >
                    Total N <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('uapa')}
                    className="inline-flex items-center gap-1 uppercase cursor-pointer"
                  >
                    UAPA Bail (P03) <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('hc_emergency')}
                    className="inline-flex items-center gap-1 uppercase cursor-pointer"
                  >
                    Emergency (P08) <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('guidelines')}
                    className="inline-flex items-center gap-1 uppercase cursor-pointer"
                  >
                    Paper Reit. (P10) <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('erp')}
                    className="inline-flex items-center gap-1 uppercase cursor-pointer"
                  >
                    ERP Ess. (P02) <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('ser')}
                    className="inline-flex items-center gap-1 uppercase cursor-pointer"
                  >
                    SER 0-Evid (P01) <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col">Drill-Down</th>
              </tr>
            </thead>
            <tbody>
              {sortedCourts.map((c) => {
                const isSelected = filters.court === c.court_id;

                const renderMetricCell = (
                  pct: number | null,
                  k: number,
                  n: number,
                  ciLow: number | null,
                  ciHigh: number | null,
                  highlight?: 'good' | 'bad' | null,
                ) => {
                  if (n === 0 || pct === null) {
                    return (
                      <td style={{ color: 'var(--ink-muted)' }}>—</td>
                    );
                  }
                  const sparse = n < minN;
                  const title = `${k}/${n} (${pct.toFixed(1)}%) · Wilson 95% CI [${ciLow?.toFixed(1)}%, ${ciHigh?.toFixed(1)}%]`;
                  return (
                    <td
                      title={title}
                      style={{
                        opacity: sparse ? 0.38 : 1,
                      }}
                    >
                      <div className="flex items-baseline gap-1.5">
                        <span
                          className="font-semibold"
                          style={
                            !sparse && highlight === 'good'
                              ? { color: 'var(--accent-teal)' }
                              : !sparse && highlight === 'bad'
                                ? { color: 'var(--accent-crimson)' }
                                : undefined
                          }
                        >
                          {pct.toFixed(1)}%
                        </span>
                        <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                          ({k}/{n})
                        </span>
                      </div>
                      {ciLow !== null && ciHigh !== null && !sparse && (
                        <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                          [{ciLow.toFixed(0)}–{ciHigh.toFixed(0)}%]
                        </div>
                      )}
                    </td>
                  );
                };

                return (
                  <tr
                    key={c.court_id}
                    style={
                      isSelected
                        ? { backgroundColor: 'var(--accent-oxford-soft)' }
                        : c.is_benchmark
                          ? { backgroundColor: 'var(--bg-surface)' }
                          : undefined
                    }
                  >
                    <th scope="row" className="whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleCourtClick(c.court_id)}
                        className="text-left hover:underline cursor-pointer inline-flex items-center gap-1.5"
                      >
                        {c.is_benchmark && <Scale className="w-3.5 h-3.5" style={{ color: 'var(--accent-oxford)' }} />}
                        <span>{c.court_name}</span>
                      </button>
                      {c.is_benchmark && (
                        <span
                          className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-semibold"
                          style={{
                            backgroundColor: 'var(--accent-oxford-soft)',
                            color: 'var(--accent-oxford)',
                          }}
                        >
                          Benchmark
                        </span>
                      )}
                    </th>
                    <td className="font-medium">{c.total_cases_across_studies}</td>
                    {renderMetricCell(
                      c.uapa.pct,
                      c.uapa.k,
                      c.uapa.n,
                      c.uapa.ci_low,
                      c.uapa.ci_high,
                      c.uapa.pct !== null && c.uapa.pct >= 70
                        ? 'good'
                        : c.uapa.pct !== null && c.uapa.pct <= 35
                          ? 'bad'
                          : null,
                    )}
                    {renderMetricCell(
                      c.hc_emergency.pct,
                      c.hc_emergency.k,
                      c.hc_emergency.n,
                      c.hc_emergency.ci_low,
                      c.hc_emergency.ci_high,
                      c.hc_emergency.pct !== null && c.hc_emergency.pct >= 75
                        ? 'good'
                        : c.hc_emergency.pct !== null && c.hc_emergency.pct <= 45
                          ? 'bad'
                          : null,
                    )}
                    {renderMetricCell(
                      c.guidelines.paper_pct,
                      c.guidelines.paper_k,
                      c.guidelines.n,
                      c.guidelines.ci_low,
                      c.guidelines.ci_high,
                      c.guidelines.paper_pct !== null && c.guidelines.paper_pct >= 80
                        ? 'bad'
                        : c.guidelines.paper_pct !== null && c.guidelines.paper_pct <= 35
                          ? 'good'
                          : null,
                    )}
                    {renderMetricCell(
                      c.erp.ess_pct,
                      c.erp.ess_k,
                      c.erp.ess_n,
                      c.erp.ci_low,
                      c.erp.ci_high,
                      null,
                    )}
                    {renderMetricCell(
                      c.ser.zero_evid_pct,
                      c.ser.zero_evid_k,
                      c.ser.n,
                      c.ser.ci_low,
                      c.ser.ci_high,
                      c.ser.zero_evid_pct !== null && c.ser.zero_evid_pct >= 30
                        ? 'bad'
                        : c.ser.zero_evid_pct !== null && c.ser.zero_evid_pct <= 12
                          ? 'good'
                          : null,
                    )}
                    <td>
                      <button
                        type="button"
                        onClick={() => navigateToView('cases', { court: c.court_id })}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded border cursor-pointer"
                        style={{
                          borderColor: 'var(--border-strong)',
                          color: 'var(--accent-oxford)',
                        }}
                      >
                        Cases <ExternalLink className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default HighCourtsView;
