import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  Filter,
  Search,
  X,
} from 'lucide-react';
import { useFilters } from '../context/FilterContext';
import { COURT_LABELS, DOMAIN_LABELS, ERA_LABELS, STUDY_LABELS } from '../types/dashboard';
import { assetUrl } from '../utils/assetUrl';

/* ==========================================================================
   Types for /data/cases_browser.json
   ========================================================================== */

interface CaseRecord {
  id: string;
  study_id: string;
  title: string;
  year: number | null;
  era: string;
  court_id: string;
  court_name: string;
  court_level: string;
  author: string;
  domain_id: string;
  domain_raw: string;
  outcome: string;
  doctrinal_tag: string;
  quote: string;
  url: string;
  citation: string;
  extra?: Record<string, unknown>;
}

interface CasesBrowserPayload {
  total: number;
  cases: CaseRecord[];
}

type QuickPillId = 'sealed_cover' | 'strict_watali' | 'violation_found' | 'threshold_exit';
type SortField = 'year' | 'title' | 'court_name' | 'study_id' | 'outcome';

const PAGE_SIZE = 50;

function isThresholdExit(c: CaseRecord): boolean {
  const ex = c.extra || {};
  if (c.study_id === 'p01_ser') return ex.right_framing === 'reframed_as_no_right';
  if (c.study_id === 'p02_erp') return ex.essential_holding === 'not_essential';
  if (c.study_id === 'p03_uapa') return ex.watali_applied === 'strict_no_scrutiny';
  if (c.study_id === 'p04_core_periphery') return ex.scrutiny_level === 'deferential';
  if (c.study_id === 'p07_exec_court') return ex.deferential_reasoning === true;
  return false;
}

function matchesQuickPill(c: CaseRecord, pill: QuickPillId): boolean {
  const ex = c.extra || {};
  switch (pill) {
    case 'sealed_cover':
      return ex.sealed_cover_or_secrecy === true;
    case 'strict_watali':
      return ex.watali_applied === 'strict_no_scrutiny';
    case 'violation_found':
      return String(ex.violation_found || '').toLowerCase() === 'yes';
    case 'threshold_exit':
      return isThresholdExit(c);
  }
}

function getSourceLinkLabel(url: string): string {
  if (!url) return '';
  if (url.includes('indiankanoon.org')) return 'Indian Kanoon';
  if (url.includes('saflii.org') || url.includes('concourt')) return 'SA ConCourt';
  if (url.endsWith('.pdf') || url.includes('amazonaws.com') || url.includes('sci.gov')) return 'eSCR / PDF';
  return 'Source';
}

function escapeCsvCell(val: unknown): string {
  const str = val == null ? '' : String(val);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatOutcomeBadgeStyle(outcome: string): { bg: string; color: string } {
  const o = outcome.toLowerCase();
  if (
    o.includes('pro_liberty') ||
    o.includes('pro_citizen') ||
    o.includes('petitioner_win') ||
    o.includes('pro_petitioner') ||
    o === 'granted' ||
    o === 'protected'
  ) {
    return { bg: 'var(--accent-teal-soft)', color: 'var(--accent-teal)' };
  }
  if (
    o.includes('pro_state') ||
    o === 'denied' ||
    o === 'not_protected' ||
    o.includes('dismissed')
  ) {
    return { bg: 'var(--accent-crimson-soft)', color: 'var(--accent-crimson)' };
  }
  return { bg: 'var(--bg-surface)', color: 'var(--ink-secondary)' };
}

export const CasesView: React.FC = () => {
  const { filters, setFilter, resetFilters, setMatchSummary } = useFilters();
  const [cases, setCases] = useState<CaseRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activePills, setActivePills] = useState<QuickPillId[]>([]);
  const [sortField, setSortField] = useState<SortField>('year');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [selectedCase, setSelectedCase] = useState<CaseRecord | null>(null);

  const dialogRef = useRef<HTMLDialogElement | null>(null);

  // Load unified case index
  useEffect(() => {
    let active = true;
    fetch(assetUrl('data/cases_browser.json'))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json: CasesBrowserPayload) => {
        if (active) setCases(json.cases || []);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load cases');
      });
    return () => {
      active = false;
    };
  }, []);

  // Debounce search input (180ms)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim().toLowerCase());
      setPage(1);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Reset pagination when filters or pills change
  useEffect(() => {
    setPage(1);
  }, [filters.court, filters.era, filters.judge, filters.domain, filters.study, activePills]);

  // Control native <dialog> drawer
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedCase) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedCase]);

  const togglePill = (id: QuickPillId) => {
    setActivePills((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'year' ? 'desc' : 'asc');
    }
  };

  // Base global + search filter (used for pill counts)
  const baseFiltered = useMemo(() => {
    if (!cases) return [];
    const judgeQuery = filters.judge.trim().toLowerCase();
    return cases.filter((c) => {
      if (filters.court && c.court_id !== filters.court) return false;
      if (filters.era && c.era !== filters.era) return false;
      if (filters.domain && c.domain_id !== filters.domain) return false;
      if (filters.study && c.study_id !== filters.study) return false;
      if (judgeQuery && !c.author.toLowerCase().includes(judgeQuery)) return false;

      if (debouncedQuery) {
        const haystack = `${c.title} ${c.quote} ${c.author} ${c.court_name} ${c.doctrinal_tag} ${c.citation} ${c.domain_raw}`.toLowerCase();
        if (!haystack.includes(debouncedQuery)) return false;
      }
      return true;
    });
  }, [cases, filters.court, filters.era, filters.judge, filters.domain, filters.study, debouncedQuery]);

  const pillCounts = useMemo<Record<QuickPillId, number>>(() => {
    const counts: Record<QuickPillId, number> = {
      sealed_cover: 0,
      strict_watali: 0,
      violation_found: 0,
      threshold_exit: 0,
    };
    for (const c of baseFiltered) {
      if (matchesQuickPill(c, 'sealed_cover')) counts.sealed_cover++;
      if (matchesQuickPill(c, 'strict_watali')) counts.strict_watali++;
      if (matchesQuickPill(c, 'violation_found')) counts.violation_found++;
      if (matchesQuickPill(c, 'threshold_exit')) counts.threshold_exit++;
    }
    return counts;
  }, [baseFiltered]);

  // Apply quick pills + sorting
  const filteredAndSorted = useMemo(() => {
    const afterPills =
      activePills.length === 0
        ? baseFiltered
        : baseFiltered.filter((c) => activePills.every((pill) => matchesQuickPill(c, pill)));

    const copy = [...afterPills];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'year') {
        cmp = (a.year ?? 0) - (b.year ?? 0);
      } else {
        cmp = String(a[sortField] || '').localeCompare(String(b[sortField] || ''));
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [baseFiltered, activePills, sortField, sortDir]);

  // Update global match badge
  useEffect(() => {
    if (!cases) return;
    const studySet = new Set(filteredAndSorted.map((c) => c.study_id));
    setMatchSummary({ cases: filteredAndSorted.length, studies: studySet.size });
  }, [cases, filteredAndSorted, setMatchSummary]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredAndSorted.slice(start, start + PAGE_SIZE);
  }, [filteredAndSorted, safePage]);

  const handleExportCsv = () => {
    const headers = [
      'id',
      'study_id',
      'year',
      'era',
      'title',
      'citation',
      'court_id',
      'court_name',
      'court_level',
      'author',
      'domain_id',
      'domain_raw',
      'outcome',
      'doctrinal_tag',
      'quote',
      'url',
    ];
    const lines = [
      headers.join(','),
      ...filteredAndSorted.map((c) =>
        [
          c.id,
          c.study_id,
          c.year ?? '',
          c.era,
          c.title,
          c.citation,
          c.court_id,
          c.court_name,
          c.court_level,
          c.author,
          c.domain_id,
          c.domain_raw,
          c.outcome,
          c.doctrinal_tag,
          c.quote,
          c.url,
        ]
          .map(escapeCsvCell)
          .join(','),
      ),
    ];
    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `constitutional_cases_filtered_${filteredAndSorted.length}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (error) {
    return (
      <div className="editorial-card p-6 text-sm" style={{ color: 'var(--accent-crimson)' }}>
        Failed to load `data/cases_browser.json`: {error}
      </div>
    );
  }

  if (!cases) {
    return (
      <div className="editorial-card p-8 text-sm" style={{ color: 'var(--ink-secondary)' }}>
        Loading unified case-level evidence index (2,363 coded rulings and claims)…
      </div>
    );
  }

  const quickPills: Array<{ id: QuickPillId; label: string }> = [
    { id: 'sealed_cover', label: 'Sealed Cover' },
    { id: 'strict_watali', label: 'Strict Watali' },
    { id: 'violation_found', label: 'Violation Found' },
    { id: 'threshold_exit', label: 'Threshold Exit' },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--border-hairline)' }}>
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-oxford)' }}>
            Section 2.6 · Unified Primary Evidence Index (Papers 1–10)
          </p>
          <h1 className="font-serif-display mt-1 text-2xl font-semibold sm:text-3xl">
            Case-Level Evidence Browser
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            Search across {cases.length.toLocaleString()} coded constitutional rulings, claims, and audited PDFs with verbatim judicial quotes, official identifiers, and instant filtered CSV export.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filteredAndSorted.length === 0}
          className="inline-flex items-center gap-1.5 rounded px-3.5 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
          style={{ backgroundColor: 'var(--accent-oxford)' }}
        >
          <Download className="h-3.5 w-3.5" />
          Export Filtered CSV ({filteredAndSorted.length.toLocaleString()})
        </button>
      </header>

      {/* Search & Quick Filter Bar */}
      <section className="editorial-card p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[260px] flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--ink-muted)' }}
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search case title, verbatim quote, judge, court, citation, or doctrinal tag…"
              aria-label="Full-text case search"
              className="w-full rounded border py-2 pl-9 pr-8 text-sm"
              style={{
                borderColor: 'var(--border-strong)',
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--ink-primary)',
              }}
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5"
                style={{ color: 'var(--ink-muted)' }}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="text-xs tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
            Showing <strong>{filteredAndSorted.length.toLocaleString()}</strong> of{' '}
            {cases.length.toLocaleString()} records
          </div>
        </div>

        {/* Study-Specific Quick Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
            <Filter className="h-3.5 w-3.5" />
            Quick Doctrinal Filters:
          </span>
          {quickPills.map((pill) => {
            const active = activePills.includes(pill.id);
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => togglePill(pill.id)}
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors"
                style={{
                  borderColor: active ? 'var(--accent-crimson)' : 'var(--border-hairline)',
                  backgroundColor: active ? 'var(--accent-crimson-soft)' : 'var(--bg-surface)',
                  color: active ? 'var(--accent-crimson)' : 'var(--ink-secondary)',
                }}
              >
                {pill.label}
                <span className="rounded-full px-1.5 py-0.2 text-[11px] tabular-nums opacity-85">
                  {pillCounts[pill.id]}
                </span>
              </button>
            );
          })}
          {(activePills.length > 0 || debouncedQuery) && (
            <button
              type="button"
              onClick={() => {
                setActivePills([]);
                setSearchInput('');
              }}
              className="text-xs underline"
              style={{ color: 'var(--accent-oxford)' }}
            >
              Clear local filters
            </button>
          )}
        </div>
      </section>

      {/* Accessible Paginated Table */}
      <section className="space-y-3">
        <div className="table-wrapper" tabIndex={0} aria-label="Filtered constitutional cases table">
          <table className="editorial-table responsive-stack">
            <thead>
              <tr>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('title')}
                    className="inline-flex items-center gap-1 uppercase"
                  >
                    Case Title &amp; Citation
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('year')}
                    className="inline-flex items-center gap-1 uppercase"
                  >
                    Year
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('court_name')}
                    className="inline-flex items-center gap-1 uppercase"
                  >
                    Court
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </button>
                </th>
                <th scope="col">Author</th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('study_id')}
                    className="inline-flex items-center gap-1 uppercase"
                  >
                    Study
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </button>
                </th>
                <th scope="col">
                  <button
                    type="button"
                    onClick={() => handleSort('outcome')}
                    className="inline-flex items-center gap-1 uppercase"
                  >
                    Outcome &amp; Tag
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </button>
                </th>
                <th scope="col">Verbatim Quote</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-sm" style={{ color: 'var(--ink-secondary)' }}>
                    No cases match the current search and filter criteria.{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setSearchInput('');
                        setActivePills([]);
                        resetFilters();
                      }}
                      className="font-medium underline"
                      style={{ color: 'var(--accent-oxford)' }}
                    >
                      Reset all filters
                    </button>
                  </td>
                </tr>
              ) : (
                pageRows.map((c) => {
                  const badge = formatOutcomeBadgeStyle(c.outcome);
                  const linkLabel = getSourceLinkLabel(c.url);
                  return (
                    <tr key={c.id} className="cursor-pointer" onClick={() => setSelectedCase(c)}>
                      <th scope="row" className="max-w-[260px]">
                        <div className="line-clamp-2 text-xs font-semibold leading-snug">{c.title}</div>
                        {c.citation && (
                          <div className="font-mono-code mt-0.5 text-[11px] font-normal" style={{ color: 'var(--ink-muted)' }}>
                            {c.citation}
                          </div>
                        )}
                      </th>
                      <td data-label="Year" className="whitespace-nowrap text-xs tabular-nums">
                        {c.year ?? '—'}
                      </td>
                      <td data-label="Court" className="max-w-[150px] text-xs">
                        <div>{COURT_LABELS[c.court_id] || c.court_name}</div>
                        <span className="text-[10px] uppercase" style={{ color: 'var(--ink-muted)' }}>
                          {c.court_level}
                        </span>
                      </td>
                      <td data-label="Author" className="max-w-[130px] text-xs" style={{ color: 'var(--ink-secondary)' }}>
                        {c.author || '—'}
                      </td>
                      <td data-label="Study" className="whitespace-nowrap text-xs">
                        <span
                          className="rounded px-1.5 py-0.5 font-mono-code text-[11px]"
                          style={{ backgroundColor: 'var(--accent-oxford-soft)', color: 'var(--accent-oxford)' }}
                        >
                          {c.study_id.replace(/^p(\d+)_.*/, 'P$1')}
                        </span>
                      </td>
                      <td data-label="Outcome" className="max-w-[190px] text-xs">
                        <span
                          className="inline-block rounded px-1.5 py-0.5 text-[11px] font-medium"
                          style={{ backgroundColor: badge.bg, color: badge.color }}
                        >
                          {c.outcome.replace(/_/g, ' ')}
                        </span>
                        {c.doctrinal_tag && (
                          <div className="mt-1 line-clamp-1 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                            {c.doctrinal_tag}
                          </div>
                        )}
                      </td>
                      <td data-label="Quote" className="max-w-[280px] text-xs">
                        {c.quote ? (
                          <p className="line-clamp-2 italic leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                            &ldquo;{c.quote}&rdquo;
                          </p>
                        ) : (
                          <span style={{ color: 'var(--ink-muted)' }}>—</span>
                        )}
                      </td>
                      <td data-label="Actions" className="whitespace-nowrap text-xs" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedCase(c)}
                            className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium"
                            style={{
                              borderColor: 'var(--border-strong)',
                              backgroundColor: 'var(--bg-surface)',
                              color: 'var(--ink-primary)',
                            }}
                          >
                            <Eye className="h-3 w-3" />
                            Inspect
                          </button>
                          {c.url && (
                            <a
                              href={c.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={`Open ${linkLabel}`}
                              className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium"
                              style={{
                                borderColor: 'var(--border-hairline)',
                                color: 'var(--accent-oxford)',
                              }}
                            >
                              {linkLabel}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
            Page <strong>{safePage}</strong> of <strong>{totalPages}</strong> (
            {filteredAndSorted.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filteredAndSorted.length)} of{' '}
            {filteredAndSorted.length.toLocaleString()})
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded border px-2.5 py-1.5 font-medium disabled:opacity-40"
              style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-elevated)' }}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded border px-2.5 py-1.5 font-medium disabled:opacity-40"
              style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-elevated)' }}
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Native <dialog> Row Detail Drawer */}
      <dialog
        ref={dialogRef}
        className="editorial-dialog drawer-right"
        aria-labelledby="case-drawer-title"
        onClose={() => setSelectedCase(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setSelectedCase(null);
        }}
      >
        {selectedCase && (
          <div className="flex h-full flex-col overflow-hidden">
            {/* Drawer Header */}
            <div
              className="flex items-start justify-between gap-3 border-b px-5 py-4"
              style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className="rounded px-2 py-0.5 font-mono-code font-medium"
                    style={{ backgroundColor: 'var(--accent-oxford-soft)', color: 'var(--accent-oxford)' }}
                  >
                    {STUDY_LABELS[selectedCase.study_id] || selectedCase.study_id}
                  </span>
                  {selectedCase.citation && (
                    <span className="font-mono-code" style={{ color: 'var(--ink-muted)' }}>
                      {selectedCase.citation}
                    </span>
                  )}
                </div>
                <h2 id="case-drawer-title" className="font-serif-display mt-1.5 text-lg font-semibold leading-snug">
                  {selectedCase.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCase(null)}
                aria-label="Close case details"
                className="rounded border p-1.5"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--ink-secondary)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 text-sm">
              {/* Primary Metadata Grid */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="editorial-surface p-2.5">
                  <div className="text-[11px] uppercase" style={{ color: 'var(--ink-muted)' }}>Court</div>
                  <div className="mt-0.5 text-xs font-medium">
                    {COURT_LABELS[selectedCase.court_id] || selectedCase.court_name} ({selectedCase.court_level})
                  </div>
                </div>
                <div className="editorial-surface p-2.5">
                  <div className="text-[11px] uppercase" style={{ color: 'var(--ink-muted)' }}>Year &amp; Era</div>
                  <div className="mt-0.5 text-xs font-medium tabular-nums">
                    {selectedCase.year ?? '—'} · {ERA_LABELS[selectedCase.era] || selectedCase.era}
                  </div>
                </div>
                <div className="editorial-surface p-2.5">
                  <div className="text-[11px] uppercase" style={{ color: 'var(--ink-muted)' }}>Author / Bench</div>
                  <div className="mt-0.5 text-xs font-medium">{selectedCase.author || 'Not recorded'}</div>
                </div>
                <div className="editorial-surface p-2.5">
                  <div className="text-[11px] uppercase" style={{ color: 'var(--ink-muted)' }}>Outcome</div>
                  <div className="mt-0.5 text-xs font-semibold">{selectedCase.outcome.replace(/_/g, ' ')}</div>
                </div>
                <div className="editorial-surface p-2.5">
                  <div className="text-[11px] uppercase" style={{ color: 'var(--ink-muted)' }}>Domain</div>
                  <div className="mt-0.5 text-xs font-medium">
                    {DOMAIN_LABELS[selectedCase.domain_id] || selectedCase.domain_id}
                    {selectedCase.domain_raw ? ` (${selectedCase.domain_raw})` : ''}
                  </div>
                </div>
                <div className="editorial-surface p-2.5">
                  <div className="text-[11px] uppercase" style={{ color: 'var(--ink-muted)' }}>Doctrinal Tag</div>
                  <div className="mt-0.5 text-xs font-medium">{selectedCase.doctrinal_tag || '—'}</div>
                </div>
              </div>

              {/* Verbatim Quote */}
              {selectedCase.quote && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                    Verbatim Judicial Quote / Evidence Note
                  </h3>
                  <blockquote
                    className="mt-1.5 rounded border-l-4 p-3.5 text-sm italic leading-relaxed"
                    style={{
                      borderColor: 'var(--accent-oxford)',
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--ink-primary)',
                    }}
                  >
                    &ldquo;{selectedCase.quote}&rdquo;
                  </blockquote>
                </div>
              )}

              {/* Full Coded Metadata (`extra`) */}
              {selectedCase.extra && Object.keys(selectedCase.extra).length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                    Full Coded Variables &amp; Audit Metadata
                  </h3>
                  <dl className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {Object.entries(selectedCase.extra).map(([k, v]) => (
                      <div
                        key={k}
                        className="flex items-baseline justify-between gap-2 rounded border px-3 py-2 text-xs"
                        style={{ borderColor: 'var(--border-hairline)' }}
                      >
                        <dt className="font-mono-code" style={{ color: 'var(--ink-muted)' }}>
                          {k}
                        </dt>
                        <dd className="text-right font-medium tabular-nums">
                          {v == null || v === '' ? '—' : typeof v === 'boolean' ? (v ? 'true' : 'false') : String(v)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>

            {/* Drawer Footer Actions */}
            <div
              className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3 text-xs"
              style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
            >
              <div className="flex flex-wrap gap-2">
                {selectedCase.court_id && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilter('court', selectedCase.court_id);
                      setSelectedCase(null);
                    }}
                    className="rounded border px-2.5 py-1 font-medium"
                    style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-elevated)' }}
                  >
                    Filter by Court
                  </button>
                )}
                {selectedCase.author && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilter('judge', selectedCase.author);
                      setSelectedCase(null);
                    }}
                    className="rounded border px-2.5 py-1 font-medium"
                    style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-elevated)' }}
                  >
                    Filter by Judge
                  </button>
                )}
              </div>

              {selectedCase.url && (
                <a
                  href={selectedCase.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-medium text-white"
                  style={{ backgroundColor: 'var(--accent-oxford)' }}
                >
                  Open {getSourceLinkLabel(selectedCase.url)}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
};

export default CasesView;
