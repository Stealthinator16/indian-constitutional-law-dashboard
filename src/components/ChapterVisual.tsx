import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { StoryChapter } from '../data/stories';

interface ChapterVisualProps {
  story: StoryChapter;
}

/**
 * Maps arbitrary legacy study colors to our disciplined ink-on-newsprint palette:
 * - Focal / highlighted bar: #B52E24 (broadsheet vermilion)
 * - Secondary contrast series: #274856 (Prussian slate)
 * - Baseline / neutral bars: #141312 (printing ink) or #9E9689 (stone)
 */
function pickBarInk(highlight: boolean | undefined, idx: number): string {
  if (highlight) return '#B52E24';
  if (idx === 0) return '#141312';
  if (idx === 1) return '#274856';
  return '#9E9689';
}

export default function ChapterVisual({ story }: ChapterVisualProps) {
  const [activeMetricIdx, setActiveMetricIdx] = useState(0);
  const [activeTimelineIdx, setActiveTimelineIdx] = useState(
    story.visualData.timeline ? story.visualData.timeline.length - 1 : 0
  );

  return (
    <figure className="border-t-2 border-ink pt-4">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
            Figure 1 · Empirical Evidence
          </p>
          <h2 className="font-sans mt-1.5 text-[17.5px] font-semibold leading-snug text-ink sm:text-[19px]">
            {story.visualTitle}
          </h2>
          <p className="mt-1 font-sans text-[13px] text-muted">{story.visualSubtitle}</p>
        </div>

        {story.visualType === 'multi-metric' && story.visualData.metricViews && (
          <div className="flex shrink-0 flex-wrap gap-5 border-b border-rule pb-1.5">
            {story.visualData.metricViews.map((mv, idx) => {
              const isActive = idx === activeMetricIdx;
              return (
                <button
                  key={mv.tabLabel}
                  type="button"
                  onClick={() => setActiveMetricIdx(idx)}
                  className={`relative pb-1.5 font-sans text-[12.5px] font-medium transition-colors ${
                    isActive ? 'text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {mv.tabLabel}
                  {isActive && (
                    <motion.span
                      layoutId={`metric-underline-${story.slug}`}
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute bottom-[-7px] left-0 right-0 h-[2px] bg-vermilion"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 1. Comparison Bars */}
      {story.visualType === 'comparison-bars' && story.visualData.bars && (
        <div className="mt-6 space-y-4">
          {(() => {
            const maxVal = Math.max(...story.visualData.bars.map((b) => b.value), 100);
            const scaleMax = maxVal > 100 ? maxVal : Math.max(maxVal * 1.1, 50);
            return story.visualData.bars.map((bar, idx) => {
              const pct = Math.min(100, (bar.value / scaleMax) * 100);
              const ink = pickBarInk(bar.highlight, idx);
              return (
                <div key={bar.label} className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <span
                        className={`font-sans text-[13.5px] ${
                          bar.highlight ? 'font-semibold text-ink' : 'font-medium text-body'
                        }`}
                      >
                        {bar.label}
                      </span>
                      {bar.sublabel && (
                        <span className="ml-2 font-sans text-[12px] text-muted">
                          {bar.sublabel}
                        </span>
                      )}
                    </div>
                    <span
                      className="font-mono text-[14px] font-medium tabular-nums"
                      style={{ color: bar.highlight ? '#B52E24' : '#141312' }}
                    >
                      {bar.displayValue}
                    </span>
                  </div>
                  <div className="h-3 w-full bg-wash">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${pct}%` }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{
                        duration: 0.75,
                        delay: idx * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="h-full"
                      style={{ backgroundColor: ink }}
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
        <div className="mt-5">
          {(() => {
            const view = story.visualData.metricViews[activeMetricIdx];
            const maxVal = Math.max(...view.items.map((b) => b.value), 1);
            const scaleMax = Math.max(maxVal * 1.12, 45);
            return (
              <>
                <p className="mb-4 font-sans text-[13px] text-body">{view.caption}</p>
                <div className="space-y-4">
                  {view.items.map((bar, idx) => {
                    const pct = Math.min(100, (bar.value / scaleMax) * 100);
                    const ink = pickBarInk(bar.highlight, idx);
                    return (
                      <div key={`${view.tabLabel}-${bar.label}`} className="space-y-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div>
                            <span
                              className={`font-sans text-[13.5px] ${
                                bar.highlight ? 'font-semibold text-ink' : 'font-medium text-body'
                              }`}
                            >
                              {bar.label}
                            </span>
                            {bar.sublabel && (
                              <span className="ml-2 font-sans text-[12px] text-muted">
                                {bar.sublabel}
                              </span>
                            )}
                          </div>
                          <span
                            className="font-mono text-[14px] font-medium tabular-nums"
                            style={{ color: bar.highlight ? '#B52E24' : '#141312' }}
                          >
                            {bar.displayValue}
                          </span>
                        </div>
                        <div className="h-3 w-full bg-wash">
                          <motion.div
                            key={`${view.tabLabel}-${bar.label}-bar`}
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{
                              duration: 0.65,
                              delay: idx * 0.05,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="h-full"
                            style={{ backgroundColor: ink }}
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
        <div className="mt-6">
          <div className="flex h-8 w-full bg-wash">
            {story.visualData.splits.map((s, idx) => {
              const ink = idx === 0 ? '#B52E24' : idx === 1 ? '#274856' : '#9E9689';
              return (
                <motion.div
                  key={s.label}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${s.percent}%` }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{
                    duration: 0.85,
                    delay: idx * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{ backgroundColor: ink }}
                  className="flex h-full items-center justify-center border-r border-paper last:border-r-0"
                  title={`${s.label}: ${s.percent}%`}
                >
                  {s.percent >= 14 && (
                    <span className="font-mono text-[11.5px] font-medium text-paper">
                      {s.percent}%
                    </span>
                  )}
                </motion.div>
              );
            })}
          </div>

          <div className="mt-5 grid border-t border-rule sm:grid-cols-2 sm:divide-x sm:divide-rule lg:grid-cols-3">
            {story.visualData.splits.map((s, idx) => {
              const ink = idx === 0 ? '#B52E24' : idx === 1 ? '#274856' : '#4F4A43';
              return (
                <div
                  key={s.label}
                  className={`py-4 ${idx === 0 ? 'sm:pr-5' : 'sm:px-5'}`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block h-2.5 w-2.5 shrink-0"
                      style={{ backgroundColor: ink }}
                    />
                    <span className="font-sans text-[13px] font-semibold text-ink">
                      {s.label}
                    </span>
                  </div>
                  <p
                    className="mt-2 font-mono text-2xl font-medium tabular-nums"
                    style={{ color: ink }}
                  >
                    {s.percent}%
                  </p>
                  <p className="font-mono text-[11px] text-muted">{s.countLabel}</p>
                  <p className="mt-1.5 font-sans text-[12.5px] leading-relaxed text-body">
                    {s.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Interactive Timeline Line */}
      {story.visualType === 'timeline-line' && story.visualData.timeline && (
        <div className="mt-6">
          {(() => {
            const pts = story.visualData.timeline;
            const maxVal = Math.max(...pts.map((p) => p.value), 1) * 1.12;
            const coords = pts.map((p, i) => {
              const x = 42 + (i / (pts.length - 1)) * 556;
              const y = 195 - (p.value / maxVal) * 162;
              return { ...p, x, y };
            });
            const linePath = coords
              .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
              .join(' ');
            const areaPath = `${linePath} L ${coords[coords.length - 1].x} 195 L ${coords[0].x} 195 Z`;
            const activePt = coords[activeTimelineIdx] || coords[0];

            return (
              <>
                <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 font-mono text-[12px]">
                  <span className="text-ink">
                    <strong className="text-vermilion">{activePt.label}:</strong>{' '}
                    {activePt.displayValue}
                    {activePt.note ? ` (${activePt.note})` : ''}
                  </span>
                  <span className="text-[11px] text-muted">
                    Select any decade
                  </span>
                </div>

                <svg
                  viewBox="0 0 640 230"
                  className="h-auto w-full overflow-visible"
                  role="img"
                  aria-label={story.visualTitle}
                >
                  <defs>
                    <linearGradient id="chapterNewsprintWash" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#B52E24" stopOpacity="0.16" />
                      <stop offset="100%" stopColor="#B52E24" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {[0, 10, 20, 30, 40].map((tick) => {
                    const y = 195 - (tick / maxVal) * 162;
                    return (
                      <g key={tick}>
                        <line
                          x1="42"
                          y1={y}
                          x2="598"
                          y2={y}
                          stroke={tick === 0 ? '#141312' : '#D5CEC0'}
                          strokeDasharray={tick === 0 ? undefined : '2 3'}
                        />
                        <text
                          x="34"
                          y={y + 4}
                          textAnchor="end"
                          className="fill-muted font-mono text-[10px] tabular-nums"
                        >
                          {tick}%
                        </text>
                      </g>
                    );
                  })}

                  <motion.path
                    d={areaPath}
                    fill="url(#chapterNewsprintWash)"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                  <motion.path
                    d={linePath}
                    fill="none"
                    stroke="#B52E24"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />

                  {/* Active vertical hairline */}
                  <line
                    x1={activePt.x}
                    y1={activePt.y}
                    x2={activePt.x}
                    y2="195"
                    stroke="#141312"
                    strokeWidth="1"
                    strokeDasharray="2 2"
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
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={isSel ? 5.5 : 3.8}
                          fill={isSel ? '#B52E24' : '#F6F3EC'}
                          stroke="#B52E24"
                          strokeWidth="2"
                        />
                        <text
                          x={p.x}
                          y="218"
                          textAnchor="middle"
                          className={`font-mono text-[10.5px] ${
                            isSel ? 'fill-ink font-semibold' : 'fill-muted'
                          }`}
                        >
                          {p.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </>
            );
          })()}
        </div>
      )}

      {story.visualData.footnote && (
        <p className="mt-5 border-t border-rule pt-2.5 font-mono text-[11px] text-muted">
          Source: {story.visualData.footnote}
        </p>
      )}
    </figure>
  );
}
