import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Download,
  FileText,
  Scale,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { useFilters } from '../context/FilterContext';
import {
  normalizeViewId,
  resolvePublicAsset,
  type PortfolioIndexData,
} from '../types/dashboard';
import { assetUrl } from '../utils/assetUrl';

export const OverviewView: React.FC = () => {
  const { filters, navigateToView, openPdfDrawer, setMatchSummary } = useFilters();
  const [data, setData] = useState<PortfolioIndexData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'completed' | 'wave3' | 'external'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(assetUrl('data/portfolio_index.json'))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading portfolio_index.json`);
        return res.json();
      })
      .then((json: PortfolioIndexData) => {
        if (!active) return;
        setData(json);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load portfolio index');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredStudies = useMemo(() => {
    const studies = data?.studies ?? [];
    return studies.filter((s) => {
      if (filters.study && s.study_id !== filters.study) return false;
      if (categoryFilter !== 'all' && s.category !== categoryFilter) return false;
      return true;
    });
  }, [data, filters.study, categoryFilter]);

  useEffect(() => {
    if (data?.studies) {
      setMatchSummary({
        studies: filteredStudies.length,
        cases: data.kpis.coded_constitutional_units,
      });
    }
    return () => setMatchSummary(null);
  }, [data, filteredStudies.length, setMatchSummary]);

  const handleCopyCommand = async (id: string, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const kpis = data?.kpis;
  const synthesisCards = data?.synthesis_cards ?? [];

  return (
    <div className="space-y-7">
      {/* Section Header */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <div
            className="text-xs font-semibold uppercase tracking-[0.1em] mb-1"
            style={{ color: 'var(--accent-oxford)' }}
          >
            Section 2.1 · Portfolio Overview &amp; Verification Scorecard
          </div>
          <h2
            className="font-serif-display text-2xl sm:text-3xl font-semibold m-0"
            style={{ color: 'var(--ink-primary)' }}
          >
            Empirical Indian Constitutional Law Research Portfolio
          </h2>
          <p className="text-sm mt-2 mb-0 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            Unified static evidence archive covering 10 completed primary studies, 3 Wave-3
            cross-paper syntheses, and the external Indian Legal Scholarship Audit. Every figure,
            confidence interval, and manuscript PDF is compiled directly from verified public
            replication releases.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigateToView('cases')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-medium border cursor-pointer"
            style={{
              backgroundColor: 'var(--accent-oxford)',
              borderColor: 'var(--accent-oxford)',
              color: '#FFFFFF',
            }}
          >
            <span>Browse 2,363 Case Records</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => navigateToView('scholarship')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-medium border cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            <BookOpen className="w-3.5 h-3.5" style={{ color: 'var(--accent-teal)' }} />
            <span>Scholarship Audit (159k Docs)</span>
          </button>
        </div>
      </section>

      {/* Top KPI Strip */}
      <section
        aria-label="Portfolio key performance indicators"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <KpiCard
          label="Empirical Portfolio"
          value={kpis ? `${kpis.total_studies} Studies` : '14 Studies'}
          detail={
            kpis
              ? `${kpis.completed_studies} Completed · ${kpis.wave3_studies} Wave-3 · ${kpis.external_modules} External Module`
              : '10 Completed · 3 Wave-3 · 1 External Module'
          }
          accent="oxford"
          icon={<Scale className="w-4 h-4" />}
        />
        <KpiCard
          label="Supreme Court Census (1950–2026)"
          value={(kpis?.sc_census_judgments ?? 38429).toLocaleString()}
          detail={`${(kpis?.sc_cb_judgments ?? 2144).toLocaleString()} 5+J Constitution Benches across 77 annual cohorts`}
          accent="teal"
          icon={<FileText className="w-4 h-4" />}
        />
        <KpiCard
          label="Deeply Coded Rulings & Claims"
          value={(kpis?.coded_constitutional_units ?? 2363).toLocaleString()}
          detail="2,313 coded units (Papers 1–10) + 50 full-text audited 2025–26 Art. 145(3) PDFs"
          accent="crimson"
          icon={<ShieldCheck className="w-4 h-4" />}
        />
        <KpiCard
          label="Verification & Scholarship Scale"
          value={`κ up to ${(kpis?.max_irr_kappa ?? 1.0).toFixed(3)}`}
          detail={`Blind audits & 3-lab ensembles · ${(kpis?.scholarship_docs ?? 159092).toLocaleString()} docs (${kpis?.scholarship_repos ?? 162} repos)`}
          accent="amber"
          icon={<BookOpen className="w-4 h-4" />}
        />
      </section>

      {/* Four Cross-Cutting Institutional Synthesis Cards */}
      {synthesisCards.length > 0 && (
        <section aria-label="Cross-cutting institutional patterns">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <h3
              className="font-serif-display text-lg sm:text-xl font-semibold m-0"
              style={{ color: 'var(--ink-primary)' }}
            >
              Four Cross-Cutting Institutional Findings
            </h3>
            <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              Each synthesis card opens the corresponding interactive view
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {synthesisCards.map((card) => {
              const viewId = normalizeViewId(card.target_view);
              return (
                <article
                  key={card.id}
                  className="editorial-card p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <h4
                      className="font-serif-display text-lg font-semibold m-0 leading-snug"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {card.title}
                    </h4>
                    <p
                      className="text-xs sm:text-[13px] mt-2 mb-0 leading-relaxed"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {card.summary}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {card.key_stats && card.key_stats.length > 0 && (
                      <ul
                        className="m-0 pl-4 py-2.5 pr-3 rounded border space-y-1 text-xs tabular-nums"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--ink-primary)',
                        }}
                      >
                        {card.key_stats.map((stat, idx) => (
                          <li key={idx} className="leading-snug">
                            {stat}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1">
                        {(card.filter_studies ?? []).map((st) => (
                          <span
                            key={st}
                            className="font-mono-code text-[10px] px-1.5 py-0.5 rounded border"
                            style={{
                              backgroundColor: 'var(--bg-canvas)',
                              borderColor: 'var(--border-hairline)',
                              color: 'var(--ink-muted)',
                            }}
                          >
                            {st}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateToView(viewId)}
                        className="inline-flex items-center gap-1 text-xs font-semibold shrink-0 cursor-pointer bg-transparent border-0 p-0"
                        style={{ color: 'var(--accent-oxford)' }}
                      >
                        <span>Explore View</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Interactive 14-Study Scorecard Table */}
      <section aria-label="Study scorecard table">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h3
              className="font-serif-display text-lg sm:text-xl font-semibold m-0"
              style={{ color: 'var(--ink-primary)' }}
            >
              Portfolio Study Scorecard ({filteredStudies.length} of {data?.studies.length ?? 14})
            </h3>
            <p className="text-xs mt-0.5 mb-0" style={{ color: 'var(--ink-muted)' }}>
              Verified sample sizes, inter-rater reliability, headline estimates, caveats, inline PDF reader, and replication CSVs.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter studies by category"
            className="inline-flex rounded border p-0.5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            {(
              [
                ['all', 'All (14)'],
                ['completed', 'Papers 1–10'],
                ['wave3', 'Wave 3 (11–13)'],
                ['external', 'External (1)'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCategoryFilter(key)}
                className="px-2.5 py-1 text-xs font-medium rounded cursor-pointer border-0 transition-colors"
                style={{
                  backgroundColor:
                    categoryFilter === key ? 'var(--bg-elevated)' : 'transparent',
                  color:
                    categoryFilter === key ? 'var(--accent-oxford)' : 'var(--ink-secondary)',
                  boxShadow:
                    categoryFilter === key ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {loading && (
          <div
            className="editorial-card p-8 text-center text-sm"
            style={{ color: 'var(--ink-secondary)' }}
          >
            Loading portfolio scorecard from{' '}
            <code className="font-mono-code">public/data/portfolio_index.json</code>…
          </div>
        )}

        {!loading && error && (
          <div
            className="editorial-card p-6 text-sm flex items-start gap-3"
            style={{
              borderColor: 'var(--accent-amber)',
              backgroundColor: 'var(--accent-amber-soft)',
              color: 'var(--ink-primary)',
            }}
          >
            <AlertTriangle
              className="w-5 h-5 shrink-0 mt-0.5"
              style={{ color: 'var(--accent-amber)' }}
            />
            <div>
              <strong>Unable to load portfolio index:</strong> {error}
            </div>
          </div>
        )}

        {!loading && !error && (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="scorecard-table-caption"
            className="table-wrapper"
          >
            <table className="editorial-table responsive-stack">
              <caption id="scorecard-table-caption">
                Empirical Indian Constitutional Law Portfolio — Master 14-Study Scorecard &amp; Replication Index
              </caption>
              <thead>
                <tr>
                  <th scope="col">Study</th>
                  <th scope="col">Period</th>
                  <th scope="col">Sample (N)</th>
                  <th scope="col">Reliability / IRR</th>
                  <th scope="col">Headline Verified Finding &amp; Caveat</th>
                  <th scope="col">PDF, CSV &amp; Repro</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudies.map((study) => {
                  const isExternal = study.category === 'external';
                  const isWave3 = study.category === 'wave3';
                  const targetView = normalizeViewId(study.target_view);
                  const pdfHref = resolvePublicAsset(study.pdf_path);
                  const primaryCsv = study.data_downloads?.[0];
                  const isCopied = copiedId === study.study_id;

                  return (
                    <tr key={study.study_id}>
                      <th scope="row" className="min-w-[215px] max-w-[260px]">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span
                            className="font-mono-code text-[10px] font-semibold px-1.5 py-0.5 rounded border"
                            style={{
                              backgroundColor: isExternal
                                ? 'var(--accent-teal-soft)'
                                : isWave3
                                  ? 'var(--accent-crimson-soft)'
                                  : 'var(--accent-oxford-soft)',
                              borderColor: isExternal
                                ? 'var(--accent-teal)'
                                : isWave3
                                  ? 'var(--accent-crimson)'
                                  : 'var(--accent-oxford)',
                              color: isExternal
                                ? 'var(--accent-teal)'
                                : isWave3
                                  ? 'var(--accent-crimson)'
                                  : 'var(--accent-oxford)',
                            }}
                          >
                            {study.short_label}
                          </span>
                          <span
                            className="font-mono-code text-[10px]"
                            style={{ color: 'var(--ink-muted)' }}
                          >
                            {study.study_id}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            navigateToView(
                              targetView,
                              isExternal ? undefined : study.filter_preset,
                            )
                          }
                          className="text-left font-serif-display text-sm font-semibold leading-snug hover:underline cursor-pointer bg-transparent border-0 p-0"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {study.title}
                        </button>
                      </th>

                      <td
                        data-label="Period"
                        className="whitespace-nowrap text-xs"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        {study.period}
                      </td>

                      <td data-label="Sample (N)" className="whitespace-nowrap">
                        <div
                          className="font-semibold text-xs sm:text-sm tabular-nums"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {study.n_display}
                        </div>
                        <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                          {study.unit_type}
                        </div>
                      </td>

                      <td
                        data-label="Reliability / IRR"
                        className="min-w-[165px] max-w-[220px] text-xs leading-relaxed"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        {study.irr_summary}
                      </td>

                      <td data-label="Headline Finding" className="min-w-[270px] max-w-[420px]">
                        <div
                          className="text-xs leading-relaxed"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {study.headline_finding}
                        </div>
                        {study.headline_stat && (
                          <div
                            className="mt-1.5 font-mono-code text-[11px] font-medium"
                            style={{ color: 'var(--accent-oxford)' }}
                          >
                            {study.headline_stat}
                          </div>
                        )}
                        {study.caveat && (
                          <div
                            className="mt-2 inline-flex items-start gap-1.5 text-[11px] px-2 py-1 rounded border leading-snug"
                            style={{
                              backgroundColor: 'var(--accent-amber-soft)',
                              borderColor: 'var(--border-hairline)',
                              color: 'var(--accent-amber)',
                            }}
                          >
                            <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
                            <span>{study.caveat}</span>
                          </div>
                        )}
                      </td>

                      <td data-label="Replication" className="min-w-[190px]">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {pdfHref && (
                              <button
                                type="button"
                                onClick={() =>
                                  openPdfDrawer({
                                    title: study.title,
                                    subtitle: `${study.short_label} · ${study.period} · ${study.n_display}`,
                                    pdfUrl: pdfHref,
                                    csvUrl: primaryCsv ? resolvePublicAsset(primaryCsv.path) : undefined,
                                    reproCommand: study.repro_command,
                                    studyId: study.study_id,
                                  })
                                }
                                className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border cursor-pointer"
                                style={{
                                  backgroundColor: 'var(--accent-oxford)',
                                  borderColor: 'var(--accent-oxford)',
                                  color: '#FFFFFF',
                                }}
                              >
                                <FileText className="w-3 h-3" />
                                Read PDF
                              </button>
                            )}

                            {(study.data_downloads ?? []).map((dl) => (
                              <a
                                key={dl.path}
                                href={resolvePublicAsset(dl.path)}
                                download
                                title={dl.label}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border no-underline"
                                style={{
                                  backgroundColor: 'var(--bg-elevated)',
                                  borderColor: 'var(--border-strong)',
                                  color: 'var(--ink-primary)',
                                }}
                              >
                                <Download className="w-3 h-3" />
                                {study.data_downloads && study.data_downloads.length > 1
                                  ? dl.label.split(' ')[0]
                                  : dl.format}
                              </a>
                            ))}
                          </div>

                          {study.repro_command && (
                            <button
                              type="button"
                              onClick={() => handleCopyCommand(study.study_id, study.repro_command!)}
                              title={study.repro_command}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono-code border cursor-pointer max-w-[195px]"
                              style={{
                                backgroundColor: 'var(--bg-surface)',
                                borderColor: 'var(--border-hairline)',
                                color: 'var(--ink-secondary)',
                              }}
                            >
                              {isCopied ? (
                                <Check
                                  className="w-3 h-3 shrink-0"
                                  style={{ color: 'var(--accent-teal)' }}
                                />
                              ) : (
                                <Terminal className="w-3 h-3 shrink-0" />
                              )}
                              <span className="truncate">
                                {isCopied ? 'Copied repro cmd' : 'Copy repro cmd'}
                              </span>
                              {!isCopied && (
                                <Copy className="w-2.5 h-2.5 shrink-0 opacity-60 ml-auto" />
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

interface KpiCardProps {
  label: string;
  value: string;
  detail: string;
  accent: 'oxford' | 'teal' | 'crimson' | 'amber';
  icon: React.ReactNode;
}

const ACCENT_MAP: Record<KpiCardProps['accent'], { fg: string; bg: string }> = {
  oxford: { fg: 'var(--accent-oxford)', bg: 'var(--accent-oxford-soft)' },
  teal: { fg: 'var(--accent-teal)', bg: 'var(--accent-teal-soft)' },
  crimson: { fg: 'var(--accent-crimson)', bg: 'var(--accent-crimson-soft)' },
  amber: { fg: 'var(--accent-amber)', bg: 'var(--accent-amber-soft)' },
};

const KpiCard: React.FC<KpiCardProps> = ({ label, value, detail, accent, icon }) => {
  const colors = ACCENT_MAP[accent];
  return (
    <div className="editorial-card p-4 flex flex-col justify-between gap-2">
      <div className="flex items-center justify-between gap-2">
        <span
          className="text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: 'var(--ink-secondary)' }}
        >
          {label}
        </span>
        <span
          className="w-7 h-7 rounded flex items-center justify-center shrink-0"
          style={{ backgroundColor: colors.bg, color: colors.fg }}
          aria-hidden="true"
        >
          {icon}
        </span>
      </div>
      <div
        className="font-serif-display text-2xl sm:text-[26px] font-semibold leading-none tabular-nums"
        style={{ color: 'var(--ink-primary)' }}
      >
        {value}
      </div>
      <div className="text-xs leading-snug" style={{ color: 'var(--ink-muted)' }}>
        {detail}
      </div>
    </div>
  );
};

export default OverviewView;
