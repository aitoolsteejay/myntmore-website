"use client";

import Link from "next/link";
import LineIcon from "@/components/events/LineIcon";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

// A row of cards on a gentle arc: the card in the middle sits flat and the ones beside it tilt and drop away, as in
// the reference. The row drifts round by itself; any click (a card, an arrow, a filter pill) or swipe stops it,
// and the Play button starts it again.
// The positions are written straight to the cards every frame (not through React state), so the motion stays smooth.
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
  { k: "Cold email", re: /cold email/i, icon: "mail" },
  { k: "LinkedIn", re: /linkedin/i, icon: "briefcase" },
  { k: "GTM", re: /gtm/i, icon: "compass" },
  { k: "Scale", re: /scal|sales/i, icon: "trend" },
  { k: "AI", re: /\bai\b/i, icon: "spark" },
];
const iconFor = (tag: string) => CATS.find((c) => c.re.test(tag))?.icon ?? "gift";

const DRIFT = 0.42; // cards per second

// The signed distance from `pos` to card `i` going the short way round a loop of n cards.
const wrap = (d: number, n: number) => d - n * Math.round(d / n);

export default function ArcCarousel({ items, label }: { items: ArcItem[]; label: string }) {
  const [filter, setFilter] = useState("All");
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const pos = useRef(0);
  const target = useRef<number | null>(null);
  const stopped = useRef(false);
  const idle = useRef<number | undefined>(undefined);
  const reduce = useRef(false);
  const touch = useRef<number | null>(null);

  const cats = useMemo(() => CATS.filter((c) => items.some((it) => c.re.test(it.tag))), [items]);
  const shown = useMemo(() => {
    const c = CATS.find((x) => x.k === filter);
    return c ? items.filter((it) => c.re.test(it.tag)) : items;
  }, [items, filter]);
  const n = shown.length;

  const paint = useCallback(() => {
    for (let i = 0; i < n; i++) {
      const el = cards.current[i];
      if (!el) continue;
      const o = wrap(i - pos.current, n);
      const a = Math.abs(o);
      const op = a <= 2 ? 1 : Math.max(0, 3 - a);
      el.style.transform = `translateX(calc(-50% + ${o * 108}%)) translateY(${a * a * 14}px) rotate(${o * 5}deg) scale(${1 - Math.min(a, 3) * 0.06})`;
      el.style.opacity = String(op);
      el.style.zIndex = String(Math.round(100 - a * 10));
      el.style.pointerEvents = op > 0.5 ? "auto" : "none";
      el.tabIndex = a < 0.6 ? 0 : -1;
      el.setAttribute("aria-hidden", op > 0.5 ? "false" : "true");
    }
  }, [n]);

  // Back to the first card whenever the filter changes.
  useEffect(() => {
    pos.current = 0;
    target.current = null;
    paint();
  }, [filter, paint]);

  useEffect(() => () => window.clearTimeout(idle.current), []);

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (target.current !== null) {
        const d = target.current - pos.current;
        if (Math.abs(d) < 0.01) {
          pos.current = target.current;
          target.current = null;
        } else {
          pos.current += d * Math.min(1, dt * 7);
        }
      } else if (!reduce.current && n > 1 && !stopped.current) {
        pos.current += DRIFT * dt;
      }
      if (pos.current >= n) pos.current -= n;
      if (pos.current < 0) pos.current += n;
      paint();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [n, paint]);

  // Glide to card i by the short way round.
  const goTo = (i: number) => {
    target.current = pos.current + wrap(i - pos.current, n);
  };
  // A click on a card, an arrow or a pill stops the drift; a click on the empty space round the cards starts it again,
  // and so does 12 seconds without any more clicks (so it can never be left stuck).
  const resume = () => { window.clearTimeout(idle.current); stopped.current = false; };
  const stop = () => {
    stopped.current = true;
    window.clearTimeout(idle.current);
    idle.current = window.setTimeout(resume, 12000);
  };
  const step = (d: number) => { stop(); goTo(Math.round(pos.current) + d); };

  return (
    <div className="mb-14" role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        className="relative mx-auto overflow-hidden"
        style={{ height: 420, touchAction: "pan-y" }}
        onPointerDown={(e) => { touch.current = e.clientX; }}
        onClick={(e) => { if (e.target === e.currentTarget) resume(); }}
        onPointerUp={(e) => {
          if (touch.current === null) return;
          const dx = e.clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
        }}
      >
        {shown.map((it, i) => (
          <Link
            key={it.href}
            ref={(el) => { cards.current[i] = el; }}
            href={it.href}
            draggable={false}
            onClick={(e) => {
              stop();
              if (Math.abs(wrap(i - pos.current, n)) > 0.35) {
                e.preventDefault();
                goTo(i);
              }
            }}
            className="absolute top-6 block rounded-3xl bg-white will-change-transform"
            style={{ left: "50%", width: "min(280px, 72vw)", border: "1px solid #E8E2D9", boxShadow: "0 20px 44px -18px rgba(60,40,120,0.32)" }}
          >
            <span className="relative flex h-40 items-center justify-center overflow-hidden rounded-t-3xl" style={{ background: it.bg }}>
              <span className="absolute left-3 top-3 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-bold" style={{ color: it.label }}>{it.tag}</span>
              <span className="mm-bob flex h-20 w-20 items-center justify-center rounded-3xl bg-white/80 shadow-sm" aria-hidden="true"><LineIcon name={iconFor(it.tag)} className="h-10 w-10" /></span>
            </span>
            <span className="block p-5">
              <span className="block text-[17px] font-extrabold leading-snug" style={{ color: "#0a0a0a" }}>{it.name}</span>
              <span className="mt-2 block text-[13.5px] leading-relaxed" style={{ color: "#52525B", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{it.desc}</span>
              <span className="mt-3 block text-[13px] font-bold" style={{ color: "#0a0a0a" }}>Open &rarr;</span>
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-center gap-3">
        {[{ d: -1, l: "Previous", p: "M15 19l-7-7 7-7" }, { d: 1, l: "Next", p: "M9 5l7 7-7 7" }].map((b) => (
          <button key={b.l} type="button" aria-label={b.l} onClick={() => step(b.d)} className="flex h-10 w-10 items-center justify-center rounded-full border bg-white shadow-sm transition-transform hover:scale-110" style={{ borderColor: "#E8E2D9" }}>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="#0a0a0a" strokeWidth={2.5} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d={b.p} /></svg>
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        {["All", ...cats.map((c) => c.k)].map((k) => (
          <button key={k} type="button" onClick={() => { setFilter(k); stop(); }} aria-pressed={filter === k} className="rounded-full px-5 py-2 text-[13px] font-bold transition-all hover:-translate-y-0.5" style={filter === k ? { backgroundColor: "#0a0a0a", color: "#fff" } : { backgroundColor: "rgba(255,255,255,0.7)", color: "#3D3D3D", border: "1px solid #E8E2D9" }}>{k}</button>
        ))}
      </div>
    </div>
  );
}
