"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

// Wraps the orbit: it spins on its own; a click on one of its boxes stops it, a click anywhere else on the orbit starts it again.
export default function PauseOnClick({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className={className} style={style} data-paused={paused} onClick={(e) => setPaused(!!(e.target as HTMLElement).closest(".orbit-node"))}>
      {children}
    </div>
  );
}
