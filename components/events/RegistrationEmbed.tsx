"use client";

import { useEffect, useState } from "react";

// Shows only the registration form of an embedded Zoho Webinar registration page (onDone fires after a successful
// registration, so the caller can carry on, e.g. play a video). Nothing inside Zoho's page is touched: submission,
// saving and the redirect afterwards are all Zoho's own settings. The page is rendered at a fixed width and cropped
// to the form (the event details are already on our own page).
//
// Desktop: Zoho shows the details on the left and the form on the right at 1200px, so the page is rendered at that
// width and cropped to the form column.
const DESKTOP = { pageW: 1200, pageH: 1000, crop: { x: 655, y: 383, w: 545, h: 590 } };
const HEADER_H = 84; // the strip at the top of the desktop crop covered by our own header (hides Zoho's pop-up edge)

// Phones: Zoho decides by the device, not the frame width, to serve its single-column phone page (details first, form
// last). That page is rendered at a fixed 390px width and cropped to the form at the bottom. The whole form is scaled
// to fit the window, so nothing needs scrolling: a swipe inside a cross-origin frame cannot reach our window (Zoho
// blocks it), and a frame short enough to scroll on its own proved unreliable on phones.
const PHONE = { pageW: 390, y: 960, formH: 1010 }; // starts above the "Webinar Registration" heading (~1016) with margin for layout shifts
const PHONE_MIN_SCALE = 0.62; // below this the form scrolls inside Zoho's page instead (very short windows only)
const PHONE_PAD = 16; // space kept around the form inside the window

const isPhone = () => typeof navigator !== "undefined" && /iPhone|iPod|Android.+Mobile|Mobile.+Android/i.test(navigator.userAgent);

export default function RegistrationEmbed({
  src,
  title,
  onDone,
  maxScale = 1,
  open = true,
}: {
  src: string;
  title: string;
  onDone?: () => void;
  maxScale?: number;
  open?: boolean;
}) {
  const [phone, setPhone] = useState(isPhone);
  const [size, setSize] = useState({ w: 1000, h: 800 });
  // The first load is the form; a later load means Zoho moved on to its post-registration page.
  const [loads, setLoads] = useState(0);
  const done = loads > 1;

  // Measure the window when the form opens and whenever it is resized in width. The height is not re-measured while
  // the form is open: the on-screen keyboard shrinks the window while typing and must not resize the frame.
  useEffect(() => {
    const measure = () => {
      setPhone(isPhone());
      setSize({ w: window.innerWidth, h: window.innerHeight });
    };
    if (open) measure();
    const onResize = () => setSize((s) => (window.innerWidth !== s.w ? { w: window.innerWidth, h: s.h } : s));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open]);

  // Zoho moves the frame to its post-registration page once a registration goes through.
  useEffect(() => {
    if (done) onDone?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  let pageW: number;
  let pageH: number;
  let crop: { x: number; y: number; w: number; h: number };
  let scale: number;
  if (phone) {
    const avail = size.h - PHONE_PAD;
    const widthScale = Math.min(1.1, (size.w - PHONE_PAD) / PHONE.pageW);
    scale = Math.min(widthScale, Math.max(PHONE_MIN_SCALE, avail / PHONE.formH));
    const visible = Math.min(PHONE.formH, avail / scale);
    pageW = PHONE.pageW;
    // Everything fits: a frame so tall that Zoho's page does not scroll. Otherwise a frame cut to the window, which
    // leaves Zoho's own page a little scroll range.
    pageH = visible >= PHONE.formH ? 2300 : PHONE.y + visible;
    crop = { x: 0, y: PHONE.y, w: PHONE.pageW, h: visible };
  } else {
    ({ pageW, pageH, crop } = DESKTOP);
    scale = Math.min(maxScale, (size.w * 0.94) / crop.w, (size.h - 40) / crop.h);
  }

  return (
    <div className="mx-auto" style={{ width: crop.w * scale }}>
      <div className="relative overflow-hidden rounded-2xl border shadow-lg bg-[#F5F7FB]" style={{ borderColor: "#E8E2D9", height: crop.h * scale }}>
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
            left: -crop.x * scale,
            top: -crop.y * scale,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        />
        {!phone && (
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
