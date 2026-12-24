import React from 'react';
import { CrossCheckVerdictsData, formatNum } from './types';

interface Props {
  data: CrossCheckVerdictsData;
}

function ratingBadgeClass(rating: string): string {
  const upper = rating.toUpperCase();
  if (upper.includes('ROCK-SOLID')) {
    return 'bg-[var(--accent-teal-soft)] text-[var(--accent-teal)] border-[var(--accent-teal)]';
  }
  if (upper.includes('SOLID')) {
    return 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] border-[var(--accent-amber)]';
  }
  return 'bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)] border-[var(--accent-crimson)]';
}

export const VerdictsPanel: React.FC<Props> = ({ data }) => {
  const p0 = data.p0_hygiene_summary;

  return (
    <div className="space-y-5">
      {/* P0 Hygiene Ledger */}
      <div className="editorial-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif-display text-lg font-semibold">
              P0 Corpus Hygiene Ledger
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              Audit date: {data.audit_date} · Source: <span className="font-mono-code">{data.source_document}</span>
            </p>
          </div>
          <span className="px-2.5 py-1 rounded text-xs font-semibold bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]">
            Parquet ↔ DuckDB 1:1 Synced
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="editorial-surface p-3">
            <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
              Pre-P0 Docs
            </div>
            <div className="text-xl font-serif-display font-semibold tabular-nums mt-0.5">
              {formatNum(p0.pre_p0_docs)}
            </div>
          </div>
          <div className="editorial-surface p-3">
            <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
              Rows Purged
            </div>
            <div className="text-xl font-serif-display font-semibold text-[var(--accent-crimson)] tabular-nums mt-0.5">
              −{formatNum(p0.rows_purged)}
            </div>
          </div>
          <div className="editorial-surface p-3">
            <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
              Post-P0 Clean
            </div>
            <div className="text-xl font-serif-display font-semibold text-[var(--accent-teal)] tabular-nums mt-0.5">
              {formatNum(p0.post_p0_docs)}
            </div>
          </div>
          <div className="editorial-surface p-3">
            <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
              Volume Bundles
            </div>
            <div className="text-xl font-serif-display font-semibold tabular-nums mt-0.5">
              {formatNum(p0.volume_bundles_flagged)}
            </div>
          </div>
          <div className="editorial-surface p-3">
            <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
              Unreliable Dates
            </div>
            <div className="text-xl font-serif-display font-semibold tabular-nums mt-0.5">
              {formatNum(p0.unreliable_pub_dates_flagged)}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1 text-xs">
          {Object.entries(p0.purged_breakdown).map(([reason, count]) => (
            <span
              key={reason}
              className="px-2.5 py-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] tabular-nums"
            >
              <span className="font-mono-code text-[11px]">{reason}</span>: <b>−{count}</b>
            </span>
          ))}
          <span className="px-2.5 py-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] tabular-nums">
            <span className="font-mono-code text-[11px]">caesar_cmap_needs_ocr</span>: <b>{p0.caesar_cmap_flagged_needs_ocr}</b>
          </span>
        </div>
      </div>

      {/* Adversarial Cross-Check Verdict Cards */}
      <div className="space-y-3">
        <h3 className="font-serif-display text-lg font-semibold">
          Adversarial Cross-Check Scorecard (7 Empirical Pillars)
        </h3>
        {data.pillars.map((pillar) => (
          <article key={pillar.pillar_id} className="editorial-card p-4 space-y-2.5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] font-semibold">
                  Pillar #{pillar.number} · {pillar.action}
                </div>
                <h4 className="font-serif-display text-base font-semibold mt-0.5">
                  {pillar.title}
                </h4>
              </div>
              <span
                className={`px-2.5 py-1 rounded text-xs font-semibold border ${ratingBadgeClass(pillar.rating)}`}
              >
                {pillar.rating}
              </span>
            </div>

            <div className="text-xs font-medium text-[var(--ink-secondary)]">
              Status: {pillar.status}
            </div>

            <p className="text-sm text-[var(--ink-primary)] leading-relaxed">
              {pillar.headline_post_p0}
            </p>

            <div className="text-xs text-[var(--ink-secondary)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded px-3 py-2">
              <strong className="text-[var(--ink-primary)]">Statistical &amp; Audit Proof:</strong>{' '}
              {pillar.statistical_proof}
            </div>

            {pillar.sub_ratings && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {Object.entries(pillar.sub_ratings).map(([sub, r]) => (
                  <span
                    key={sub}
                    className={`px-2 py-0.5 rounded text-[11px] border ${ratingBadgeClass(r)}`}
                  >
                    <span className="font-mono-code">{sub}</span>: {r}
                  </span>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Independent Auditors */}
      <div className="editorial-surface p-4 space-y-2">
        <h4 className="text-xs uppercase tracking-wider font-semibold text-[var(--ink-muted)]">
          Independent Adversarial Auditors
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
          {data.auditors.map((a) => (
            <div key={a.agent} className="editorial-card p-2.5">
              <div className="font-mono-code font-semibold text-[var(--accent-oxford)]">
                {a.agent}
              </div>
              <div className="text-[var(--ink-secondary)] mt-0.5">{a.scope}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
