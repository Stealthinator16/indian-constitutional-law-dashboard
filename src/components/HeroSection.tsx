import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, Compass, BookOpen } from 'lucide-react';

interface HeroSectionProps {
  storiesHref: string;
  exploreHref: string;
}

interface LandmarkNode {
  year: string;
  label: string;
  detail: string;
  cx: number;
  cy: number;
  color: string;
}

const LANDMARKS: LandmarkNode[] = [
  {
    year: '1950',
    label: 'Founding Decade',
    detail: '40.4% of all Supreme Court rulings came from 5-judge Constitution Benches.',
    cx: 82,
    cy: 222,
    color: '#264B44',
  },
  {
    year: '1954',
    label: 'Shirur Mutt',
    detail: 'Birth of the Essential Religious Practices test, tracked across 828 claims.',
    cx: 132,
    cy: 158,
    color: '#B3882A',
  },
  {
    year: '1978',
    label: 'Maneka Gandhi',
    detail: 'Expanded Article 21 liberty just as 5-judge benches began shrinking below 10%.',
    cx: 214,
    cy: 112,
    color: '#2D3B5E',
  },
  {
    year: '1979',
    label: 'Birth of PIL',
    detail: '99.2% of early PILs lacked cross-examination from the very first year.',
    cx: 300,
    cy: 102,
    color: '#B3882A',
  },
  {
    year: '2014',
    label: 'Arnesh Kumar',
    detail: 'Landmark arrest rules that 76.8% of follow-on orders only repeat on paper.',
    cx: 382,
    cy: 128,
    color: '#C43E29',
  },
  {
    year: '2017',
    label: 'Puttaswamy',
    detail: 'Privacy citations surged 17x, yet non-core citizen wins stayed at 12.2%.',
    cx: 444,
    cy: 178,
    color: '#264B44',
  },
  {
    year: '2026',
    label: 'Today\'s Court',
    detail: 'Constitution Benches sit at 1.1%, and 52.6% of State wins exit at the doorway.',
    cx: 484,
    cy: 244,
    color: '#C43E29',
  },
];

export default function HeroSection({ storiesHref, exploreHref }: HeroSectionProps) {
  const [activeIdx, setActiveIdx] = useState<number>(6);
  const active = LANDMARKS[activeIdx];

  return (
    <section className="relative overflow-hidden border-b border-border bg-paper paper-grain">
      <div className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-16 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Editorial Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 shadow-xs">
              <span className="h-2 w-2 rounded-full bg-vermilion" />
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ink-secondary">
                14 Empirical Investigations · 1950 to 2026
              </span>
            </div>

            <h1 className="font-editorial mt-6 text-4xl font-semibold leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-[3.75rem]">
              How India&apos;s Courts{' '}
              <span className="italic font-normal text-vermilion">Actually</span>{' '}
              Decide
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
              Most debates about Indian constitutional law rely on a handful of famous headlines. We read 38,429 Supreme Court judgments, 2,363 hand-verified rulings, and 159,092 legal articles to map what happens in courtrooms every day.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href={storiesHref}
                className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-card shadow-sm transition-all duration-200 hover:bg-vermilion"
              >
                <BookOpen className="h-4 w-4" />
                Read the Stories
                <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>
              <a
                href={exploreHref}
                className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-card px-6 py-3.5 text-sm font-semibold text-ink transition-colors duration-200 hover:border-ink hover:bg-linen"
              >
                <Compass className="h-4 w-4 text-vermilion" />
                Open Interactive Explorer
              </a>
            </div>

            <p className="mt-6 font-mono text-xs text-ink-muted">
              Plain-English stories upfront. Full research papers and CSV datasets inside every chapter.
            </p>
          </motion.div>

          {/* Animated Bespoke SVG Constitutional Arc / Constellation */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-3xl border border-border bg-card p-5 shadow-[0_14px_40px_-20px_rgba(24,22,20,0.16)] sm:p-7">
              <div className="flex items-center justify-between border-b border-border/80 pb-3.5">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                    Interactive Constitutional Arc
                  </p>
                  <p className="font-editorial text-base font-medium text-ink">
                    76 Years of Milestones (Tap a Node)
                  </p>
                </div>
                <span className="rounded-full bg-linen px-2.5 py-1 font-mono text-[11px] font-medium text-ink-secondary">
                  1950 to 2026
                </span>
              </div>

              <div className="mt-2">
                <svg
                  viewBox="0 0 560 290"
                  className="h-auto w-full overflow-visible"
                  role="img"
                  aria-label="Interactive timeline arc of Indian constitutional milestones from 1950 to 2026"
                >
                  {/* Concentric decorative decade rings */}
                  <motion.path
                    d="M 54 256 A 228 228 0 0 1 506 256"
                    fill="none"
                    stroke="#E6DEC8"
                    strokeWidth="1"
                    strokeDasharray="4 5"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.1, ease: 'easeOut' }}
                  />
                  <motion.path
                    d="M 104 256 A 178 178 0 0 1 456 256"
                    fill="none"
                    stroke="#E6DEC8"
                    strokeWidth="1"
                    strokeDasharray="3 6"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.1, delay: 0.1, ease: 'easeOut' }}
                  />
                  <motion.path
                    d="M 156 256 A 126 126 0 0 1 404 256"
                    fill="none"
                    stroke="#F2ECE1"
                    strokeWidth="1.5"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.0, delay: 0.2, ease: 'easeOut' }}
                  />

                  {/* Baseline axis */}
                  <line x1="40" y1="258" x2="520" y2="258" stroke="#E6DEC8" strokeWidth="1" />

                  {/* Main animated constitutional trajectory curve */}
                  <motion.path
                    d="M 82 222 C 135 140, 215 98, 300 102 C 378 106, 444 166, 484 244"
                    fill="none"
                    stroke="#C43E29"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
                  />

                  {/* Subtle radial spokes to each landmark */}
                  {LANDMARKS.map((node, idx) => (
                    <line
                      key={`spoke-${node.year}`}
                      x1="280"
                      y1="258"
                      x2={node.cx}
                      y2={node.cy}
                      stroke={idx === activeIdx ? node.color : '#E6DEC8'}
                      strokeOpacity={idx === activeIdx ? 0.45 : 0.4}
                      strokeWidth={idx === activeIdx ? 1.5 : 1}
                    />
                  ))}

                  {/* Center compass anchor */}
                  <circle cx="280" cy="258" r="4" fill="#181614" />
                  <text
                    x="280"
                    y="278"
                    textAnchor="middle"
                    className="fill-ink-muted font-mono text-[10px] uppercase tracking-[0.14em]"
                  >
                    38,429 Supreme Court Judgments
                  </text>

                  {/* Interactive landmark nodes */}
                  {LANDMARKS.map((node, idx) => {
                    const isSelected = idx === activeIdx;
                    return (
                      <g
                        key={node.year}
                        onClick={() => setActiveIdx(idx)}
                        onMouseEnter={() => setActiveIdx(idx)}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        aria-label={`${node.year}: ${node.label}`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActiveIdx(idx);
                          }
                        }}
                      >
                        {isSelected && (
                          <motion.circle
                            cx={node.cx}
                            cy={node.cy}
                            r="15"
                            fill={node.color}
                            fillOpacity="0.14"
                            initial={{ scale: 0.7, opacity: 0.2 }}
                            animate={{ scale: [1, 1.28, 1], opacity: [0.22, 0.08, 0.22] }}
                            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                          />
                        )}
                        <circle
                          cx={node.cx}
                          cy={node.cy}
                          r={isSelected ? 7.5 : 5.5}
                          fill={isSelected ? node.color : '#FFFDF9'}
                          stroke={node.color}
                          strokeWidth="2.5"
                        />
                        <text
                          x={node.cx}
                          y={node.cy - 14}
                          textAnchor="middle"
                          className={`font-mono text-[10.5px] font-semibold ${
                            isSelected ? 'fill-ink' : 'fill-ink-muted'
                          }`}
                        >
                          {node.year}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Active Milestone Callout Card */}
              <motion.div
                key={active.year}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28 }}
                className="mt-3 rounded-2xl border border-border bg-paper px-4 py-3.5"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: active.color }}
                  />
                  <span className="font-mono text-xs font-semibold text-ink">
                    {active.year}
                  </span>
                  <span className="text-ink-muted">·</span>
                  <span className="font-editorial text-sm font-semibold text-ink">
                    {active.label}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                  {active.detail}
                </p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
