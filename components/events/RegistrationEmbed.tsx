"use client";

import { useEffect, useState } from "react";

// Shows only the registration form of an embedded Zoho Webinar registration page (onDone fires after a successful
// registration, so the caller can show its own thank-you). Zoho lays the page out as
// details on the left and the form on the right at desktop width, so the page is rendered at that width and
// cropped to the form column (the details are already on our own event page). Nothing inside Zoho's page is
// touched: submission, saving and the redirect afterwards are all Zoho's own settings.
const PAGE_W = 1200; // render width that gives Zoho's two-column layout
const PAGE_H = 1000;
const CROP = { x: 655, y: 383, w: 545, h: 590 }; // the form column inside that layout

const HEADER_H = 84; // the strip at the top of the crop covered by our own header (hides Zoho's pop-up edge)

export default function RegistrationEmbed({ src, title, onDone, maxScale = 1 }: { src: string; title: string; onDone?: () => void; maxScale?: number }) {
  const [scale, setScale] = useState(1);
  // The first load is the form; a later load means Zoho moved on to its post-registration page.
  const [loads, setLoads] = useState(0);
  const done = loads > 1;

  // Fit the form to the window: as large as maxScale allows, never wider or taller than the screen.
  useEffect(() => {
    const fit = () => setScale(Math.min(maxScale, (window.innerWidth * 0.94) / CROP.w, (window.innerHeight - 40) / CROP.h));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [maxScale]);

  // Zoho moves the frame to its post-registration page once a registration goes through.
  useEffect(() => {
    if (done) onDone?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  return (
    <div className="mx-auto" style={{ width: CROP.w * scale }}>
      <div className="relative overflow-hidden rounded-2xl border shadow-lg bg-[#F5F7FB]" style={{ borderColor: "#E8E2D9", height: CROP.h * scale }}>
        <iframe
          onLoad={() => setLoads((n) => n + 1)}
          src={src}
          title={title}
          loading="lazy"
          allow="clipboard-write"
          style={{
            position: "absolute",
            border: 0,
            width: PAGE_W,
            height: PAGE_H,
            left: -CROP.x * scale,
            top: -CROP.y * scale,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        />
        <div className="absolute inset-x-0 top-0 bg-white" style={{ height: HEADER_H * scale }}>
          <p className="absolute font-black leading-none" style={{ color: "#0a0a0a", fontSize: Math.max(15, 20 * scale), left: 24 * scale, top: 14 * scale }}>{title}</p>
          {/* Zoho's own first label sits under this strip, so it is redrawn here to match. */}
          <p className="absolute" style={{ color: "#555", fontSize: Math.max(11, 14 * scale), left: 40 * scale, top: 56 * scale }}>
            First Name <span style={{ color: "#E5484D" }}>*</span>
          </p>
        </div>
      </div>
    </div>
  );
}
