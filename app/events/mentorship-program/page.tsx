import type { Metadata } from "next";
import { OG_BASE, ogImages } from "@/lib/og";
import MentorshipPage from "@/components/events/MentorshipPage";

// Hand-built (not generated from content/events): the mentorship program has no date, so it is not an "event" entry.
const URL = "https://www.myntmore.com/events/mentorship-program";

export const metadata: Metadata = {
  title: "1-on-1 Outbound Mentorship with TJ | 3 Sessions, $180",
  description: "Three 60-minute one-on-one video sessions with Tejas Jhaveri on cold email, LinkedIn outreach, GTM and booking 200+ meetings a month. $180, plus free tools and guides.",
  alternates: { canonical: URL },
  openGraph: {
    ...OG_BASE,
    title: "1-on-1 Outbound Mentorship with TJ | Myntmore",
    description: "3 one-on-one video sessions on cold email, LinkedIn outreach, GTM and scaling your business. $180 for the pack, free tools included.",
    url: URL,
    images: ogImages("/events/mentorship-program"),
  },
};

export default function Page() {
  return <MentorshipPage />;
}
