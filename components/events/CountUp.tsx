"use client";

import { useEffect, useRef, useState } from "react";

// "12,000+" or "$120M+": the number ticks up from zero the first time it scrolls into view.
export default function CountUp({ value, className, style }: { value: string; className?: string; style?: React.CSSProperties }) {
  const m = value.match(/^(\D*)([\d,]+)(.*)$/);
  const prefix = m?.[1] ?? "";
  const target = m ? parseInt(m[2].replace(/,/g, ""), 10) : 0;
  const suffix = m?.[3] ?? "";
  const useCommas = !!m && m[2].includes(",");
  const [n, setN] = useState(target); // server render and no-JS show the final number
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !m || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setN(0);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const dur = 1800;
      const tick = (now: number) => {
        const k = Math.min(1, (now - t0) / dur);
        setN(Math.round(target * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <p ref={ref} className={className} style={style} aria-label={value}><span aria-hidden="true" style={{ fontVariantNumeric: "tabular-nums" }}>{prefix}{useCommas ? n.toLocaleString("en-US") : n}{suffix}</span></p>;
}
