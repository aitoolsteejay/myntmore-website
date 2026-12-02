import type { EventItem } from "@/lib/events-data";
import { googleCalendarUrl, icsDataUrl } from "@/lib/add-to-calendar";
import { SITE_URL } from "@/lib/schema";
import { textTone } from "@/lib/colors";

const CalIcon = () => (
  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 13v5m-2.5-2.5h5" />
  </svg>
);

// "Add to calendar": Google Calendar opens pre-filled; the .ics works for Apple Calendar and Outlook.
// Plain links (no JS), so it also works inside a server-rendered card.
export default function AddToCalendar({ e, size = "md" }: { e: EventItem; size?: "sm" | "md" }) {
  const sm = size === "sm";
  const tone = textTone(e.accent);
  return (
    <div className={`flex flex-wrap items-center ${sm ? "gap-2" : "gap-3"}`}>
      <a
        href={googleCalendarUrl(e, SITE_URL)}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-2 rounded-full border font-bold transition-colors hover:bg-white ${sm ? "px-3 py-1.5 text-xs" : "px-5 py-2.5 text-sm"}`}
        style={{ borderColor: `${e.accent}66`, color: "#0a0a0a", backgroundColor: `${e.accent}1f` }}
      >
        <CalIcon />
        Add to Google Calendar
      </a>
      {!sm && (
        <a
          href={icsDataUrl(e, SITE_URL)}
          download={`${e.slug}.ics`}
          className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-bold bg-white transition-colors hover:bg-[#F8F6F2]"
          style={{ borderColor: "#E8E2D9", color: tone }}
        >
          Apple / Outlook (.ics)
        </a>
      )}
    </div>
  );
}
