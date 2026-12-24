import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  ExternalLink,
  Clock,
  Scale,
  Users,
  BookOpen,
  FileSearch,
  AlertCircle,
} from 'lucide-react';

interface ExplorerIslandProps {
  baseUrl: string;
}

type ExplorerTab = 'timeline' | 'high-courts' | 'judges' | 'scholarship' | 'cases';

interface AnnualPoint {
  year: number;
  total: number;
  cb_count: number;
  cb_pct: number;
  cb_median_delay: number | null;
}

interface CjiEra {
  cji: string;
  start: string;
  end: string;
  total_judgments: number;
  cb_count: number;
  cb_pct: number;
  active_judges: number;
  cb_participating_judges: number;
}

interface CourtRecord {
  court_id: string;
  court_name: string;
  court_level: string;
  total_cases_across_studies: number;
  uapa?: { k: number; n: number; pct: number };
  hc_emergency?: { k: number; n: number; pct: number };
  guidelines?: { paper_k: number; n: number; paper_pct: number };
  ser?: { zero_evid_k: number; n: number; zero_evid_pct: number };
}

interface JudgeRecord {
  judge_id: string;
  is_cji: boolean;
  profile_category: string;
  small_n_flag: boolean;
  active_years: number;
  total_judgments: number;
  obs_cb_seats: number;
  exp_cb_seats: number;
  excess_cb_seats: number;
  n_exec_periph: number;
  exec_pro_state_rate: number | null;
}

interface WesternGazeRow {
  corpus_group: string;
  label: string;
  region: string;
  n_docs: number;
  micro_rate_pct: number;
}

interface AiSlopRow {
  corpus_group: string;
  label: string;
  region: string;
  fixed_weight_llm_ratio: number;
  fixed_weight_llm_pre_10k: number;
  fixed_weight_llm_post_10k: number;
}

interface LlmJudgeRow {
  corpus_group: string;
  label: string;
  region: string;
  originality_mean: number;
  recap_pct_mean: number;
}

interface CaseRecord {
  id: string;
  study_id: string;
  title: string;
  year: number | null;
  court_name: string;
  domain_id: string;
  outcome: string;
  doctrinal_tag: string;
  quote: string;
  url: string;
}

function joinUrl(baseUrl: string, path: string) {
  const b = baseUrl.replace(/\/+$/, '');
  const p = path.replace(/^\/+/, '');
  return `${b}/${p}`;
}

const STUDY_LABELS: Record<string, string> = {
  p01_ser: 'Socio-Economic Rights',
  p02_erp: 'Religious Freedom (ERP)',
  p03_uapa: 'Anti-Terror Bail (UAPA)',
  p04_core_periphery: 'Core vs Periphery',
  p05_pil: 'Foundational PIL',
  p07_exec_court: 'Executive Court',
  p08_hc_emergency: 'High Court Emergencies',
  p09_fact_finding: 'Fact-Finding Writs',
  p10_guidelines: 'Guidelines Enforcement',
};

const OUTCOME_LABELS: Record<string, string> = {
  state_win: 'Government Won',
  citizen_win: 'Citizen Won',
  petitioner_win: 'Citizen Won',
  accused_win: 'Bail / Liberty Granted',
  granted: 'Granted',
  denied: 'Denied',
  mixed: 'Partial Relief',
  partial: 'Partial Relief',
};

function formatOutcome(raw: string): string {
  if (!raw) return 'Recorded';
  return OUTCOME_LABELS[raw.toLowerCase()] || raw.replace(/_/g, ' ');
}

export default function ExplorerIsland({ baseUrl }: ExplorerIslandProps) {
  const [activeTab, setActiveTab] = useState<ExplorerTab>('timeline');

  // Data states
  const [timelineData, setTimelineData] = useState<{
    annual: AnnualPoint[];
    cjiEras: CjiEra[];
  } | null>(null);
  const [selectedYearIdx, setSelectedYearIdx] = useState<number>(0);

  const [courtsData, setCourtsData] = useState<CourtRecord[] | null>(null);
  const [hcMetric, setHcMetric] = useState<'uapa' | 'hc_emergency' | 'guidelines' | 'ser'>('uapa');

  const [judgesData, setJudgesData] = useState<JudgeRecord[] | null>(null);
  const [judgeSearch, setJudgeSearch] = useState('');
  const [judgeSort, setJudgeSort] = useState<'seats' | 'excess' | 'judgments'>('seats');

  const [scholarshipData, setScholarshipData] = useState<{
    westernGaze: WesternGazeRow[];
    aiSlop: AiSlopRow[];
    originality: LlmJudgeRow[];
  } | null>(null);
  const [scholMetric, setScholMetric] = useState<'ai' | 'gaze' | 'originality'>('ai');

  const [casesData, setCasesData] = useState<CaseRecord[] | null>(null);
  const [caseQuery, setCaseQuery] = useState('');
  const [caseStudyFilter, setCaseStudyFilter] = useState('all');
  const [casePage, setCasePage] = useState(1);

  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  // Read initial tab from URL query string (?tab=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab') as ExplorerTab | null;
    if (tab && ['timeline', 'high-courts', 'judges', 'scholarship', 'cases'].includes(tab)) {
      setActiveTab(tab);
    }
  }, []);

  // Lazy-fetch JSON per tab
  useEffect(() => {
    let cancelled = false;

    async function loadTab(tab: ExplorerTab) {
      setError(null);
      try {
        if (tab === 'timeline' && !timelineData) {
          setLoading((l) => ({ ...l, timeline: true }));
          const res = await fetch(joinUrl(baseUrl, 'data/timeline_1950_2026.json'));
          if (!res.ok) throw new Error('Could not load timeline data.');
          const json = await res.json();
          if (!cancelled) {
            const annual: AnnualPoint[] = json.annual_sc_1950_2026 || [];
            setTimelineData({ annual, cjiEras: json.cji_eras || [] });
            setSelectedYearIdx(Math.max(0, annual.length - 2));
          }
        } else if (tab === 'high-courts' && !courtsData) {
          setLoading((l) => ({ ...l, 'high-courts': true }));
          const res = await fetch(joinUrl(baseUrl, 'data/high_courts_matrix.json'));
          if (!res.ok) throw new Error('Could not load High Court data.');
          const json = await res.json();
          if (!cancelled) setCourtsData(json.courts || []);
        } else if (tab === 'judges' && !judgesData) {
          setLoading((l) => ({ ...l, judges: true }));
          const res = await fetch(joinUrl(baseUrl, 'data/judges_profile.json'));
          if (!res.ok) throw new Error('Could not load judges data.');
          const json = await res.json();
          if (!cancelled) setJudgesData(json.judges_2019_2026 || []);
        } else if (tab === 'scholarship' && !scholarshipData) {
          setLoading((l) => ({ ...l, scholarship: true }));
          const [wgRes, aiRes, ljRes] = await Promise.all([
            fetch(joinUrl(baseUrl, 'data/ext_scholarship_audit/western_gaze.json')),
            fetch(joinUrl(baseUrl, 'data/ext_scholarship_audit/ai_slop_timeseries.json')),
            fetch(joinUrl(baseUrl, 'data/ext_scholarship_audit/llm_judge_v2.json')),
          ]);
          if (!wgRes.ok || !aiRes.ok || !ljRes.ok) {
            throw new Error('Could not load scholarship audit data.');
          }
          const [wg, ai, lj] = await Promise.all([wgRes.json(), aiRes.json(), ljRes.json()]);
          if (!cancelled) {
            setScholarshipData({
              westernGaze: wg.tables?.all_clean || [],
              aiSlop: ai.balanced_panel_tiers || [],
              originality: lj.tier_summary_flat || [],
            });
          }
        } else if (tab === 'cases' && !casesData) {
          setLoading((l) => ({ ...l, cases: true }));
          const res = await fetch(joinUrl(baseUrl, 'data/cases_browser.json'));
          if (!res.ok) throw new Error('Could not load cases archive.');
          const json = await res.json();
          if (!cancelled) setCasesData(json.cases || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load dataset.');
        }
      } finally {
        if (!cancelled) {
          setLoading((l) => ({ ...l, [tab]: false }));
        }
      }
    }

    loadTab(activeTab);
    return () => {
      cancelled = true;
    };
  }, [activeTab, baseUrl, timelineData, courtsData, judgesData, scholarshipData, casesData]);

  // Filtered judges
  const filteredJudges = useMemo(() => {
    if (!judgesData) return [];
    const q = judgeSearch.trim().toLowerCase();
    const list = judgesData.filter((j) => !q || j.judge_id.toLowerCase().includes(q));
    return [...list].sort((a, b) => {
      if (judgeSort === 'excess') return (b.excess_cb_seats || 0) - (a.excess_cb_seats || 0);
      if (judgeSort === 'judgments') return b.total_judgments - a.total_judgments;
      return b.obs_cb_seats - a.obs_cb_seats;
    });
  }, [judgesData, judgeSearch, judgeSort]);

  // Filtered cases
  const filteredCases = useMemo(() => {
    if (!casesData) return [];
    const q = caseQuery.trim().toLowerCase();
    return casesData.filter((c) => {
      if (caseStudyFilter !== 'all' && c.study_id !== caseStudyFilter) return false;
      if (!q) return true;
      return (
        (c.title && c.title.toLowerCase().includes(q)) ||
        (c.court_name && c.court_name.toLowerCase().includes(q)) ||
        (c.quote && c.quote.toLowerCase().includes(q)) ||
        (c.year && String(c.year).includes(q))
      );
    });
  }, [casesData, caseQuery, caseStudyFilter]);

  const pageSize = 20;
  const totalPages = Math.max(1, Math.ceil(filteredCases.length / pageSize));
  const pagedCases = filteredCases.slice((casePage - 1) * pageSize, casePage * pageSize);

  const TABS: Array<{ id: ExplorerTab; label: string; icon: React.ReactNode }> = [
    { id: 'timeline', label: '76-Year Timeline', icon: <Clock className="h-4 w-4" /> },
    { id: 'high-courts', label: 'High Courts', icon: <Scale className="h-4 w-4" /> },
    { id: 'judges', label: 'Supreme Court Judges', icon: <Users className="h-4 w-4" /> },
    { id: 'scholarship', label: 'Legal Scholarship', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'cases', label: 'Case Finder', icon: <FileSearch className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-8">
      {/* Animated Tab Switcher */}
      <div
        role="tablist"
        aria-label="Interactive explorer views"
        className="flex flex-wrap gap-1.5 rounded-2xl border border-border bg-linen/80 p-1.5"
      >
        {TABS.map((t) => {
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(t.id)}
              className={`relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                isActive ? 'text-card' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="explorerActiveTab"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-ink"
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                {t.icon}
                {t.label}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-vermilion/30 bg-vermilion-soft px-5 py-4 text-sm text-vermilion">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* TAB 1: 76-Year Timeline */}
      {activeTab === 'timeline' && (
        <div className="space-y-8">
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-border/80 pb-5 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-vermilion">
                  Complete Supreme Court Archive (1950 to 2026)
                </p>
                <h2 className="font-editorial mt-1 text-2xl font-semibold text-ink sm:text-3xl">
                  Annual Constitution Bench Share Across 77 Years
                </h2>
                <p className="mt-1 text-sm text-ink-secondary">
                  Hover or tap any year bar to inspect total rulings, five-judge benches, and median waiting time.
                </p>
              </div>
              {timelineData && timelineData.annual[selectedYearIdx] && (
                <div className="rounded-2xl border border-border bg-paper px-4 py-3 text-right">
                  <p className="font-mono text-xs text-ink-muted">
                    Year {timelineData.annual[selectedYearIdx].year}
                  </p>
                  <p className="font-mono text-2xl font-semibold text-vermilion">
                    {timelineData.annual[selectedYearIdx].cb_pct.toFixed(1)}%
                  </p>
                  <p className="text-xs text-ink-secondary">
                    {timelineData.annual[selectedYearIdx].cb_count} of{' '}
                    {timelineData.annual[selectedYearIdx].total} rulings
                    {timelineData.annual[selectedYearIdx].cb_median_delay != null
                      ? ` · ${timelineData.annual[selectedYearIdx].cb_median_delay.toFixed(1)} yr median wait`
                      : ''}
                  </p>
                </div>
              )}
            </div>

            {loading.timeline || !timelineData ? (
              <div className="py-16 text-center font-mono text-sm text-ink-muted">
                Loading 77-year Supreme Court series...
              </div>
            ) : (
              <>
                {/* Interactive Bar Strip */}
                <div className="mt-6 flex h-56 items-end gap-[2px] rounded-2xl border border-border/70 bg-paper px-3 pb-3 pt-6 sm:gap-1 sm:px-5">
                  {timelineData.annual.map((pt, idx) => {
                    const heightPct = Math.max(2, (pt.cb_pct / 58) * 100);
                    const isSel = idx === selectedYearIdx;
                    return (
                      <button
                        key={pt.year}
                        type="button"
                        onMouseEnter={() => setSelectedYearIdx(idx)}
                        onClick={() => setSelectedYearIdx(idx)}
                        aria-label={`${pt.year}: ${pt.cb_pct.toFixed(1)}% Constitution Bench share`}
                        className="group relative flex h-full flex-1 items-end focus:outline-none"
                      >
                        <span
                          style={{ height: `${heightPct}%` }}
                          className={`w-full rounded-t-sm transition-colors ${
                            isSel
                              ? 'bg-vermilion'
                              : pt.year < 1970
                              ? 'bg-forest/75 group-hover:bg-vermilion'
                              : 'bg-indigo/55 group-hover:bg-vermilion'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2 flex justify-between font-mono text-[11px] text-ink-muted">
                  <span>1950</span>
                  <span>1965</span>
                  <span>1980</span>
                  <span>1995</span>
                  <span>2010</span>
                  <span>2026</span>
                </div>

                {/* Recent Chief Justices Table */}
                <div className="mt-10">
                  <h3 className="font-editorial text-xl font-semibold text-ink">
                    Recent Chief Justices at a Glance
                  </h3>
                  <p className="mt-1 text-sm text-ink-secondary">
                    How many five-judge Constitution Benches each recent Chief Justice convened and how many sitting judges participated.
                  </p>
                  <div className="mt-4 overflow-x-auto rounded-2xl border border-border">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-border bg-linen/70 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                        <tr>
                          <th className="px-4 py-3">Chief Justice</th>
                          <th className="px-4 py-3">Tenure</th>
                          <th className="px-4 py-3 text-right">Total Rulings</th>
                          <th className="px-4 py-3 text-right">5+ Judge Benches</th>
                          <th className="px-4 py-3 text-right">Share</th>
                          <th className="px-4 py-3 text-right">Judges Included</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/70 bg-card">
                        {timelineData.cjiEras
                          .slice(-12)
                          .reverse()
                          .map((c) => (
                            <tr key={`${c.cji}-${c.start}`} className="hover:bg-paper">
                              <td className="px-4 py-3 font-semibold text-ink">{c.cji}</td>
                              <td className="px-4 py-3 font-mono text-xs text-ink-muted">
                                {c.start.slice(0, 4)} to {c.end.slice(0, 4)}
                              </td>
                              <td className="px-4 py-3 text-right font-mono tabular-nums text-ink-secondary">
                                {c.total_judgments.toLocaleString()}
                              </td>
                              <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-vermilion">
                                {c.cb_count}
                              </td>
                              <td className="px-4 py-3 text-right font-mono tabular-nums text-ink-secondary">
                                {c.cb_pct.toFixed(1)}%
                              </td>
                              <td className="px-4 py-3 text-right font-mono tabular-nums text-ink-secondary">
                                {c.cb_participating_judges} / {c.active_judges}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: High Courts */}
      {activeTab === 'high-courts' && (
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-border/80 pb-5 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-vermilion">
                Cross-Court Comparison
              </p>
              <h2 className="font-editorial mt-1 text-2xl font-semibold text-ink sm:text-3xl">
                How India&apos;s High Courts Compare to the Supreme Court
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Choose a constitutional measure below to compare courts side by side.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 rounded-2xl border border-border bg-linen p-1">
              {[
                { id: 'uapa', label: 'UAPA Bail Granted' },
                { id: 'hc_emergency', label: 'Emergency Relief' },
                { id: 'guidelines', label: 'Paper-Only Guidelines' },
                { id: 'ser', label: 'Zero-Proof Welfare' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setHcMetric(m.id as typeof hcMetric)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    hcMetric === m.id
                      ? 'bg-ink text-card'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {loading['high-courts'] || !courtsData ? (
            <div className="py-16 text-center font-mono text-sm text-ink-muted">
              Loading High Court comparison matrix...
            </div>
          ) : (
            <div className="mt-7 space-y-4">
              {(() => {
                const rows = courtsData
                  .map((c) => {
                    if (hcMetric === 'uapa' && c.uapa && c.uapa.n >= 5) {
                      return {
                        name: c.court_name,
                        level: c.court_level,
                        pct: c.uapa.pct,
                        detail: `${c.uapa.k} of ${c.uapa.n} bail petitions granted`,
                        color: c.court_level === 'SC' ? '#2D3B5E' : c.uapa.pct >= 60 ? '#264B44' : '#C43E29',
                      };
                    }
                    if (hcMetric === 'hc_emergency' && c.hc_emergency && c.hc_emergency.n >= 3) {
                      return {
                        name: c.court_name,
                        level: c.court_level,
                        pct: c.hc_emergency.pct,
                        detail: `${c.hc_emergency.k} of ${c.hc_emergency.n} emergency petitions granted relief`,
                        color: c.court_level === 'SC' ? '#264B44' : '#B3882A',
                      };
                    }
                    if (hcMetric === 'guidelines' && c.guidelines && c.guidelines.n >= 3) {
                      return {
                        name: c.court_name,
                        level: c.court_level,
                        pct: c.guidelines.paper_pct,
                        detail: `${c.guidelines.paper_k} of ${c.guidelines.n} ended in paper reminders only`,
                        color: c.guidelines.paper_pct >= 70 ? '#C43E29' : '#264B44',
                      };
                    }
                    if (hcMetric === 'ser' && c.ser && c.ser.n >= 5) {
                      return {
                        name: c.court_name,
                        level: c.court_level,
                        pct: c.ser.zero_evid_pct,
                        detail: `${c.ser.zero_evid_k} of ${c.ser.n} accepted State claims with zero proof`,
                        color: c.ser.zero_evid_pct >= 20 ? '#C43E29' : '#264B44',
                      };
                    }
                    return null;
                  })
                  .filter((r): r is NonNullable<typeof r> => r !== null)
                  .sort((a, b) => b.pct - a.pct);

                return rows.map((r, idx) => (
                  <div key={r.name} className="space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-ink">{r.name}</span>
                        {r.level === 'SC' && (
                          <span className="rounded-full bg-indigo-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-indigo">
                            Supreme Court
                          </span>
                        )}
                        <span className="text-xs text-ink-muted">{r.detail}</span>
                      </div>
                      <span
                        className="font-mono text-sm font-semibold tabular-nums"
                        style={{ color: r.color }}
                      >
                        {r.pct.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-3.5 w-full overflow-hidden rounded-full bg-linen">
                      <motion.div
                        key={`${hcMetric}-${r.name}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, r.pct)}%` }}
                        transition={{ duration: 0.6, delay: idx * 0.04 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: r.color }}
                      />
                    </div>
                  </div>
                ));
              })()}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Supreme Court Judges */}
      {activeTab === 'judges' && (
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-border/80 pb-5 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-vermilion">
                80 Supreme Court Judges (2019 to 2026)
              </p>
              <h2 className="font-editorial mt-1 text-2xl font-semibold text-ink sm:text-3xl">
                Constitution Bench Seats: Actual vs Random Lottery
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Search any judge to compare their real five-judge bench seats against what a fair tenure-weighted lottery predicts.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  type="text"
                  value={judgeSearch}
                  onChange={(e) => setJudgeSearch(e.target.value)}
                  placeholder="Search judge name..."
                  className="rounded-xl border border-border bg-paper py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-vermilion focus:outline-none"
                />
              </div>
              <select
                value={judgeSort}
                onChange={(e) => setJudgeSort(e.target.value as typeof judgeSort)}
                aria-label="Sort judges"
                className="rounded-xl border border-border bg-paper px-3 py-2 text-sm text-ink focus:border-vermilion focus:outline-none"
              >
                <option value="seats">Most CB Seats</option>
                <option value="excess">Highest Above Lottery</option>
                <option value="judgments">Most Total Judgments</option>
              </select>
            </div>
          </div>

          {loading.judges || !judgesData ? (
            <div className="py-16 text-center font-mono text-sm text-ink-muted">
              Loading 80 Supreme Court judge profiles...
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredJudges.slice(0, 30).map((j) => {
                const maxBar = 35;
                const obsPct = Math.min(100, (j.obs_cb_seats / maxBar) * 100);
                const expPct = Math.min(100, (j.exp_cb_seats / maxBar) * 100);
                const diff = j.excess_cb_seats;
                return (
                  <div
                    key={j.judge_id}
                    className="rounded-2xl border border-border/90 bg-paper p-4 transition-colors hover:border-ink/30"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-editorial text-base font-semibold text-ink">
                          {j.judge_id}
                        </p>
                        <p className="font-mono text-[11px] text-ink-muted">
                          {j.total_judgments} rulings · {j.active_years} yrs active
                        </p>
                      </div>
                      {j.is_cji && (
                        <span className="rounded-full bg-gold-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-gold">
                          CJI
                        </span>
                      )}
                    </div>

                    <div className="mt-4 space-y-2">
                      <div>
                        <div className="flex justify-between text-xs">
                          <span className="text-ink-secondary">Actual CB Seats</span>
                          <span className="font-mono font-semibold text-ink">
                            {j.obs_cb_seats}
                          </span>
                        </div>
                        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-linen">
                          <div
                            style={{ width: `${obsPct}%` }}
                            className="h-full rounded-full bg-indigo"
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs">
                          <span className="text-ink-muted">Expected by Lottery</span>
                          <span className="font-mono text-ink-muted">
                            {j.exp_cb_seats.toFixed(1)}
                          </span>
                        </div>
                        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-linen">
                          <div
                            style={{ width: `${expPct}%` }}
                            className="h-full rounded-full bg-border-strong"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-2.5 font-mono text-[11px]">
                      <span
                        className={
                          diff >= 3
                            ? 'font-semibold text-vermilion'
                            : diff <= -3
                            ? 'text-forest'
                            : 'text-ink-muted'
                        }
                      >
                        {diff >= 0 ? `+${diff.toFixed(1)}` : diff.toFixed(1)} vs lottery
                      </span>
                      {j.small_n_flag ? (
                        <span className="text-ink-muted">Small vote sample</span>
                      ) : (
                        <span className="text-ink-secondary">
                          {j.n_exec_periph} high-stakes votes
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Legal Scholarship */}
      {activeTab === 'scholarship' && (
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-border/80 pb-5 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-vermilion">
                159,092 Legal Articles Across 162 Venues
              </p>
              <h2 className="font-editorial mt-1 text-2xl font-semibold text-ink sm:text-3xl">
                Indian Legal Scholarship vs US &amp; UK Benchmarks
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Compare post-ChatGPT AI phrasing surges, outsider-audience framing, and blind originality scores.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 rounded-2xl border border-border bg-linen p-1">
              {[
                { id: 'ai', label: 'Post-ChatGPT AI Surge' },
                { id: 'gaze', label: 'Western Gaze Framing' },
                { id: 'originality', label: 'Originality Score (1 to 5)' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setScholMetric(m.id as typeof scholMetric)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    scholMetric === m.id
                      ? 'bg-ink text-card'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {loading.scholarship || !scholarshipData ? (
            <div className="py-16 text-center font-mono text-sm text-ink-muted">
              Loading 159,092-document scholarship audit...
            </div>
          ) : (
            <div className="mt-7 space-y-4">
              {scholMetric === 'ai' &&
                [...scholarshipData.aiSlop]
                  .sort((a, b) => b.fixed_weight_llm_ratio - a.fixed_weight_llm_ratio)
                  .map((r, idx) => (
                    <div key={r.corpus_group} className="space-y-1.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-sm font-semibold text-ink">{r.label}</span>
                        <span className="font-mono text-sm font-semibold text-vermilion">
                          {r.fixed_weight_llm_ratio.toFixed(2)}x surge
                        </span>
                      </div>
                      <div className="h-3.5 w-full overflow-hidden rounded-full bg-linen">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, (r.fixed_weight_llm_ratio / 6) * 100)}%` }}
                          transition={{ duration: 0.6, delay: idx * 0.03 }}
                          className="h-full rounded-full"
                          style={{
                            backgroundColor:
                              r.fixed_weight_llm_ratio >= 3
                                ? '#C43E29'
                                : r.region === 'US' || r.region === 'UK_Comparative'
                                ? '#264B44'
                                : '#B3882A',
                          }}
                        />
                      </div>
                    </div>
                  ))}

              {scholMetric === 'gaze' &&
                [...scholarshipData.westernGaze]
                  .sort((a, b) => b.micro_rate_pct - a.micro_rate_pct)
                  .map((r, idx) => (
                    <div key={r.corpus_group} className="space-y-1.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <span className="text-sm font-semibold text-ink">{r.label}</span>
                          <span className="ml-2 font-mono text-xs text-ink-muted">
                            ({r.n_docs.toLocaleString()} docs)
                          </span>
                        </div>
                        <span className="font-mono text-sm font-semibold text-indigo">
                          {r.micro_rate_pct.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-3.5 w-full overflow-hidden rounded-full bg-linen">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, (r.micro_rate_pct / 40) * 100)}%` }}
                          transition={{ duration: 0.6, delay: idx * 0.03 }}
                          className="h-full rounded-full"
                          style={{
                            backgroundColor:
                              r.region === 'US' || r.region === 'UK_Comparative'
                                ? '#264B44'
                                : '#2D3B5E',
                          }}
                        />
                      </div>
                    </div>
                  ))}

              {scholMetric === 'originality' &&
                [...scholarshipData.originality]
                  .sort((a, b) => b.originality_mean - a.originality_mean)
                  .map((r, idx) => (
                    <div key={r.corpus_group} className="space-y-1.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <span className="text-sm font-semibold text-ink">{r.label}</span>
                          <span className="ml-2 text-xs text-ink-muted">
                            ({r.recap_pct_mean.toFixed(0)}% summary/recap)
                          </span>
                        </div>
                        <span className="font-mono text-sm font-semibold text-forest">
                          {r.originality_mean.toFixed(2)} / 5.0
                        </span>
                      </div>
                      <div className="h-3.5 w-full overflow-hidden rounded-full bg-linen">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, (r.originality_mean / 5) * 100)}%` }}
                          transition={{ duration: 0.6, delay: idx * 0.03 }}
                          className="h-full rounded-full"
                          style={{
                            backgroundColor: r.originality_mean >= 2.7 ? '#264B44' : '#B3882A',
                          }}
                        />
                      </div>
                    </div>
                  ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: Case Finder */}
      {activeTab === 'cases' && (
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-border/80 pb-5 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-vermilion">
                Verified Constitutional Case Archive
              </p>
              <h2 className="font-editorial mt-1 text-2xl font-semibold text-ink sm:text-3xl">
                Search {casesData ? casesData.length.toLocaleString() : '2,363'} Coded Judgments
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Search by case name, court, year, or quote and jump directly to the full judgment text.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  type="text"
                  value={caseQuery}
                  onChange={(e) => {
                    setCaseQuery(e.target.value);
                    setCasePage(1);
                  }}
                  placeholder="Search case, court, or keyword..."
                  className="w-60 rounded-xl border border-border bg-paper py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-vermilion focus:outline-none sm:w-72"
                />
              </div>
              <select
                value={caseStudyFilter}
                onChange={(e) => {
                  setCaseStudyFilter(e.target.value);
                  setCasePage(1);
                }}
                aria-label="Filter by investigation"
                className="rounded-xl border border-border bg-paper px-3 py-2 text-sm text-ink focus:border-vermilion focus:outline-none"
              >
                <option value="all">All Investigations</option>
                {Object.entries(STUDY_LABELS).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading.cases || !casesData ? (
            <div className="py-16 text-center font-mono text-sm text-ink-muted">
              Loading 2,363 verified constitutional judgments...
            </div>
          ) : (
            <>
              <div className="mt-4 flex items-center justify-between font-mono text-xs text-ink-muted">
                <span>
                  Showing {pagedCases.length} of {filteredCases.length.toLocaleString()} matching cases
                </span>
                <span>
                  Page {casePage} of {totalPages}
                </span>
              </div>

              <div className="mt-4 divide-y divide-border/80 rounded-2xl border border-border">
                {pagedCases.length === 0 ? (
                  <div className="p-8 text-center text-sm text-ink-muted">
                    No judgments match your current search. Try clearing the filter.
                  </div>
                ) : (
                  pagedCases.map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-col justify-between gap-3 bg-paper/50 p-4 transition-colors hover:bg-paper sm:flex-row sm:items-start"
                    >
                      <div className="max-w-3xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-linen px-2.5 py-0.5 font-mono text-[10px] font-semibold text-ink-secondary">
                            {STUDY_LABELS[c.study_id] || c.study_id}
                          </span>
                          <span className="font-mono text-xs text-ink-muted">
                            {c.court_name} {c.year ? `· ${c.year}` : ''}
                          </span>
                          <span className="rounded-full bg-vermilion-soft px-2.5 py-0.5 font-mono text-[10px] font-semibold text-vermilion">
                            {formatOutcome(c.outcome)}
                          </span>
                        </div>
                        <p className="font-editorial mt-2 text-base font-semibold text-ink">
                          {c.title}
                        </p>
                        {c.quote && (
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                            &ldquo;{c.quote}&rdquo;
                          </p>
                        )}
                      </div>

                      {c.url && (
                        <a
                          href={c.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-vermilion hover:text-vermilion"
                        >
                          Read Judgment
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  ))
                )}
              </div>

              {totalPages > 1 && (
                <div className="mt-5 flex items-center justify-center gap-3">
                  <button
                    disabled={casePage <= 1}
                    onClick={() => setCasePage((p) => Math.max(1, p - 1))}
                    className="rounded-full border border-border bg-paper px-4 py-1.5 text-xs font-semibold text-ink disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="font-mono text-xs text-ink-muted">
                    {casePage} / {totalPages}
                  </span>
                  <button
                    disabled={casePage >= totalPages}
                    onClick={() => setCasePage((p) => Math.min(totalPages, p + 1))}
                    className="rounded-full border border-border bg-paper px-4 py-1.5 text-xs font-semibold text-ink disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
