import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { StoryChapter, StoryTheme } from '../data/stories';
import { STORY_THEMES } from '../data/stories';

interface StoryShelfProps {
  stories: StoryChapter[];
  baseUrl: string;
}

function joinUrl(baseUrl: string, path: string) {
  const b = baseUrl.replace(/\/+$/, '');
  const p = path.replace(/^\/+/, '');
  return `${b}/${p}`;
}

function InlineTufteSpark({ story }: { story: StoryChapter }) {
  if (story.visualType === 'timeline-line' && story.visualData.timeline) {
    const pts = story.visualData.timeline;
    const maxVal = Math.max(...pts.map((p) => p.value), 1);
    const d = pts
      .map((p, i) => {
        const x = 4 + (i / (pts.length - 1)) * 112;
        const y = 26 - (p.value / maxVal) * 20;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
    return (
      <svg viewBox="0 0 120 30" className="h-7 w-28" aria-hidden="true">
        <line x1="4" y1="26" x2="116" y2="26" stroke="#D5CEC0" strokeWidth="1" />
        <path d={d} fill="none" stroke="#B52E24" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  }

  if (story.visualType === 'split-proportion' && story.visualData.splits) {
    return (
      <div className="flex h-2.5 w-28 bg-wash">
        {story.visualData.splits.map((s, idx) => (
          <div
            key={s.label}
            style={{
              width: `${s.percent}%`,
              backgroundColor: idx === 0 ? '#B52E24' : idx === 1 ? '#274856' : '#9E9689',
            }}
            className="h-full"
          />
        ))}
      </div>
    );
  }

  const bars =
    story.visualData.bars?.slice(0, 4) ||
    story.visualData.metricViews?.[0]?.items.slice(0, 4) ||
    [];
  const maxVal = Math.max(...bars.map((b) => b.value), 1);

  return (
    <div className="flex h-7 w-28 items-end gap-1 border-b border-rule pb-0.5">
      {bars.map((b, i) => (
        <div
          key={`${b.label}-${i}`}
          className="flex-1"
          style={{
            height: `${Math.max(14, (b.value / maxVal) * 100)}%`,
            backgroundColor: i === 0 ? '#B52E24' : i === 1 ? '#274856' : '#9E9689',
          }}
        />
      ))}
    </div>
  );
}

export default function StoryShelf({ stories, baseUrl }: StoryShelfProps) {
  const [selectedTheme, setSelectedTheme] = useState<'All' | StoryTheme>('All');

  const tabs: Array<'All' | StoryTheme> = ['All', ...STORY_THEMES];
  const filtered =
    selectedTheme === 'All'
      ? stories
      : stories.filter((s) => s.theme === selectedTheme);

  return (
    <section
      id="monographs"
      className="mx-auto max-w-[1280px] scroll-mt-10 px-5 pt-20 sm:px-8 sm:pt-24"
    >
      <div className="border-t-2 border-ink pt-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
              Archive Index
            </p>
            <h2 className="font-editorial mt-1.5 text-[30px] font-medium tracking-[-0.02em] text-ink sm:text-[36px]">
              Complete Table of Contents (Nos. 01 to 14)
            </h2>
          </div>

          {/* Plain-text category tabs with animated ink underline (ZERO pills) */}
          <div
            role="tablist"
            aria-label="Filter monographs by section"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-rule pb-2"
          >
            {tabs.map((tab) => {
              const isActive = selectedTheme === tab;
              const label = tab === 'All' ? 'All 14' : tab;
              return (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedTheme(tab)}
                  className={`relative pb-2 font-sans text-[13px] font-medium transition-colors ${
                    isActive ? 'text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {label}
                  {isActive && (
                    <motion.span
                      layoutId="tocUnderline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute bottom-[-9px] left-0 right-0 h-[2px] bg-vermilion"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Full-Width Horizontal Print Table of Contents */}
        <div className="mt-6 border-t border-ink">
          {filtered.map((story) => (
            <a
              key={story.slug}
              href={joinUrl(baseUrl, `studies/${story.slug}/`)}
              className="group grid grid-cols-12 items-baseline gap-y-2 border-b border-rule py-5 transition-colors hover:bg-wash/60 sm:items-center sm:gap-x-5"
            >
              {/* Col 1-2: Monograph No. + Era */}
              <div className="col-span-12 flex items-baseline gap-3 sm:col-span-2 sm:flex-col sm:gap-0.5">
                <span className="font-mono text-[12px] font-medium text-ink">
                  No. {story.issueNumber}
                </span>
                <span className="font-mono text-[11px] text-muted">{story.era}</span>
              </div>

              {/* Col 3-7: Newsreader Title + 1-line Summary */}
              <div className="col-span-12 sm:col-span-5">
                <h3 className="font-editorial text-[21px] font-medium leading-snug text-ink transition-colors group-hover:text-vermilion sm:text-[22px]">
                  {story.title}
                </h3>
                <p className="mt-1 font-sans text-[13.5px] leading-relaxed text-body">
                  {story.oneLineHook}
                </p>
              </div>

              {/* Col 8-10: Minimalist Tufte Inline Micro-Graphic */}
              <div className="hidden sm:col-span-3 sm:flex sm:flex-col sm:items-center sm:justify-center">
                <InlineTufteSpark story={story} />
                <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                  {story.theme}
                </span>
              </div>

              {/* Col 11-12: Stark Key Figure + Arrow */}
              <div className="col-span-12 flex items-baseline justify-between gap-2 pt-1 sm:col-span-2 sm:flex-col sm:items-end sm:justify-center sm:pt-0 sm:text-right">
                <span className="font-mono text-[15px] font-medium tabular-nums text-vermilion">
                  {story.heroStat.value}
                </span>
                <span className="font-sans text-[11.5px] text-muted group-hover:text-ink">
                  {story.heroStat.label} →
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
