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
      <svg viewBox="0 0 120 30" className="h-6 w-24 shrink-0" aria-hidden="true">
        <line x1="4" y1="26" x2="116" y2="26" stroke="#D5CEC0" strokeWidth="1" />
        <path d={d} fill="none" stroke="#B52E24" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  }

  if (story.visualType === 'split-proportion' && story.visualData.splits) {
    return (
      <div className="flex h-2.5 w-24 shrink-0 bg-wash">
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
    <div className="flex h-6 w-24 shrink-0 items-end gap-1 border-b border-rule pb-0.5">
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
      id="studies"
      className="mx-auto max-w-[1280px] scroll-mt-10 px-5 pt-20 sm:px-8 sm:pt-24"
    >
      <div className="border-t border-ink pt-7">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <h2 className="font-editorial text-[30px] font-medium tracking-[-0.02em] text-ink sm:text-[34px]">
            All 14 Studies
          </h2>

          <div
            role="tablist"
            aria-label="Filter studies by topic"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-rule pb-2"
          >
            {tabs.map((tab) => {
              const isActive = selectedTheme === tab;
              return (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedTheme(tab)}
                  className={`relative pb-2 font-sans text-[13.5px] font-medium transition-colors ${
                    isActive ? 'text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {tab}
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

        <div className="mt-6 border-t border-ink">
          {filtered.map((story) => (
            <a
              key={story.slug}
              href={joinUrl(baseUrl, `studies/${story.slug}/`)}
              className="group grid grid-cols-12 items-baseline gap-y-2 border-b border-rule py-4.5 transition-colors hover:bg-wash/60 sm:items-center sm:gap-x-5"
            >
              <div className="col-span-2 sm:col-span-1">
                <span className="font-sans text-[14px] tabular-nums text-muted">
                  {story.issueNumber}
                </span>
              </div>

              <div className="col-span-10 sm:col-span-8">
                <h3 className="font-editorial text-[21px] font-medium leading-snug text-ink transition-colors group-hover:text-vermilion">
                  {story.title}
                </h3>
                <p className="mt-0.5 font-sans text-[14px] leading-snug text-muted">
                  {story.oneLineHook}
                </p>
              </div>

              <div className="col-span-12 flex items-center justify-end gap-5 pt-1 sm:col-span-3 sm:pt-0">
                <div className="hidden sm:block">
                  <InlineTufteSpark story={story} />
                </div>
                <span className="font-sans text-[15px] font-medium tabular-nums text-vermilion">
                  {story.heroStat.value}
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
