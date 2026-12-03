"use client";

import { useEffect, useState } from "react";
import RegistrationEmbed from "@/components/events/RegistrationEmbed";
import AddToCalendar from "@/components/events/AddToCalendar";
import type { EventItem } from "@/lib/events-data";

export const OPEN_REGISTRATION = "myntmore:open-registration";

// One per event page. Any "Register now" button (RegisterButton, the navbar) opens it by dispatching OPEN_REGISTRATION.
// It shows the Zoho registration form in a window on the same page; after a registration it shows a thank-you with
// the one "Add to Google Calendar" button.
export default function RegistrationModal({ e }: { e: EventItem }) {
  const [open, setOpen] = useState(false);
  const [registered, setRegistered] = useState(false);
  // The form is loaded in the background shortly after the page is ready, so the window opens instantly.
  const [armed, setArmed] = useState(false);
  const [embedKey, setEmbedKey] = useState(0);

  useEffect(() => {
    const arm = () => setArmed(true);
    const t = window.setTimeout(arm, 600);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const onOpen = () => {
      // After a finished registration the frame sits on Zoho's last page, so start a fresh form.
      if (registered) setEmbedKey((k) => k + 1);
      setRegistered(false);
      setArmed(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_REGISTRATION, onOpen);
    return () => window.removeEventListener(OPEN_REGISTRATION, onOpen);
  }, [registered]);

  useEffect(() => {
    if (!open) return;
    const onKey = (ev: KeyboardEvent) => ev.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!armed) return null;

  return (
    <div className={`fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 overflow-y-auto ${open ? "" : "invisible pointer-events-none"}`} aria-hidden={!open}
 role="dialog" aria-modal="true" aria-label="Register for the webinar">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-[2px]" onClick={() => setOpen(false)} aria-hidden="true" />
      <div className="relative w-fit max-w-full my-auto">
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="absolute -top-3 -right-3 z-30 w-9 h-9 flex items-center justify-center rounded-full shadow-lg"
          style={{ backgroundColor: "#0a0a0a", color: "#ffffff" }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {registered ? (
          <div role="status" className="rounded-2xl bg-white border shadow-2xl px-8 py-12 text-center w-[min(94vw,560px)]" style={{ borderColor: "#E8E2D9" }}>
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5" style={{ backgroundColor: "rgba(34,197,94,0.12)", border: "2px solid rgba(34,197,94,0.35)" }}>
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="#16A34A" strokeWidth={2.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-black mb-2" style={{ color: "#0a0a0a" }}>Thank you, you&apos;re registered!</h2>
            <p className="text-sm mb-1" style={{ color: "#52525B" }}>We&apos;ve emailed your joining link. See you live on</p>
            <p className="text-base font-black mb-6" style={{ color: "#0a0a0a" }}>{e.longDate} &middot; {e.time}</p>
            <div className="flex justify-center">
              <AddToCalendar e={e} size="md" />
            </div>
            <button type="button" onClick={() => setOpen(false)} className="mt-6 text-sm font-bold underline" style={{ color: "#71675E" }}>
              Close
            </button>
          </div>
        ) : null}
        <div className={registered ? "hidden" : ""}>
          <RegistrationEmbed key={embedKey} src={e.embedUrl} title="Register for the webinar" onDone={() => setRegistered(true)} maxScale={1.75} />
        </div>
      </div>
    </div>
  );
}
