"use client";

import { useEffect, useRef, useState } from "react";

// Shows only the registration form of an embedded Zoho Webinar registration page. Zoho lays the page out as
// details on the left and the form on the right at desktop width, so the page is rendered at that width and
// cropped to the form column (the details are already on our own event page). Nothing inside Zoho's page is
// touched: submission, saving and the redirect afterwards are all Zoho's own settings.
const PAGE_W = 1200; // render width that gives Zoho's two-column layout
const PAGE_H = 1000;
const CROP = { x: 655, y: 383, w: 545, h: 590 }; // the form column inside that layout

const HEADER_H = 84; // the strip at the top of the crop covered by our own header (hides Zoho's pop-up edge)

export default function RegistrationEmbed({ src, title }: { src: string; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  // The first load is the form; a later load means Zoho redirected after a registration.
  const [loads, setLoads] = useState(0);
  const done = loads > 1;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, el.clientWidth / CROP.w));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => { window.location.href = "/events"; }, 2500);
    return () => clearTimeout(t);
  }, [done]);

  return (
    <div ref={box} className="w-full max-w-[545px] mx-auto">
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
        {done && (
          <div role="status" className="absolute inset-0 z-10 flex flex-col items-center justify-center text-center px-8 bg-white">
            <div className="w-14 h-14 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: "rgba(34,197,94,0.12)" }}>
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="#16A34A" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
            </div>
            <p className="text-xl font-black mb-2" style={{ color: "#0a0a0a" }}>You&apos;re registered!</p>
            <p className="text-sm" style={{ color: "#52525B" }}>Thanks for signing up. Taking you back to events&hellip;</p>
          </div>
        )}
      </div>
    </div>
  );
}
