import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { StoryChapter } from '../data/stories';

export interface AnnualPoint {
  year: number;
  total: number;
  cb_count: number;
  cb_pct: number;
}

interface ResearchHomeProps {
  stories: StoryChapter[];
  annualSeries: AnnualPoint[];
  baseUrl: string;
}

const UAPA_COURTS = [
  { name: 'Bombay HC', pct: 80.0, granted: 12, total: 15, tone: 'high' as const },
  { name: 'Gauhati HC', pct: 76.9, granted: 10, total: 13, tone: 'high' as const },
  { name: 'Supreme Court', pct: 71.4, granted: 10, total: 14, tone: 'mid' as const },
  { name: 'Calcutta HC', pct: 50.0, granted: 5, total: 10, tone: 'mid' as const },
  { name: 'J&K & Ladakh HC', pct: 50.0, granted: 5, total: 10, tone: 'mid' as const },
  { name: 'Delhi HC', pct: 42.3, granted: 11, total: 26, tone: 'mid' as const },
  { name: 'Karnataka HC', pct: 37.5, granted: 6, total: 16, tone: 'low' as const },
  { name: 'Punjab & Haryana HC', pct: 28.6, granted: 4, total: 14, tone: 'low' as const },
  { name: 'Patna HC', pct: 25.0, granted: 4, total: 16, tone: 'low' as const },
];

const DOORWAY_GATES = [
  { label: 'Strict anti-terror bail gate', pct: 98 },
  { label: 'National-security hands-off review', pct: 92 },
  { label: 'Welfare right recast as policy', pct: 85 },
  { label: 'Individual religious-essentiality gate', pct: 75 },
];

const PUTTASWAMY_OUTCOMES = [
  { label: 'Core speech & privacy wins', pct: 43.1, color: '#274856' },
  { label: 'Non-core wins', pct: 12.2, color: '#B52E24' },
  { label: 'Strict proof in welfare', pct: 5.0, color: '#9E9689' },
];

const REMAINING_STUDY_IDS = [
  'p07_exec_court',
  'p01_ser',
  'p02_erp',
  'p04_core_periphery',
  'p08_hc_emergency',
  'p09_fact_finding',
  'p10_guidelines',
  'p05_pil',
  'p12_judges',
  'ext_scholarship_audit',
];

function joinBase(baseUrl: string, path: string): string {
  const cleanBase = (baseUrl || '/').replace(/\/+$/, '');
  const cleanPath = path.replace(/^\/+/, '');
  return `${cleanBase}/${cleanPath}`;
}

function AnnualConstitutionBenchChart({ annualSeries }: { annualSeries: AnnualPoint[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!annualSeries.length) return null;

  const width = 720;
  const height = 240;
  const padLeft = 36;
  const padRight = 14;
  const padTop = 26;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxPct = 68;

  const minYear = annualSeries[0].year;
  const maxYear = annualSeries[annualSeries.length - 1].year;
  const yearSpan = Math.max(1, maxYear - minYear);

  const xOfYear = (year: number) => padLeft + ((year - minYear) / yearSpan) * plotW;
  const yOfPct = (pct: number) => padTop + plotH - (pct / maxPct) * plotH;

  const pts = annualSeries.map((row) => ({
    ...row,
    x: xOfYear(row.year),
    y: yOfPct(row.cb_pct),
  }));

  const linePath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const baseY = padTop + plotH;
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(1)} ${baseY} Z`;

  const pt1954 = pts.find((p) => p.year === 1954);
  const pt1976 = pts.find((p) => p.year === 1976);
  const pt1979 = pts.find((p) => p.year === 1979);
  const active = hoveredIdx !== null ? pts[hoveredIdx] : null;

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const clampedX = Math.min(padLeft + plotW, Math.max(padLeft, relX));
    const approxYear = minYear + ((clampedX - padLeft) / plotW) * yearSpan;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < pts.length; i++) {
      const d = Math.abs(pts[i].year - approxYear);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    setHoveredIdx(bestIdx);
  };

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full select-none overflow-visible"
      role="img"
      aria-label="Annual share of Supreme Court judgments decided by five-judge Constitution Benches from 1950 to 2026"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoveredIdx(null)}
    >
      <defs>
        <linearGradient id="homeCbArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B52E24" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#B52E24" stopOpacity="0.01" />
        </linearGradient>
      </defs>

      {[0, 20, 40, 60].map((tick) => {
        const y = yOfPct(tick);
        return (
          <g key={tick}>
            <line
              x1={padLeft}
              y1={y}
              x2={padLeft + plotW}
              y2={y}
              stroke={tick === 0 ? '#141312' : '#D5CEC0'}
              strokeWidth={tick === 0 ? 1 : 0.8}
              strokeDasharray={tick === 0 ? undefined : '2 3'}
            />
            <text
              x={padLeft - 7}
              y={y + 3.5}
              textAnchor="end"
              className="fill-muted font-sans text-[10.5px] tabular-nums"
            >
              {tick}%
            </text>
          </g>
        );
      })}

      {[1950, 1965, 1980, 1995, 2010, 2026].map((yr) => (
        <text
          key={yr}
          x={xOfYear(yr)}
          y={height - 6}
          textAnchor={yr === 1950 ? 'start' : yr === 2026 ? 'end' : 'middle'}
          className="fill-muted font-sans text-[10.5px] tabular-nums"
        >
          {yr}
        </text>
      ))}

      <text
        x={padLeft + plotW}
        y={14}
        textAnchor="end"
        className={`font-sans text-[11.5px] tabular-nums ${active ? 'fill-ink font-medium' : 'fill-muted'}`}
      >
        {active
          ? `${active.year} · ${active.cb_pct.toFixed(1)}% (${active.cb_count} of ${active.total})`
          : '1950–2026'}
      </text>

      <path d={areaPath} fill="url(#homeCbArea)" />
      <path
        d={linePath}
        pathLength={1}
        fill="none"
        stroke="#B52E24"
        strokeWidth="2"
        strokeLinejoin="round"
        className="svg-line-draw"
      />

      {pt1954 && (
        <g>
          <circle cx={pt1954.x} cy={pt1954.y} r="3" fill="#B52E24" />
          <line
            x1={pt1954.x + 4}
            y1={pt1954.y}
            x2={pt1954.x + 22}
            y2={pt1954.y - 4}
            stroke="#4F4A43"
            strokeWidth="0.9"
          />
          <text
            x={pt1954.x + 26}
            y={pt1954.y - 1}
            className="fill-muted font-sans text-[10.5px] tabular-nums"
          >
            1954 peak (63%)
          </text>
        </g>
      )}

      {pt1976 && (
        <g>
          <line
            x1={pt1976.x}
            y1={pt1976.y - 4}
            x2={pt1976.x}
            y2={pt1976.y - 54}
            stroke="#9E9689"
            strokeWidth="0.9"
            strokeDasharray="2 2"
          />
          <circle cx={pt1976.x} cy={pt1976.y} r="2.6" fill="#274856" />
          <text
            x={pt1976.x}
            y={pt1976.y - 59}
            textAnchor="middle"
            className="fill-muted font-sans text-[10.5px]"
          >
            1976 Emergency
          </text>
        </g>
      )}

      {pt1979 && (
        <g>
          <line
            x1={pt1979.x}
            y1={pt1979.y - 4}
            x2={pt1979.x + 26}
            y2={pt1979.y - 30}
            stroke="#9E9689"
            strokeWidth="0.9"
          />
          <circle cx={pt1979.x} cy={pt1979.y} r="2.6" fill="#274856" />
          <text
            x={pt1979.x + 30}
            y={pt1979.y - 27}
            className="fill-muted font-sans text-[10.5px]"
          >
            1979 PIL era
          </text>
        </g>
      )}

      {active && (
        <g>
          <line
            x1={active.x}
            y1={padTop}
            x2={active.x}
            y2={baseY}
            stroke="#141312"
            strokeWidth="0.9"
            strokeDasharray="2 2"
          />
          <circle
            cx={active.x}
            cy={active.y}
            r="4.5"
            fill="#B52E24"
            stroke="#F6F3EC"
            strokeWidth="1.8"
          />
        </g>
      )}
    </svg>
  );
}

function UapaCourtChart() {
  const [hoveredCourt, setHoveredCourt] = useState<string | null>(null);

  return (
    <div className="space-y-2.5">
      {UAPA_COURTS.map((court, idx) => {
        const isHovered = hoveredCourt === court.name;
        const isDimmed = hoveredCourt !== null && !isHovered;
        const barColor =
          court.name === 'Bombay HC'
            ? '#274856'
            : court.name === 'Patna HC'
              ? '#B52E24'
              : court.tone === 'high'
                ? '#274856'
                : court.tone === 'low'
                  ? '#B52E24'
                  : '#9E9689';

        return (
          <div
            key={court.name}
            onMouseEnter={() => setHoveredCourt(court.name)}
            onMouseLeave={() => setHoveredCourt(null)}
            className={`grid cursor-default grid-cols-[142px_1fr_148px] items-center gap-3 py-0.5 transition-opacity sm:grid-cols-[164px_1fr_178px] ${
              isDimmed ? 'opacity-45' : 'opacity-100'
            }`}
          >
            <span
              className={`truncate font-sans text-[13px] ${
                isHovered || court.name === 'Bombay HC' || court.name === 'Patna HC'
                  ? 'font-medium text-ink'
                  : 'text-body'
              }`}
            >
              {court.name}
            </span>

            <div className="relative h-2.5 w-full bg-wash">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${court.pct}%` }}
                transition={{ duration: 0.6, delay: idx * 0.035, ease: [0.22, 1, 0.36, 1] }}
                className="h-full"
                style={{ backgroundColor: barColor }}
              />
            </div>

            <div className="flex items-baseline justify-end gap-1.5 font-sans text-[12.5px] tabular-nums">
              <span
                className="font-medium"
                style={{
                  color:
                    court.name === 'Patna HC'
                      ? '#B52E24'
                      : court.name === 'Bombay HC'
                        ? '#274856'
                        : '#141312',
                }}
              >
                {court.pct.toFixed(1)}%
              </span>
              <span
                className={`text-[11.5px] text-muted transition-opacity ${
                  isHovered ? 'opacity-100' : 'opacity-0 sm:opacity-65'
                }`}
              >
                ({court.granted} of {court.total} granted)
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ThresholdDoorwayChart() {
  const [hoveredGate, setHoveredGate] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex h-8 w-full bg-wash">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '52.6%' }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-full items-center justify-between border-r border-paper bg-vermilion px-3 font-sans text-[12px] font-medium tabular-nums text-paper"
          >
            <span className="truncate">Turned away at the doorway</span>
            <span className="ml-2 shrink-0">52.6%</span>
          </motion.div>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '47.4%' }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-full items-center justify-between bg-slate px-3 font-sans text-[12px] font-medium tabular-nums text-paper"
          >
            <span className="truncate">Decided on the merits</span>
            <span className="ml-2 shrink-0">47.4%</span>
          </motion.div>
        </div>
      </div>

      <div className="space-y-2.5">
        {DOORWAY_GATES.map((gate, idx) => {
          const isHovered = hoveredGate === gate.label;
          const isDimmed = hoveredGate !== null && !isHovered;
          return (
            <div
              key={gate.label}
              onMouseEnter={() => setHoveredGate(gate.label)}
              onMouseLeave={() => setHoveredGate(null)}
              className={`grid cursor-default grid-cols-[minmax(0,1fr)_120px_42px] items-center gap-3 transition-opacity sm:grid-cols-[240px_1fr_44px] ${
                isDimmed ? 'opacity-45' : 'opacity-100'
              }`}
            >
              <span
                className={`truncate font-sans text-[13px] ${
                  isHovered ? 'font-medium text-ink' : 'text-body'
                }`}
              >
                {gate.label}
              </span>
              <div className="h-2 w-full bg-wash">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${gate.pct}%` }}
                  transition={{ duration: 0.6, delay: 0.1 + idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full"
                  style={{ backgroundColor: idx === 0 ? '#B52E24' : '#4F4A43' }}
                />
              </div>
              <span className="text-right font-sans text-[12.5px] font-medium tabular-nums text-ink">
                {gate.pct}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PuttaswamyParadoxChart() {
  const [hoverSide, setHoverSide] = useState<'left' | 'right' | null>(null);

  return (
    <div className="grid items-end gap-8 sm:grid-cols-12">
      <div
        className="sm:col-span-5"
        onMouseEnter={() => setHoverSide('left')}
        onMouseLeave={() => setHoverSide(null)}
      >
        <svg
          viewBox="0 0 260 132"
          className="h-auto w-full overflow-visible"
          role="img"
          aria-label="Proportionality citations rising from 1.0% pre-2017 to 17.2% post-2017"
        >
          <line x1="28" y1="106" x2="232" y2="106" stroke="#D5CEC0" strokeWidth="1" />
          <path
            d="M 48 100 L 208 26"
            pathLength={1}
            fill="none"
            stroke="#B52E24"
            strokeWidth={hoverSide === 'left' ? 2.8 : 2.2}
            className="svg-line-draw"
          />
          <circle cx="48" cy="100" r="4" fill="#F6F3EC" stroke="#B52E24" strokeWidth="2" />
          <circle cx="208" cy="26" r="4.5" fill="#B52E24" />

          <text
            x="48"
            y="89"
            textAnchor="middle"
            className="fill-ink font-sans text-[12px] font-medium tabular-nums"
          >
            1.0%
          </text>
          <text
            x="48"
            y="122"
            textAnchor="middle"
            className="fill-muted font-sans text-[11px]"
          >
            Pre-2017
          </text>

          <text
            x="208"
            y="16"
            textAnchor="middle"
            className="fill-vermilion font-sans text-[13px] font-medium tabular-nums"
          >
            17.2%
          </text>
          <text
            x="208"
            y="122"
            textAnchor="middle"
            className="fill-muted font-sans text-[11px]"
          >
            Post-2017
          </text>
        </svg>
      </div>

      <div
        className="space-y-4 sm:col-span-7"
        onMouseEnter={() => setHoverSide('right')}
        onMouseLeave={() => setHoverSide(null)}
      >
        {PUTTASWAMY_OUTCOMES.map((item, idx) => (
          <div key={item.label} className="space-y-1">
            <div className="flex items-baseline justify-between gap-3 font-sans text-[13px]">
              <span className={idx === 1 ? 'font-medium text-ink' : 'text-body'}>
                {item.label}
              </span>
              <span
                className="font-medium tabular-nums"
                style={{ color: idx === 1 ? '#B52E24' : '#141312' }}
              >
                {item.pct.toFixed(1)}%
              </span>
            </div>
            <div className="h-2.5 w-full bg-wash">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(item.pct / 50) * 100}%` }}
                transition={{ duration: 0.6, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                className="h-full"
                style={{ backgroundColor: item.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ResearchHome({
  stories,
  annualSeries,
  baseUrl,
}: ResearchHomeProps) {
  const storyById = new Map(stories.map((s) => [s.studyId, s]));
  const remainingStories = REMAINING_STUDY_IDS.map((id) => storyById.get(id)).filter(
    (s): s is StoryChapter => Boolean(s)
  );

  return (
    <div>
      {/* Part A: 4 Interactive Visual Findings */}
      <section aria-label="Featured empirical findings">
        <article className="border-t border-rule py-12">
          <a
            href={joinBase(baseUrl, 'studies/art145-evasion/')}
            className="group block font-editorial text-[23px] leading-[1.32] tracking-[-0.01em] text-ink transition-colors hover:text-vermilion sm:text-[25px]"
          >
            Five-judge Constitution Benches decided 40% of Supreme Court rulings in the 1950s; today they decide barely 1%.{' '}
            <span
              className="inline-block font-sans text-[19px] text-muted transition-all group-hover:translate-x-0.5 group-hover:text-vermilion"
              aria-hidden="true"
            >
              →
            </span>
          </a>
          <div className="mt-6">
            <AnnualConstitutionBenchChart annualSeries={annualSeries} />
          </div>
        </article>

        <article className="border-t border-rule py-12">
          <a
            href={joinBase(baseUrl, 'studies/uapa-bail/')}
            className="group block font-editorial text-[23px] leading-[1.32] tracking-[-0.01em] text-ink transition-colors hover:text-vermilion sm:text-[25px]"
          >
            Under the same anti-terror law, bail grants swing from 80% in the Bombay High Court down to 25% in Patna.{' '}
            <span
              className="inline-block font-sans text-[19px] text-muted transition-all group-hover:translate-x-0.5 group-hover:text-vermilion"
              aria-hidden="true"
            >
              →
            </span>
          </a>
          <div className="mt-6">
            <UapaCourtChart />
          </div>
        </article>

        <article className="border-t border-rule py-12">
          <a
            href={joinBase(baseUrl, 'studies/threshold-avoidance/')}
            className="group block font-editorial text-[23px] leading-[1.32] tracking-[-0.01em] text-ink transition-colors hover:text-vermilion sm:text-[25px]"
          >
            More than half of all government courtroom victories end at preliminary doorways before judges ever weigh the evidence.{' '}
            <span
              className="inline-block font-sans text-[19px] text-muted transition-all group-hover:translate-x-0.5 group-hover:text-vermilion"
              aria-hidden="true"
            >
              →
            </span>
          </a>
          <div className="mt-6">
            <ThresholdDoorwayChart />
          </div>
        </article>

        <article className="border-t border-rule py-12">
          <a
            href={joinBase(baseUrl, 'studies/puttaswamy-paradox/')}
            className="group block font-editorial text-[23px] leading-[1.32] tracking-[-0.01em] text-ink transition-colors hover:text-vermilion sm:text-[25px]"
          >
            After the 2017 privacy ruling, proportionality citations jumped seventeen-fold, yet citizens invoking it outside speech and privacy win barely one in eight cases.{' '}
            <span
              className="inline-block font-sans text-[19px] text-muted transition-all group-hover:translate-x-0.5 group-hover:text-vermilion"
              aria-hidden="true"
            >
              →
            </span>
          </a>
          <div className="mt-6">
            <PuttaswamyParadoxChart />
          </div>
        </article>
      </section>

      {/* Part B: Remaining 10 Research Findings */}
      <section
        aria-label="Additional research findings"
        className="divide-y divide-rule border-t border-ink pt-2"
      >
        {remainingStories.map((story) => (
          <a
            key={story.studyId}
            href={joinBase(baseUrl, `studies/${story.slug}/`)}
            className="group flex items-baseline justify-between gap-6 py-6"
          >
            <span className="font-editorial text-[20.5px] leading-[1.42] text-ink transition-colors group-hover:text-vermilion sm:text-[21.5px]">
              {story.oneLineHook}
            </span>
            <span
              className="shrink-0 font-sans text-[16px] text-muted transition-all group-hover:translate-x-0.5 group-hover:text-vermilion"
              aria-hidden="true"
            >
              →
            </span>
          </a>
        ))}
      </section>
    </div>
  );
}
