import React, { useMemo, useState } from 'react';

export interface StudyRecordRow {
  id: string;
  title: string;
  meta: string;
  outcomeLabel?: string;
  excerpt?: string;
  url?: string;
}

interface StudyRecordsProps {
  records: StudyRecordRow[];
  totalLabel: string;
}

export default function StudyRecords({ records, totalLabel }: StudyRecordsProps) {
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(5);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (row) =>
        row.title.toLowerCase().includes(q) ||
        row.meta.toLowerCase().includes(q) ||
        (row.outcomeLabel && row.outcomeLabel.toLowerCase().includes(q)) ||
        (row.excerpt && row.excerpt.toLowerCase().includes(q))
    );
  }, [records, query]);

  const displayed = filtered.slice(0, visibleCount);
  const remaining = filtered.length - displayed.length;

  return (
    <section aria-label="Underlying dataset records">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-editorial text-[24px] font-medium leading-[1.25] text-ink">
          Browse the underlying records
        </h2>
        <span className="font-sans text-[13px] text-muted tabular-nums">
          {query.trim()
            ? `${filtered.length} matching of ${records.length}`
            : totalLabel}
        </span>
      </div>

      <div className="mb-4">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisibleCount(5);
          }}
          placeholder="Filter by case name, court, year, or keyword..."
          aria-label="Filter underlying records"
          className="w-full border border-rule bg-transparent px-3 py-1.5 font-sans text-[13.5px] text-ink placeholder:text-muted focus:border-ink focus:outline-none"
        />
      </div>

      {displayed.length === 0 ? (
        <p className="border-t border-b border-rule py-6 font-sans text-[13.5px] text-muted">
          No records match that filter.
        </p>
      ) : (
        <div className="divide-y divide-rule border-t border-b border-rule">
          {displayed.map((row) => (
            <div key={row.id} className="py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <div className="font-editorial text-[17.5px] font-medium leading-[1.35] text-ink">
                  {row.url ? (
                    <a
                      href={row.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-vermilion hover:underline"
                    >
                      {row.title} ↗
                    </a>
                  ) : (
                    row.title
                  )}
                </div>
                {row.outcomeLabel && (
                  <span className="font-sans text-[12.5px] font-medium text-muted tabular-nums">
                    {row.outcomeLabel}
                  </span>
                )}
              </div>
              <div className="mt-1 font-sans text-[13px] text-muted tabular-nums">
                {row.meta}
              </div>
              {row.excerpt && (
                <p className="mt-2 font-editorial text-[15.5px] leading-[1.58] text-body">
                  {row.excerpt}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {remaining > 0 && (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 10)}
            className="cursor-pointer font-sans text-[13.5px] font-medium text-vermilion transition-colors hover:text-ink hover:underline"
          >
            Show more records ↓ ({remaining} more)
          </button>
        </div>
      )}
    </section>
  );
}
