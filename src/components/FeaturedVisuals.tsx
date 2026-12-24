import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

interface FeaturedVisualsProps {
  baseUrl: string;
}

function joinUrl(baseUrl: string, path: string) {
  const b = baseUrl.replace(/\/+$/, '');
  const p = path.replace(/^\/+/, '');
  return `${b}/${p}`;
}

const DECADE_SERIES = [
  { dec: '50s', pct: 40.4 },
  { dec: '60s', pct: 31.4 },
  { dec: '70s', pct: 9.6 },
  { dec: '80s', pct: 4.0 },
  { dec: '90s', pct: 1.7 },
  { dec: '00s', pct: 1.0 },
  { dec: '10s', pct: 1.2 },
  { dec: '20s', pct: 1.1 },
];

const HC_BAIL_MINI = [
  { name: 'Bombay HC', pct: 80.0, color: '#264B44' },
  { name: 'Gauhati HC', pct: 76.9, color: '#264B44' },
  { name: 'Delhi HC', pct: 42.3, color: '#B3882A' },
  { name: 'Karnataka HC', pct: 37.5, color: '#C43E29' },
  { name: 'Patna HC', pct: 25.0, color: '#C43E29' },
];

export default function FeaturedVisuals({ baseUrl }: FeaturedVisualsProps) {
  return (
    <section className="mx-auto max-w-7xl px-5 pt-16 sm:px-8 sm:pt-24">
      <div className="max-w-2xl">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-vermilion">
          Four Big Discoveries
        </p>
        <h2 className="font-editorial mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          The Patterns Shaping Indian Constitutional Law
        </h2>
        <p className="mt-3 text-base leading-relaxed text-ink-secondary">
          Across 76 years and 14 separate studies, four unmistakable structural habits kept surfacing in the data.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {/* Card 1: Turned Away at the Door */}
        <motion.a
          href={joinUrl(baseUrl, 'studies/threshold-avoidance/')}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-vermilion/40 hover:shadow-[0_18px_40px_-24px_rgba(24,22,20,0.22)] sm:p-8"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-vermilion-soft px-3 py-1 font-mono text-[11px] font-semibold text-vermilion">
                01 · Threshold Avoidance
              </span>
              <span className="font-mono text-xs text-ink-muted">1,531 records</span>
            </div>
            <h3 className="font-editorial mt-4 text-2xl font-semibold text-ink group-hover:text-vermilion transition-colors">
              Turned Away at the Door
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              More than half of all government victories happen at preliminary doorways before judges ever weigh the merits of a citizen&apos;s rights claim.
            </p>

            {/* Bespoke Animated Proportion Visual */}
            <div className="mt-6 rounded-2xl border border-border/80 bg-paper p-5">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="font-mono text-3xl font-semibold text-vermilion">52.6%</span>
                  <span className="ml-2 text-xs font-medium text-ink-secondary">Threshold Exits</span>
                </div>
                <div className="text-right">
                  <span className="font-mono text-xl font-semibold text-indigo">47.4%</span>
                  <span className="ml-1.5 text-xs text-ink-muted">Merits Weighed</span>
                </div>
              </div>
              <div className="mt-3.5 flex h-5 w-full overflow-hidden rounded-full bg-linen">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: '52.6%' }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full bg-vermilion"
                />
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: '47.4%' }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full bg-indigo/80"
                />
              </div>
              <div className="mt-2.5 flex justify-between font-mono text-[11px] text-ink-muted">
                <span>370 of 704 State wins</span>
                <span>334 of 704 State wins</span>
              </div>
            </div>
          </div>

          <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink group-hover:text-vermilion">
            Read Chapter 11
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </motion.a>

        {/* Card 2: The Vanishing Constitution Bench */}
        <motion.a
          href={joinUrl(baseUrl, 'studies/art145-evasion/')}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-vermilion/40 hover:shadow-[0_18px_40px_-24px_rgba(24,22,20,0.22)] sm:p-8"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-gold-soft px-3 py-1 font-mono text-[11px] font-semibold text-gold">
                02 · 76-Year Census
              </span>
              <span className="font-mono text-xs text-ink-muted">38,429 rulings</span>
            </div>
            <h3 className="font-editorial mt-4 text-2xl font-semibold text-ink group-hover:text-vermilion transition-colors">
              The Vanishing Constitution Bench
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Five-judge Constitution Benches fell 37-fold from 40% of rulings in the 1950s to barely 1% today, while wait times jumped sixfold.
            </p>

            {/* Bespoke Animated Plunging Line Chart SVG */}
            <div className="mt-6 rounded-2xl border border-border/80 bg-paper p-4">
              <svg viewBox="0 0 360 120" className="h-28 w-full overflow-visible" aria-hidden="true">
                {/* Horizontal guide lines */}
                <line x1="16" y1="18" x2="344" y2="18" stroke="#E6DEC8" strokeDasharray="3 4" />
                <line x1="16" y1="60" x2="344" y2="60" stroke="#E6DEC8" strokeDasharray="3 4" />
                <line x1="16" y1="98" x2="344" y2="98" stroke="#E6DEC8" />

                {/* Area gradient */}
                <defs>
                  <linearGradient id="cbAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C43E29" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#C43E29" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {(() => {
                  const pts = DECADE_SERIES.map((d, i) => {
                    const x = 24 + i * 45;
                    const y = 98 - (d.pct / 45) * 82;
                    return { ...d, x, y };
                  });
                  const linePath = pts
                    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
                    .join(' ');
                  const areaPath = `${linePath} L ${pts[pts.length - 1].x} 98 L ${pts[0].x} 98 Z`;

                  return (
                    <>
                      <motion.path
                        d={areaPath}
                        fill="url(#cbAreaGrad)"
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true, amount: 0.4 }}
                        transition={{ duration: 0.9 }}
                      />
                      <motion.path
                        d={linePath}
                        fill="none"
                        stroke="#C43E29"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        whileInView={{ pathLength: 1 }}
                        viewport={{ once: true, amount: 0.4 }}
                        transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                      />
                      {pts.map((p, i) => (
                        <g key={p.dec}>
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r={i === 0 || i === pts.length - 1 ? 4.5 : 2.8}
                            fill={i === 0 || i === pts.length - 1 ? '#C43E29' : '#FFFDF9'}
                            stroke="#C43E29"
                            strokeWidth="2"
                          />
                          <text
                            x={p.x}
                            y="114"
                            textAnchor="middle"
                            className="fill-ink-muted font-mono text-[9px]"
                          >
                            {p.dec}
                          </text>
                        </g>
                      ))}
                      <text x="26" y="14" className="fill-vermilion font-mono text-[10px] font-semibold">
                        40.4%
                      </text>
                      <text x="342" y="88" textAnchor="end" className="fill-vermilion font-mono text-[10px] font-semibold">
                        1.1%
                      </text>
                    </>
                  );
                })()}
              </svg>
            </div>
          </div>

          <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink group-hover:text-vermilion">
            Read Chapter 06
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </motion.a>

        {/* Card 3: The Privacy Paradox */}
        <motion.a
          href={joinUrl(baseUrl, 'studies/puttaswamy-paradox/')}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-forest/40 hover:shadow-[0_18px_40px_-24px_rgba(24,22,20,0.22)] sm:p-8"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-forest-soft px-3 py-1 font-mono text-[11px] font-semibold text-forest">
                03 · Post-2017 Reality
              </span>
              <span className="font-mono text-xs text-ink-muted">937 records</span>
            </div>
            <h3 className="font-editorial mt-4 text-2xl font-semibold text-ink group-hover:text-forest transition-colors">
              The Privacy Paradox
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Citations to the landmark 2017 Puttaswamy privacy ruling jumped 17-fold, yet outside speech and privacy, citizens citing it win only 12% of the time.
            </p>

            {/* Bespoke Animated Divergence Visual */}
            <div className="mt-6 space-y-3.5 rounded-2xl border border-border/80 bg-paper p-5">
              <div>
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-ink">Core Speech &amp; Privacy Wins</span>
                  <span className="font-mono font-semibold text-forest">43.1%</span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-linen">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: '43.1%' }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-forest"
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-ink">Non-Core Wins (Welfare, Religion, Security)</span>
                  <span className="font-mono font-semibold text-vermilion">12.2%</span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-linen">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: '12.2%' }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-vermilion"
                  />
                </div>
              </div>
              <p className="pt-1 font-mono text-[11px] text-ink-muted">
                17x surge in citations (1.0% → 17.2%), yet strict proof demanded in just 5% of welfare rulings.
              </p>
            </div>
          </div>

          <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink group-hover:text-forest">
            Read Chapter 13
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </motion.a>

        {/* Card 4: Justice by Geography */}
        <motion.a
          href={joinUrl(baseUrl, 'studies/uapa-bail/')}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-indigo/40 hover:shadow-[0_18px_40px_-24px_rgba(24,22,20,0.22)] sm:p-8"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-indigo-soft px-3 py-1 font-mono text-[11px] font-semibold text-indigo">
                04 · High Court Divergence
              </span>
              <span className="font-mono text-xs text-ink-muted">9 High Courts</span>
            </div>
            <h3 className="font-editorial mt-4 text-2xl font-semibold text-ink group-hover:text-indigo transition-colors">
              Justice by Geography
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Under the exact same national anti-terror law, bail grant rates swing from 80% in Bombay High Court down to 25% in Patna High Court.
            </p>

            {/* Bespoke Animated High Court Bars */}
            <div className="mt-6 space-y-2.5 rounded-2xl border border-border/80 bg-paper p-5">
              {HC_BAIL_MINI.map((court, idx) => (
                <div key={court.name} className="grid grid-cols-12 items-center gap-2 text-xs">
                  <span className="col-span-4 truncate font-medium text-ink">{court.name}</span>
                  <div className="col-span-6 h-2.5 overflow-hidden rounded-full bg-linen">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${court.pct}%` }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.75, delay: idx * 0.07, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: court.color }}
                    />
                  </div>
                  <span className="col-span-2 text-right font-mono font-semibold text-ink-secondary">
                    {court.pct.toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink group-hover:text-indigo">
            Read Chapter 03
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </motion.a>
      </div>
    </section>
  );
}
