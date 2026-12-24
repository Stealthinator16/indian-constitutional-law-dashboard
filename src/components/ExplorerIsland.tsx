import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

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

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab') as ExplorerTab | null;
    if (tab && ['timeline', 'high-courts', 'judges', 'scholarship', 'cases'].includes(tab)) {
      setActiveTab(tab);
    }
  }, []);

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

  const TABS: Array<{ id: ExplorerTab; label: string }> = [
    { id: 'timeline', label: '1950–2026 Census' },
    { id: 'high-courts', label: 'High Courts' },
    { id: 'judges', label: 'Supreme Court Judges' },
    { id: 'scholarship', label: 'Legal Scholarship' },
    { id: 'cases', label: '2,363 Rulings' },
  ];

  return (
    <div className="space-y-6">
      {/* Sharp Bottom-Bordered Horizontal Ledger Tabs (ZERO pills) */}
      <div
        role="tablist"
        aria-label="Data Desk views"
        className="flex flex-wrap items-center gap-x-7 gap-y-2 border-b border-ink"
      >
        {TABS.map((t) => {
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(t.id)}
              className={`relative pb-3 font-sans text-[13.5px] font-medium transition-colors ${
                isActive ? 'text-ink' : 'text-muted hover:text-ink'
              }`}
            >
              {t.label}
              {isActive && (
                <motion.span
                  layoutId="dataDeskTabUnderline"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute bottom-[-1px] left-0 right-0 h-[2.5px] bg-vermilion"
                />
              )}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="border-l-2 border-vermilion bg-wash/70 px-4 py-3 font-sans text-sm text-vermilion">
          {error}
        </div>
      )}

      {/* ================================================================
          TAB 1: 1950-2026 Census
         ================================================================ */}
      {activeTab === 'timeline' && (
        <div className="space-y-12">
          <div className="border-t-2 border-ink pt-4">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                  Complete Supreme Court Archive (1950 to 2026)
                </p>
                <h2 className="font-sans mt-1 text-[19px] font-semibold text-ink sm:text-[21px]">
                  Annual Constitution Bench Share Across 76 Years
                </h2>
                <p className="mt-0.5 font-sans text-[13px] text-muted">
                  Hover or select any annual column to inspect total rulings, five-judge benches, and median waiting time.
                </p>
              </div>
              {timelineData && timelineData.annual[selectedYearIdx] && (
                <div className="border-l-2 border-vermilion pl-4 text-left sm:text-right sm:border-l-0 sm:border-r-2 sm:pl-0 sm:pr-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
                    Year {timelineData.annual[selectedYearIdx].year}
                  </p>
                  <p className="font-mono text-2xl font-medium tabular-nums text-vermilion">
                    {timelineData.annual[selectedYearIdx].cb_pct.toFixed(1)}%
                  </p>
                  <p className="font-mono text-[11.5px] text-body">
                    {timelineData.annual[selectedYearIdx].cb_count} of{' '}
                    {timelineData.annual[selectedYearIdx].total} rulings
                    {timelineData.annual[selectedYearIdx].cb_median_delay != null
                      ? ` · ${timelineData.annual[selectedYearIdx].cb_median_delay.toFixed(1)} yr wait`
                      : ''}
                  </p>
                </div>
              )}
            </div>

            {loading.timeline || !timelineData ? (
              <div className="py-16 text-center font-mono text-xs text-muted">
                Loading 76-year Supreme Court series...
              </div>
            ) : (
              <>
                <div className="mt-6 flex h-56 items-end gap-[2px] border-b border-ink pb-0 pt-6 sm:gap-[3px]">
                  {timelineData.annual.map((pt, idx) => {
                    const heightPct = Math.max(1.5, (pt.cb_pct / 64) * 100);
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
                          className={`w-full transition-colors ${
                            isSel
                              ? 'bg-vermilion'
                              : pt.year < 1970
                              ? 'bg-ink/80 group-hover:bg-vermilion'
                              : 'bg-slate/65 group-hover:bg-vermilion'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2 flex justify-between font-mono text-[10.5px] tabular-nums text-muted">
                  <span>1950</span>
                  <span>1965</span>
                  <span>1980</span>
                  <span>1995</span>
                  <span>2010</span>
                  <span>2026</span>
                </div>

                {/* Booktabs Table: Recent Chief Justices */}
                <div className="mt-12">
                  <h3 className="font-editorial text-[24px] font-medium text-ink">
                    Recent Chief Justices at a Glance
                  </h3>
                  <p className="mt-1 font-sans text-[13px] text-muted">
                    Five-judge Constitution Benches convened and judicial participation across the 12 most recent Chief Justices.
                  </p>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full border-t-2 border-b-2 border-ink text-left font-sans text-[13.5px]">
                      <thead className="border-b border-ink font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted">
                        <tr>
                          <th className="py-2.5 pr-4 font-medium">Chief Justice</th>
                          <th className="px-4 py-2.5 font-medium">Tenure</th>
                          <th className="px-4 py-2.5 text-right font-medium">Total Rulings</th>
                          <th className="px-4 py-2.5 text-right font-medium">5+ Judge Benches</th>
                          <th className="px-4 py-2.5 text-right font-medium">Share</th>
                          <th className="py-2.5 pl-4 text-right font-medium">Judges Included</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-rule">
                        {timelineData.cjiEras
                          .slice(-12)
                          .reverse()
                          .map((c) => (
                            <tr key={`${c.cji}-${c.start}`} className="transition-colors hover:bg-wash/60">
                              <td className="py-2.5 pr-4 font-medium text-ink">{c.cji}</td>
                              <td className="px-4 py-2.5 font-mono text-xs text-muted">
                                {c.start.slice(0, 4)} to {Math.min(2026, Number(c.end.slice(0, 4)))}
                              </td>
                              <td className="px-4 py-2.5 text-right font-mono tabular-nums text-body">
                                {c.total_judgments.toLocaleString()}
                              </td>
                              <td className="px-4 py-2.5 text-right font-mono font-medium tabular-nums text-vermilion">
                                {c.cb_count}
                              </td>
                              <td className="px-4 py-2.5 text-right font-mono tabular-nums text-body">
                                {c.cb_pct.toFixed(1)}%
                              </td>
                              <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-body">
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

      {/* ================================================================
          TAB 2: High Courts
         ================================================================ */}
      {activeTab === 'high-courts' && (
        <div className="border-t-2 border-ink pt-4">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                Cross-Court Ledger
              </p>
              <h2 className="font-sans mt-1 text-[19px] font-semibold text-ink sm:text-[21px]">
                How India&apos;s High Courts Compare to the Supreme Court
              </h2>
              <p className="mt-0.5 font-sans text-[13px] text-muted">
                Select a constitutional measure to compare courts side by side.
              </p>
            </div>

            <div className="flex flex-wrap gap-5 border-b border-rule pb-1.5">
              {[
                { id: 'uapa', label: 'UAPA Bail Granted' },
                { id: 'hc_emergency', label: 'Emergency Relief' },
                { id: 'guidelines', label: 'Paper-Only Guidelines' },
                { id: 'ser', label: 'Zero-Proof Welfare' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setHcMetric(m.id as typeof hcMetric)}
                  className={`pb-1.5 font-sans text-[12.5px] font-medium transition-colors ${
                    hcMetric === m.id
                      ? 'border-b-2 border-vermilion text-ink'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {loading['high-courts'] || !courtsData ? (
            <div className="py-16 text-center font-mono text-xs text-muted">
              Loading High Court comparison matrix...
            </div>
          ) : (
            <div className="mt-7 divide-y divide-rule border-t border-b border-ink">
              {(() => {
                const rows = courtsData
                  .map((c) => {
                    if (hcMetric === 'uapa' && c.uapa && c.uapa.n >= 5) {
                      return {
                        name: c.court_name,
                        level: c.court_level,
                        pct: c.uapa.pct,
                        detail: `${c.uapa.k} of ${c.uapa.n} bail petitions granted`,
                        color: c.court_level === 'SC' ? '#274856' : c.uapa.pct <= 40 ? '#B52E24' : '#141312',
                      };
                    }
                    if (hcMetric === 'hc_emergency' && c.hc_emergency && c.hc_emergency.n >= 3) {
                      return {
                        name: c.court_name,
                        level: c.court_level,
                        pct: c.hc_emergency.pct,
                        detail: `${c.hc_emergency.k} of ${c.hc_emergency.n} emergency petitions granted relief`,
                        color: c.court_level === 'SC' ? '#274856' : '#141312',
                      };
                    }
                    if (hcMetric === 'guidelines' && c.guidelines && c.guidelines.n >= 3) {
                      return {
                        name: c.court_name,
                        level: c.court_level,
                        pct: c.guidelines.paper_pct,
                        detail: `${c.guidelines.paper_k} of ${c.guidelines.n} ended in paper reminders only`,
                        color: c.guidelines.paper_pct >= 70 ? '#B52E24' : '#274856',
                      };
                    }
                    if (hcMetric === 'ser' && c.ser && c.ser.n >= 5) {
                      return {
                        name: c.court_name,
                        level: c.court_level,
                        pct: c.ser.zero_evid_pct,
                        detail: `${c.ser.zero_evid_k} of ${c.ser.n} accepted State claims with zero proof`,
                        color: c.ser.zero_evid_pct >= 20 ? '#B52E24' : '#274856',
                      };
                    }
                    return null;
                  })
                  .filter((r): r is NonNullable<typeof r> => r !== null)
                  .sort((a, b) => b.pct - a.pct);

                return rows.map((r, idx) => (
                  <div
                    key={r.name}
                    className="grid grid-cols-12 items-center gap-3 py-3 transition-colors hover:bg-wash/60"
                  >
                    <div className="col-span-12 sm:col-span-5">
                      <span className="font-sans text-[14px] font-medium text-ink">
                        {r.name}
                      </span>
                      {r.level === 'SC' && (
                        <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.08em] text-slate">
                          [Supreme Court]
                        </span>
                      )}
                      <p className="font-sans text-[12px] text-muted">{r.detail}</p>
                    </div>
                    <div className="col-span-10 sm:col-span-5">
                      <div className="h-3 w-full bg-wash">
                        <motion.div
                          key={`${hcMetric}-${r.name}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, r.pct)}%` }}
                          transition={{ duration: 0.55, delay: idx * 0.03 }}
                          className="h-full"
                          style={{ backgroundColor: r.color }}
                        />
                      </div>
                    </div>
                    <div className="col-span-2 text-right font-mono text-[14px] font-medium tabular-nums" style={{ color: r.color }}>
                      {r.pct.toFixed(1)}%
                    </div>
                  </div>
                ));
              })()}
            </div>
          )}
        </div>
      )}

      {/* ================================================================
          TAB 3: Supreme Court Judges (Booktabs Statistical Table)
         ================================================================ */}
      {activeTab === 'judges' && (
        <div className="border-t-2 border-ink pt-4">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                80 Supreme Court Judges (2019 to 2026)
              </p>
              <h2 className="font-sans mt-1 text-[19px] font-semibold text-ink sm:text-[21px]">
                Constitution Bench Seats: Actual vs. Tenure-Weighted Lottery
              </h2>
              <p className="mt-0.5 font-sans text-[13px] text-muted">
                Simulated across 2,000 random tenure-weighted roster lotteries.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="text"
                value={judgeSearch}
                onChange={(e) => setJudgeSearch(e.target.value)}
                placeholder="Filter by judge name..."
                className="border border-ink/35 bg-transparent px-3 py-1.5 font-sans text-[13px] text-ink placeholder:text-muted focus:border-vermilion focus:outline-none"
              />
              <select
                value={judgeSort}
                onChange={(e) => setJudgeSort(e.target.value as typeof judgeSort)}
                aria-label="Sort judges"
                className="border border-ink/35 bg-paper px-3 py-1.5 font-sans text-[13px] text-ink focus:border-vermilion focus:outline-none"
              >
                <option value="seats">Sort: Most CB Seats</option>
                <option value="excess">Sort: Highest Above Lottery</option>
                <option value="judgments">Sort: Most Total Judgments</option>
              </select>
            </div>
          </div>

          {loading.judges || !judgesData ? (
            <div className="py-16 text-center font-mono text-xs text-muted">
              Loading 80 Supreme Court judge profiles...
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full border-t-2 border-b-2 border-ink text-left font-sans text-[13.5px]">
                <thead className="border-b border-ink font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted">
                  <tr>
                    <th className="py-2.5 pr-4 font-medium">Judge</th>
                    <th className="px-3 py-2.5 text-right font-medium">Rulings</th>
                    <th className="px-3 py-2.5 text-right font-medium">Actual CB</th>
                    <th className="px-3 py-2.5 text-right font-medium">Expected</th>
                    <th className="px-3 py-2.5 font-medium">Actual vs. Expected</th>
                    <th className="px-3 py-2.5 text-right font-medium">Diff</th>
                    <th className="py-2.5 pl-3 text-right font-medium">High-Stakes Votes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {filteredJudges.slice(0, 40).map((j) => {
                    const maxBar = 35;
                    const obsPct = Math.min(100, (j.obs_cb_seats / maxBar) * 100);
                    const expPct = Math.min(100, (j.exp_cb_seats / maxBar) * 100);
                    const diff = j.excess_cb_seats;
                    return (
                      <tr key={j.judge_id} className="transition-colors hover:bg-wash/60">
                        <td className="py-2.5 pr-4">
                          <span className="font-editorial text-[16px] font-medium text-ink">
                            {j.judge_id}
                          </span>
                          {j.is_cji && (
                            <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.08em] text-vermilion">
                              [CJI]
                            </span>
                          )}
                          <span className="ml-2 font-mono text-[11px] text-muted">
                            {j.active_years}y
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums text-body">
                          {j.total_judgments}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono font-medium tabular-nums text-ink">
                          {j.obs_cb_seats}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums text-muted">
                          {j.exp_cb_seats.toFixed(1)}
                        </td>
                        <td className="w-40 px-3 py-2.5">
                          <div className="space-y-1">
                            <div className="h-2 w-full bg-wash">
                              <div
                                style={{ width: `${obsPct}%` }}
                                className="h-full bg-slate"
                              />
                            </div>
                            <div className="h-1.5 w-full bg-wash">
                              <div
                                style={{ width: `${expPct}%` }}
                                className="h-full bg-stone"
                              />
                            </div>
                          </div>
                        </td>
                        <td
                          className={`px-3 py-2.5 text-right font-mono font-medium tabular-nums ${
                            diff >= 3
                              ? 'text-vermilion'
                              : diff <= -3
                              ? 'text-slate'
                              : 'text-muted'
                          }`}
                        >
                          {diff >= 0 ? `+${diff.toFixed(1)}` : diff.toFixed(1)}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono text-xs text-muted">
                          {j.small_n_flag ? 'Small sample' : `${j.n_exec_periph} votes`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ================================================================
          TAB 4: Legal Scholarship
         ================================================================ */}
      {activeTab === 'scholarship' && (
        <div className="border-t-2 border-ink pt-4">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                159,092 Legal Articles Across 162 Venues
              </p>
              <h2 className="font-sans mt-1 text-[19px] font-semibold text-ink sm:text-[21px]">
                Indian Legal Scholarship vs. US &amp; UK Benchmarks
              </h2>
              <p className="mt-0.5 font-sans text-[13px] text-muted">
                Compare post-ChatGPT AI phrasing surges, outsider-audience framing, and blind originality scores.
              </p>
            </div>

            <div className="flex flex-wrap gap-5 border-b border-rule pb-1.5">
              {[
                { id: 'ai', label: 'Post-ChatGPT AI Surge' },
                { id: 'gaze', label: 'Western Gaze Framing' },
                { id: 'originality', label: 'Originality (1 to 5)' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setScholMetric(m.id as typeof scholMetric)}
                  className={`pb-1.5 font-sans text-[12.5px] font-medium transition-colors ${
                    scholMetric === m.id
                      ? 'border-b-2 border-vermilion text-ink'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {loading.scholarship || !scholarshipData ? (
            <div className="py-16 text-center font-mono text-xs text-muted">
              Loading 159,092-document scholarship audit...
            </div>
          ) : (
            <div className="mt-7 divide-y divide-rule border-t border-b border-ink">
              {scholMetric === 'ai' &&
                [...scholarshipData.aiSlop]
                  .sort((a, b) => b.fixed_weight_llm_ratio - a.fixed_weight_llm_ratio)
                  .map((r, idx) => {
                    const ink =
                      r.fixed_weight_llm_ratio >= 3
                        ? '#B52E24'
                        : r.region === 'US' || r.region === 'UK_Comparative'
                        ? '#274856'
                        : '#141312';
                    return (
                      <div key={r.corpus_group} className="grid grid-cols-12 items-center gap-3 py-3">
                        <span className="col-span-12 font-sans text-[13.5px] font-medium text-ink sm:col-span-5">
                          {r.label}
                        </span>
                        <div className="col-span-9 sm:col-span-5">
                          <div className="h-3 w-full bg-wash">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(100, (r.fixed_weight_llm_ratio / 6) * 100)}%` }}
                              transition={{ duration: 0.55, delay: idx * 0.03 }}
                              className="h-full"
                              style={{ backgroundColor: ink }}
                            />
                          </div>
                        </div>
                        <span
                          className="col-span-3 text-right font-mono text-[13.5px] font-medium tabular-nums sm:col-span-2"
                          style={{ color: ink }}
                        >
                          {r.fixed_weight_llm_ratio.toFixed(2)}x
                        </span>
                      </div>
                    );
                  })}

              {scholMetric === 'gaze' &&
                [...scholarshipData.westernGaze]
                  .sort((a, b) => b.micro_rate_pct - a.micro_rate_pct)
                  .map((r, idx) => {
                    const ink =
                      r.region === 'US' || r.region === 'UK_Comparative'
                        ? '#274856'
                        : r.micro_rate_pct >= 20
                        ? '#B52E24'
                        : '#141312';
                    return (
                      <div key={r.corpus_group} className="grid grid-cols-12 items-center gap-3 py-3">
                        <div className="col-span-12 sm:col-span-5">
                          <span className="font-sans text-[13.5px] font-medium text-ink">
                            {r.label}
                          </span>
                          <span className="ml-2 font-mono text-[11px] text-muted">
                            ({r.n_docs.toLocaleString()} docs)
                          </span>
                        </div>
                        <div className="col-span-9 sm:col-span-5">
                          <div className="h-3 w-full bg-wash">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(100, (r.micro_rate_pct / 40) * 100)}%` }}
                              transition={{ duration: 0.55, delay: idx * 0.03 }}
                              className="h-full"
                              style={{ backgroundColor: ink }}
                            />
                          </div>
                        </div>
                        <span
                          className="col-span-3 text-right font-mono text-[13.5px] font-medium tabular-nums sm:col-span-2"
                          style={{ color: ink }}
                        >
                          {r.micro_rate_pct.toFixed(1)}%
                        </span>
                      </div>
                    );
                  })}

              {scholMetric === 'originality' &&
                [...scholarshipData.originality]
                  .sort((a, b) => b.originality_mean - a.originality_mean)
                  .map((r, idx) => {
                    const ink = r.originality_mean >= 2.7 ? '#274856' : '#9E9689';
                    return (
                      <div key={r.corpus_group} className="grid grid-cols-12 items-center gap-3 py-3">
                        <div className="col-span-12 sm:col-span-5">
                          <span className="font-sans text-[13.5px] font-medium text-ink">
                            {r.label}
                          </span>
                          <span className="ml-2 font-mono text-[11px] text-muted">
                            ({r.recap_pct_mean.toFixed(0)}% recap)
                          </span>
                        </div>
                        <div className="col-span-9 sm:col-span-5">
                          <div className="h-3 w-full bg-wash">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(100, (r.originality_mean / 5) * 100)}%` }}
                              transition={{ duration: 0.55, delay: idx * 0.03 }}
                              className="h-full"
                              style={{ backgroundColor: ink }}
                            />
                          </div>
                        </div>
                        <span
                          className="col-span-3 text-right font-mono text-[13.5px] font-medium tabular-nums sm:col-span-2"
                          style={{ color: ink }}
                        >
                          {r.originality_mean.toFixed(2)} / 5
                        </span>
                      </div>
                    );
                  })}
            </div>
          )}
        </div>
      )}

      {/* ================================================================
          TAB 5: 2,363 Rulings (Archival Ledger)
         ================================================================ */}
      {activeTab === 'cases' && (
        <div className="border-t-2 border-ink pt-4">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                Verified Constitutional Case Archive
              </p>
              <h2 className="font-sans mt-1 text-[19px] font-semibold text-ink sm:text-[21px]">
                Search {casesData ? casesData.length.toLocaleString() : '2,363'} Coded Judgments
              </h2>
              <p className="mt-0.5 font-sans text-[13px] text-muted">
                Search by case title, court, year, or excerpt and open the full judgment text.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="text"
                value={caseQuery}
                onChange={(e) => {
                  setCaseQuery(e.target.value);
                  setCasePage(1);
                }}
                placeholder="Search case, court, or keyword..."
                className="w-60 border border-ink/35 bg-transparent px-3 py-1.5 font-sans text-[13px] text-ink placeholder:text-muted focus:border-vermilion focus:outline-none sm:w-72"
              />
              <select
                value={caseStudyFilter}
                onChange={(e) => {
                  setCaseStudyFilter(e.target.value);
                  setCasePage(1);
                }}
                aria-label="Filter by monograph"
                className="border border-ink/35 bg-paper px-3 py-1.5 font-sans text-[13px] text-ink focus:border-vermilion focus:outline-none"
              >
                <option value="all">All Monographs</option>
                {Object.entries(STUDY_LABELS).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading.cases || !casesData ? (
            <div className="py-16 text-center font-mono text-xs text-muted">
              Loading 2,363 verified constitutional judgments...
            </div>
          ) : (
            <>
              <div className="mt-5 flex items-center justify-between border-b border-ink pb-2 font-mono text-[11.5px] text-muted">
                <span>
                  Showing {pagedCases.length} of {filteredCases.length.toLocaleString()} matching records
                </span>
                <span>
                  Page {casePage} of {totalPages}
                </span>
              </div>

              <div className="divide-y divide-rule border-b border-ink">
                {pagedCases.length === 0 ? (
                  <div className="py-10 text-center font-sans text-sm text-muted">
                    No judgments match your current filter.
                  </div>
                ) : (
                  pagedCases.map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-col justify-between gap-3 py-4 transition-colors hover:bg-wash/50 sm:flex-row sm:items-start"
                    >
                      <div className="max-w-3xl">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px]">
                          <span className="uppercase tracking-[0.06em] text-ink">
                            {STUDY_LABELS[c.study_id] || c.study_id}
                          </span>
                          <span className="text-muted">·</span>
                          <span className="text-muted">
                            {c.court_name} {c.year ? `(${c.year})` : ''}
                          </span>
                          <span className="text-muted">·</span>
                          <span className="font-medium text-vermilion">
                            {formatOutcome(c.outcome)}
                          </span>
                        </div>
                        <p className="font-editorial mt-1.5 text-[18px] font-medium leading-snug text-ink">
                          {c.title}
                        </p>
                        {c.quote && (
                          <p className="font-editorial mt-1 line-clamp-2 text-[14.5px] italic leading-relaxed text-body">
                            &ldquo;{c.quote}&rdquo;
                          </p>
                        )}
                      </div>

                      {c.url && (
                        <a
                          href={c.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 border border-ink px-3.5 py-1.5 font-mono text-[11.5px] text-ink transition-colors hover:border-vermilion hover:text-vermilion"
                        >
                          Judgment ↗
                        </a>
                      )}
                    </div>
                  ))
                )}
              </div>

              {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-center gap-4 font-mono text-xs">
                  <button
                    type="button"
                    disabled={casePage <= 1}
                    onClick={() => setCasePage((p) => Math.max(1, p - 1))}
                    className="border border-ink px-4 py-1.5 text-ink transition-colors hover:border-vermilion hover:text-vermilion disabled:opacity-35"
                  >
                    ← Previous
                  </button>
                  <span className="tabular-nums text-muted">
                    {casePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={casePage >= totalPages}
                    onClick={() => setCasePage((p) => Math.min(totalPages, p + 1))}
                    className="border border-ink px-4 py-1.5 text-ink transition-colors hover:border-vermilion hover:text-vermilion disabled:opacity-35"
                  >
                    Next →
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
