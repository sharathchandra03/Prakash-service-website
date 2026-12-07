"use client";
import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

/** Server HTML contains the final number (SEO, no-JS). The client animates from 0 once visible. */
export function CountUp({ end, decimals = 0, prefix = "", suffix = "" }: { end: number; decimals?: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const [val, setVal] = useState<number | null>(null);

  useEffect(() => {
    if (reduce) return;
    setVal(0);
  }, [reduce]);

  useEffect(() => {
    if (!inView || reduce) return;
    const start = performance.now();
    const dur = 1400;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setVal(end * (1 - Math.pow(1 - p, 4)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, end]);

  const shown = val === null ? end : val;
  return (
    <span ref={ref} className="tabular-nums">
      <span className="sr-only">{prefix}{end.toFixed(decimals)}{suffix}</span>
      <span aria-hidden>{prefix}{shown.toFixed(decimals)}{suffix}</span>
    </span>
  );
}
