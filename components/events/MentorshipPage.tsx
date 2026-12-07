import Image from "next/image";
import Link from "next/link";
import InnerLayout from "@/app/components/InnerLayout";
import Breadcrumbs from "@/app/components/Breadcrumbs";
import JsonLd from "@/app/components/JsonLd";
import FadeIn from "@/app/components/FadeIn";
import { caveat } from "@/app/fonts/caveat";
import { buildFaqSchema, buildServiceSchema, SITE_URL } from "@/lib/schema";
import { Arrow, BADGE, CARDS, GLASS, Note, SectionHead, Squiggle, WASH, rgba } from "@/components/events/EventPage";

// The mentorship landing page (/events/mentorship-program), built from the "Mentorship Program: Guideline and Flow"
// brief. It sits under Events, in the same look as the event pages, but it is not date-driven: there is no
// countdown and it never moves to "past events".

// Where "Book a one-on-one session with TJ" goes: the basic-details form, then the $180 payment, then Calendly.
// That flow is not built yet; until it is, this points at the general booking page. Change it here.
export const MENTORSHIP_BOOKING_URL = "/book-a-call";

const ACCENT = "#7C3AED";
const GOLD = "#F5B731";

const AREAS = [
  { title: "Cold email", icon: "✉️", points: ["Find your new ICP and build the right list", "Subject lines and copy that get replies", "Domain and inbox setup: how many, warm-up, sending limits, deliverability", "The tools for scraping, enrichment, verification and sending"] },
  { title: "LinkedIn outreach", icon: "💼", points: ["A profile that converts", "Connection requests and follow-ups that get accepted and answered", "Safe daily limits", "Content that leads to calls, and LinkedIn as a steady meeting-booking channel"] },
  { title: "Booking 200+ meetings a month", icon: "📅", points: ["The volume math: prospects, domains, inboxes and sends", "Running cold email and LinkedIn together", "Raising your meeting show-up rate", "Using AI agents and automation without a big team"] },
  { title: "GTM", icon: "🧭", points: ["Choosing your ICP and positioning", "Writing a value proposition", "Picking the right channels", "Account-based marketing and knowing your competitors"] },
  { title: "Scaling your business", icon: "📈", points: ["Turning outbound into predictable pipeline and revenue", "Reading your funnel numbers", "Agency vs. in-house SDR", "Building the system and the team around it"] },
];

const SESSIONS = [
  { n: "Session 1", name: "Diagnose", text: "We review your answers, ICP, offer and current outreach, pick the one or two areas to fix first, and you leave with a plan." },
  { n: "Session 2", name: "Build", text: "We go deep on the area you chose: copy, infrastructure, LinkedIn sequences or the AI workflow." },
  { n: "Session 3", name: "Scale", text: "We check results, fix what is not working and plan the path to your meeting target." },
];

const LEARN = [
  "How to find your new ICP",
  "What subject lines to use in cold email",
  "What your domain infrastructure should be",
  "Which tools and data to use, to get the maximum value",
  "How to run LinkedIn outreach that gets replies",
  "How to use AI and automation in outbound",
  "How to increase your meeting show-up rate",
  "How to build a system that books 200+ meetings a month",
  "How to build your GTM and scale your business",
];

const INCLUDED = [
  { title: "3 one-on-one video sessions", text: "60 minutes each, 180 minutes of TJ's time in total.", icon: "🎥" },
  { title: "A pre-read", text: "Who TJ is, how the sessions work, how to pick your focus area, plus a worksheet to fill in before session 1.", icon: "📘" },
  { title: "An intro video from TJ", text: "So you know him before the first session.", icon: "👋" },
  { title: "Free tools and resources", text: "Everything below, packaged on one resource page in a suggested order for each area.", icon: "🎁" },
];

const AUDIENCE = [
  "Founders & CXOs: Own your growth and want outbound to become a channel you can plan around.",
  "Sales & Marketing Leads: Responsible for pipeline and want a system, not a stack of tips.",
  "Agency & Consultancy Owners: Selling B2B services and need a steady stream of qualified meetings.",
];

const TOOLS: { name: string; does: string; best: string; href: string }[] = [
  { name: "ICP Builder & Value Prop Generator", does: "Builds your customer profiles and value propositions.", best: "GTM, cold email", href: "/tools/icp-builder" },
  { name: "Cold Email Inbox & Domain Calculator", does: "Works out how many domains and inboxes you need, daily send volume and your start date after warm-up.", best: "Cold email, 200+ meetings", href: "/tools/cold-email-inbox-calculator" },
  { name: "Cold Email ROI Calculator", does: "Checks your funnel against benchmarks and projects meetings, pipeline and ROI.", best: "Cold email, scaling", href: "/tools/cold-email-roi-calculator" },
  { name: "ROI Calculator", does: "Estimates pipeline and revenue from cold email and LinkedIn outreach.", best: "Scaling", href: "/tools/roi-calculator" },
  { name: "DM Angle Generator", does: "Gives 5 outreach opening angles for your industry, target role and offer.", best: "LinkedIn outreach", href: "/tools/dm-angle-generator" },
  { name: "LinkedIn Profile Optimizer", does: "Audits and rewrites your LinkedIn profile for your ICP.", best: "LinkedIn outreach", href: "/tools/linkedin-optimizer" },
  { name: "LinkedIn Hook Grader", does: "Scores your post openers out of 100 and suggests 3 better hooks.", best: "LinkedIn outreach", href: "/tools/linkedin-hook-grader" },
  { name: "Posting Rhythm Builder", does: "Plans a steady LinkedIn posting schedule.", best: "LinkedIn outreach", href: "/tools/posting-rhythm-builder" },
  { name: "Founder Presence Analyzer", does: "Compares your LinkedIn presence against up to 5 competitors.", best: "LinkedIn, GTM", href: "/tools/founder-presence-analyzer" },
  { name: "Lead Magnet Idea Generator", does: "Suggests lead magnets you can use in outreach.", best: "Cold email, LinkedIn", href: "/tools/lead-magnet-ideas" },
  { name: "Competitor Battle Card Generator", does: "Researches a competitor and builds a sales battle card.", best: "GTM", href: "/tools/battle-card-generator" },
  { name: "Case Study & Proposal Generator", does: "Drafts a case study or a proposal.", best: "Scaling, sales", href: "/tools/case-study-generator" },
];

const GUIDES: { name: string; inside: string; best: string; href: string }[] = [
  { name: "The Golden ICP Framework", inside: "Building lists around buyer pressure, buying triggers and real-time context.", best: "GTM, cold email", href: "/resources/guides/golden-icp-framework" },
  { name: "The Cold Email Stack Behind an Extra $7,000 in Revenue", inside: "A seven-tool stack for scraping, enrichment, verification and sending, plus a 3-email sequence.", best: "Cold email", href: "/resources/guides/cold-email-tech-stack" },
  { name: "Pattern Disruption: The Do's and Don'ts of Cold Outreach", inside: "Why cold outreach gets ignored and how to stand out.", best: "Cold email, LinkedIn", href: "/resources/guides/dos-and-donts-of-outreach" },
  { name: "58 Meetings Booked from 600 LinkedIn Connections in 1 Month", inside: "A five-step LinkedIn framework: ICP, positioning, warm-up, messaging, follow-ups.", best: "LinkedIn outreach", href: "/resources/guides/58-meetings-600-linkedin-connections" },
  { name: "The LinkedIn Content-to-Calls Starter Kit", inside: "Post templates, CTAs, follow-ups and a daily routine.", best: "LinkedIn outreach", href: "/resources/guides/linkedin-content-to-calls-starter-kit" },
  { name: "Leads on Autopilot", inside: "A LinkedIn lead gen system: audience, content, outreach, nurturing.", best: "LinkedIn outreach", href: "/resources/guides/leads-on-autopilot-guide" },
  { name: "80+ US Meetings Booked in 1 Month with AI Agents", inside: "An AI agent system with n8n, Apollo or Clay, and AI enrichment.", best: "200+ meetings, AI", href: "/resources/guides/80-us-meetings-ai-agents" },
  { name: "How to Set Up Vibe Prospecting on Claude", inside: "Connector setup and 10 prompts to find leads by funding, headcount, tech stack and hiring signals.", best: "AI, prospecting", href: "/resources/guides/how-to-set-up-vibe-prospecting" },
  { name: "The 6 Claude Skills Guide", inside: "Six Claude skills for content, LinkedIn growth, lead gen, competitor research, proposals and personal branding.", best: "AI", href: "/resources/guides/claude-skills-guide" },
  { name: "5 Claude Prompts for Sales Calls", inside: "Prompts for call prep, discovery, objections, openers and follow-ups.", best: "Scaling, sales", href: "/resources/guides/claude-sales-call-prompts" },
  { name: "Agency vs. In-House SDR", inside: "Cost, ramp-up time, tooling and risk compared.", best: "Scaling", href: "/agency-vs-in-house" },
  { name: "Cold Email Deliverability Guide", inside: "Domain setup, warm-up, sending limits and inbox placement tests.", best: "Cold email", href: "/resources/guides/cold-email-infrastructure-setup" },
];

const MORE = [
  { name: "The Myntmore Framework", text: "the seven-step outbound system behind every campaign", href: "/myntmore-framework" },
  { name: "The Outbound Operator", text: "TJ's weekly newsletter on AI outbound", href: "/newsletter-subscribe" },
  { name: "TJ's YouTube channel", text: "real systems and numbers from the agency", href: "https://youtube.com/@TJtheLeadGenExpert" },
];

const STEPS = [
  { t: "Book", d: "Click “Book a one-on-one session with TJ” and fill in a short form with your basic details." },
  { t: "Pay", d: "Pay $180 for the 3-session pack and pick your three slots." },
  { t: "Get ready", d: "An email brings the questions form, a pre-read and the free resource page. A reminder follows, then an intro video from TJ." },
  { t: "Attend", d: "Three one-on-one video sessions of 60 minutes each. TJ reads your answers beforehand." },
];

const FAQS = [
  { q: "What's included?", a: "3 one-on-one video sessions of 60 minutes each with TJ, a pre-read, an intro video and free tools and resources." },
  { q: "What can TJ help me with?", a: "Cold email, LinkedIn outreach, GTM, scaling your business and booking 200+ meetings a month." },
  { q: "How much is it?", a: "$180 for the 3-session pack ($60 per session), paid upfront in one go." },
  { q: "How long is each session?", a: "60 minutes, so 180 minutes of TJ's time in total." },
  { q: "How do I book?", a: "Fill in your basic details, pay, and pick your three slots." },
  { q: "When do I answer the questions?", a: "After you pay, we email you the questions form and the pre-read. Please fill it in before your first session." },
  { q: "Are the tools really free?", a: "Yes. The free tools and guides need no sign-up." },
  { q: "Can I get a refund?", a: "No. All payments are final." },
  { q: "Can I reschedule?", a: "Yes, up to 24 hours before the session." },
  { q: "What should I prepare?", a: "Prepare questions to ask and come with a clear mind about your queries." },
];

const REELS = [
  { title: "18 tips to kill it at cold emailing", url: "https://www.instagram.com/reel/Df9-0VoteQn/", image: "/events/tejas-reel-1.jpg" },
  { title: "I spend $700/month to get 60+ meetings", url: "https://www.instagram.com/reel/Dfr2Wm_teNK/", image: "/events/tejas-reel-2.jpg" },
  { title: "15+ years of cold email: my mistakes", url: "https://www.instagram.com/reel/DfH6FzKT4Mf/", image: "/events/tejas-reel-3.jpg" },
];

const STATS = [
  { v: "130+", l: "companies worked with" },
  { v: "12,000+", l: "meetings booked" },
  { v: "$120M+", l: "pipeline generated" },
];

const URL = `${SITE_URL}/events/mentorship-program`;
const SCHEMA = [
  buildServiceSchema({
    name: "1-on-1 Outbound Mentorship with Tejas Jhaveri",
    description: "Three 60-minute one-on-one video sessions with Tejas Jhaveri on cold email, LinkedIn outreach, GTM and scaling a B2B business, for $180, plus free tools and resources.",
    serviceType: "Mentorship",
    url: URL,
  }),
  buildFaqSchema(FAQS.map((f) => ({ question: f.q, answer: f.a }))),
];

const BookCta = ({ variant = "gold", className = "" }: { variant?: "gold" | "dark"; className?: string }) => (
  <a
    href={MENTORSHIP_BOOKING_URL}
    className={`inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-base font-black shadow-lg transition-transform hover:-translate-y-0.5 ${className}`}
    style={variant === "gold" ? { backgroundColor: GOLD, color: "#0a0a0a" } : { backgroundColor: "#0a0a0a", color: "#ffffff" }}
  >
    Book a one-on-one session with TJ
    <Arrow />
  </a>
);

const ctaBand = (heading: string, text: string) => (
  <section className="relative py-14 px-4">
    <FadeIn className="max-w-3xl mx-auto text-center">
      <h2 className="text-2xl sm:text-3xl font-black mb-2" style={{ color: "#0a0a0a" }}>{heading}</h2>
      <p className="text-sm sm:text-base mb-6" style={{ color: "#52525B" }}>{text}</p>
      <BookCta variant="dark" />
    </FadeIn>
  </section>
);

export default function MentorshipPage() {
  return (
    <InnerLayout>
      <JsonLd data={SCHEMA} />
      <div className={`${caveat.variable} relative isolate`}>
        <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="ev-orb ev-orb-a" style={{ top: "-120px", left: "-160px", width: "760px", height: "760px", background: "radial-gradient(circle, rgba(245,183,49,0.34) 0%, rgba(255,160,0,0.14) 40%, transparent 68%)" }} />
          <div className="ev-orb ev-orb-b" style={{ top: "-90px", right: "-170px", width: "720px", height: "720px", background: "radial-gradient(circle, rgba(168,85,247,0.28) 0%, rgba(124,58,237,0.11) 40%, transparent 68%)" }} />
          <div className="ev-orb ev-orb-c" style={{ bottom: "-160px", left: "-100px", width: "700px", height: "700px", background: "radial-gradient(circle, rgba(251,146,60,0.26) 0%, rgba(251,146,60,0.1) 40%, transparent 68%)" }} />
          <div className="ev-orb ev-orb-d" style={{ bottom: "-140px", right: "-120px", width: "680px", height: "680px", background: "radial-gradient(circle, rgba(245,183,49,0.26) 0%, rgba(167,139,250,0.12) 45%, transparent 70%)" }} />
        </div>

        {/* Hero */}
        <section className="relative pt-32 pb-14 px-4">
          <div className="relative z-10 max-w-5xl mx-auto">
            <Breadcrumbs items={[{ label: "Events", href: "/events" }, { label: "Mentorship Program", href: "/events/mentorship-program" }]} />
            <div className="relative">
              <Note text="3 sessions · just $60 each" className="right-8 -top-9" delay={1.2} arrow="down-left" />
              <span className="hero-fade-d1 inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full mb-5" style={{ backgroundColor: rgba(ACCENT, 0.1), color: ACCENT, border: `1px solid ${rgba(ACCENT, 0.3)}` }}>
                <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: ACCENT }} />
                Mentorship Program · 1-on-1 with TJ
              </span>
            </div>
            <h1 className="hero-fade-d1 text-4xl sm:text-5xl lg:text-6xl font-black leading-tight mb-5 max-w-4xl" style={{ color: "#0a0a0a" }}>
              Build an outbound system that books{" "}
              <span className="relative inline-block">
                200+ meetings a month
                <svg className="absolute -bottom-1 left-0 w-full overflow-visible" height="10" viewBox="0 0 320 10" preserveAspectRatio="none" aria-hidden>
                  <path d="M2 7 Q80 2 160 6 Q240 10 318 5" stroke={GOLD} strokeWidth="4" fill="none" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="hero-fade-d2 text-lg sm:text-xl max-w-3xl mb-8" style={{ color: "#3D3D3D" }}>
              Three one-on-one video sessions with TJ on cold email, LinkedIn outreach, GTM and scaling your business, plus free access to Myntmore&apos;s tools and resources.
            </p>
            <div className="hero-fade-d2 flex flex-wrap items-center gap-4 mb-10">
              <BookCta />
              <a href="#resources" className="text-sm font-bold" style={{ color: ACCENT }}>Try the free tools first &darr;</a>
            </div>

            <div className="hero-fade-d2 grid gap-px rounded-3xl border overflow-hidden shadow-[0_18px_50px_-18px_rgba(120,80,10,0.35)] sm:grid-cols-2 lg:grid-cols-4" style={{ backgroundColor: "#E8E2D9", borderColor: "#E8E2D9" }}>
              {[
                { label: "Format", value: "1-on-1 video sessions", icon: "M15 10l4.55-2.28A1 1 0 0121 8.62v6.76a1 1 0 01-1.45.9L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" },
                { label: "Sessions", value: "3 × 60 minutes", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
                { label: "Price", value: "$180 · $60 a session", icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
                { label: "Includes", value: "Pre-read, intro video, free tools", icon: "M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" },
              ].map((r) => (
                <div key={r.label} className="px-5 py-5 bg-white">
                  <p className="flex items-center gap-2.5 mb-3">
                    <span className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: GOLD, color: "#0a0a0a" }}>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d={r.icon} /></svg>
                    </span>
                    <span className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: "#8A5A00" }}>{r.label}</span>
                  </p>
                  <p className="font-bold leading-snug text-[15px] sm:text-base" style={{ color: "#0a0a0a" }}>{r.value}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Intro */}
        <section className="relative py-10 px-4">
          <div className="max-w-5xl mx-auto">
            <FadeIn>
              <div className="rounded-3xl border p-7 sm:p-10 shadow-sm" style={GLASS}>
                <div className="max-w-3xl space-y-5">
                  <div>
                    <h2 className="text-2xl sm:text-4xl font-black leading-tight" style={{ color: "#0a0a0a" }}>Real systems, not tips.</h2>
                    <Squiggle className="mb-3" />
                    <p className="text-lg sm:text-xl font-medium leading-snug" style={{ color: "#1f1f1f" }}>Outbound is an engineering problem, not a hustle problem.</p>
                  </div>
                  <p className="text-base sm:text-[17px] leading-8" style={{ color: "#3D3D3D" }}>
                    TJ mentors you on cold email, LinkedIn outreach, GTM, scaling your business and building a system that books 200+ meetings a month. You pick the area that matters most to you in a short questions form, and TJ shapes the three sessions around it.
                  </p>
                  <p className="text-base sm:text-[17px] leading-8" style={{ color: "#3D3D3D" }}>
                    Why one-on-one time? Because your ICP, your offer and your numbers are not anyone else&apos;s. Instead of generic advice, you get 180 minutes of TJ looking at your actual setup, and you walk away with a plan you can run on Monday.
                  </p>
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* Trust */}
        <section className="relative py-10 px-4">
          <div className="max-w-5xl mx-auto grid gap-4 sm:grid-cols-3">
            {STATS.map((s, i) => {
              const c = CARDS[(i + 2) % CARDS.length];
              return (
                <FadeIn key={s.l} delay={i * 90}>
                  <div className="ev-card rounded-2xl p-6 text-center" style={{ background: c.bg, border: `1px solid ${c.border}`, boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>
                    <p className="text-4xl font-black" style={{ color: c.label }}>{s.v}</p>
                    <p className="text-sm font-semibold mt-1" style={{ color: "#3D3D3D" }}>{s.l}</p>
                  </div>
                </FadeIn>
              );
            })}
          </div>
        </section>

        {/* Mentorship areas */}
        <section className="relative py-14 px-4">
          <div className="max-w-5xl mx-auto">
            <SectionHead n="01" label="What TJ mentors you on">Five areas. You choose the focus.</SectionHead>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {AREAS.map((a, i) => {
                const c = CARDS[i % CARDS.length];
                return (
                  <li key={a.title} className="flex">
                    <FadeIn delay={(i % 3) * 90} className="w-full">
                      <div className="ev-card h-full rounded-2xl p-6" style={{ background: c.bg, border: `1px solid ${c.border}`, boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>
                        <div className="flex items-center gap-3 mb-4">
                          <span className="w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0" style={{ backgroundColor: c.avatar }} aria-hidden="true">{a.icon}</span>
                          <h3 className="text-lg font-extrabold leading-tight" style={{ color: "#0a0a0a" }}>{a.title}</h3>
                        </div>
                        <ul className="space-y-2">
                          {a.points.map((p) => (
                            <li key={p} className="flex gap-2 text-[14px] leading-relaxed font-medium" style={{ color: "#3D3D3D" }}>
                              <span aria-hidden="true" style={{ color: c.label }}>•</span>{p}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </FadeIn>
                  </li>
                );
              })}
              <li className="flex">
                <FadeIn delay={180} className="w-full">
                  <div className="h-full rounded-2xl p-6 border" style={{ background: "linear-gradient(135deg,#FBEBC4 0%,#FDE4D8 45%,#EAE3FB 100%)", borderColor: "rgba(255,255,255,0.9)" }}>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] mb-3" style={{ color: "#6B6480" }}>Across every area</p>
                    <h3 className="text-lg font-extrabold mb-2" style={{ color: "#0a0a0a" }}>AI and automation</h3>
                    <p className="text-[14px] leading-relaxed font-medium" style={{ color: "#1F1B3D" }}>How to use AI agents, Claude and automation tools across prospecting, personalisation and follow-ups.</p>
                  </div>
                </FadeIn>
              </li>
            </ul>
          </div>
        </section>

        {/* How the sessions work */}
        <section className="relative py-16 px-4" style={{ background: WASH }}>
          <div className="relative max-w-5xl mx-auto">
            <SectionHead n="02" label="How the 3 sessions work">From diagnosis to a meeting target</SectionHead>
            <ol className="grid gap-4 sm:grid-cols-3">
              {SESSIONS.map((s, i) => (
                <li key={s.n} className="flex">
                  <FadeIn delay={i * 100} className="w-full">
                    <div className="h-full rounded-2xl bg-white p-6 border shadow-sm" style={{ borderColor: "#E8E2D9" }}>
                      <span className="inline-block text-[11px] font-black uppercase tracking-[0.16em] px-2.5 py-1 rounded-full mb-3" style={{ backgroundColor: GOLD, color: "#0a0a0a" }}>{s.n}</span>
                      <h3 className="text-2xl font-black mb-2" style={{ color: "#0a0a0a" }}>{s.name}</h3>
                      <p className="text-[15px] leading-relaxed" style={{ color: "#3D3D3D" }}>{s.text}</p>
                    </div>
                  </FadeIn>
                </li>
              ))}
            </ol>
            <p className="text-xs mt-4" style={{ color: "#71675E" }}>The shape adapts to the focus area you choose in the questions form.</p>
          </div>
        </section>

        {/* What you can learn */}
        <section className="relative py-14 px-4">
          <div className="max-w-5xl mx-auto">
            <SectionHead n="03" label="What you can learn">What you&apos;ll walk away knowing</SectionHead>
            <ol className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {LEARN.map((t, i) => {
                const c = CARDS[i % CARDS.length];
                return (
                  <li key={t} className="flex">
                    <FadeIn delay={(i % 3) * 90} className="w-full">
                      <div className="ev-card h-full rounded-2xl p-6" style={{ background: c.bg, border: `1px solid ${c.border}`, boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>
                        <span className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold mb-4" style={{ backgroundColor: c.avatar, color: "#ffffff" }}>{i + 1}</span>
                        <p className="text-[15px] sm:text-base font-semibold leading-relaxed" style={{ color: "#1f1f1f" }}>{t}</p>
                      </div>
                    </FadeIn>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* What you get */}
        <section className="relative py-14 px-4">
          <div className="max-w-5xl mx-auto">
            <SectionHead n="04" label="What you get">Everything in the pack</SectionHead>
            <ul className="grid sm:grid-cols-2 gap-4">
              {INCLUDED.map((x, i) => (
                <li key={x.title} className="flex">
                  <FadeIn delay={(i % 2) * 90} className="w-full">
                    <div className="h-full rounded-2xl border p-6 flex gap-4 shadow-sm" style={GLASS}>
                      <span className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-2xl shrink-0" aria-hidden="true">{x.icon}</span>
                      <div>
                        <h3 className="text-lg font-extrabold mb-1" style={{ color: "#0a0a0a" }}>{x.title}</h3>
                        <p className="text-[15px] leading-relaxed" style={{ color: "#3D3D3D" }}>{x.text}</p>
                      </div>
                    </div>
                  </FadeIn>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Videos */}
        <section className="relative py-16 px-4" style={{ background: WASH }}>
          <div className="relative max-w-5xl mx-auto">
            <SectionHead n="05" label="See TJ in action" note={<Note text="tap a reel to watch" className="left-full ml-8 -top-3" delay={0.4} arrow="down-left" />}>Get a feel for how TJ teaches</SectionHead>
            <div className="grid gap-6 sm:grid-cols-3 justify-items-center">
              {REELS.map((v, i) => (
                <FadeIn key={v.url} delay={i * 110} className="w-full flex justify-center">
                  <a href={v.url} target="_blank" rel="noopener noreferrer" className="group relative block w-full max-w-[280px] rounded-2xl border overflow-hidden bg-white shadow-lg transition-transform duration-300 hover:-translate-y-1.5 hover:shadow-xl" style={{ borderColor: "#E8E2D9", aspectRatio: "9 / 16" }}>
                    <Image src={v.image} alt={v.title} fill sizes="280px" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                    <span className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-black/35 to-transparent" aria-hidden="true" />
                    <span className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/75 to-transparent" aria-hidden="true" />
                    <span className="absolute inset-x-0 bottom-0 p-4">
                      <span className="block text-sm font-black leading-snug mb-2" style={{ color: "#ffffff" }}>{v.title}</span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full" style={{ backgroundColor: GOLD, color: "#0a0a0a" }}>Watch on Instagram</span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </span>
                  </a>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* Audience */}
        <section className="relative py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <SectionHead n="06" label="Who it's for">Is this for you?</SectionHead>
            <ul className="flex flex-wrap justify-center gap-4">
              {AUDIENCE.map((line, i) => {
                const [who, ...rest] = line.split(": ");
                const c = CARDS[(i + 2) % CARDS.length];
                const initials = who.replace(/&/g, " ").split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
                return (
                  <li key={line} className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)] flex">
                    <FadeIn delay={(i % 3) * 90} className="w-full">
                      <div className="ev-card h-full rounded-2xl p-6" style={{ background: c.bg, border: `1px solid ${c.border}`, boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>
                        <div className="flex items-center gap-3 mb-4">
                          <span className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0" style={{ backgroundColor: c.avatar, color: "#ffffff" }}>{initials}</span>
                          <p className="text-xl font-extrabold leading-tight" style={{ color: "#0a0a0a" }}>{who}</p>
                        </div>
                        <p className="text-[15px] sm:text-base font-medium leading-relaxed" style={{ color: "#3D3D3D" }}>{rest.join(": ")}</p>
                      </div>
                    </FadeIn>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Free tools and resources */}
        <section id="resources" className="relative py-14 px-4 scroll-mt-24">
          <div className="max-w-5xl mx-auto">
            <SectionHead n="07" label="Free tools and resources">Included free with the mentorship</SectionHead>
            <p className="text-base -mt-5 mb-8 max-w-2xl" style={{ color: "#52525B" }}>Everything below is free and needs no sign-up. Want a taste first? Use a tool or two before you book.</p>

            <h3 className="text-xl font-black mb-4" style={{ color: "#0a0a0a" }}>Free tools</h3>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
              {TOOLS.map((t, i) => {
                const c = CARDS[i % CARDS.length];
                return (
                  <li key={t.name} className="flex">
                    <FadeIn delay={(i % 3) * 70} className="w-full">
                      <Link href={t.href} className="ev-card block h-full rounded-2xl p-5" style={{ background: c.bg, border: `1px solid ${c.border}`, boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>
                        <span className="inline-block text-[11px] font-bold px-2 py-0.5 rounded-full mb-3" style={{ backgroundColor: "rgba(255,255,255,0.8)", color: c.label }}>{t.best}</span>
                        <p className="text-[15px] font-extrabold leading-snug mb-1.5" style={{ color: "#0a0a0a" }}>{t.name}</p>
                        <p className="text-[13px] leading-relaxed" style={{ color: "#3D3D3D" }}>{t.does}</p>
                      </Link>
                    </FadeIn>
                  </li>
                );
              })}
            </ul>

            <h3 className="text-xl font-black mb-4" style={{ color: "#0a0a0a" }}>Free guides and playbooks</h3>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
              {GUIDES.map((g, i) => {
                const c = CARDS[(i + 3) % CARDS.length];
                return (
                  <li key={g.name} className="flex">
                    <FadeIn delay={(i % 3) * 70} className="w-full">
                      <Link href={g.href} className="ev-card block h-full rounded-2xl p-5" style={{ background: c.bg, border: `1px solid ${c.border}`, boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>
                        <span className="inline-block text-[11px] font-bold px-2 py-0.5 rounded-full mb-3" style={{ backgroundColor: "rgba(255,255,255,0.8)", color: c.label }}>{g.best}</span>
                        <p className="text-[15px] font-extrabold leading-snug mb-1.5" style={{ color: "#0a0a0a" }}>{g.name}</p>
                        <p className="text-[13px] leading-relaxed" style={{ color: "#3D3D3D" }}>{g.inside}</p>
                      </Link>
                    </FadeIn>
                  </li>
                );
              })}
            </ul>

            <h3 className="text-xl font-black mb-4" style={{ color: "#0a0a0a" }}>More from TJ</h3>
            <ul className="grid gap-4 sm:grid-cols-3">
              {MORE.map((m) => {
                const external = m.href.startsWith("http");
                return (
                  <li key={m.name}>
                    <FadeIn>
                      <a href={m.href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="block h-full rounded-2xl border p-5 shadow-sm transition-transform hover:-translate-y-1" style={GLASS}>
                        <p className="text-[15px] font-extrabold mb-1" style={{ color: ACCENT }}>{m.name} &rarr;</p>
                        <p className="text-[13px] leading-relaxed" style={{ color: "#3D3D3D" }}>{m.text}</p>
                      </a>
                    </FadeIn>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Price */}
        <section className="relative py-14 px-4">
          <div className="relative max-w-5xl mx-auto">
            <FadeIn>
              <div className="rounded-3xl p-8 sm:p-12 border text-center shadow-sm" style={{ background: "linear-gradient(135deg,#FBEBC4 0%,#FDE4D8 45%,#EAE3FB 100%)", borderColor: "rgba(255,255,255,0.9)" }}>
                <p className="inline-block text-[11px] font-bold uppercase tracking-[0.16em] px-3 py-1.5 rounded-full bg-white/80 mb-4" style={{ color: "#6B6480" }}>The 3-session pack</p>
                <p className="text-6xl sm:text-7xl font-black leading-none mb-2" style={{ color: "#0a0a0a" }}>$180</p>
                <p className="text-base sm:text-lg font-semibold mb-6" style={{ color: "#1F1B3D" }}>$60 per session · 180 minutes of TJ&apos;s time · paid upfront in one go</p>
                <ol className="grid gap-3 sm:grid-cols-4 text-left mb-8">
                  {STEPS.map((s, i) => (
                    <li key={s.t} className="rounded-2xl bg-white/75 p-4">
                      <span className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black text-white mb-2" style={{ background: BADGE }}>{i + 1}</span>
                      <p className="text-sm font-black mb-1" style={{ color: "#0a0a0a" }}>{s.t}</p>
                      <p className="text-[13px] leading-relaxed" style={{ color: "#3D3D3D" }}>{s.d}</p>
                    </li>
                  ))}
                </ol>
                <BookCta variant="dark" />
                <p className="text-xs mt-4" style={{ color: "#6B6480" }}>Your booking is confirmed only after payment. No refunds.</p>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* About TJ */}
        <section className="relative py-14 px-4">
          <div className="max-w-5xl mx-auto">
            <SectionHead n="08" label="Your mentor">Tejas Jhaveri (TJ)</SectionHead>
            <FadeIn>
              <div className="rounded-3xl border p-6 sm:p-8 flex flex-col sm:flex-row gap-6 sm:gap-8 shadow-sm" style={{ background: "linear-gradient(135deg, #ffffff 0%, #f5f3ff 100%)", borderColor: "rgba(167,139,250,0.28)" }}>
                <div className="relative w-40 sm:w-48 shrink-0 aspect-[4/5] rounded-2xl overflow-hidden shadow-md self-center sm:self-start" style={{ backgroundColor: "#D9D9D9" }}>
                  <Image src="/events/tejas-speaker.jpg" alt="Tejas Jhaveri" fill sizes="192px" className="object-cover" />
                </div>
                <div>
                  <p className="text-sm font-bold mb-4" style={{ color: ACCENT }}>Founder &amp; CEO, Myntmore</p>
                  <div className="space-y-3">
                    <p className="text-[15px] sm:text-base leading-relaxed" style={{ color: "#3D3D3D" }}>Tejas Jhaveri is a 4x entrepreneur with two successful exits and the Founder of Myntmore, a B2B GTM company that combines human strategy with AI to build predictable sales pipelines.</p>
                    <p className="text-[15px] sm:text-base leading-relaxed" style={{ color: "#3D3D3D" }}>Through Myntmore, Tejas has worked with 130+ companies, booked 12,000+ meetings and generated $120M+ in sales pipeline. His expertise spans cold email, LinkedIn outreach, ABM, AI prospecting and GTM strategy.</p>
                    <p className="text-[15px] sm:text-base leading-relaxed" style={{ color: "#3D3D3D" }}>He also teaches Growth Marketing at IIM Ahmedabad, IIM Bangalore and ISB, is a TEDx speaker and invests in startups.</p>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* FAQ */}
        <section className="relative py-14 px-4">
          <div className="max-w-3xl mx-auto">
            <SectionHead n="09" label="Common questions">Questions, answered</SectionHead>
            <div className="space-y-3">
              {FAQS.map((f) => (
                <FadeIn key={f.q}>
                  <details className="group rounded-2xl border px-5 py-4 shadow-sm" style={GLASS}>
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-extrabold" style={{ color: "#0a0a0a" }}>
                      {f.q}
                      <span className="text-xl transition-transform group-open:rotate-45" aria-hidden="true" style={{ color: ACCENT }}>+</span>
                    </summary>
                    <p className="mt-3 text-[15px] leading-relaxed" style={{ color: "#3D3D3D" }}>{f.a}</p>
                  </details>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {ctaBand("Ready to work with TJ?", "Three one-on-one sessions. $180. A plan you can run on Monday.")}

        <section className="relative py-10 px-4 text-center">
          <Link href="/events" className="text-sm font-bold" style={{ color: ACCENT }}>&larr; Back to all events</Link>
        </section>
      </div>
    </InnerLayout>
  );
}
