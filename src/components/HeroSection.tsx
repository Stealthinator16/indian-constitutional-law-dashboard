import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';

export interface AnnualPoint {
  year: number;
  total: number;
  cb_count: number;
  cb_pct: number;
  cb_median_delay: number | null;
}

export interface CjiEraLite {
  cji: string;
  start: string;
  end: string;
}

interface HeroSectionProps {
  baseUrl: string;
  annual: AnnualPoint[];
  cjiEras: CjiEraLite[];
}

function joinUrl(baseUrl: string, path: string) {
  const b = baseUrl.replace(/\/+$/, '');
  const p = path.replace(/^\/+/, '');
  return `${b}/${p}`;
}

interface DispatchItem {
  no: string;
  slug: string;
  title: string;
  figure: string;
  prose: string;
}

const DISPATCHES: DispatchItem[] = [
  {
    no: 'No. 11',
    slug: 'threshold-avoidance',
    title: 'Turned Away at the Door',
    figure: '52.6%',
    prose: 'of government victories exit at preliminary doorways before judges ever weigh the merits.',
  },
  {
    no: 'No. 03',
    slug: 'uapa-bail',
    title: 'Justice by Geography',
    figure: '48 of 49',
    prose: 'accused lose anti-terror bail under strict review, yet Bombay grants 80% while Patna grants 25%.',
  },
  {
    no: 'No. 13',
    slug: 'puttaswamy-paradox',
    title: 'The Privacy Paradox',
    figure: '17x',
    prose: 'jump in Puttaswamy citations since 2017, while citizen wins outside speech and privacy sit at 12.2%.',
  },
  {
    no: 'No. 14',
    slug: 'scholarship-audit',
    title: 'The Western Gaze in Legal Writing',
    figure: '5.59x',
    prose: 'post-ChatGPT AI surge in fast-track Indian journals, while independent blogs match US and UK peers.',
  },
];

function findCjiForYear(year: number, cjiEras: CjiEraLite[]): string {
  const mid = `${year}-07-01`;
  const exact = cjiEras.find((e) => e.start <= mid && e.end >= mid);
  if (exact) return exact.cji;
  const overlap = cjiEras.find(
    (e) => Number(e.start.slice(0, 4)) <= year && Number(e.end.slice(0, 4)) >= year
  );
  return overlap ? overlap.cji : 'Supreme Court of India';
}

export default function HeroSection({ baseUrl, annual, cjiEras }: HeroSectionProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const chart = useMemo(() => {
    const W = 720;
    const H = 264;
    const padL = 38;
    const padR = 16;
    const padT = 22;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxY = 66;

    const points = annual.map((d, i) => {
      const x = padL + (i / Math.max(1, annual.length - 1)) * plotW;
      const y = padT + plotH - (d.cb_pct / maxY) * plotH;
      return { ...d, x, y, cji: findCjiForYear(d.year, cjiEras) };
    });

    const linePath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
        : '';

    const byYear = (yr: number) => points.find((p) => p.year === yr);

    return { W, H, padL, padR, padT, padB, plotW, plotH, maxY, points, linePath, areaPath, byYear };
  }, [annual, cjiEras]);

  const activePoint = hoverIdx !== null ? chart.points[hoverIdx] : null;
  const pt1954 = chart.byYear(1954);
  const pt1976 = chart.byYear(1976);
  const pt1979 = chart.byYear(1979);
  const pt2017 = chart.byYear(2017);
  const pt2024 = chart.byYear(2024);

  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-4 sm:px-8 sm:pt-5">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-0">
        {/* Left 8 Columns: Lead Headline, Standfirst, and Unboxed Figure I */}
        <div className="lg:col-span-8 lg:pr-9">
          <h1 className="font-editorial text-[clamp(2.45rem,4.6vw,4.15rem)] font-medium leading-[1.02] tracking-[-0.025em] text-ink">
            How India&apos;s Courts Actually Decide
          </h1>

          <p className="font-editorial mt-3.5 max-w-[58ch] text-[19px] italic leading-[1.48] text-body sm:text-[20.5px]">
            Across seventy-six years of Supreme Court and High Court rulings, constitutional outcomes rarely turn on famous courtroom balancing tests. Most cases are decided at the doorway.
          </p>

          {/* Figure I plotted directly on #F6F3EC newsprint (ZERO card box) */}
          <figure className="mt-6 border-t-2 border-ink pt-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                Figure I · Complete Supreme Court Census (1950–2026)
              </p>
              <div className="font-mono text-[11.5px] tabular-nums text-ink">
                {activePoint ? (
                  <span>
                    <strong className="text-vermilion">{activePoint.year}:</strong>{' '}
                    {activePoint.cb_pct.toFixed(1)}% ({activePoint.cb_count} of {activePoint.total}) · CJI {activePoint.cji}
                  </span>
                ) : (
                  <span className="text-muted">Hover or tap any year for exact readout</span>
                )}
              </div>
            </div>

            <figcaption className="mt-2">
              <h2 className="font-sans text-[17px] font-semibold leading-snug text-ink sm:text-[18.5px]">
                Five-judge Constitution Benches fell from 40% of rulings in the 1950s to barely 1% today
              </h2>
              <p className="mt-1 font-sans text-[13px] text-muted">
                Share of Supreme Court judgments decided by benches of five or more judges, 1950 to 2026 (%)
              </p>
            </figcaption>

            <div className="mt-4">
              <svg
                viewBox={`0 0 ${chart.W} ${chart.H}`}
                className="h-auto w-full select-none overflow-visible"
                role="img"
                aria-label="Annual percentage of Indian Supreme Court judgments decided by five-judge Constitution Benches from 1950 to 2026"
                onMouseLeave={() => setHoverIdx(null)}
              >
                <defs>
                  <linearGradient id="newsprintAreaWash" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#B52E24" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#B52E24" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {/* Horizontal dotted gridlines */}
                {[0, 20, 40, 60].map((tick) => {
                  const y = chart.padT + chart.plotH - (tick / chart.maxY) * chart.plotH;
                  return (
                    <g key={tick}>
                      <line
                        x1={chart.padL}
                        y1={y}
                        x2={chart.W - chart.padR}
                        y2={y}
                        stroke={tick === 0 ? '#141312' : '#D5CEC0'}
                        strokeWidth={tick === 0 ? 1 : 1}
                        strokeDasharray={tick === 0 ? undefined : '2 3'}
                      />
                      <text
                        x={chart.padL - 8}
                        y={y + 3.5}
                        textAnchor="end"
                        className="fill-muted font-mono text-[10px] tabular-nums"
                      >
                        {tick}%
                      </text>
                    </g>
                  );
                })}

                {/* X-axis decade ticks (omit 2020 so 2010 -> 2026 breathes cleanly) */}
                {[1950, 1960, 1970, 1980, 1990, 2000, 2010, 2026].map((yr) => {
                  const pt = chart.byYear(yr);
                  if (!pt) return null;
                  return (
                    <g key={yr}>
                      <line
                        x1={pt.x}
                        y1={chart.padT + chart.plotH}
                        x2={pt.x}
                        y2={chart.padT + chart.plotH + 5}
                        stroke="#141312"
                        strokeWidth="1"
                      />
                      <text
                        x={pt.x}
                        y={chart.padT + chart.plotH + 18}
                        textAnchor={yr === 2026 ? 'end' : yr === 1950 ? 'start' : 'middle'}
                        className="fill-muted font-mono text-[10px] tabular-nums"
                      >
                        {yr}
                      </text>
                    </g>
                  );
                })}

                {/* Animated area and vermilion stroke */}
                <motion.path
                  d={chart.areaPath}
                  fill="url(#newsprintAreaWash)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />
                <motion.path
                  d={chart.linePath}
                  fill="none"
                  stroke="#B52E24"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />

                {/* Direct on-chart typographic annotations with thin pointer lines */}
                {pt1954 && (
                  <g className="pointer-events-none">
                    <line x1={pt1954.x + 4} y1={pt1954.y + 2} x2={pt1954.x + 48} y2={pt1954.y + 2} stroke="#141312" strokeWidth="0.8" />
                    <text x={pt1954.x + 53} y={pt1954.y + 5} className="fill-ink font-sans text-[10.5px] font-semibold">
                      1950s avg: 40.4%
                    </text>
                    <text x={pt1954.x + 53} y={pt1954.y + 18} className="fill-muted font-sans text-[9.5px]">
                      Peak 63.0% in 1954
                    </text>
                  </g>
                )}

                {pt1976 && (
                  <g className="pointer-events-none">
                    <line
                      x1={pt1976.x}
                      y1={pt1976.y - 4}
                      x2={pt1976.x + 14}
                      y2={pt1976.y - 76}
                      stroke="#4F4A43"
                      strokeWidth="0.8"
                      strokeDasharray="2 2"
                    />
                    <circle cx={pt1976.x} cy={pt1976.y} r="2.8" fill="#141312" />
                    <text
                      x={pt1976.x + 18}
                      y={pt1976.y - 74}
                      textAnchor="start"
                      className="fill-ink font-sans text-[10px] font-semibold"
                    >
                      1976 Emergency
                    </text>
                  </g>
                )}

                {pt1979 && (
                  <g className="pointer-events-none">
                    <line x1={pt1979.x} y1={pt1979.y - 4} x2={pt1979.x + 26} y2={pt1979.y - 34} stroke="#4F4A43" strokeWidth="0.8" />
                    <circle cx={pt1979.x} cy={pt1979.y} r="2.8" fill="#141312" />
                    <text x={pt1979.x + 30} y={pt1979.y - 32} className="fill-ink font-sans text-[10px] font-medium">
                      1979 PIL era begins
                    </text>
                  </g>
                )}

                {pt2017 && (
                  <g className="pointer-events-none">
                    <line x1={pt2017.x} y1={pt2017.y - 4} x2={pt2017.x - 16} y2={pt2017.y - 52} stroke="#4F4A43" strokeWidth="0.8" />
                    <circle cx={pt2017.x} cy={pt2017.y} r="2.8" fill="#141312" />
                    <text x={pt2017.x - 18} y={pt2017.y - 56} textAnchor="end" className="fill-ink font-sans text-[10px] font-medium">
                      2017 Puttaswamy
                    </text>
                  </g>
                )}

                {pt2024 && (
                  <g className="pointer-events-none">
                    <line x1={pt2024.x} y1={pt2024.y - 5} x2={pt2024.x} y2={pt2024.y - 32} stroke="#B52E24" strokeWidth="0.9" />
                    <circle cx={pt2024.x} cy={pt2024.y} r="3.2" fill="#B52E24" />
                    <text x={pt2024.x + 6} y={pt2024.y - 36} textAnchor="end" className="fill-vermilion font-sans text-[10.5px] font-semibold">
                      2020s: 1.1%
                    </text>
                  </g>
                )}

                {/* Active hover hairline & dot */}
                {activePoint && (
                  <g className="pointer-events-none">
                    <line
                      x1={activePoint.x}
                      y1={chart.padT}
                      x2={activePoint.x}
                      y2={chart.padT + chart.plotH}
                      stroke="#141312"
                      strokeWidth="1"
                      strokeDasharray="2 2"
                    />
                    <circle
                      cx={activePoint.x}
                      cy={activePoint.y}
                      r="4.5"
                      fill="#B52E24"
                      stroke="#F6F3EC"
                      strokeWidth="1.5"
                    />
                  </g>
                )}

                {/* Invisible vertical hover hit columns across all 76 years */}
                {chart.points.map((pt, idx) => {
                  const colW = chart.plotW / Math.max(1, chart.points.length);
                  return (
                    <rect
                      key={pt.year}
                      x={pt.x - colW / 2}
                      y={chart.padT}
                      width={colW}
                      height={chart.plotH}
                      fill="transparent"
                      className="cursor-crosshair"
                      onMouseEnter={() => setHoverIdx(idx)}
                      onClick={() => setHoverIdx(idx)}
                    />
                  );
                })}
              </svg>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-2.5 font-mono text-[11px] text-muted">
              <span>Source: Complete eSCR census of 38,429 Supreme Court judgments (1950–2026)</span>
              <a
                href={joinUrl(baseUrl, 'studies/art145-evasion/')}
                className="font-medium text-ink transition-colors hover:text-vermilion hover:underline"
              >
                Read Monograph No. 06 →
              </a>
            </div>
          </figure>
        </div>

        {/* Right 4 Columns: Broadsheet Digest ("In This Archive") */}
        <aside className="lg:col-span-4 lg:border-l lg:border-rule lg:pl-8">
          <div className="border-t-2 border-ink pt-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
              In This Archive
            </p>
          </div>

          {/* 2x2 Hairline-Divided Corpus Ledger (ZERO boxes) */}
          <div className="mt-4 grid grid-cols-2 border-y border-rule">
            <div className="border-b border-r border-rule py-3.5 pr-3">
              <p className="font-mono text-2xl font-medium tracking-tight tabular-nums text-ink">
                38,429
              </p>
              <p className="mt-0.5 font-sans text-[12px] text-muted">SC Judgments</p>
            </div>
            <div className="border-b border-rule py-3.5 pl-4">
              <p className="font-mono text-2xl font-medium tracking-tight tabular-nums text-ink">
                2,363
              </p>
              <p className="mt-0.5 font-sans text-[12px] text-muted">Coded Rulings</p>
            </div>
            <div className="border-r border-rule py-3.5 pr-3">
              <p className="font-mono text-2xl font-medium tracking-tight tabular-nums text-ink">
                159,092
              </p>
              <p className="mt-0.5 font-sans text-[12px] text-muted">Legal Articles</p>
            </div>
            <div className="py-3.5 pl-4">
              <p className="font-mono text-2xl font-medium tracking-tight tabular-nums text-ink">
                76 Years
              </p>
              <p className="mt-0.5 font-sans text-[12px] text-muted">1950 to 2026</p>
            </div>
          </div>

          {/* 4 Front-Page Dispatches */}
          <div className="mt-2 divide-y divide-rule">
            {DISPATCHES.map((d) => (
              <a
                key={d.slug}
                href={joinUrl(baseUrl, `studies/${d.slug}/`)}
                className="group block py-4 transition-colors"
              >
                <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
                  {d.no}
                </p>
                <h3 className="font-editorial mt-1 text-[20px] font-medium leading-snug text-ink transition-colors group-hover:text-vermilion">
                  {d.title}
                </h3>
                <p className="mt-1.5 font-sans text-[13.5px] leading-relaxed text-body">
                  <span className="font-mono font-medium tabular-nums text-vermilion">
                    {d.figure}
                  </span>{' '}
                  {d.prose}
                </p>
              </a>
            ))}
          </div>

          <div className="mt-3 border-t border-ink pt-3.5 flex items-center justify-between font-sans text-[13px] font-medium">
            <a
              href="#monographs"
              className="text-ink transition-colors hover:text-vermilion hover:underline"
            >
              Index of 14 Monographs ↓
            </a>
            <a
              href={joinUrl(baseUrl, 'explore/')}
              className="text-vermilion hover:underline"
            >
              Open Data Desk →
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}
