import events from "./events.generated.json";

// The events, edited in the Keystatic admin ("Events") as content/events/<slug>.json.
// scripts/generate-event-pages.mjs (run by prebuild) turns them into lib/events.generated.json, working out the
// ISO dates and display times, and writes each detail page under app/events/<slug>/. The /events page, the
// event pop-up, UpcomingEvents and the sitemap all read this list, so adding an event needs no code change.
//
// Note: a new event will NOT appear on the homepage. The "Come see us live" section was deliberately removed from
// app/page.tsx; UpcomingEvents still works and can be dropped back in there if that slot is ever wanted again.
export interface EventItem {
  slug: string;
  tag: string;
  title: string;
  description: string; // the short card text
  longDescription: string; // the detail page text and the Event schema
  isoDate: string;
  isoStartDateTime: string;
  isoEndDateTime: string; // full ISO 8601 datetime with timezone offset, used to determine "upcoming" status
  displayDate: string;
  longDate: string;
  time: string;
  format: string;
  accent: string;
  breadcrumbLabel: string;
  topics: string[];
  registrationUrl: string;
  topicsHeading: string; // heading over the topics list (default "What you'll learn")
  audienceHeading: string; // "Is this for you?" block: a heading and one "Who: why" line each
  audience: string[];
  giveawayHeading: string;
  giveawayText: string;
  videosHeading: string; // short videos (e.g. Instagram reels) that open the link in a new tab
  videosSubheading: string;
  videos: { title: string; subtitle: string; url: string; image?: string }[];
  whereText: string; // the "Where" line in the date, time and place block
  afterRegisterVideo: string; // optional: a video (e.g. /events/welcome.mp4) played full screen once a registration goes through
  afterRegisterVideoPoster: string;
  embedUrl: string; // optional: a registration page shown inline on the event page (e.g. the Zoho Webinar page)
  bannerImage: string; // optional banner shown at the top of the event page
  ogImage: string; // optional 1200x630 link-preview image (otherwise the generated Myntmore card)
  speakerName: string;
  speakerRole: string;
  speakerPhoto: string;
  speakerBio: string;
  recordingUrl: string;
  showPopup: boolean; // the admin's "Show the pop-up" switch
  popupMessage: string; // the short pitch in the pop-up
  popupUrl: string; // where "Register now" in the pop-up goes (a tracked link); falls back to registrationUrl
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
}

// Soonest first (the generator sorts them).
export const EVENTS: EventItem[] = events as EventItem[];

export function eventBySlug(slug: string): EventItem {
  const e = EVENTS.find((x) => x.slug === slug);
  if (!e) throw new Error(`No event "${slug}" in lib/events.generated.json; run npm run events:build`);
  return e;
}

export function isUpcoming(e: EventItem): boolean {
  return new Date(e.isoEndDateTime).getTime() >= Date.now();
}
