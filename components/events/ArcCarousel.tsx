"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

// A row of cards on a gentle arc: the card in the middle sits flat and the ones beside it tilt and drop away, as in
// the reference. Arrows, the filter pills, a swipe or a click on a side card bring another card to the middle, and it
// moves on by itself until someone hovers it. Used for the free tools and guides on the mentorship page.
export interface ArcItem {
  name: string;
  desc: string;
  tag: string; // "Best for", e.g. "Cold email, scale"; the filter pills are worked out from these
  href: string;
  bg: string; // gradient behind the card's top panel
  border: string;
  label: string; // text colour for the tag
}

const CATS = [
  { k: "Cold email", re: /cold email/i, icon: "✉️" },
  { k: "LinkedIn", re: /linkedin/i, icon: "💼" },
  { k: "GTM", re: /gtm/i, icon: "🧭" },
  { k: "Scale", re: /scal|sales/i, icon: "📈" },
  { k: "AI", re: /\bai\b/i, icon: "🤖" },
];
const iconFor = (tag: string) => CATS.find((c) => c.re.test(tag))?.icon ?? "🎁";

export default function ArcCarousel({ items, label }: { items: ArcItem[]; label: string }) {
  const [filter, setFilter] = useState("All");
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef<number | null>(null);

  const cats = useMemo(() => CATS.filter((c) => items.some((it) => c.re.test(it.tag))), [items]);
  const shown = useMemo(() => {
    const c = CATS.find((x) => x.k === filter);
    return c ? items.filter((it) => c.re.test(it.tag)) : items;
  }, [items, filter]);
  const n = shown.length;

  useEffect(() => setActive(0), [filter]);

  useEffect(() => {
    if (paused || n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setActive((a) => (a + 1 >= n ? 0 : a + 1)), 4500);
    return () => window.clearInterval(t);
  }, [paused, n]);

  const go = (d: number) => setActive((a) => Math.min(n - 1, Math.max(0, a + d)));

  return (
    <div className="mb-14" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={() => setPaused(false)} role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        className="relative mx-auto overflow-hidden"
        style={{ height: 420, touchAction: "pan-y" }}
        onPointerDown={(e) => { touch.current = e.clientX; }}
        onPointerUp={(e) => {
          if (touch.current === null) return;
          const dx = e.clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        }}
      >
        {shown.map((it, i) => {
          const o = i - active;
          const a = Math.abs(o);
          const visible = a <= 2;
          return (
            <Link
              key={it.href}
              href={it.href}
              tabIndex={visible ? 0 : -1}
              aria-hidden={!visible}
              onClick={(e) => { if (o !== 0) { e.preventDefault(); setActive(i); } }}
              draggable={false}
              className="absolute top-6 block rounded-3xl bg-white"
              style={{
                left: "50%",
                width: "min(280px, 72vw)",
                transform: `translateX(calc(-50% + ${o * 108}%)) translateY(${a * a * 14}px) rotate(${o * 5}deg) scale(${1 - a * 0.06})`,
                transition: "transform 0.6s cubic-bezier(0.22,1,0.36,1), opacity 0.4s ease, box-shadow 0.3s ease",
                opacity: visible ? 1 : 0,
                pointerEvents: visible ? "auto" : "none",
                zIndex: 10 - a,
                border: "1px solid #E8E2D9",
                boxShadow: o === 0 ? "0 24px 50px -18px rgba(60,40,120,0.35)" : "0 12px 30px -16px rgba(60,40,120,0.25)",
              }}
            >
              <span className="relative flex h-40 items-center justify-center overflow-hidden rounded-t-3xl" style={{ background: it.bg }}>
                <span className="absolute left-3 top-3 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-bold" style={{ color: it.label }}>{it.tag}</span>
                <span className="text-6xl drop-shadow-sm" aria-hidden="true">{iconFor(it.tag)}</span>
              </span>
              <span className="block p-5">
                <span className="block text-[17px] font-black leading-snug" style={{ color: "#0a0a0a" }}>{it.name}</span>
                <span className="mt-2 block text-[13.5px] leading-relaxed" style={{ color: "#52525B", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{it.desc}</span>
                <span className="mt-3 block text-[13px] font-bold" style={{ color: "#0a0a0a" }}>Open &rarr;</span>
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mt-2 flex items-center justify-center gap-3">
        {[{ d: -1, l: "Previous", p: "M15 19l-7-7 7-7", dis: active === 0 }, { d: 1, l: "Next", p: "M9 5l7 7-7 7", dis: active >= n - 1 }].map((b) => (
          <button key={b.l} type="button" aria-label={b.l} disabled={b.dis} onClick={() => go(b.d)} className="flex h-10 w-10 items-center justify-center rounded-full border bg-white shadow-sm transition-opacity disabled:opacity-35" style={{ borderColor: "#E8E2D9" }}>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="#0a0a0a" strokeWidth={2.5} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d={b.p} /></svg>
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        {["All", ...cats.map((c) => c.k)].map((k) => (
          <button key={k} type="button" onClick={() => setFilter(k)} aria-pressed={filter === k} className="rounded-full px-5 py-2 text-[13px] font-bold transition-colors" style={filter === k ? { backgroundColor: "#0a0a0a", color: "#fff" } : { backgroundColor: "rgba(255,255,255,0.7)", color: "#3D3D3D", border: "1px solid #E8E2D9" }}>{k}</button>
        ))}
      </div>
    </div>
  );
}
