"use client";

import { useEffect, useState } from "react";

// Live countdown to an event's start. Renders blank boxes on the server and first paint (so there is no
// hydration mismatch), then ticks every second. While the event is on it says "Live now"; once it has
// ended it renders nothing.
const pad = (n: number) => String(n).padStart(2, "0");

export default function Countdown({
  startIso,
  endIso,
  variant = "dark",
  compact = false,
  mid = false,
}: {
  startIso: string;
  endIso: string;
  variant?: "dark" | "light";
  compact?: boolean;
  mid?: boolean;
}) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  if (now !== null && now >= end) return null;

  const dark = variant === "dark";
  const boxBg = dark ? "rgba(255,255,255,0.08)" : "#F2EDE4";
  const numColor = dark ? "#ffffff" : "#0a0a0a";
  const labelColor = dark ? "rgba(255,255,255,0.6)" : "#71675E";

  if (now !== null && now >= start) {
    return (
      <p className="inline-flex items-center gap-2 text-sm font-black" style={{ color: dark ? "#F5B731" : "#A14A08" }}>
        <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: "#EF4444" }} />
        Live now
      </p>
    );
  }

  const diff = now === null ? null : Math.max(0, start - now);
  const parts: [string, string][] = [
    ["Days", diff === null ? "--" : pad(Math.floor(diff / 86400000))],
    ["Hrs", diff === null ? "--" : pad(Math.floor(diff / 3600000) % 24)],
    ["Mins", diff === null ? "--" : pad(Math.floor(diff / 60000) % 60)],
    ["Secs", diff === null ? "--" : pad(Math.floor(diff / 1000) % 60)],
  ];

  return (
    <div role="timer" aria-label="Time until the event starts" className="flex items-center gap-1.5">
      {parts.map(([label, value], i) => (
        <div key={label} className="flex items-center gap-1.5">
          <div className="text-center">
            <div
              className={`rounded-lg font-black tabular-nums ${compact ? "px-1.5 py-1 text-xs min-w-[26px]" : mid ? "px-2 py-1.5 text-lg min-w-[40px]" : "px-3 py-2 text-2xl sm:text-3xl min-w-[52px] sm:min-w-[64px]"}`}
              style={{ backgroundColor: boxBg, color: numColor }}
            >
              {value}
            </div>
            <div className={`font-semibold uppercase tracking-wide ${compact ? "text-[8px] mt-0.5" : mid ? "text-[9px] mt-0.5" : "text-[10px] mt-1"}`} style={{ color: labelColor }}>{label}</div>
          </div>
          {i < parts.length - 1 && <span className={`font-black ${compact ? "text-xs -mt-3" : mid ? "text-base -mt-3" : "text-xl -mt-4"}`} style={{ color: labelColor }}>:</span>}
        </div>
      ))}
    </div>
  );
}
