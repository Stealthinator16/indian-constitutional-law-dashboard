import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { StoryChapter } from '../data/stories';

interface ChapterVisualProps {
  story: StoryChapter;
}

export default function ChapterVisual({ story }: ChapterVisualProps) {
  const [activeMetricIdx, setActiveMetricIdx] = useState(0);
  const [activeTimelineIdx, setActiveTimelineIdx] = useState(
    story.visualData.timeline ? story.visualData.timeline.length - 1 : 0
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55 }}
      className="rounded-3xl border border-border bg-card p-6 shadow-[0_14px_38px_-24px_rgba(24,22,20,0.18)] sm:p-9"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-border/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-vermilion">
            Visual Evidence
          </p>
          <h2 className="font-editorial mt-1.5 text-2xl font-semibold text-ink sm:text-[1.7rem]">
            {story.visualTitle}
          </h2>
          <p className="mt-1.5 text-sm text-ink-secondary">{story.visualSubtitle}</p>
        </div>

        {story.visualType === 'multi-metric' && story.visualData.metricViews && (
          <div className="flex shrink-0 flex-wrap gap-1.5 rounded-2xl border border-border bg-linen p-1">
            {story.visualData.metricViews.map((mv, idx) => {
              const isActive = idx === activeMetricIdx;
              return (
                <button
                  key={mv.tabLabel}
                  onClick={() => setActiveMetricIdx(idx)}
                  className={`relative rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isActive ? 'text-card' : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`metric-pill-${story.slug}`}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-ink"
                    />
                  )}
                  <span className="relative z-10">{mv.tabLabel}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 1. Comparison Bars */}
      {story.visualType === 'comparison-bars' && story.visualData.bars && (
        <div className="mt-7 space-y-5">
          {(() => {
            const maxVal = Math.max(...story.visualData.bars.map((b) => b.value), 100);
            const scaleMax = maxVal > 100 ? maxVal : Math.max(maxVal * 1.12, 50);
            return story.visualData.bars.map((bar, idx) => {
              const pct = Math.min(100, (bar.value / scaleMax) * 100);
              return (
                <div key={bar.label} className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <span
                        className={`text-sm ${
                          bar.highlight ? 'font-bold text-ink' : 'font-medium text-ink-secondary'
                        }`}
                      >
                        {bar.label}
                      </span>
                      {bar.sublabel && (
                        <span className="ml-2 text-xs text-ink-muted">{bar.sublabel}</span>
                      )}
                    </div>
                    <span
                      className="font-mono text-base font-semibold tabular-nums"
                      style={{ color: bar.color || story.accentColor }}
                    >
                      {bar.displayValue}
                    </span>
                  </div>
                  <div className="h-4 w-full overflow-hidden rounded-full bg-linen">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${pct}%` }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{
                        duration: 0.85,
                        delay: idx * 0.08,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: bar.color || story.accentColor }}
                    />
                  </div>
                </div>
              );
            });
          })()}
        </div>
      )}

      {/* 2. Multi-Metric Bars */}
      {story.visualType === 'multi-metric' && story.visualData.metricViews && (
        <div className="mt-6">
          {(() => {
            const view = story.visualData.metricViews[activeMetricIdx];
            const maxVal = Math.max(...view.items.map((b) => b.value), 1);
            const scaleMax = Math.max(maxVal * 1.12, 45);
            return (
              <>
                <p className="mb-5 text-sm font-medium text-ink-secondary">{view.caption}</p>
                <div className="space-y-5">
                  {view.items.map((bar, idx) => {
                    const pct = Math.min(100, (bar.value / scaleMax) * 100);
                    return (
                      <div key={`${view.tabLabel}-${bar.label}`} className="space-y-1.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div>
                            <span
                              className={`text-sm ${
                                bar.highlight
                                  ? 'font-bold text-ink'
                                  : 'font-medium text-ink-secondary'
                              }`}
                            >
                              {bar.label}
                            </span>
                            {bar.sublabel && (
                              <span className="ml-2 text-xs text-ink-muted">{bar.sublabel}</span>
                            )}
                          </div>
                          <span
                            className="font-mono text-base font-semibold tabular-nums"
                            style={{ color: bar.color || story.accentColor }}
                          >
                            {bar.displayValue}
                          </span>
                        </div>
                        <div className="h-4 w-full overflow-hidden rounded-full bg-linen">
                          <motion.div
                            key={`${view.tabLabel}-${bar.label}-bar`}
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{
                              duration: 0.7,
                              delay: idx * 0.06,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: bar.color || story.accentColor }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* 3. Split Proportion */}
      {story.visualType === 'split-proportion' && story.visualData.splits && (
        <div className="mt-7">
          <div className="flex h-10 w-full overflow-hidden rounded-2xl bg-linen p-1">
            {story.visualData.splits.map((s, idx) => (
              <motion.div
                key={s.label}
                initial={{ width: 0 }}
                whileInView={{ width: `${s.percent}%` }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{
                  duration: 0.9,
                  delay: idx * 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ backgroundColor: s.color }}
                className="flex h-full items-center justify-center first:rounded-l-xl last:rounded-r-xl"
                title={`${s.label}: ${s.percent}%`}
              >
                {s.percent >= 14 && (
                  <span className="font-mono text-xs font-semibold text-card">
                    {s.percent}%
                  </span>
                )}
              </motion.div>
            ))}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {story.visualData.splits.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-border/80 bg-paper p-4"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: s.color }}
                  />
                  <span className="text-sm font-semibold text-ink">{s.label}</span>
                </div>
                <p
                  className="mt-2 font-mono text-2xl font-semibold tabular-nums"
                  style={{ color: s.color }}
                >
                  {s.percent}%
                </p>
                <p className="font-mono text-xs text-ink-muted">{s.countLabel}</p>
                <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Interactive Timeline Line */}
      {story.visualType === 'timeline-line' && story.visualData.timeline && (
        <div className="mt-7">
          {(() => {
            const pts = story.visualData.timeline;
            const maxVal = Math.max(...pts.map((p) => p.value), 1) * 1.12;
            const coords = pts.map((p, i) => {
              const x = 44 + (i / (pts.length - 1)) * 552;
              const y = 200 - (p.value / maxVal) * 168;
              return { ...p, x, y };
            });
            const linePath = coords
              .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
              .join(' ');
            const areaPath = `${linePath} L ${coords[coords.length - 1].x} 200 L ${coords[0].x} 200 Z`;
            const activePt = coords[activeTimelineIdx] || coords[0];

            return (
              <>
                <div className="rounded-2xl border border-border/80 bg-paper p-4 sm:p-6">
                  <svg
                    viewBox="0 0 640 238"
                    className="h-auto w-full overflow-visible"
                    role="img"
                    aria-label={story.visualTitle}
                  >
                    <defs>
                      <linearGradient id="chapterLineGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={story.accentColor} stopOpacity="0.24" />
                        <stop offset="100%" stopColor={story.accentColor} stopOpacity="0.01" />
                      </linearGradient>
                    </defs>

                    {[0, 10, 20, 30, 40].map((tick) => {
                      const y = 200 - (tick / maxVal) * 168;
                      return (
                        <g key={tick}>
                          <line
                            x1="44"
                            y1={y}
                            x2="596"
                            y2={y}
                            stroke="#E6DEC8"
                            strokeDasharray={tick === 0 ? undefined : '4 5'}
                          />
                          <text
                            x="34"
                            y={y + 4}
                            textAnchor="end"
                            className="fill-ink-muted font-mono text-[10px]"
                          >
                            {tick}%
                          </text>
                        </g>
                      );
                    })}

                    <motion.path
                      d={areaPath}
                      fill="url(#chapterLineGrad)"
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 0.8 }}
                    />
                    <motion.path
                      d={linePath}
                      fill="none"
                      stroke={story.accentColor}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                    />

                    {coords.map((p, idx) => {
                      const isSel = idx === activeTimelineIdx;
                      return (
                        <g
                          key={p.label}
                          onMouseEnter={() => setActiveTimelineIdx(idx)}
                          onClick={() => setActiveTimelineIdx(idx)}
                          className="cursor-pointer"
                        >
                          {isSel && (
                            <circle
                              cx={p.x}
                              cy={p.y}
                              r="12"
                              fill={story.accentColor}
                              fillOpacity="0.16"
                            />
                          )}
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r={isSel ? 6 : 4.5}
                            fill={isSel ? story.accentColor : '#FFFDF9'}
                            stroke={story.accentColor}
                            strokeWidth="2.5"
                          />
                          <text
                            x={p.x}
                            y="224"
                            textAnchor="middle"
                            className={`font-mono text-[11px] ${
                              isSel ? 'fill-ink font-semibold' : 'fill-ink-muted'
                            }`}
                          >
                            {p.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-linen/60 px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: story.accentColor }}
                    />
                    <span className="font-mono text-sm font-semibold text-ink">
                      {activePt.label}: {activePt.displayValue}
                    </span>
                    {activePt.note && (
                      <span className="text-sm text-ink-secondary">({activePt.note})</span>
                    )}
                  </div>
                  <span className="font-mono text-[11px] text-ink-muted">
                    Hover or tap any decade above
                  </span>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {story.visualData.footnote && (
        <p className="mt-6 border-t border-border/70 pt-3.5 font-mono text-[11px] text-ink-muted">
          Source: {story.visualData.footnote}
        </p>
      )}
    </motion.div>
  );
}
