import Image from "next/image";
import Link from "next/link";
import InnerLayout from "@/app/components/InnerLayout";
import Breadcrumbs from "@/app/components/Breadcrumbs";
import JsonLd from "@/app/components/JsonLd";
import FadeIn from "@/app/components/FadeIn";
import { caveat } from "@/app/fonts/caveat";
import { buildFaqSchema, buildServiceSchema, SITE_URL } from "@/lib/schema";
import { RegisterNowButton, RegisterNowModal } from "@/components/events/MentorshipRegister";
import LearnRoadmap from "@/components/events/LearnRoadmap";
import CountUp from "@/components/events/CountUp";
import LineIcon from "@/components/events/LineIcon";
import ArcCarousel from "@/components/events/ArcCarousel";
import { BADGE, CARDS, GLASS, Note, SectionHead, Squiggle, WASH, rgba } from "@/components/events/EventPage";

// The mentorship landing page (/events/mentorship-program), built from the "Mentorship Program: Guideline and Flow"
// brief. It sits under Events, in the same look as the event pages, but it is not date-driven: there is no
// countdown and it never moves to "past events".

// "Register Now" opens the Zoho registration form in a pop-up (components/events/MentorshipRegister.tsx).

const ACCENT = "#7C3AED";
const YELLOW = "#F5B731";
const GOLD = "#CDB4F6"; // light purple (the page's former yellow accent)

const AREAS = [
  { title: "Cold email", icon: "mail", points: ["Find your new ICP and create a list around it", "Write subject lines and copy that get replies", "Set up domains and inboxes the right way: how many, warm-up, sending limits and deliverability", "Choose the tools for scraping, enrichment, verification and sending"] },
  { title: "LinkedIn outreach", icon: "briefcase", points: ["Turn your profile into one that converts", "Send connection requests and messages that get accepted and answered", "Stay inside safe daily limits", "Use content to bring in calls, and make LinkedIn a steady source of conversations"] },
  { title: "GTM", icon: "compass", points: ["Pick your ICP and sharpen your positioning", "Write a value proposition that lands", "Choose the channels worth your time", "Plan account-based marketing and size up your competitors"] },
  { title: "Scaling your business", icon: "trend", points: ["Turn outbound into predictable pipeline and revenue", "Read your funnel numbers and know what to fix", "Decide between an agency and an in-house SDR", "Shape the system and the team around it"] },
];

const GLASS_EDGE = ["#C98A0B", "#8B5CF6", "#7C3AED", "#B7791F"]; // darker shade of each card tint, for the glow border
const GLASS_TINTS = [
  "linear-gradient(135deg, rgba(251,231,160,0.8), rgba(255,246,218,0.6))",
  "linear-gradient(135deg, rgba(255,246,218,0.65), rgba(217,189,247,0.55))",
  "linear-gradient(135deg, rgba(217,189,247,0.55), rgba(255,246,218,0.65))",
  "linear-gradient(135deg, rgba(245,183,49,0.45), rgba(255,246,218,0.65))",
];

const LEARN = [
  "How to find your new ICP and create a list around it",
  "Which subject lines get cold emails opened",
  "What your domain and inbox setup should look like",
  "Which tools and data give you the most value",
  "How to run LinkedIn outreach that gets replies",
  "How to use AI and automation in outbound",
  "How to raise your meeting show-up rate",
  "How to run cold email and LinkedIn together as one system",
  "How to shape your GTM and scale your business",
];

const INCLUDED = [
  { title: "One-on-one video sessions", text: "3 sessions at a time, 60 minutes each, 180 minutes of Tejas Jhaveri's time. Book your slots whenever you want, and book again after your 3.", icon: "video" },
  { title: "A pre-read", text: "Who Tejas Jhaveri is, how the sessions work and how to pick your focus area, plus a worksheet to fill in before your first session.", icon: "doc" },
  { title: "An intro video from Tejas Jhaveri", text: "A short video, so you know him before your first session.", icon: "play" },
  { title: "Free tools and resources", text: "Everything below, on one resource page, in a suggested order for each area.", icon: "gift" },
];

const AUDIENCE = [
  "Founders & CXOs: You own growth and want outbound to become a channel you can plan around.",
  "Sales & Marketing Leads: You are responsible for pipeline and want a system, not a stack of tips.",
  "Agency & Consultancy Owners: You sell B2B services and need a steady stream of qualified conversations.",
  "B2B SaaS Founders: You have a product and need a repeatable way to reach the right buyers.",
  "Recruitment & Staffing Firms: You need a steady flow of client conversations, not just candidates.",
  "In-house Outbound Teams: You already run cold email or LinkedIn and want to fix what isn't working.",
];
const AUDIENCE_INITIALS: Record<string, string> = { "B2B SaaS Founders": "SF", "In-house Outbound Teams": "IT" };

const TOOLS: { name: string; does: string; best: string; href: string }[] = [
  { name: "ICP Builder & Value Prop Generator", does: "Builds your customer profiles and value propositions.", best: "GTM, cold email", href: "/tools/icp-builder" },
  { name: "Cold Email Inbox & Domain Calculator", does: "Works out how many domains and inboxes you need, daily send volume and your start date after warm-up.", best: "Cold email, scale", href: "/tools/cold-email-inbox-calculator" },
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
  { name: "80+ US Meetings Booked in 1 Month with AI Agents", inside: "An AI agent system with n8n, Apollo or Clay, and AI enrichment.", best: "Scale, AI", href: "/resources/guides/80-us-meetings-ai-agents" },
  { name: "How to Set Up Vibe Prospecting on Claude", inside: "Connector setup and 10 prompts to find leads by funding, headcount, tech stack and hiring signals.", best: "AI, prospecting", href: "/resources/guides/how-to-set-up-vibe-prospecting" },
  { name: "The 6 Claude Skills Guide", inside: "Six Claude skills for content, LinkedIn growth, lead gen, competitor research, proposals and personal branding.", best: "AI", href: "/resources/guides/claude-skills-guide" },
  { name: "5 Claude Prompts for Sales Calls", inside: "Prompts for call prep, discovery, objections, openers and follow-ups.", best: "Scaling, sales", href: "/resources/guides/claude-sales-call-prompts" },
  { name: "Agency vs. In-House SDR", inside: "Cost, ramp-up time, tooling and risk compared.", best: "Scaling", href: "/agency-vs-in-house" },
  { name: "Cold Email Deliverability Guide", inside: "Domain setup, warm-up, sending limits and inbox placement tests.", best: "Cold email", href: "/resources/guides/cold-email-infrastructure-setup" },
];

const MORE = [
  { name: "The Myntmore Framework", text: "The seven-step outbound system behind every campaign", href: "/myntmore-framework" },
  { name: "The Outbound Operator", text: "Tejas Jhaveri's weekly newsletter on AI outbound", href: "/newsletter-subscribe" },
  { name: "Tejas Jhaveri's YouTube channel", text: "Real systems and numbers from the agency", href: "https://youtube.com/@TJtheLeadGenExpert" },
];

const STEPS = [
  { t: "Book", d: "Click “Register Now” and fill in a short form with your basic details." },
  { t: "Pay", d: "Pay $180 for your 3 sessions and pick your slots whenever you want." },
  { t: "Get ready", d: "Right after payment, we email you the questions form, the pre-read and the free resource page. A reminder comes next, then an intro video from Tejas Jhaveri." },
  { t: "Attend", d: "Join your one-on-one video sessions of 60 minutes each, on the days you choose. Tejas Jhaveri reads your answers before your first session." },
  { t: "Keep going", d: "After your 3 sessions, book again whenever you're ready." },
];

const FAQS = [
  { q: "Is this only 3 sessions?", a: "No. The mentorship is ongoing. You pay for 3 sessions at a time, and when you're done, book again whenever you're ready." },
  { q: "What's included?", a: "3 one-on-one video sessions of 60 minutes each with Tejas Jhaveri to start, plus a pre-read, an intro video, and free tools and resources." },
  { q: "Who is this for?", a: "Founders and CXOs, sales and marketing leads, and agency or consultancy owners who sell B2B. It also suits B2B SaaS founders, recruitment and staffing firms, and service businesses that want a system for cold outreach. Whether you're starting outbound from scratch, fixing one that isn't working, or deciding between an agency and an in-house SDR, you'll leave knowing where to begin." },
  { q: "What can Tejas Jhaveri help me with?", a: "Cold email, LinkedIn outreach, cold outreach at scale, GTM and scaling your business. He also shows you how to use AI in your outbound: AI agents for prospecting and personalisation, Claude and automation tools for research, copy and follow-ups, and AI workflows that let a small team do more. You choose the focus in the questions form." },
  { q: "How much is it?", a: "$180 for 3 sessions, which is $60 per session, paid upfront." },
  { q: "How long is each session?", a: "60 minutes each, so 3 sessions give you 180 minutes of Tejas Jhaveri's time." },
  { q: "How do I book?", a: "Click \"Register Now\", fill in your basic details, pay, and pick your slots." },
  { q: "When can I book my sessions?", a: "Whenever you want. Once you've paid, pick your slots at a time that suits you. There are no fixed dates." },
  { q: "How do I book again after my 3 sessions?", a: "The same way: register, pay for your next 3 sessions and pick your slots. You can do it whenever you're ready." },
  { q: "When do I answer the questions?", a: "Right after you pay, we email you the questions form and the pre-read. Fill it in before your first session, so Tejas Jhaveri can prepare with your answers." },
  { q: "Are the tools really free?", a: "Yes. The free tools and guides need no sign-up, and you can use them before you book." },
  { q: "How is this different from the free 30-minute GTM audit?", a: "The audit is a short call to find your biggest gap. The mentorship is ongoing, with full 60-minute sessions where you and Tejas Jhaveri work through the fixes." },
  { q: "Can I get a refund?", a: "No. All payments are final." },
  { q: "Can I reschedule?", a: "Yes, up to 24 hours before the session." },
  { q: "What should I prepare?", a: "Fill in the questions form, bring the questions you want answered and keep your current numbers handy." },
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
    name: "1-on-1 Cold Outreach Mentorship with Tejas Jhaveri",
    description: "One-on-one cold outreach mentorship with Tejas Jhaveri on cold email, LinkedIn outreach, GTM and scaling. 60-minute video sessions, 3 sessions for $180, then book again whenever you want. Free tools included.",
    serviceType: "Mentorship",
    url: URL,
  }),
  buildFaqSchema(FAQS.map((f) => ({ question: f.q, answer: f.a }))),
];

const BookCta = RegisterNowButton;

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
      <RegisterNowModal />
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
              <Note text="per session : just $60 each" className="right-8 -top-9" delay={1.2} arrow="down-left" />
              <span className="hero-fade-d1 inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full mb-5" style={{ backgroundColor: rgba(ACCENT, 0.1), color: ACCENT, border: `1px solid ${rgba(ACCENT, 0.3)}` }}>
                <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: ACCENT }} />
                $60 a session · 3 sessions for $180
              </span>
            </div>
            <h1 className="hero-fade-d1 text-4xl sm:text-5xl lg:text-6xl font-black leading-tight mb-5 max-w-4xl" style={{ color: "#0a0a0a" }}>
              Learn cold outreach that{" "}
              <span className="relative inline-block">
                fills your pipeline
                <svg className="absolute -bottom-1 left-0 w-full overflow-visible" height="10" viewBox="0 0 320 10" preserveAspectRatio="none" aria-hidden>
                  <path d="M2 7 Q80 2 160 6 Q240 10 318 5" stroke={YELLOW} strokeWidth="4" fill="none" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="hero-fade-d2 text-lg sm:text-xl max-w-3xl mb-8" style={{ color: "#3D3D3D" }}>
              Live one-on-one video sessions with Tejas Jhaveri on cold email, LinkedIn outreach and GTM, built around your business. Book 3 sessions at a time, and book again whenever you&apos;re ready. Leave with a system you can run, plus free access to Myntmore&apos;s tools and guides.
            </p>
            <div className="hero-fade-d2 flex flex-wrap items-center gap-4 mb-10">
              <BookCta />
            </div>

            <div className="hero-fade-d2 grid gap-px rounded-3xl border overflow-hidden shadow-[0_18px_50px_-18px_rgba(120,80,10,0.35)] sm:grid-cols-3" style={{ backgroundColor: "#E8E2D9", borderColor: "#E8E2D9" }}>
              {[
                { label: "Format", value: "1-on-1 video sessions", icon: "M15 10l4.55-2.28A1 1 0 0121 8.62v6.76a1 1 0 01-1.45.9L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" },
                { label: "Session Duration", value: "60 mins", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
                { label: "Price", value: "3 sessions for $180 · book again anytime", icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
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
              <div className="border-l-4 pl-6 sm:pl-10 mm-slide" style={{ borderColor: GOLD }}>
                <div className="max-w-3xl space-y-5">
                  <div>
                    <h2 className="text-2xl sm:text-4xl font-black leading-tight" style={{ color: "#0a0a0a" }}>Learn it from the person who runs it</h2>
                    <Squiggle className="mb-3" />
                    <p className="text-lg sm:text-xl font-medium leading-snug" style={{ color: "#1f1f1f" }}>&ldquo;Outbound is an engineering problem, not a hustle problem.&rdquo; <span className="whitespace-nowrap">Tejas Jhaveri</span></p>
                  </div>
                  <p className="text-base sm:text-[17px] leading-8" style={{ color: "#3D3D3D" }}>
                    Tejas Jhaveri has worked with 130+ companies on cold email, LinkedIn outreach and GTM. In these sessions, he works on yours. Tell him your focus in a short questions form, and he shapes your sessions around it.
                  </p>
                  <p className="text-base sm:text-[17px] leading-8" style={{ color: "#3D3D3D" }}>
                    Why one-on-one? Your ICP, your offer and your numbers are yours alone. Every 3 sessions give you 180 minutes of Tejas Jhaveri on your actual setup, not generic advice, and a system you can start running on Monday.
                  </p>
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* About Tejas Jhaveri */}
        <section className="relative py-14 px-4">
          <div className="max-w-5xl mx-auto">
            <SectionHead n="01" label="Your mentor">Tejas Jhaveri</SectionHead>
            <FadeIn>
              <div className="flex flex-col sm:flex-row gap-6 sm:gap-10">
                <div className="relative w-40 sm:w-48 shrink-0 aspect-[4/5] rounded-2xl overflow-hidden shadow-md self-center sm:self-start" style={{ backgroundColor: "#D9D9D9" }}>
                  <Image src="/events/tejas-speaker.jpg" alt="Tejas Jhaveri" fill sizes="192px" className="object-cover" />
                </div>
                <div>
                  <p className="text-sm font-bold mb-4" style={{ color: ACCENT }}>Founder &amp; CEO, Myntmore</p>
                  <div className="space-y-3">
                    <p className="text-[15px] sm:text-base leading-relaxed" style={{ color: "#3D3D3D" }}>Tejas Jhaveri is a 4x entrepreneur with two successful exits. He founded Myntmore, a B2B GTM company that combines human strategy with AI to create predictable sales pipelines.</p>
                    <p className="text-[15px] sm:text-base leading-relaxed" style={{ color: "#3D3D3D" }}>Through Myntmore, Tejas Jhaveri has worked with 130+ companies, booked 12,000+ meetings and generated $120M+ in sales pipeline. His expertise covers cold email, LinkedIn outreach, ABM, AI prospecting and GTM strategy.</p>
                    <p className="text-[15px] sm:text-base leading-relaxed" style={{ color: "#3D3D3D" }}>He also teaches Growth Marketing at IIM Ahmedabad, IIM Bangalore and ISB, speaks on the TEDx stage and invests in startups.</p>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* Trust */}
        <section className="relative py-10 px-4">
          <div className="max-w-5xl mx-auto grid gap-8 sm:grid-cols-3 sm:divide-x" style={{ borderColor: "#E8E2D9" }}>
            {STATS.map((s, i) => {
              const c = CARDS[(i + 2) % CARDS.length];
              return (
                <FadeIn key={s.l} delay={i * 90}>
                  <div className="text-center px-4" style={{ borderColor: "#E8E2D9" }}>
                    <CountUp value={s.v} className="text-5xl sm:text-6xl font-black" style={{ color: c.label }} />
                    <p className="text-sm font-semibold mt-2" style={{ color: "#3D3D3D" }}>{s.l}</p>
                  </div>
                </FadeIn>
              );
            })}
          </div>
        </section>

        {/* Mentorship areas */}
        <section className="relative py-14 px-4">
          <div className="max-w-5xl mx-auto">
            <SectionHead n="02" label="What Tejas Jhaveri mentors you on">Pick your focus. Tejas Jhaveri shapes the sessions around it.</SectionHead>
            <div className="relative">
              <ul className="relative grid gap-4 sm:grid-cols-2">
                {AREAS.map((a, i) => {
                  const t = GLASS_TINTS[i % GLASS_TINTS.length];
                  return (
                    <li key={a.title} className="flex">
                      <FadeIn delay={(i % 2) * 90} className="w-full">
                        <div className="mm-gb ev-card mm-float relative flex h-full flex-col rounded-3xl border p-6" style={{ ["--gb" as string]: GLASS_EDGE[i % GLASS_EDGE.length], background: t, borderColor: "rgba(255,255,255,0.85)", boxShadow: "0 14px 34px -16px rgba(60,50,120,0.3), inset 0 1px 0 rgba(255,255,255,0.95)", backdropFilter: "blur(10px)" }}>
                          <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm" aria-hidden="true"><LineIcon name={a.icon} /></span>
                          <h3 className="mb-3 text-2xl font-black leading-tight" style={{ color: "#0a0a0a" }}>{a.title}</h3>
                          <ul className="space-y-2">
                            {a.points.map((p) => (
                              <li key={p} className="text-[14.5px] font-medium leading-relaxed" style={{ color: "#4B4B55" }}>{p}</li>
                            ))}
                          </ul>
                        </div>
                      </FadeIn>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        {/* Register button before "What you can learn" */}
        <section className="relative px-4 pt-6 pb-2 text-center">
          <FadeIn>
            <BookCta />
          </FadeIn>
        </section>

        {/* What you can learn */}
        <section className="relative py-14 px-4">
          <div className="max-w-5xl mx-auto">
            <SectionHead n="03" label="What you can learn">What you&apos;ll walk away knowing</SectionHead>
            <LearnRoadmap items={LEARN} />
          </div>
        </section>

        {/* What you get */}
        <section className="relative py-14 px-4">
          <div className="max-w-5xl mx-auto">
            <SectionHead n="04" label="What you get">Everything you get</SectionHead>
            <ul className="grid sm:grid-cols-2 gap-x-12 gap-y-10">
              {INCLUDED.map((x, i) => (
                <li key={x.title}>
                  <FadeIn delay={(i % 2) * 90}>
                    <div className="flex gap-4">
                      <span className="mm-bob w-14 h-14 rounded-full flex items-center justify-center shrink-0" style={{ background: "linear-gradient(135deg,#E3D3FA,#CDB4F6)" }} aria-hidden="true"><LineIcon name={x.icon} className="h-7 w-7" /></span>
                      <div>
                        <h3 className="text-xl font-extrabold mb-1" style={{ color: "#0a0a0a" }}>{x.title}</h3>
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
            <SectionHead n="05" label="See Tejas Jhaveri in action" note={<Note text="Tap a reel to watch" className="left-full ml-8 -top-3" delay={0.4} arrow="down-left" />}>Get a feel for how Tejas Jhaveri teaches</SectionHead>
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
            <ul className="grid gap-5 sm:grid-cols-3">
              {AUDIENCE.map((line, i) => {
                const [who, ...rest] = line.split(": ");
                const c = CARDS[(i + 2) % CARDS.length];
                const initials = AUDIENCE_INITIALS[who] ?? who.replace(/&/g, " ").split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
                return (
                  <li key={line} className="flex">
                    <FadeIn delay={(i % 3) * 90} className="w-full">
                      <div className="mm-gb ev-card h-full rounded-3xl p-7" style={{ ["--gb" as string]: c.avatar, background: `linear-gradient(145deg, #ffffff 0%, ${c.avatar}22 100%)`, boxShadow: `0 18px 40px -22px ${c.avatar}88` }}>
                        <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-black text-white shadow-md" style={{ backgroundColor: c.avatar }}>{initials}</span>
                        <p className="mb-2 text-2xl font-black leading-tight" style={{ color: "#0a0a0a" }}>{who}</p>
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
            <p className="text-base -mt-5 mb-8 max-w-2xl" style={{ color: "#52525B" }}>Every tool and guide below is free and needs no sign-up. Want a taste? Try a tool or two before you book.</p>

            <h3 className="text-xl font-black mb-2" style={{ color: "#0a0a0a" }}>Free tools</h3>
            <ArcCarousel label="Free tools" items={TOOLS.map((t, i) => ({ name: t.name, desc: t.does, tag: t.best, href: t.href, bg: `linear-gradient(135deg, ${CARDS[i % CARDS.length].avatar}45 0%, ${CARDS[i % CARDS.length].avatar}14 100%)`, border: CARDS[i % CARDS.length].border, label: CARDS[i % CARDS.length].label }))} />

            <h3 className="text-xl font-black mb-2" style={{ color: "#0a0a0a" }}>Free guides and playbooks</h3>
            <ArcCarousel label="Free guides and playbooks" items={GUIDES.map((g, i) => ({ name: g.name, desc: g.inside, tag: g.best, href: g.href, bg: `linear-gradient(135deg, ${CARDS[(i + 3) % CARDS.length].avatar}45 0%, ${CARDS[(i + 3) % CARDS.length].avatar}14 100%)`, border: CARDS[(i + 3) % CARDS.length].border, label: CARDS[(i + 3) % CARDS.length].label }))} />

            <h3 className="text-xl font-black mb-4" style={{ color: "#0a0a0a" }}>More from Tejas Jhaveri</h3>
            <ul className="grid gap-5 sm:grid-cols-3">
              {MORE.map((m) => {
                const external = m.href.startsWith("http");
                return (
                  <li key={m.name} className="flex">
                    <FadeIn className="w-full">
                      <a href={m.href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="mm-gb ev-card group block h-full rounded-3xl p-6" style={{ ["--gb" as string]: "#F5B731", ["--gb2" as string]: "#A78BFA", background: "linear-gradient(145deg, #ffffff 0%, #F3EBFF 100%)", boxShadow: "0 18px 40px -22px rgba(124,58,237,0.5)" }}>
                        <p className="mb-2 text-lg font-black" style={{ color: ACCENT }}>{m.name} <span className="inline-block transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true">&rarr;</span></p>
                        <p className="text-[14px] leading-relaxed" style={{ color: "#3D3D3D" }}>{m.text}</p>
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
                <p className="inline-block text-[11px] font-bold uppercase tracking-[0.16em] px-3 py-1.5 rounded-full bg-white/80 mb-4" style={{ color: "#6B6480" }}>3 sessions for $180</p>
                <p className="text-6xl sm:text-7xl font-black leading-none mb-2" style={{ color: "#0a0a0a" }}>$180</p>
                <p className="text-base sm:text-lg font-semibold mb-6" style={{ color: "#1F1B3D" }}>$60 per session · 180 minutes of Tejas Jhaveri&apos;s time · paid upfront for every 3 sessions</p>
                <ol className="grid gap-6 sm:grid-cols-3 lg:grid-cols-5 text-left mb-8">
                  {STEPS.map((s, i) => (
                    <li key={s.t} className="pt-1">
                      <span className="mm-track mb-4 block"><i className={`mm-fill-${i}`} /></span>
                      <span className="mb-2 flex h-9 w-9 items-center justify-center rounded-full text-base font-black text-white" style={{ background: BADGE }} aria-hidden="true">{i + 1}</span>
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

        {/* FAQ */}
        <section className="relative py-14 px-4">
          <div className="max-w-3xl mx-auto">
            <SectionHead n="08" label="Common questions">Questions, answered</SectionHead>
            <div className="space-y-3">
              {FAQS.map((f) => (
                <FadeIn key={f.q}>
                  <details className="mm-gb group rounded-2xl px-5 py-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md" style={{ ...GLASS, ["--gb" as string]: "#F5B731", ["--gb2" as string]: "#E39A0B" }}>
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-extrabold" style={{ color: "#0a0a0a" }}>
                      {f.q}
                      <span className="text-2xl transition-transform group-open:rotate-45" aria-hidden="true" style={{ color: ACCENT }}>+</span>
                    </summary>
                    <p className="mt-3 text-[15px] leading-relaxed" style={{ color: "#3D3D3D" }}>{f.a}</p>
                  </details>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {ctaBand("Ready to learn cold outreach from Tejas Jhaveri?", "3 sessions for $180. Book again whenever you're ready. Leave with a system you can run on Monday.")}

        <section className="relative py-10 px-4 text-center">
          <Link href="/events" className="text-sm font-bold" style={{ color: ACCENT }}>&larr; Back to all events</Link>
        </section>
      </div>
    </InnerLayout>
  );
}
