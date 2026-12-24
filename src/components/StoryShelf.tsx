import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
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

function MiniCardGraphic({ story }: { story: StoryChapter }) {
  if (story.visualType === 'timeline-line' && story.visualData.timeline) {
    const pts = story.visualData.timeline;
    const maxVal = Math.max(...pts.map((p) => p.value), 1);
    const d = pts
      .map((p, i) => {
        const x = 6 + (i / (pts.length - 1)) * 108;
        const y = 30 - (p.value / maxVal) * 24;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
    return (
      <svg viewBox="0 0 120 34" className="h-8 w-28" aria-hidden="true">
        <path d={d} fill="none" stroke={story.accentColor} strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (story.visualType === 'split-proportion' && story.visualData.splits) {
    return (
      <div className="flex h-3 w-28 overflow-hidden rounded-full bg-linen">
        {story.visualData.splits.map((s) => (
          <div
            key={s.label}
            style={{ width: `${s.percent}%`, backgroundColor: s.color }}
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
    <div className="flex h-8 w-28 items-end gap-1.5">
      {bars.map((b, i) => (
        <div
          key={`${b.label}-${i}`}
          className="flex-1 rounded-t-sm"
          style={{
            height: `${Math.max(16, (b.value / maxVal) * 100)}%`,
            backgroundColor: b.color || story.accentColor,
            opacity: i === 0 ? 1 : 0.65,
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
    <section id="stories" className="mx-auto max-w-7xl scroll-mt-20 px-5 pt-20 sm:px-8 sm:pt-28">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-vermilion">
            The 14-Chapter Magazine
          </p>
          <h2 className="font-editorial mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Every Investigation, Told in Plain English
          </h2>
          <p className="mt-2.5 text-base text-ink-secondary">
            Pick any chapter to explore its interactive chart, 60-second summary, honest caveats, and downloadable paper.
          </p>
        </div>

        {/* Animated LayoutId Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter chapters by theme"
          className="flex flex-wrap gap-1.5 rounded-2xl border border-border bg-linen/80 p-1.5"
        >
          {tabs.map((tab) => {
            const isActive = selectedTheme === tab;
            const count =
              tab === 'All'
                ? stories.length
                : stories.filter((s) => s.theme === tab).length;

            return (
              <button
                key={tab}
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedTheme(tab)}
                className={`relative rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  isActive ? 'text-card' : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeShelfPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-ink"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {tab}
                  <span
                    className={`font-mono text-[10px] ${
                      isActive ? 'text-card/75' : 'text-ink-muted'
                    }`}
                  >
                    {count}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 14-Chapter Grid */}
      <motion.div layout className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((story) => (
            <motion.a
              layout
              key={story.slug}
              href={joinUrl(baseUrl, `studies/${story.slug}/`)}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35 }}
              className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-ink/30 hover:shadow-[0_18px_36px_-22px_rgba(24,22,20,0.22)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-ink-muted">
                    ISSUE {story.issueNumber}
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold"
                    style={{
                      backgroundColor: `${story.accentColor}16`,
                      color: story.accentColor,
                    }}
                  >
                    {story.theme}
                  </span>
                </div>

                <h3 className="font-editorial mt-4 text-xl font-semibold leading-snug text-ink transition-colors group-hover:text-vermilion">
                  {story.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                  {story.oneLineHook}
                </p>
              </div>

              <div className="mt-6 border-t border-border/80 pt-4">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p
                      className="font-mono text-lg font-semibold leading-tight"
                      style={{ color: story.accentColor }}
                    >
                      {story.heroStat.value}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      {story.heroStat.label}
                    </p>
                  </div>
                  <MiniCardGraphic story={story} />
                </div>

                <div className="mt-4 flex items-center justify-between font-mono text-[11px] text-ink-muted">
                  <span>{story.era}</span>
                  <span className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-ink transition-colors group-hover:text-vermilion">
                    Read chapter
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </div>
            </motion.a>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
