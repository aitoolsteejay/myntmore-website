"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Countdown from "@/components/events/Countdown";
import { EVENTS, isUpcoming } from "@/lib/events-data";
import { textTone } from "@/lib/colors";

const SHOW_DELAY_MS = 2500;
const SESSION_KEY = "myntmore:event-popup-offered";

// Pages where a promo would get in the way (the same ones the reel skips) plus the events pages themselves.
const EXCLUDED_PREFIXES = ["/keystatic", "/menti", "/feedback", "/workshop", "/site-audit", "/myntmore-framework", "/plans", "/value-prop", "/master-icp", "/admin", "/enwilfernandes", "/events", "/zero-point-five-webinar", "/book-a-call", "/thank-you"];
const isExcluded = (path: string) => EXCLUDED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));

// A small card for the next upcoming event whose "Show the pop-up" switch is on in the admin (content/events/*.json),
// shown once per visit, a few seconds after the page loads. It sits bottom-right just above the reel video
// (ReelWidget publishes the reel's height as --reel-stack on <html>; 0 while the reel is not showing).
// `isUpcoming` hides it once the event ends, but a statically prerendered page keeps serving the build-time
// result until the next deploy, so switch the pop-up off in the admin once the event is over.
export default function EventPopup() {
  const pathname = usePathname();
  const landingPath = useRef(pathname);
  const event = EVENTS.filter((e) => e.showPopup && isUpcoming(e))[0];
  const [visible, setVisible] = useState(false);
  const [closed, setClosed] = useState(false);
  const [eligible, setEligible] = useState(false);
  const claimed = useRef(false);

  // Claim the visit's one showing (the ref keeps StrictMode's second dev pass from double-claiming).
  useEffect(() => {
    if (!event || claimed.current) return;
    claimed.current = true;
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      return;
    }
    if (!isExcluded(landingPath.current)) setEligible(true);
  }, [event]);

  useEffect(() => {
    if (!eligible || closed) return;
    const show = setTimeout(() => setVisible(true), SHOW_DELAY_MS);
    return () => clearTimeout(show);
  }, [eligible, closed]);

  // Moving on to another page ends the offer.
  useEffect(() => {
    if (pathname !== landingPath.current) setClosed(true);
  }, [pathname]);

  if (!event || !eligible || closed) return null;

  // "Register now" opens the event's own page on this site (its Register now button opens the form there). A custom
  // pop-up link, if one is set in the admin, goes first.
  const external = event.popupUrl;
  // Tagged so analytics (and the page's own source tracking) can tell that the visit came from the website pop-up.
  const internalHref = `/events/${event.slug}?utm_source=myntmore_website&utm_medium=event_popup&utm_campaign=${event.slug}`;
  const tone = textTone(event.accent);

  return (
    <div
      className={`fixed right-4 z-50 w-[220px] transition-all duration-300 ${
        visible ? "visible opacity-100 translate-y-0" : "invisible opacity-0 translate-y-4 pointer-events-none"
      }`}
      style={{ bottom: "calc(1rem + var(--reel-stack, 0px))" }}
      role="dialog"
      aria-label={`Upcoming event: ${event.title}`}
    >
      <div className="relative rounded-xl border overflow-hidden" style={{ backgroundColor: "#ffffff", borderColor: "#E8E2D9", boxShadow: "0 12px 30px rgba(10,6,24,0.2)" }}>
        <div className="h-1" style={{ background: `linear-gradient(90deg,${event.accent},${event.accent}66)` }} />
        <button
          type="button"
          onClick={() => setClosed(true)}
          aria-label="Dismiss"
          className="absolute top-2 right-2 w-5 h-5 flex items-center justify-center rounded-full"
          style={{ backgroundColor: "rgba(0,0,0,0.08)", color: "#52525B" }}
        >
          <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div className="p-3">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide mb-1" style={{ color: tone }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: event.accent }} />
            Free live webinar
          </span>
          <p className="text-xs font-black leading-snug mb-1 pr-4" style={{ color: "#0a0a0a" }}>{event.title}</p>
          <p className="text-[11px] mb-2" style={{ color: "#52525B" }}>{event.displayDate} &middot; {event.time.split(" – ")[0]} IST</p>
          <div className="mb-2.5">
            <Countdown startIso={event.isoStartDateTime} endIso={event.isoEndDateTime} variant="light" compact />
          </div>
          {(() => {
            const cls = "w-full inline-flex items-center justify-center gap-1.5 text-xs font-bold px-3 py-2 rounded-full";
            const style = { backgroundColor: "#0a0a0a", color: "#ffffff" };
            const arrow = (
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            );
            return external ? (
              <a href={external} target="_blank" rel="noopener noreferrer" onClick={() => setClosed(true)} className={cls} style={style}>
                Register now {arrow}
              </a>
            ) : (
              <Link href={internalHref} onClick={() => setClosed(true)} className={cls} style={style}>
                Register now {arrow}
              </Link>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
