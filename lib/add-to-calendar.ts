import type { EventItem } from "@/lib/events-data";

// "2026-12-12T12:00:00+05:30" -> "20261212T063000Z" (the UTC form Google Calendar and .ics files want).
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

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\;");

// A .ics file for Apple Calendar and Outlook, as a data: URL.
export function icsDataUrl(e: EventItem, siteUrl: string): string {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Myntmore//Events//EN",
    "BEGIN:VEVENT",
    `UID:${e.slug}@myntmore.com`,
    `DTSTAMP:${utc(e.isoStartDateTime)}`,
    `DTSTART:${utc(e.isoStartDateTime)}`,
    `DTEND:${utc(e.isoEndDateTime)}`,
    `SUMMARY:${esc(e.title)}`,
    `DESCRIPTION:${esc(details(e, siteUrl))}`,
    `LOCATION:${esc(`${siteUrl}/events/${e.slug}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}
