import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

interface CounterItem {
  target: number;
  label: string;
  sublabel: string;
}

const COUNTERS: CounterItem[] = [
  {
    target: 38429,
    label: 'Supreme Court Judgments',
    sublabel: 'Complete 1950 to 2026 archive census',
  },
  {
    target: 159092,
    label: 'Legal Articles Audited',
    sublabel: 'Across 162 Indian, US & UK venues',
  },
  {
    target: 76,
    label: 'Years of Constitutional History',
    sublabel: 'From the founding bench to 2026',
  },
  {
    target: 14,
    label: 'Plain-English Investigations',
    sublabel: 'Each backed by open papers & CSVs',
  },
];

function AnimatedNumber({ target }: { target: number }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState<number>(target);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(target);
      return;
    }

    let frameId = 0;
    const duration = 1100;
    const startTime = performance.now();

    function tick(now: number) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(target * eased));
      if (t < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplay(target);
      }
    }

    setDisplay(0);
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {display.toLocaleString('en-US')}
    </span>
  );
}

export default function CounterStrip() {
  return (
    <section className="border-b border-border bg-linen/70">
      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-11">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-8">
          {COUNTERS.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="border-l-2 border-vermilion/40 pl-4"
            >
              <p className="font-mono text-2xl font-semibold tracking-tight text-ink sm:text-3xl lg:text-[2.1rem]">
                <AnimatedNumber target={item.target} />
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">{item.label}</p>
              <p className="mt-0.5 text-xs text-ink-muted">{item.sublabel}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
