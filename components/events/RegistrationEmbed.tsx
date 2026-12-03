"use client";

import { useEffect, useState } from "react";

// Shows only the registration form of an embedded Zoho Webinar registration page (onDone fires after a successful
// registration, so the caller can show its own thank-you). Zoho lays the page out as
// details on the left and the form on the right at desktop width, so the page is rendered at that width and
// cropped to the form column (the details are already on our own event page). Nothing inside Zoho's page is
// touched: submission, saving and the redirect afterwards are all Zoho's own settings.
const DESKTOP = { pageW: 1200, pageH: 1000, crop: { x: 655, y: 383, w: 545, h: 590 } }; // two-column layout, form on the right
// Phones: Zoho decides by the device, not the frame width, to serve its single-column phone page (details first, form
// at the bottom). That page is rendered at a fixed 390px width and the frame is only as tall as the form window plus
// the 1150px of details above it, which our window clips away. Zoho's own page then has a little scroll range left,
// so a swipe on the form scrolls it natively (a taller frame would leave nothing to scroll, and Zoho blocks the
// swipe from reaching our window).
const PHONE = { pageW: 390, y: 1150, maxH: 905 };

const HEADER_H = 84; // the strip at the top of the desktop crop covered by our own header (hides Zoho's pop-up edge)
const PHONE_TITLE_H = 44; // our own title row above the phone crop

const isPhone = () => typeof navigator !== "undefined" && /iPhone|iPod|Android.+Mobile|Mobile.+Android/i.test(navigator.userAgent);

export default function RegistrationEmbed({ src, title, onDone, maxScale = 1 }: { src: string; title: string; onDone?: () => void; maxScale?: number }) {
  const [phone, setPhone] = useState(isPhone);
  const [scale, setScale] = useState(1);
  // The first load is the form; a later load means Zoho moved on to its post-registration page.
  const [loads, setLoads] = useState(0);
  const done = loads > 1;
  // Measured once: the on-screen keyboard shrinks the window while typing and must not resize the frame.
  const [vh] = useState(() => (typeof window !== "undefined" ? window.innerHeight : 800));
  const phoneCropH = Math.min(PHONE.maxH, Math.max(520, (vh - 24 - PHONE_TITLE_H) / scale));
  const { pageW, pageH, crop: CROP } = phone
    ? { pageW: PHONE.pageW, pageH: PHONE.y + phoneCropH, crop: { x: 0, y: PHONE.y, w: PHONE.pageW, h: phoneCropH } }
    : DESKTOP;

  // Fit the form to the window: as large as maxScale allows, never wider or taller than the screen.
  useEffect(() => {
    const fit = () => {
      const ph = isPhone();
      setPhone(ph);
      const c = ph ? { w: PHONE.pageW, h: 0 } : DESKTOP.crop;
      if (ph) {
        setScale(Math.min(1.2, (window.innerWidth - 24) / c.w));
        return;
      }
      setScale(Math.min(maxScale, (window.innerWidth * 0.94) / c.w, (window.innerHeight - 40) / c.h));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [maxScale]);

  // Zoho moves the frame to its post-registration page once a registration goes through.
  useEffect(() => {
    if (done) onDone?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const titleH = phone ? PHONE_TITLE_H : 0;
  return (
    <div className="mx-auto" style={{ width: CROP.w * scale }}>
      <div className="relative overflow-hidden rounded-2xl border shadow-lg bg-[#F5F7FB]" style={{ borderColor: "#E8E2D9", height: CROP.h * scale + titleH }}>
        <iframe
          onLoad={() => setLoads((n) => n + 1)}
          src={src}
          title={title}
          allow="clipboard-write"
          style={{
            position: "absolute",
            border: 0,
            width: pageW,
            height: pageH,
            left: -CROP.x * scale,
            top: -CROP.y * scale + titleH,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        />
        {phone ? (
          <div className="absolute inset-x-0 top-0 bg-white flex items-center" style={{ height: titleH }}>
            <p className="font-black leading-none px-4" style={{ color: "#0a0a0a", fontSize: 17 }}>{title}</p>
          </div>
        ) : (
          <div className="absolute inset-x-0 top-0 bg-white" style={{ height: HEADER_H * scale }}>
            <p className="absolute font-black leading-none" style={{ color: "#0a0a0a", fontSize: Math.max(15, 20 * scale), left: 24 * scale, top: 14 * scale }}>{title}</p>
            {/* Zoho's own first label sits under this strip, so it is redrawn here to match. */}
            <p className="absolute" style={{ color: "#555", fontSize: Math.max(11, 14 * scale), left: 40 * scale, top: 56 * scale }}>
              First Name <span style={{ color: "#E5484D" }}>*</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
