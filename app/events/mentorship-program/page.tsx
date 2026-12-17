import type { Metadata } from "next";
import { OG_BASE, ogImages } from "@/lib/og";
import MentorshipPage from "@/components/events/MentorshipPage";

// Hand-built (not generated from content/events): the mentorship program has no date, so it is not an "event" entry.
const URL = "https://www.myntmore.com/events/mentorship-program";

export const metadata: Metadata = {
  title: "Cold Outreach Mentorship | Tejas Jhaveri | $180 | Myntmore",
  description: "3 one-on-one sessions with Tejas Jhaveri on cold outreach: cold email, LinkedIn and GTM. $180, free tools included.",
  alternates: { canonical: URL },
  openGraph: {
    ...OG_BASE,
    title: "1-on-1 Cold Outreach Mentorship with Tejas Jhaveri | Myntmore",
    description: "Three 60-minute sessions on cold email, LinkedIn outreach, GTM and scaling. $180 for the pack, free tools included.",
    url: URL,
    images: ogImages("/events/mentorship-program"),
  },
};

export default function Page() {
  return <MentorshipPage />;
}
