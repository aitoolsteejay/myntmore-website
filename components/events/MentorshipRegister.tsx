"use client";

import { useEffect, useState } from "react";

// "Register Now" on the mentorship page opens the Zoho form in a pop-up on the same page. The button and the pop-up
// talk through a window event, so the button can sit in several places and one pop-up serves them all.
// The address is the form behind https://zfrmz.com/FtkCaOEZ8unJsHiG1Jdf. That short link answers with
// X-Frame-Options: SAMEORIGIN, which stops it showing in a frame, so the form's own page is used here instead.
const FORM_URL = "https://forms.zohopublic.com/flintstop/form/BookyouroneononesessionwithTejasJhaveri/formperma/AUqdu0JHRiegQKYWoThY4K_nrgPok-3FV1wLksx9Z9Y";
export const OPEN_MENTORSHIP_FORM = "myntmore:open-mentorship-form";

export function RegisterNowButton({ variant = "gold", className = "" }: { variant?: "gold" | "dark"; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_MENTORSHIP_FORM))}
      className={`mm-shine mm-gb ${variant === "gold" ? "mm-pulse" : ""} inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-base font-black shadow-lg transition-transform hover:-translate-y-0.5 hover:scale-[1.03] ${className}`}
      style={variant === "gold" ? { backgroundColor: "#CDB4F6", color: "#0a0a0a", ["--gb" as string]: "#6D28D9" } : { backgroundColor: "#0a0a0a", color: "#ffffff", ["--gb" as string]: "#CDB4F6" }}
    >
      Register Now
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
      </svg>
    </button>
  );
}

export function RegisterNowModal() {
  const [open, setOpen] = useState(false);
  // The form is loaded in the background shortly after the page is ready, so the pop-up opens instantly.
  const [armed, setArmed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setArmed(true), 800);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const onOpen = () => {
      setArmed(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_MENTORSHIP_FORM, onOpen);
    return () => window.removeEventListener(OPEN_MENTORSHIP_FORM, onOpen);
  }, []);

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
    <div
      className={`fixed inset-0 z-[70] flex items-center justify-center p-2 sm:p-4 ${open ? "" : "invisible pointer-events-none"}`}
      role="dialog"
      aria-modal="true"
      aria-label="Register for the mentorship program"
      aria-hidden={!open}
    >
      <div className="fixed inset-0 bg-black/60 backdrop-blur-[2px]" onClick={() => setOpen(false)} aria-hidden="true" />
      <div className="relative w-full max-w-2xl">
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="absolute top-1.5 right-1.5 sm:-top-3 sm:-right-3 z-30 w-9 h-9 flex items-center justify-center rounded-full shadow-lg"
          style={{ backgroundColor: "#0a0a0a", color: "#ffffff" }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div className="relative overflow-hidden rounded-2xl border shadow-2xl bg-white" style={{ borderColor: "#E8E2D9", height: "min(90dvh, 820px)" }}>
          {/* Only seen if someone clicks before the form has finished loading in the background. */}
          {!ready && (
            <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
              <span className="h-8 w-8 animate-spin rounded-full border-4 border-[#E8E2D9]" style={{ borderTopColor: "#7C3AED" }} />
            </div>
          )}
          <iframe src={FORM_URL} title="Register for the mentorship program" allow="clipboard-write" onLoad={() => setReady(true)} className="relative h-full w-full border-0" />
        </div>
      </div>
    </div>
  );
}
