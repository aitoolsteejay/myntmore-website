"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

// Wraps the orbit: it spins on its own, one click anywhere on it stops it, and another click starts it again.
export default function PauseOnClick({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className={className} style={style} data-paused={paused} onClick={() => setPaused((p) => !p)} role="button" tabIndex={0} aria-pressed={paused} aria-label={paused ? "Resume the rotation" : "Pause the rotation"} onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); setPaused((p) => !p); } }} title={paused ? "Click to resume" : "Click to pause"} >
      {children}
      <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-white/80 px-3 py-1 text-[11px] font-bold" style={{ color: "#52525B" }}>{paused ? "Paused · click to resume" : "Click to pause"}</span>
    </div>
  );
}
