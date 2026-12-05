"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import RegistrationEmbed from "@/components/events/RegistrationEmbed";
import type { EventItem } from "@/lib/events-data";

export const OPEN_REGISTRATION = "myntmore:open-registration";

// One per event page. Any "Register now" button (RegisterButton, the navbar) opens it by dispatching OPEN_REGISTRATION.
// It shows the Zoho registration form in a window on the same page. Once a registration goes through, the event's
// welcome video (if it has one) plays full screen; its close button appears only when the video has finished, and
// closing it returns to the event page.
export default function RegistrationModal({ e }: { e: EventItem }) {
  const [open, setOpen] = useState(false);
  const [registered, setRegistered] = useState(false);
  // The form is loaded in the background shortly after the page is ready, so the window opens instantly.
  const [armed, setArmed] = useState(false);
  const [embedKey, setEmbedKey] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => setArmed(true), 600);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const onOpen = () => {
      // After a finished registration the frame sits on Zoho's last page, so start a fresh form.
      if (registered) {
        setEmbedKey((k) => k + 1);
        setRegistered(false);
      }
      setArmed(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_REGISTRATION, onOpen);
    return () => window.removeEventListener(OPEN_REGISTRATION, onOpen);
  }, [registered]);

  // Escape closes the form, not the video (which has to be watched to the end).
  useEffect(() => {
    if (!open) return;
    const onKey = (ev: KeyboardEvent) => ev.key === "Escape" && !registered && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, registered]);

  const finish = useCallback(() => {
    setOpen(false);
  }, []);

  if (!armed) return null;

  const video = e.afterRegisterVideo;
  const showVideo = open && registered && Boolean(video);

  return (
    <>
      <div
        className={`fixed inset-0 z-[70] flex items-center justify-center p-2 sm:p-4 overflow-y-auto ${open && !showVideo ? "" : "invisible pointer-events-none"}`}
        role="dialog"
        aria-modal="true"
        aria-label="Register for the webinar"
        aria-hidden={!open || showVideo}
      >
        <div className="fixed inset-0 bg-black/60 backdrop-blur-[2px]" onClick={() => setOpen(false)} aria-hidden="true" />
        <div className="relative w-fit max-w-full my-auto">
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
          <RegistrationEmbed key={embedKey} src={e.embedUrl} title="Register for the webinar" open={open} onDone={() => (video ? setRegistered(true) : setOpen(false))} maxScale={1.75} />
        </div>
      </div>

      {/* Starts fetching the video while the form is being filled in, so it plays at once afterwards. */}
      {open && !registered && video && <video src={video} preload="auto" muted playsInline className="hidden" aria-hidden="true" />}

      {showVideo && <WelcomeVideo src={video} poster={e.afterRegisterVideoPoster} onFinish={finish} />}
    </>
  );
}

// The full-screen video. It starts by itself; if the browser refuses sound without a tap it starts muted with an
// "unmute" button, and if it refuses to start at all a play button is shown. The close button appears only once the
// video has ended.
function WelcomeVideo({ src, poster, onFinish }: { src: string; poster: string; onFinish: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = false;
    v.play().catch(() => {
      // Sound not allowed without a tap: try muted, then fall back to a play button.
      v.muted = true;
      setMuted(true);
      v.play().catch(() => setNeedsTap(true));
    });
  }, []);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-2 sm:p-4" role="dialog" aria-modal="true" aria-label="Welcome video">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-[2px]" aria-hidden="true" />
      <div
        className="relative overflow-hidden rounded-2xl border shadow-lg bg-black"
        style={{ borderColor: "#E8E2D9", aspectRatio: "9 / 16", width: "min(calc(100vw - 16px), calc(min(88dvh, 720px) * 9 / 16))" }}
      >
      <video
        ref={ref}
        src={src}
        poster={poster || undefined}
        playsInline
        preload="auto"
        controlsList="nodownload noplaybackrate"
        disablePictureInPicture
        onContextMenu={(ev) => ev.preventDefault()}
        onTimeUpdate={(ev) => {
          const v = ev.currentTarget;
          if (v.duration) setProgress(v.currentTime / v.duration);
        }}
        onEnded={() => {
          setProgress(1);
          setEnded(true);
        }}
        className="h-full w-full object-cover"
      />

      {/* A thin gold bar shows how far through the video is. */}
      <div className="absolute inset-x-0 top-0 h-1 bg-white/15" aria-hidden="true">
        <div className="h-full" style={{ width: `${progress * 100}%`, backgroundColor: "#F5B731", transition: "width 0.25s linear" }} />
      </div>

      {muted && !ended && !needsTap && (
        <button
          type="button"
          onClick={() => {
            const v = ref.current;
            if (v) v.muted = false;
            setMuted(false);
          }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 px-5 py-3 rounded-full text-sm font-bold shadow-lg"
          style={{ backgroundColor: "#F5B731", color: "#0a0a0a" }}
        >
          Tap to turn the sound on
        </button>
      )}

      {needsTap && !ended && (
        <button
          type="button"
          aria-label="Play the video"
          onClick={() => {
            const v = ref.current;
            if (!v) return;
            v.muted = false;
            setMuted(false);
            setNeedsTap(false);
            v.play().catch(() => setNeedsTap(true));
          }}
          className="absolute inset-0 flex items-center justify-center bg-black/40"
        >
          <span className="w-20 h-20 rounded-full flex items-center justify-center" style={{ backgroundColor: "#F5B731" }}>
            <svg className="w-9 h-9 ml-1" fill="#0a0a0a" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
          </span>
        </button>
      )}

      {ended && (
        <button
          type="button"
          onClick={onFinish}
          aria-label="Close the video"
          className="absolute top-4 right-4 w-11 h-11 flex items-center justify-center rounded-full shadow-lg"
          style={{ backgroundColor: "#F5B731", color: "#0a0a0a" }}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.8} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
      </div>
  );
}
