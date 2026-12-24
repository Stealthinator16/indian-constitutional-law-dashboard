import React, { useState } from 'react';
import { Check, Filter, Link2, RotateCcw, X } from 'lucide-react';
import { useFilters } from '../context/FilterContext';
import {
  COURT_LABELS,
  DOMAIN_LABELS,
  ERA_LABELS,
  STUDY_LABELS,
} from '../types/dashboard';

export interface FilterBarProps {
  judgeOptions?: string[];
}

const DEFAULT_JUDGES = [
  'D.Y. CHANDRACHUD',
  'B.R. GAVAI',
  'A.S. OKA',
  'A.M. KHANWILKAR',
  'M.R. SHAH',
  'N.V. RAMANA',
  'U.U. LALIT',
  'SANJIV KHANNA',
  'SURYA KANT',
  'S.A. BOBDE',
  'R.F. NARIMAN',
  'SANJAY KISHAN KAUL',
  'J.B. PARDIWALA',
  'ABHAY S. OKA',
  'B.V. NAGARATHNA',
  'V.R. KRISHNA IYER',
  'P.N. BHAGWATI',
];

export const FilterBar: React.FC<FilterBarProps> = ({ judgeOptions }) => {
  const {
    filters,
    setFilter,
    resetFilters,
    activeFilterCount,
    matchSummary,
  } = useFilters();
  const [copiedLink, setCopiedLink] = useState(false);

  const judges = judgeOptions && judgeOptions.length > 0 ? judgeOptions : DEFAULT_JUDGES;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <section
      aria-label="Global portfolio filters"
      className="sticky top-0 z-30 border-b"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center gap-2">
        <div
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider mr-1"
          style={{ color: 'var(--ink-secondary)' }}
        >
          <Filter className="w-3.5 h-3.5" style={{ color: 'var(--accent-oxford)' }} />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span
              className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[11px] font-semibold tabular-nums"
              style={{
                backgroundColor: 'var(--accent-oxford)',
                color: '#FFFFFF',
              }}
            >
              {activeFilterCount}
            </span>
          )}
        </div>

        {/* Court selector */}
        <label className="inline-flex items-center gap-1 text-xs">
          <span className="sr-only">Filter by court</span>
          <select
            aria-label="Filter by court"
            value={filters.court}
            onChange={(e) => setFilter('court', e.target.value)}
            className="text-xs rounded px-2.5 py-1.5 border max-w-[190px] cursor-pointer"
            style={{
              backgroundColor: filters.court ? 'var(--accent-oxford-soft)' : 'var(--bg-elevated)',
              borderColor: filters.court ? 'var(--accent-oxford)' : 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            <option value="">All Courts (SC + 18 HCs + SA)</option>
            {Object.entries(COURT_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>

        {/* Era selector */}
        <label className="inline-flex items-center gap-1 text-xs">
          <span className="sr-only">Filter by era</span>
          <select
            aria-label="Filter by era"
            value={filters.era}
            onChange={(e) => setFilter('era', e.target.value)}
            className="text-xs rounded px-2.5 py-1.5 border max-w-[190px] cursor-pointer"
            style={{
              backgroundColor: filters.era ? 'var(--accent-oxford-soft)' : 'var(--bg-elevated)',
              borderColor: filters.era ? 'var(--accent-oxford)' : 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            <option value="">All Eras (1950–2026)</option>
            {Object.entries(ERA_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>

        {/* Judge selector */}
        <label className="inline-flex items-center gap-1 text-xs">
          <span className="sr-only">Filter by judge</span>
          <select
            aria-label="Filter by judge"
            value={filters.judge}
            onChange={(e) => setFilter('judge', e.target.value)}
            className="text-xs rounded px-2.5 py-1.5 border max-w-[180px] cursor-pointer"
            style={{
              backgroundColor: filters.judge ? 'var(--accent-oxford-soft)' : 'var(--bg-elevated)',
              borderColor: filters.judge ? 'var(--accent-oxford)' : 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            <option value="">All Judges</option>
            {filters.judge && !judges.includes(filters.judge) && (
              <option value={filters.judge}>{filters.judge}</option>
            )}
            {judges.map((j) => (
              <option key={j} value={j}>
                {j}
              </option>
            ))}
          </select>
        </label>

        {/* Domain selector */}
        <label className="inline-flex items-center gap-1 text-xs">
          <span className="sr-only">Filter by legal domain</span>
          <select
            aria-label="Filter by legal domain"
            value={filters.domain}
            onChange={(e) => setFilter('domain', e.target.value)}
            className="text-xs rounded px-2.5 py-1.5 border max-w-[195px] cursor-pointer"
            style={{
              backgroundColor: filters.domain ? 'var(--accent-oxford-soft)' : 'var(--bg-elevated)',
              borderColor: filters.domain ? 'var(--accent-oxford)' : 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            <option value="">All Legal Domains</option>
            {Object.entries(DOMAIN_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>

        {/* Study selector */}
        <label className="inline-flex items-center gap-1 text-xs">
          <span className="sr-only">Filter by study</span>
          <select
            aria-label="Filter by study"
            value={filters.study}
            onChange={(e) => setFilter('study', e.target.value)}
            className="text-xs rounded px-2.5 py-1.5 border max-w-[205px] cursor-pointer"
            style={{
              backgroundColor: filters.study ? 'var(--accent-oxford-soft)' : 'var(--bg-elevated)',
              borderColor: filters.study ? 'var(--accent-oxford)' : 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            <option value="">All 14 Studies</option>
            {Object.entries(STUDY_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>

        {/* Right-aligned status & actions */}
        <div className="ml-auto flex items-center gap-2">
          {matchSummary && (matchSummary.studies !== undefined || matchSummary.cases !== undefined) && (
            <span
              className="text-xs px-2 py-1 rounded border tabular-nums"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-secondary)',
              }}
            >
              {matchSummary.studies !== undefined && (
                <strong>{matchSummary.studies}</strong>
              )}
              {matchSummary.studies !== undefined && ' studies'}
              {matchSummary.studies !== undefined && matchSummary.cases !== undefined && ' · '}
              {matchSummary.cases !== undefined && (
                <strong>{matchSummary.cases.toLocaleString()}</strong>
              )}
              {matchSummary.cases !== undefined && ' records'}
            </span>
          )}

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-medium border cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-crimson-soft)',
                borderColor: 'var(--accent-crimson)',
                color: 'var(--accent-crimson)',
              }}
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyLink}
            title="Copy shareable URL with current view and filters"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-medium border cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-secondary)',
            }}
          >
            {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copiedLink ? 'Link Copied' : 'Share View'}</span>
          </button>
        </div>
      </div>

      {/* Active filter pills row when filters are set */}
      {activeFilterCount > 0 && (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pb-2 flex flex-wrap items-center gap-1.5">
          {filters.court && (
            <FilterChip
              label={`Court: ${COURT_LABELS[filters.court] || filters.court}`}
              onRemove={() => setFilter('court', '')}
            />
          )}
          {filters.era && (
            <FilterChip
              label={`Era: ${ERA_LABELS[filters.era] || filters.era}`}
              onRemove={() => setFilter('era', '')}
            />
          )}
          {filters.judge && (
            <FilterChip
              label={`Judge: ${filters.judge}`}
              onRemove={() => setFilter('judge', '')}
            />
          )}
          {filters.domain && (
            <FilterChip
              label={`Domain: ${DOMAIN_LABELS[filters.domain] || filters.domain}`}
              onRemove={() => setFilter('domain', '')}
            />
          )}
          {filters.study && (
            <FilterChip
              label={`Study: ${STUDY_LABELS[filters.study] || filters.study}`}
              onRemove={() => setFilter('study', '')}
            />
          )}
        </div>
      )}
    </section>
  );
};

const FilterChip: React.FC<{ label: string; onRemove: () => void }> = ({ label, onRemove }) => (
  <span
    className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-0.5 rounded-full text-[11px] font-medium border"
    style={{
      backgroundColor: 'var(--accent-oxford-soft)',
      borderColor: 'var(--accent-oxford)',
      color: 'var(--accent-oxford)',
    }}
  >
    <span>{label}</span>
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove ${label}`}
      className="inline-flex items-center justify-center w-4 h-4 rounded-full cursor-pointer border-0 bg-transparent p-0"
      style={{ color: 'var(--accent-oxford)' }}
    >
      <X className="w-3 h-3" />
    </button>
  </span>
);

export default FilterBar;
