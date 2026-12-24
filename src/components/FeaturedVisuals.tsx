import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface FeaturedVisualsProps {
  baseUrl: string;
}

function joinUrl(baseUrl: string, path: string) {
  const b = baseUrl.replace(/\/+$/, '');
  const p = path.replace(/^\/+/, '');
  return `${b}/${p}`;
}

interface DoorwayRow {
  id: string;
  label: React.ReactNode;
  pct: number;
}

const DOORWAY_MECHANISMS: DoorwayRow[] = [
  {
    id: 'watali',
    label: (
      <>
        Strict <em>Watali</em> anti-terror bail gate
      </>
    ),
    pct: 98.0,
  },
  {
    id: 'periphery',
    label: 'Periphery national-security deference',
    pct: 92.2,
  },
  {
    id: 'ser',
    label: 'Socio-economic right-to-policy reframing',
    pct: 85.0,
  },
  {
    id: 'erp',
    label: 'Essential religious practice threshold gate',
    pct: 75.0,
  },
];

const UAPA_COURTS = [
  { court: 'Bombay HC', pct: 80.0, detail: '12 of 15', isSC: false },
  { court: 'Gauhati HC', pct: 76.9, detail: '10 of 13', isSC: false },
  { court: 'Supreme Court', pct: 71.4, detail: '10 of 14', isSC: true },
  { court: 'Calcutta HC', pct: 50.0, detail: '5 of 10', isSC: false },
  { court: 'J&K & Ladakh HC', pct: 50.0, detail: '5 of 10', isSC: false },
  { court: 'Delhi HC', pct: 42.3, detail: '11 of 26', isSC: false },
  { court: 'Karnataka HC', pct: 37.5, detail: '6 of 16', isSC: false },
  { court: 'Punjab & Haryana HC', pct: 28.6, detail: '4 of 14', isSC: false },
  { court: 'Patna HC', pct: 25.0, detail: '4 of 16', isSC: false },
];

type GeoMode = 'uapa' | 'demolitions' | 'guidelines';

export default function FeaturedVisuals({ baseUrl }: FeaturedVisualsProps) {
  const [geoMode, setGeoMode] = useState<GeoMode>('uapa');

  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-20 sm:px-8 sm:pt-24">
      {/* Spread 1: Turned Away at the Door */}
      <div className="border-t border-ink pt-7">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 className="font-editorial text-[30px] font-medium leading-[1.12] tracking-[-0.02em] text-ink sm:text-[34px]">
              Turned Away at the Door
            </h2>
            <p className="font-editorial mt-4 text-[17.5px] leading-[1.68] text-body">
              Across 1,531 harmonized records spanning welfare, religious freedom, anti-terror bail, and executive prerogative, the State rarely wins by proving necessity on the record. More than half of all government victories end at a preliminary doorway before merits balancing ever begins.
            </p>
            <a
              href={joinUrl(baseUrl, 'studies/threshold-avoidance/')}
              className="mt-5 inline-block border-b border-ink pb-0.5 font-sans text-[13.5px] font-medium text-ink transition-colors hover:border-vermilion hover:text-vermilion"
            >
              Read Study 11 →
            </a>
          </div>

          <div className="lg:col-span-8">
            <p className="font-sans text-[15px] font-medium text-ink">
              How the government wins constitutional cases (704 State victories)
            </p>

            <div className="mt-4">
              <div className="flex items-baseline justify-between font-sans text-[13px] tabular-nums">
                <span className="font-medium text-vermilion">
                  Threshold exits · 52.6% (370 wins)
                </span>
                <span className="text-slate">
                  Merits balancing · 47.4% (334 wins)
                </span>
              </div>
              <div className="mt-2 flex h-7 w-full bg-wash">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: '52.6%' }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full bg-vermilion"
                />
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: '47.4%' }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full border-l border-paper bg-slate"
                />
              </div>
            </div>

            <div className="mt-7 divide-y divide-rule border-t border-rule">
              {DOORWAY_MECHANISMS.map((row, idx) => (
                <div
                  key={row.id}
                  className="grid grid-cols-12 items-center gap-3 py-3"
                >
                  <span className="col-span-5 font-sans text-[13.5px] text-ink">
                    {row.label}
                  </span>
                  <div className="col-span-5 flex items-center">
                    <div className="h-2.5 w-full bg-wash">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${row.pct}%` }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.7 }}
                        className={`h-full ${idx === 0 ? 'bg-vermilion' : 'bg-ink/80'}`}
                      />
                    </div>
                  </div>
                  <span
                    className={`col-span-2 text-right font-sans text-[13.5px] font-medium tabular-nums ${
                      idx === 0 ? 'text-vermilion' : 'text-ink'
                    }`}
                  >
                    {row.pct.toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Spread 2: Justice by Geography */}
      <div className="mt-20 border-t border-ink pt-7">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 className="font-editorial text-[30px] font-medium leading-[1.12] tracking-[-0.02em] text-ink sm:text-[34px]">
              Justice by Geography
            </h2>
            <p className="font-editorial mt-4 text-[17.5px] leading-[1.68] text-body">
              Under the same national statutes and constitutional articles, a citizen&apos;s odds of personal liberty swing dramatically depending on which High Court hears the petition, and whether the case ever reaches New Delhi.
            </p>

            <div className="mt-6 flex flex-col items-start gap-2.5 border-t border-rule pt-4 font-sans text-[13.5px]">
              {[
                { id: 'uapa', label: 'Anti-Terror Bail (UAPA High Courts)' },
                { id: 'demolitions', label: 'Demolition Relief (SC 90% vs HC 14%)' },
                { id: 'guidelines', label: 'Arrest Guidelines (HC 91% Paper Only)' },
              ].map((tab) => {
                const active = geoMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGeoMode(tab.id as GeoMode)}
                    className={`border-b pb-0.5 text-left transition-colors ${
                      active
                        ? 'border-vermilion font-medium text-vermilion'
                        : 'border-transparent text-body hover:border-ink hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 font-sans text-[13.5px] font-medium">
              {geoMode === 'uapa' && (
                <a
                  href={joinUrl(baseUrl, 'studies/uapa-bail/')}
                  className="inline-block border-b border-ink pb-0.5 text-ink transition-colors hover:border-vermilion hover:text-vermilion"
                >
                  Read Study 03 →
                </a>
              )}
              {geoMode === 'demolitions' && (
                <a
                  href={joinUrl(baseUrl, 'studies/hc-emergencies/')}
                  className="inline-block border-b border-ink pb-0.5 text-ink transition-colors hover:border-vermilion hover:text-vermilion"
                >
                  Read Study 08 →
                </a>
              )}
              {geoMode === 'guidelines' && (
                <a
                  href={joinUrl(baseUrl, 'studies/guidelines-impunity/')}
                  className="inline-block border-b border-ink pb-0.5 text-ink transition-colors hover:border-vermilion hover:text-vermilion"
                >
                  Read Study 10 →
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-8">
            {geoMode === 'uapa' && (
              <div>
                <p className="font-sans text-[15px] font-medium text-ink">
                  Anti-terror bail grant rate by court, 2019–2026 (136 decided orders)
                </p>

                <div className="mt-5">
                  <svg
                    viewBox="0 0 640 285"
                    className="h-auto w-full overflow-visible"
                    role="img"
                    aria-label="Dot plot comparing UAPA bail grant rates from 25 percent in Patna High Court to 80 percent in Bombay High Court"
                  >
                    {[0, 25, 50, 75, 100].map((tick) => {
                      const x = 155 + (tick / 100) * 340;
                      return (
                        <g key={tick}>
                          <line
                            x1={x}
                            y1="14"
                            x2={x}
                            y2="255"
                            stroke={tick === 50 ? '#141312' : '#D5CEC0'}
                            strokeWidth={tick === 50 ? 1 : 0.9}
                            strokeDasharray="2 3"
                          />
                          <text
                            x={x}
                            y="272"
                            textAnchor="middle"
                            className="fill-muted font-sans text-[10.5px] tabular-nums"
                          >
                            {tick}%
                          </text>
                        </g>
                      );
                    })}

                    <rect
                      x={155 + 0.25 * 340}
                      y="14"
                      width={(0.8 - 0.25) * 340}
                      height="241"
                      fill="#ECE6DA"
                      fillOpacity="0.55"
                    />

                    <text
                      x="634"
                      y="10"
                      textAnchor="end"
                      className="fill-muted font-sans text-[10.5px]"
                    >
                      Granted (n)
                    </text>

                    {UAPA_COURTS.map((row, idx) => {
                      const y = 26 + idx * 27;
                      const xDot = 155 + (row.pct / 100) * 340;
                      const dotColor = row.isSC
                        ? '#274856'
                        : row.pct <= 38
                        ? '#B52E24'
                        : '#141312';
                      return (
                        <g key={row.court}>
                          <line
                            x1="155"
                            y1={y}
                            x2={xDot}
                            y2={y}
                            stroke={dotColor}
                            strokeWidth="1.2"
                            strokeOpacity="0.45"
                          />
                          <text
                            x="145"
                            y={y + 4}
                            textAnchor="end"
                            className={`font-sans text-[12px] ${
                              row.isSC ? 'fill-slate font-medium' : 'fill-ink'
                            }`}
                          >
                            {row.court}
                          </text>
                          <motion.circle
                            cx={xDot}
                            cy={y}
                            r={row.isSC ? 5.5 : 4.8}
                            fill={dotColor}
                            initial={{ opacity: 0, scale: 0.4 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.4, delay: idx * 0.03, ease: 'easeOut' }}
                          />
                          <text
                            x="634"
                            y={y + 4}
                            textAnchor="end"
                            className="fill-ink font-sans text-[11.5px] font-medium tabular-nums"
                          >
                            {row.pct.toFixed(0)}%{' '}
                            <tspan className="fill-muted font-normal text-[10.5px]">({row.detail})</tspan>
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            )}

            {geoMode === 'demolitions' && (
              <div>
                <p className="font-sans text-[15px] font-medium text-ink">
                  Non-COVID emergency relief rate, 2019–2026 (108 rulings)
                </p>

                <div className="mt-5 space-y-5 border-t border-rule pt-5">
                  {[
                    { label: 'Supreme Court: Demolition Challenges', pct: 90.0, accent: '#274856', note: 'Intervened in 9 of 10 demolition petitions' },
                    { label: 'High Courts: Demolition Challenges', pct: 14.3, accent: '#B52E24', note: 'Intervened in barely 1 in 7 demolition challenges' },
                    { label: 'Supreme Court: All Non-COVID Emergencies', pct: 82.4, accent: '#141312', note: '28 of 34 urgent petitions granted relief' },
                    { label: 'High Courts: All Non-COVID Emergencies', pct: 59.5, accent: '#9E9689', note: '44 of 74 urgent petitions granted relief' },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-sans text-[13.5px] font-medium text-ink">
                          {item.label}
                        </span>
                        <span
                          className="font-sans text-[14px] font-medium tabular-nums"
                          style={{ color: item.accent }}
                        >
                          {item.pct.toFixed(1)}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-3 w-full bg-wash">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.pct}%` }}
                          transition={{ duration: 0.65 }}
                          className="h-full"
                          style={{ backgroundColor: item.accent }}
                        />
                      </div>
                      <p className="mt-1 font-sans text-[12.5px] text-muted">{item.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {geoMode === 'guidelines' && (
              <div>
                <p className="font-sans text-[15px] font-medium text-ink">
                  Follow-on enforcement of arrest guidelines, 2014–2026 (155 orders)
                </p>

                <div className="mt-5 space-y-5 border-t border-rule pt-5">
                  {[
                    { label: 'High Courts: Paper Reiteration Only', pct: 90.9, accent: '#B52E24', note: 'Courts recite existing rules without sanctioning offending officers' },
                    { label: 'All Courts Combined: Paper Reiteration Only', pct: 76.8, accent: '#141312', note: '119 of 155 follow-on enforcement orders' },
                    { label: 'Supreme Court: Paper Reiteration Only', pct: 26.5, accent: '#274856', note: 'Far more likely to grant individual relief than High Courts' },
                    { label: 'All Courts: Contempt or Prosecution Ordered', pct: 1.3, accent: '#9E9689', note: 'Just 2 of 155 follow-on orders imposed personal legal sanctions' },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-sans text-[13.5px] font-medium text-ink">
                          {item.label}
                        </span>
                        <span
                          className="font-sans text-[14px] font-medium tabular-nums"
                          style={{ color: item.accent }}
                        >
                          {item.pct.toFixed(1)}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-3 w-full bg-wash">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.pct}%` }}
                          transition={{ duration: 0.65 }}
                          className="h-full"
                          style={{ backgroundColor: item.accent }}
                        />
                      </div>
                      <p className="mt-1 font-sans text-[12.5px] text-muted">{item.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Spread 3: The Puttaswamy Paradox */}
      <div className="mt-20 border-t border-ink pt-7">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 className="font-editorial text-[30px] font-medium leading-[1.12] tracking-[-0.02em] text-ink sm:text-[34px]">
              The <em>Puttaswamy</em> Paradox
            </h2>
            <p className="font-editorial mt-4 text-[17.5px] leading-[1.68] text-body">
              After the nine-judge privacy ruling in 2017, proportionality citations surged seventeen-fold. Yet outside core speech and privacy disputes, citizens who invoke the doctrine win barely one in eight cases, and welfare benches demand strict proof in just one of twenty.
            </p>
            <a
              href={joinUrl(baseUrl, 'studies/puttaswamy-paradox/')}
              className="mt-5 inline-block border-b border-ink pb-0.5 font-sans text-[13.5px] font-medium text-ink transition-colors hover:border-vermilion hover:text-vermilion"
            >
              Read Study 13 →
            </a>
          </div>

          <div className="lg:col-span-8">
            <div className="grid gap-8 sm:grid-cols-12">
              {/* Left 5 cols: Direct 17x Citation Slope */}
              <div className="sm:col-span-5 sm:border-r sm:border-rule sm:pr-6">
                <p className="font-sans text-[14.5px] font-medium text-ink">
                  Rulings citing proportionality
                </p>

                <svg
                  viewBox="0 0 220 175"
                  className="mt-4 h-auto w-full overflow-visible"
                  role="img"
                  aria-label="Slope chart showing proportionality citations jumping from 1.0 percent before 2017 to 17.2 percent after 2017"
                >
                  <line x1="52" y1="24" x2="52" y2="144" stroke="#D5CEC0" strokeWidth="1" />
                  <line x1="184" y1="24" x2="184" y2="144" stroke="#D5CEC0" strokeWidth="1" />
                  <line x1="52" y1="144" x2="184" y2="144" stroke="#141312" strokeWidth="1" />

                  <motion.line
                    x1="52"
                    y1="138"
                    x2="184"
                    y2="34"
                    stroke="#B52E24"
                    strokeWidth="2.4"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                  <circle cx="52" cy="138" r="4" fill="#141312" />
                  <circle cx="184" cy="34" r="4.5" fill="#B52E24" />

                  <text x="40" y="141" textAnchor="end" className="fill-ink font-sans text-[11.5px] font-medium tabular-nums">
                    1.0%
                  </text>
                  <text x="184" y="21" textAnchor="middle" className="fill-vermilion font-sans text-[12px] font-semibold tabular-nums">
                    17.2%
                  </text>

                  <rect x="92" y="51" width="32" height="16" fill="#F6F3EC" />
                  <text x="108" y="63" textAnchor="middle" className="fill-vermilion font-sans text-[11.5px] font-semibold">
                    17x
                  </text>

                  <text x="52" y="162" textAnchor="middle" className="fill-muted font-sans text-[10.5px]">
                    Pre-2017
                  </text>
                  <text x="184" y="162" textAnchor="middle" className="fill-muted font-sans text-[10.5px]">
                    Post-2017
                  </text>
                </svg>
              </div>

              {/* Right 7 cols: Outcomes & Evidentiary Teeth */}
              <div className="sm:col-span-7">
                <p className="font-sans text-[14.5px] font-medium text-ink">
                  Citizen win rate and proof required (937 cases)
                </p>

                <div className="mt-5 space-y-4">
                  {[
                    { label: 'Welfare benches reciting formula', val: 80.0, display: '80.0%', color: '#9E9689' },
                    { label: 'Citizen wins: Core speech & privacy', val: 43.1, display: '43.1%', color: '#274856' },
                    { label: 'Citizen wins: Outside core rights', val: 12.2, display: '12.2%', color: '#B52E24' },
                    { label: 'Strict proof demanded in welfare', val: 5.0, display: '5.0% (1 in 20)', color: '#141312' },
                  ].map((b) => (
                    <div key={b.label}>
                      <div className="flex items-baseline justify-between gap-2 text-[13.5px]">
                        <span className="font-sans text-ink">{b.label}</span>
                        <span
                          className="font-sans font-medium tabular-nums"
                          style={{ color: b.color }}
                        >
                          {b.display}
                        </span>
                      </div>
                      <div className="mt-1 h-2.5 w-full bg-wash">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${b.val}%` }}
                          viewport={{ once: true, amount: 0.3 }}
                          transition={{ duration: 0.75 }}
                          className="h-full"
                          style={{ backgroundColor: b.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
