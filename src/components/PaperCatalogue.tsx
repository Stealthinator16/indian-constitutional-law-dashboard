import React, { useMemo, useState } from 'react';
import type { StoryChapter } from '../data/stories';

interface PaperCatalogueProps {
  stories: StoryChapter[];
  baseUrl: string;
}

const TOPIC_GROUPS: Array<{ title: string; issues: string[] }> = [
  {
    title: 'I. Personal Liberty, Bail & Executive Power',
    issues: ['03', '07', '08', '10'],
  },
  {
    title: 'II. How the Supreme Court Runs',
    issues: ['04', '06', '09', '12'],
  },
  {
    title: 'III. Fundamental Rights, Welfare & Religion',
    issues: ['01', '02', '05', '11', '13'],
  },
  {
    title: 'IV. Indian Legal Scholarship',
    issues: ['14'],
  },
];

function joinUrl(baseUrl: string, path: string): string {
  const b = baseUrl.replace(/\/+$/, '');
  const p = path.replace(/^\/+/, '');
  return `${b}/${p}`;
}

function PaperRow({ story, baseUrl }: { story: StoryChapter; baseUrl: string }) {
  const studyUrl = joinUrl(baseUrl, `studies/${story.slug}/`);
  const pdfUrl = joinUrl(baseUrl, story.pdfPath);

  return (
    <article className="border-b border-rule py-7">
      <p className="font-sans text-[13px] tabular-nums text-muted">
        <strong className="font-semibold text-vermilion">Paper {story.issueNumber}</strong>
        {'  ·  '}
        {story.era}
        {'  ·  '}
        {story.sampleLabel}
      </p>

      <h3 className="mt-1.5 font-editorial text-[23px] font-medium leading-[1.2] tracking-[-0.01em] text-ink sm:text-[24px]">
        <a href={studyUrl} className="transition-colors hover:text-vermilion">
          {story.title}
        </a>
      </h3>

      <p className="mt-2 max-w-[64ch] font-editorial text-[17.5px] leading-[1.55] text-body">
        {story.oneLineHook}
      </p>

      <div className="mt-3.5 flex flex-wrap items-center gap-6 font-sans text-[13.5px]">
        <a
          href={studyUrl}
          className="font-medium text-ink transition-colors hover:text-vermilion"
        >
          Read summary &amp; chart →
        </a>
        <a
          href={pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted transition-colors hover:text-vermilion"
        >
          Full paper (PDF) ↗
        </a>
      </div>
    </article>
  );
}

export default function PaperCatalogue({ stories, baseUrl }: PaperCatalogueProps) {
  const [view, setView] = useState<'topic' | 'order'>('topic');

  const storyByIssue = useMemo(() => {
    const map = new Map<string, StoryChapter>();
    for (const s of stories) {
      map.set(s.issueNumber, s);
    }
    return map;
  }, [stories]);

  return (
    <section id="papers" aria-label="14 Empirical Research Papers">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pt-6 pb-3">
        <div className="flex flex-wrap items-center gap-6 font-sans text-[13.5px]">
          <button
            type="button"
            onClick={() => setView('topic')}
            className={`cursor-pointer pb-1 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-vermilion ${
              view === 'topic'
                ? 'border-b-2 border-vermilion font-medium text-ink'
                : 'border-b-2 border-transparent text-muted hover:text-ink'
            }`}
          >
            By Topic
          </button>
          <button
            type="button"
            onClick={() => setView('order')}
            className={`cursor-pointer pb-1 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-vermilion ${
              view === 'order'
                ? 'border-b-2 border-vermilion font-medium text-ink'
                : 'border-b-2 border-transparent text-muted hover:text-ink'
            }`}
          >
            All 14 in Order (01–14)
          </button>
        </div>

        <p className="font-sans text-[13px] tabular-nums text-muted">
          14 standalone papers
        </p>
      </div>

      {view === 'topic' ? (
        <div>
          {TOPIC_GROUPS.map((group) => {
            const groupStories = group.issues
              .map((num) => storyByIssue.get(num))
              .filter((s): s is StoryChapter => Boolean(s));

            return (
              <div key={group.title} className="mt-12 first:mt-8">
                <div className="flex items-baseline justify-between gap-4 border-b-[1.5px] border-ink pb-2">
                  <h2 className="font-editorial text-[22px] font-medium tracking-[-0.01em] text-ink">
                    {group.title}
                  </h2>
                  <span className="shrink-0 font-sans text-[13.5px] tabular-nums text-muted">
                    ({groupStories.length} {groupStories.length === 1 ? 'paper' : 'papers'})
                  </span>
                </div>

                <div>
                  {groupStories.map((story) => (
                    <PaperRow key={story.slug} story={story} baseUrl={baseUrl} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-2">
          {stories.map((story) => (
            <PaperRow key={story.slug} story={story} baseUrl={baseUrl} />
          ))}
        </div>
      )}
    </section>
  );
}
