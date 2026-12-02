"use client";

import { useEffect, useRef, useState } from "react";

// Shows only the registration form of an embedded Zoho Webinar registration page. Zoho lays the page out as
// details on the left and the form on the right at desktop width, so the page is rendered at that width and
// cropped to the form column (the details are already on our own event page). Nothing inside Zoho's page is
// touched: submission, saving and the redirect afterwards are all Zoho's own settings.
const PAGE_W = 1200; // render width that gives Zoho's two-column layout
const PAGE_H = 1000;
const CROP = { x: 655, y: 383, w: 545, h: 590 }; // the form column inside that layout

export default function RegistrationEmbed({ src, title }: { src: string; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, el.clientWidth / CROP.w));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box} className="w-full max-w-[545px] mx-auto">
      <div className="relative overflow-hidden rounded-2xl border shadow-lg bg-[#F5F7FB]" style={{ borderColor: "#E8E2D9", height: CROP.h * scale }}>
        <iframe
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
      </div>
    </div>
  );
}
