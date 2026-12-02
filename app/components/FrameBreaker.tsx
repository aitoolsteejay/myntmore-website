"use client";

import { useEffect } from "react";

// If this page was loaded inside an iframe (the Zoho registration form redirects to /events after a
// registration, and that redirect happens inside the embedded frame), show it as the full page instead.
export default function FrameBreaker() {
  useEffect(() => {
    try {
      if (window.top && window.top !== window.self) window.top.location.href = window.location.href;
    } catch {
      /* cross-origin parent: leave as is */
    }
  }, []);
  return null;
}
