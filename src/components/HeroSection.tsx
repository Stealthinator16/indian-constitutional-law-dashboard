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

interface KeyFinding {
  slug: string;
  title: string;
  figure: string;
  prose: string;
}

const KEY_FINDINGS: KeyFinding[] = [
  {
    slug: 'threshold-avoidance',
    title: 'Turned Away at the Door',
    figure: '52.6%',
    prose: 'of government wins exit at preliminary doorways before judges ever weigh the merits.',
  },
  {
    slug: 'uapa-bail',
    title: 'Justice by Geography',
    figure: '48 of 49',
    prose: 'accused lose anti-terror bail under strict review, yet Bombay grants 80% while Patna grants 25%.',
  },
  {
    slug: 'puttaswamy-paradox',
    title: 'The Privacy Paradox',
    figure: '17x',
    prose: 'jump in privacy citations since 2017, while citizen wins outside speech and privacy sit at 12.2%.',
  },
  {
    slug: 'scholarship-audit',
    title: 'The Western Gaze',
    figure: '5.59x',
    prose: 'post-ChatGPT AI surge in fast-track Indian journals, while independent blogs match US and UK peers.',
  },
];

export default function HeroSection({ baseUrl, annual }: HeroSectionProps) {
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
      return { ...d, x, y };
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
  }, [annual]);

  const activePoint = hoverIdx !== null ? chart.points[hoverIdx] : null;
  const pt1954 = chart.byYear(1954);
  const pt1976 = chart.byYear(1976);
  const pt1979 = chart.byYear(1979);

  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-7 sm:px-8 sm:pt-9">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-0">
        {/* Left 8 Columns: Lead Headline, Single Lead Paragraph, and Lead Chart */}
        <div className="lg:col-span-8 lg:pr-10">
          <h1 className="font-editorial text-[clamp(2.4rem,4.5vw,3.85rem)] font-medium leading-[1.04] tracking-[-0.025em] text-ink">
            How India&apos;s Courts Actually Decide
          </h1>

          <p className="font-editorial mt-4 max-w-[58ch] text-[19px] leading-[1.58] text-body">
            Across 38,429 Supreme Court judgments, 23 High Courts, and 159,092 works of legal scholarship, constitutional outcomes rarely turn on famous courtroom balancing tests. Most cases are decided at the doorway.
          </p>

          <figure className="mt-8 border-t border-ink pt-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <figcaption className="font-sans text-[15px] font-medium text-ink">
                Five-judge Constitution Benches as a share of Supreme Court rulings, 1950–2026
              </figcaption>
              <span
                className={`font-sans text-[13.5px] tabular-nums ${
                  activePoint ? 'font-medium text-vermilion' : 'text-muted'
                }`}
              >
                {activePoint
                  ? `${activePoint.year}: ${activePoint.cb_pct.toFixed(1)}% (${activePoint.cb_count} of ${activePoint.total})`
                  : '1950s: 40.4% → 2020s: 1.1%'}
              </span>
            </div>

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
                        strokeWidth={1}
                        strokeDasharray={tick === 0 ? undefined : '2 3'}
                      />
                      <text
                        x={chart.padL - 8}
                        y={y + 3.5}
                        textAnchor="end"
                        className="fill-muted font-sans text-[10.5px] tabular-nums"
                      >
                        {tick}%
                      </text>
                    </g>
                  );
                })}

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
                        className="fill-muted font-sans text-[10.5px] tabular-nums"
                      >
                        {yr}
                      </text>
                    </g>
                  );
                })}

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

                {pt1954 && (
                  <g className="pointer-events-none">
                    <line
                      x1={pt1954.x + 4}
                      y1={pt1954.y + 2}
                      x2={pt1954.x + 42}
                      y2={pt1954.y + 2}
                      stroke="#141312"
                      strokeWidth="0.8"
                    />
                    <text
                      x={pt1954.x + 47}
                      y={pt1954.y + 5}
                      className="fill-ink font-sans text-[11px] font-medium"
                    >
                      1954 peak (63%)
                    </text>
                  </g>
                )}

                {pt1976 && (
                  <g className="pointer-events-none">
                    <line
                      x1={pt1976.x}
                      y1={pt1976.y - 4}
                      x2={pt1976.x + 14}
                      y2={pt1976.y - 72}
                      stroke="#4F4A43"
                      strokeWidth="0.8"
                      strokeDasharray="2 2"
                    />
                    <circle cx={pt1976.x} cy={pt1976.y} r="2.8" fill="#141312" />
                    <text
                      x={pt1976.x + 18}
                      y={pt1976.y - 70}
                      textAnchor="start"
                      className="fill-ink font-sans text-[11px] font-medium"
                    >
                      1976 Emergency
                    </text>
                  </g>
                )}

                {pt1979 && (
                  <g className="pointer-events-none">
                    <line
                      x1={pt1979.x}
                      y1={pt1979.y - 4}
                      x2={pt1979.x + 26}
                      y2={pt1979.y - 34}
                      stroke="#4F4A43"
                      strokeWidth="0.8"
                    />
                    <circle cx={pt1979.x} cy={pt1979.y} r="2.8" fill="#141312" />
                    <text
                      x={pt1979.x + 30}
                      y={pt1979.y - 31}
                      className="fill-ink font-sans text-[11px] font-medium"
                    >
                      1979 PIL era
                    </text>
                  </g>
                )}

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

            <div className="mt-3 flex justify-end">
              <a
                href={joinUrl(baseUrl, 'studies/art145-evasion/')}
                className="font-sans text-[13.5px] font-medium text-ink transition-colors hover:text-vermilion hover:underline"
              >
                Read Study 06: The Vanishing Constitution Bench →
              </a>
            </div>
          </figure>
        </div>

        {/* Right 4 Columns: 4 Key Findings */}
        <aside className="lg:col-span-4 lg:border-l lg:border-rule lg:pl-8">
          <div className="divide-y divide-rule border-t border-ink">
            {KEY_FINDINGS.map((item) => (
              <a
                key={item.slug}
                href={joinUrl(baseUrl, `studies/${item.slug}/`)}
                className="group block py-4 transition-colors"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="font-editorial text-[20px] font-medium leading-snug text-ink transition-colors group-hover:text-vermilion">
                    {item.title}
                  </h2>
                  <span className="shrink-0 font-sans text-[15px] font-medium tabular-nums text-vermilion">
                    {item.figure}
                  </span>
                </div>
                <p className="mt-1.5 font-sans text-[13.5px] leading-relaxed text-muted">
                  {item.prose}
                </p>
              </a>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-rule pt-4 font-sans text-[13.5px] font-medium">
            <a
              href="#studies"
              className="text-ink transition-colors hover:text-vermilion hover:underline"
            >
              Browse all 14 studies ↓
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
