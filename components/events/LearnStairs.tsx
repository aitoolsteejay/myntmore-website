"use client";

import { useEffect, useRef, useState } from "react";

// "What you can learn" as a horizontal staircase: nine steps climbing from left to right, the step's text above its
// tread. The row slides along by itself, one step at a time; touching, scrolling or using the arrows takes over and
// it carries on by itself again after 12 seconds. The steps rise into place the first time the section is seen.
export interface Stair { t: string; color: string; label: string }

const STEP_W = 250; // px, one column
const BASE_H = 44; // px, the lowest block
const RISE = 30; // px each step climbs

export default function LearnStairs({ items }: { items: Stair[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const holdUntil = useRef(0);
  const reduce = useRef(false);

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); } }, { threshold: 0.25 });
    io.observe(el);
    const timer = window.setInterval(() => {
      if (reduce.current || document.hidden || Date.now() < holdUntil.current) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return; // only while it is on screen
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 4) return;
      if (el.scrollLeft >= max - 4) el.scrollTo({ left: 0, behavior: "smooth" });
      else el.scrollBy({ left: STEP_W, behavior: "smooth" });
    }, 2800);
    return () => { io.disconnect(); window.clearInterval(timer); };
  }, []);

  const hold = () => { holdUntil.current = Date.now() + 12000; };
  const nudge = (d: number) => { hold(); track.current?.scrollBy({ left: d * STEP_W, behavior: "smooth" }); };

  return (
    <div>
      <div
        ref={track}
        onPointerDown={hold}
        onWheel={hold}
        onTouchStart={hold}
        className="flex snap-x snap-mandatory items-end gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ minHeight: BASE_H + RISE * (items.length - 1) + 150 }}
        role="list"
        aria-label="What you will learn, step by step"
      >
        {items.map((s, i) => (
          <div key={s.t} role="listitem" className="flex shrink-0 snap-start flex-col justify-end" style={{ width: STEP_W }}>
            <div className="px-1 pb-4">
              <p className="mb-1 text-[11px] font-black uppercase tracking-[0.18em]" style={{ color: s.label }}>Step {String(i + 1).padStart(2, "0")}</p>
              <p className="text-[17px] font-extrabold leading-snug" style={{ color: "#0a0a0a" }}>{s.t}</p>
            </div>
            <div
              className="relative origin-bottom rounded-t-2xl"
              style={{
                height: BASE_H + RISE * i,
                background: `linear-gradient(180deg, ${s.color} 0%, ${s.color}55 100%)`,
                transform: seen || reduce.current ? "scaleY(1)" : "scaleY(0)",
                transition: `transform 0.8s cubic-bezier(0.22,1,0.36,1) ${i * 110}ms`,
              }}
            >
              <span className="absolute left-4 top-3 text-3xl font-black leading-none text-white/90">{String(i + 1).padStart(2, "0")}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-center gap-3">
        {[{ d: -1, l: "Previous steps", p: "M15 19l-7-7 7-7" }, { d: 1, l: "Next steps", p: "M9 5l7 7-7 7" }].map((b) => (
          <button key={b.l} type="button" aria-label={b.l} onClick={() => nudge(b.d)} className="flex h-10 w-10 items-center justify-center rounded-full border bg-white shadow-sm transition-transform hover:scale-110" style={{ borderColor: "#E8E2D9" }}>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="#0a0a0a" strokeWidth={2.5} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d={b.p} /></svg>
          </button>
        ))}
      </div>
    </div>
  );
}
