import type { EventItem } from "@/lib/events-data";

// "2026-12-12T12:00:00+05:30" -> "20261212T063000Z" (the UTC form Google Calendar wants).
const utc = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

function details(e: EventItem, siteUrl: string) {
  return `${e.description}\n\nRegister and get the joining link: ${siteUrl}/events/${e.slug}`;
}

// Opens Google Calendar with the event pre-filled, so the visitor can block the time in one click.
export function googleCalendarUrl(e: EventItem, siteUrl: string): string {
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: `${utc(e.isoStartDateTime)}/${utc(e.isoEndDateTime)}`,
    details: details(e, siteUrl),
    location: `${siteUrl}/events/${e.slug}`,
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}
