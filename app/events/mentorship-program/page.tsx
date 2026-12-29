import type { Metadata } from "next";
import { OG_BASE, ogImages } from "@/lib/og";
import MentorshipPage from "@/components/events/MentorshipPage";

// Hand-built (not generated from content/events): the mentorship program has no date, so it is not an "event" entry.
const URL = "https://www.myntmore.com/events/mentorship-program";

export const metadata: Metadata = {
  title: "Cold Outreach Mentorship | Tejas Jhaveri | 3 Sessions for $180",
  description: "One-on-one cold outreach mentorship with Tejas Jhaveri on cold email, LinkedIn and GTM. 3 sessions for $180, then book again whenever you want. Free tools included.",
  alternates: { canonical: URL },
  openGraph: {
    ...OG_BASE,
    title: "1-on-1 Cold Outreach Mentorship with Tejas Jhaveri | Myntmore",
    description: "Ongoing 60-minute one-on-one sessions on cold email, LinkedIn outreach, GTM and scaling. 3 sessions for $180, free tools included.",
    url: URL,
    images: ogImages("/events/mentorship-program"),
  },
};

export default function Page() {
  return <MentorshipPage />;
}
