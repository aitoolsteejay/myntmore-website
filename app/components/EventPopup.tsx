"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { EVENTS, isUpcoming } from "@/lib/events-data";
import { textTone } from "@/lib/colors";

const SHOW_DELAY_MS = 2500;
const AUTO_HIDE_MS = 20000;
const SESSION_KEY = "myntmore:event-popup-offered";

// Tells ReelWidget to hold back while this pop-up is open, so the two never stack in the same corner.
export const EVENT_POPUP_CLOSED = "myntmore:event-popup-closed";
declare global {
  interface Window {
    __eventPopupOpen?: boolean;
  }
}

// Pages where a promo would get in the way (the same ones the reel skips) plus the events pages themselves.
const EXCLUDED_PREFIXES = ["/keystatic", "/menti", "/feedback", "/workshop", "/site-audit", "/myntmore-framework", "/plans", "/value-prop", "/master-icp", "/admin", "/enwilfernandes", "/events", "/zero-point-five-webinar", "/book-a-call", "/thank-you"];
const isExcluded = (path: string) => EXCLUDED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));

// Shows the next upcoming event whose "Show the pop-up" switch is on in the admin (content/events/*.json), once per
// visit, a few seconds after the page loads and before the reel. `isUpcoming` hides it once the event ends, but a
// statically prerendered page keeps serving the build-time result until the next deploy, so switch the pop-up off in
// the admin once the event is over.
export default function EventPopup() {
  const pathname = usePathname();
  const landingPath = useRef(pathname);
  const event = EVENTS.filter((e) => e.showPopup && isUpcoming(e))[0];
  const [visible, setVisible] = useState(false);
  const [closed, setClosed] = useState(false);
  const claimed = useRef(false);
  const [eligible, setEligible] = useState(false);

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
    if (isExcluded(landingPath.current)) return;
    window.__eventPopupOpen = true; // the reel reads this on its own mount
    setEligible(true);
  }, [event]);

  const close = () => {
    setVisible(false);
    setClosed(true);
    window.__eventPopupOpen = false;
    window.dispatchEvent(new Event(EVENT_POPUP_CLOSED));
  };

  useEffect(() => {
    if (!eligible || closed) return;
    const show = setTimeout(() => setVisible(true), SHOW_DELAY_MS);
    const hide = setTimeout(close, SHOW_DELAY_MS + AUTO_HIDE_MS);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eligible, closed]);

  // Moving on to another page ends the offer.
  useEffect(() => {
    if (eligible && !closed && pathname !== landingPath.current) close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  if (!event || !eligible || closed) return null;

  const href = event.popupUrl || event.registrationUrl;
  const tone = textTone(event.accent);

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-sm transition-all duration-300 ${
        visible ? "visible opacity-100 translate-y-0" : "invisible opacity-0 translate-y-4 pointer-events-none"
      }`}
      role="dialog"
      aria-label={`Upcoming event: ${event.title}`}
    >
      <div className="relative rounded-2xl border overflow-hidden" style={{ backgroundColor: "#ffffff", borderColor: "#E8E2D9", boxShadow: "0 20px 44px rgba(10,6,24,0.22)" }}>
        <button
          type="button"
          onClick={close}
          aria-label="Dismiss"
          className="absolute top-2.5 right-2.5 z-10 w-7 h-7 flex items-center justify-center rounded-full"
          style={{ backgroundColor: "rgba(0,0,0,0.55)", color: "#ffffff" }}
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {event.bannerImage ? (
          <div className="relative w-full" style={{ aspectRatio: "1024 / 262" }}>
            <Image src={event.bannerImage} alt="" fill sizes="384px" className="object-cover" />
          </div>
        ) : (
          <div className="h-1.5" style={{ background: `linear-gradient(90deg,${event.accent},${event.accent}66)` }} />
        )}

        <div className="p-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full mb-2.5" style={{ backgroundColor: `${event.accent}22`, color: tone }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: event.accent }} />
            {event.tag} &middot; Free
          </span>
          <h3 className="text-base font-black leading-snug mb-1.5" style={{ color: "#0a0a0a" }}>{event.title}</h3>
          {event.popupMessage && (
            <p className="text-xs leading-relaxed mb-3" style={{ color: "#52525B" }}>{event.popupMessage}</p>
          )}
          <p className="text-xs font-semibold mb-4 flex items-center gap-1.5" style={{ color: "#3D3D3D" }}>
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke={tone} strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {event.displayDate} &middot; {event.time}
          </p>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={close}
            className="btn-dark w-full px-5 py-3 text-sm font-bold inline-flex items-center justify-center gap-2"
          >
            Register now
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}
