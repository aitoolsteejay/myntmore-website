import Image from "next/image";
import Link from "next/link";
import InnerLayout from "@/app/components/InnerLayout";
import Breadcrumbs from "@/app/components/Breadcrumbs";
import JsonLd from "@/app/components/JsonLd";
import Countdown from "@/components/events/Countdown";
import RegisterButton from "@/components/events/RegisterButton";
import { recordingEmbedUrl } from "@/lib/recording-embed";
import RegistrationModal from "@/components/events/RegistrationModal";
import { buildEventSchema, SITE_URL } from "@/lib/schema";
import { textTone } from "@/lib/colors";
import { caveat } from "@/app/fonts/caveat";
import FadeIn from "@/app/components/FadeIn";
import { eventBySlug, isUpcoming, type EventItem } from "@/lib/events-data";

// One template for every event detail page (/events/<slug>). The text comes from content/events/<slug>.json,
// edited in the Keystatic admin ("Events"); scripts/generate-event-pages.mjs writes the thin page that renders this.
// Before the event ends, "Register now" opens the Zoho registration form in a window on this page (if the event has an
// embedded registration page) or goes to the registration link; afterwards the recording link replaces it.

// "#8b5cf6" + 0.22 -> "rgba(139,92,246,0.22)", for the soft background glow in the event's colour.
export const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

export const Arrow = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
);

// The banner's yellow to white to lilac wash, used as the background of the highlighted sections.
export const WASH = "linear-gradient(100deg,#FBE7A0 0%,#FFF6DA 26%,#FFFFFF 48%,#EFE3FC 74%,#D9BDF7 100%)";

// The look of the homepage reviews: white to tinted gradient cards with a coloured avatar, over the soft animated
// backdrop. One entry per colour, cycled across the cards of a section.
export const CARDS = [
  { bg: "linear-gradient(135deg, #ffffff 0%, #fff1f2 100%)", border: "rgba(251,113,133,0.22)", label: "#be123c", avatar: "#E11D48" },
  { bg: "linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%)", border: "rgba(56,189,248,0.26)", label: "#0369a1", avatar: "#0369A1" },
  { bg: "linear-gradient(135deg, #ffffff 0%, #f5f3ff 100%)", border: "rgba(167,139,250,0.28)", label: "#6d28d9", avatar: "#7C3AED" },
  { bg: "linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)", border: "rgba(74,222,128,0.28)", label: "#15803d", avatar: "#166534" },
  { bg: "linear-gradient(135deg, #ffffff 0%, #fffbeb 100%)", border: "rgba(251,191,36,0.32)", label: "#a14a08", avatar: "#A14A08" },
  { bg: "linear-gradient(135deg, #ffffff 0%, #fdf4ff 100%)", border: "rgba(232,121,249,0.24)", label: "#a21caf", avatar: "#C026D3" },
];
export const BADGE = "linear-gradient(135deg,#B79CF2 0%,#F5A98E 100%)";
// Glass panels (no solid fill) so the animated backdrop shows through between the cards.
export const GLASS = { backgroundColor: "rgba(255,255,255,0.62)", borderColor: "rgba(232,226,217,0.9)" };

export const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

// "2026-12-12" -> "Saturday, 12th December 2026"
export function fullDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  const day = d.getUTCDate();
  const suffix = day % 100 >= 11 && day % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][day % 10 > 3 ? 0 : day % 10];
  const weekday = d.toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });
  const month = d.toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" });
  return `${weekday}, ${day}${suffix} ${month} ${d.getUTCFullYear()}`;
}

// "12:00 PM – 1:00 PM IST" -> "12:00 to 1:00 PM IST"
function timeRange(time: string) {
  const m = time.match(/^(\d{1,2}:\d{2}) (AM|PM) – (\d{1,2}:\d{2}) (AM|PM)(.*)$/);
  if (!m) return time;
  const [, a, ap, b, bp, rest] = m;
  return `${a}${ap === bp ? "" : ` ${ap}`} to ${b} ${bp}${rest}`;
}

export const SectionHead = ({ n, label, children, note }: { n: string; label: string; children: React.ReactNode; note?: React.ReactNode }) => (
  <FadeIn className="mb-9">
    <p className="flex w-fit items-center gap-2.5 mb-4">
      <span className="w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-black text-white" style={{ background: BADGE }}>{n}</span>
      <span className="text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: "#6B6480" }}>{label}</span>
    </p>
    <div className="relative inline-block">
      <h2 className="text-3xl sm:text-4xl font-black leading-tight" style={{ color: "#0a0a0a" }}>{children}</h2>
      {note}
    </div>
    <div><Squiggle /></div>
  </FadeIn>
);

// The yellow hand-drawn underline that draws itself in once its section scrolls into view.
export const Squiggle = ({ className = "" }: { className?: string }) => (
  <svg className={`ev-underline mt-2 ${className}`} width="200" height="12" viewBox="0 0 200 12" fill="none" aria-hidden="true">
    <path pathLength={1} d="M2 8 C 40 1, 78 12, 118 6 S 176 3, 198 7" stroke="#F5B731" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

// A handwritten note with a hand-drawn arrow, as on the homepage hero. Desktop only; it writes itself in on load.
export const Note = ({ text, className = "", delay = 1.3, arrow = "down-left" }: { text: string; className?: string; delay?: number; arrow?: "down-left" | "down-right" | "down" }) => (
  <div aria-hidden="true" className={`hidden lg:block absolute z-10 pointer-events-none select-none ${className}`} style={{ fontFamily: "var(--font-caveat), cursive" }}>
    <div className="ev-note">
      <p className="ev-write text-[26px] font-bold leading-none whitespace-nowrap" style={{ color: "#7C3AED", animationDelay: `${delay}s` }}>{text}</p>
      <svg className={`mt-1 ${arrow === "down-right" ? "ml-auto" : ""}`} width="64" height="44" viewBox="0 0 64 44" fill="none" style={arrow === "down-right" ? { transform: "scaleX(-1)" } : undefined}>
        <path className="ev-arrow" pathLength={1} d={arrow === "down" ? "M32 2 C 30 16, 36 26, 32 38" : "M54 4 C 40 6, 20 14, 10 36"} stroke="#7C3AED" strokeWidth="2.6" strokeLinecap="round" style={{ animationDelay: `${delay + 1}s` }} />
        <path className="ev-arrow" pathLength={1} d={arrow === "down" ? "M24 30 L 32 40 L 40 30" : "M4 26 L 10 37 L 22 32"} stroke="#7C3AED" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" style={{ animationDelay: `${delay + 1.6}s` }} />
      </svg>
    </div>
  </div>
);

export default function EventPage({ slug }: { slug: string }) {
  const e: EventItem = eventBySlug(slug);
  const url = `${SITE_URL}/events/${e.slug}`;
  const upcoming = isUpcoming(e);
  const tone = textTone(e.accent);
  const embed = upcoming && Boolean(e.embedUrl);
  const linkCta = upcoming
    ? !embed && e.registrationUrl ? { href: e.registrationUrl, label: "Register Free" } : null
    : e.recordingUrl ? { href: e.recordingUrl, label: "Get the Recording" } : null;
  const hasCta = embed || Boolean(linkCta);
  const badge = upcoming ? `${e.tag} · ${e.format.split(" · ")[0]}` : e.recordingUrl ? "Webinar Recording · On-Demand" : "Past Event";
  const schema = buildEventSchema({
    name: e.title,
    description: e.longDescription,
    url,
    startDate: e.isoStartDateTime,
    endDate: e.isoEndDateTime,
    image: e.bannerImage ? `${SITE_URL}${e.bannerImage}` : undefined,
  });

  // A past event whose recording can play on the page (e.g. a Fathom link) shows the player instead of sending people away.
  const recordingEmbed = !upcoming && e.recordingUrl ? recordingEmbedUrl(e.recordingUrl) : null;

  // The "Register now" button: opens the registration window, or links out, or (after the event) links the recording.
  const Cta = ({ variant = "gold", className = "" }: { variant?: "gold" | "dark"; className?: string }) =>
    embed ? (
      <RegisterButton href={e.registrationUrl || e.embedUrl} variant={variant} className={className} />
    ) : recordingEmbed ? (
      <a href="#recording" className={`btn-dark px-8 py-4 text-base font-bold inline-flex items-center gap-2 ${className}`}>
        Watch the Recording
        <Arrow />
      </a>
    ) : linkCta ? (
      <a href={linkCta.href} target="_blank" rel="noopener noreferrer" className={`btn-dark px-8 py-4 text-base font-bold inline-flex items-center gap-2 ${className}`}>
        {linkCta.label}
        <Arrow />
      </a>
    ) : null;

  const topics = e.topics.length > 0;
  // Sections are numbered in the order they appear: outcomes, reels, audience, giveaway, speaker.
  let k = 0;
  const nRecording = recordingEmbed ? String(++k).padStart(2, "0") : "";
  const nTopics = topics ? String(++k).padStart(2, "0") : "";
  const nVideos = e.videos.length > 0 ? String(++k).padStart(2, "0") : "";
  const nAudience = e.audience.length > 0 ? String(++k).padStart(2, "0") : "";
  const nSpeaker = e.speakerName ? String(++k).padStart(2, "0") : "";
  const ctaBand = (heading: string, text: string) =>
    // Past events keep a single button (under the date card), so the closing bands only show before the event.
    upcoming && hasCta && (
      <section className="relative py-14 px-4">
        <FadeIn className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-black mb-2" style={{ color: "#0a0a0a" }}>{heading}</h2>
          <p className="text-sm sm:text-base mb-6" style={{ color: "#52525B" }}>{text}</p>
          <Cta variant="dark" />
        </FadeIn>
      </section>
    );

  return (
    <InnerLayout>
      <JsonLd data={schema} />
      {/* Outside the page wrapper below, so the window and the video sit above the navbar. */}
      {embed && <RegistrationModal e={e} />}
      <div className={`${caveat.variable} relative isolate`}>

        {/* The moving colour behind the whole page, as on the homepage hero. It stays put while the page scrolls. */}
        <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="ev-orb ev-orb-a" style={{ top: "-120px", left: "-160px", width: "760px", height: "760px", background: "radial-gradient(circle, rgba(245,183,49,0.34) 0%, rgba(255,160,0,0.14) 40%, transparent 68%)" }} />
          <div className="ev-orb ev-orb-b" style={{ top: "-90px", right: "-170px", width: "720px", height: "720px", background: "radial-gradient(circle, rgba(168,85,247,0.28) 0%, rgba(124,58,237,0.11) 40%, transparent 68%)" }} />
          <div className="ev-orb ev-orb-c" style={{ bottom: "-160px", left: "-100px", width: "700px", height: "700px", background: "radial-gradient(circle, rgba(251,146,60,0.26) 0%, rgba(251,146,60,0.1) 40%, transparent 68%)" }} />
          <div className="ev-orb ev-orb-d" style={{ bottom: "-140px", right: "-120px", width: "680px", height: "680px", background: "radial-gradient(circle, rgba(245,183,49,0.26) 0%, rgba(167,139,250,0.12) 45%, transparent 70%)" }} />
        </div>

        <section className="relative pt-32 pb-14 px-4">
          <div className="relative z-10 max-w-5xl mx-auto">
            <Breadcrumbs items={[{ label: "Events", href: "/events" }, { label: e.breadcrumbLabel, href: `/events/${e.slug}` }]} />

            {e.bannerImage && (
              <div className="hero-fade relative w-full overflow-hidden rounded-2xl border shadow-lg mb-10" style={{ borderColor: "#E8E2D9", aspectRatio: "1200 / 307" }}>
                <Image src={e.bannerImage} alt={`${e.title} banner`} fill priority quality={90} sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" />
              </div>
            )}

            <div className="relative">
              <Note text="free · live · just 1 hour" className="right-8 -top-9" delay={1.2} arrow="down-left" />
              <span className="hero-fade-d1 inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full mb-5" style={{ backgroundColor: rgba(e.accent, 0.12), color: tone, border: `1px solid ${rgba(e.accent, 0.3)}` }}>
                {upcoming && <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: e.accent }} />}
                {badge}
              </span>
            </div>

            {/* The banner already carries the title; the h1 stays for search engines and screen readers. */}
            <h1 className="sr-only">{e.title}</h1>

            {/* Date, time, countdown and place in one card that has to stand out. */}
            <div className={`hero-fade-d2 grid gap-px rounded-3xl border overflow-hidden shadow-[0_18px_50px_-18px_rgba(120,80,10,0.35)] ${upcoming ? "sm:grid-cols-2 lg:grid-cols-[1.1fr_0.95fr_1.3fr_1.45fr]" : "sm:grid-cols-[1.1fr_0.95fr_1.45fr]"}`} style={{ backgroundColor: rgba(e.accent, 0.4), borderColor: rgba(e.accent, 0.55), borderWidth: 2 }}>
              {[
                { label: "Date", value: fullDate(e.isoDate), icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" },
                { label: "Time", value: timeRange(e.time), icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
                ...(upcoming ? [{ label: "Starts in", value: null, icon: "M13 10V3L4 14h7v7l9-11h-7z" }] : []),
                { label: "Where", value: e.whereText || e.format, icon: "M15 10l4.55-2.28A1 1 0 0121 8.62v6.76a1 1 0 01-1.45.9L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" },
              ].map((r) => (
                <div key={r.label} className="px-5 py-5 bg-white">
                  <p className="flex items-center gap-2.5 mb-3">
                    <span className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: e.accent, color: "#0a0a0a" }}>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d={r.icon} /></svg>
                    </span>
                    <span className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: "#8A5A00" }}>{r.label}</span>
                  </p>
                  {r.value === null ? (
                    <Countdown startIso={e.isoStartDateTime} endIso={e.isoEndDateTime} variant="light" mid />
                  ) : (
                    <p className={`font-bold leading-snug ${r.label === "Where" ? "text-[15px]" : "text-lg"}`} style={{ color: "#0a0a0a" }}>{r.value}</p>
                  )}
                </div>
              ))}
            </div>
            {!upcoming && hasCta && (
              <div className="mt-4"><Cta variant="gold" className="w-full lg:w-auto" /></div>
            )}
          </div>
        </section>

        {/* The description: a bold opening line, then the rest. A blank line starts a new paragraph; inside the first
            paragraph the first line is the heading and the lines after it the sentence under it. */}
        <section className="relative py-10 px-4">
          <div className="max-w-5xl mx-auto">
            <FadeIn>
              <div className="rounded-3xl border p-7 sm:p-10 shadow-sm" style={GLASS}>
                <div className="max-w-3xl space-y-5">
                  {paragraphs(e.longDescription).map((para, i) => {
                    if (i > 0) return <p key={para} className="text-base sm:text-[17px] leading-8" style={{ color: "#3D3D3D" }}>{para}</p>;
                    const [first, ...rest] = para.split("\n");
                    return rest.length ? (
                      <div key={para}>
                        <h2 className="text-2xl sm:text-4xl font-black leading-tight" style={{ color: "#0a0a0a" }}>{first}</h2>
                        <Squiggle className="mb-3" />
                        <p className="text-lg sm:text-xl font-medium leading-snug" style={{ color: "#1f1f1f" }}>{rest.join(" ")}</p>
                      </div>
                    ) : (
                      <p key={para} className="text-lg sm:text-xl font-medium leading-snug pl-5 border-l-4" style={{ color: "#1f1f1f", borderColor: e.accent }}>{para}</p>
                    );
                  })}
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {recordingEmbed && (
          <section id="recording" className="relative py-14 px-4 scroll-mt-24">
            <div className="max-w-5xl mx-auto">
              <SectionHead n={nRecording} label="Full session">Watch the recording</SectionHead>
              <FadeIn>
                <div className="relative w-full overflow-hidden rounded-2xl border shadow-lg bg-black" style={{ borderColor: "#E8E2D9", aspectRatio: "16 / 9" }}>
                  <iframe
                    src={recordingEmbed}
                    title={`${e.title}: recording`}
                    loading="lazy"
                    allow="fullscreen; picture-in-picture; autoplay"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="absolute inset-0 w-full h-full border-0"
                  />
                </div>
              </FadeIn>
              <p className="mt-3 text-sm text-center" style={{ color: "#52525B" }}>
                Video not loading? <a href={e.recordingUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline" style={{ color: tone }}>Open the recording in a new tab</a>.
              </p>
            </div>
          </section>
        )}

        {topics && (
          <section className="relative py-14 px-4">
            <div className="max-w-5xl mx-auto">
              <SectionHead n={nTopics} label="What you'll learn">{e.topicsHeading || "What you'll learn"}</SectionHead>
              <ol className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {e.topics.map((t, i) => {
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
        )}

        {topics && upcoming && hasCta && (
          <div className="relative px-4 pb-6 text-center">
            <FadeIn><Cta variant="dark" /></FadeIn>
          </div>
        )}

        {e.videos.length > 0 && (
          <section className="relative py-16 px-4" style={{ background: WASH }}>
            <div className="relative max-w-5xl mx-auto">
              <SectionHead n={nVideos} label="Before we go live" note={<Note text="tap a reel to watch" className="left-full ml-8 -top-3" delay={0.4} arrow="down-left" />}>{e.videosHeading || "Watch in action"}</SectionHead>
              {e.videosSubheading && <p className="text-base -mt-5 mb-8" style={{ color: "#52525B" }}>{e.videosSubheading}</p>}
              <div className="grid gap-6 sm:grid-cols-3 justify-items-center">
                {e.videos.map((v, i) => (
                  <FadeIn key={v.url} delay={i * 110} className="w-full flex justify-center">
                    <a
                      href={v.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative block w-full max-w-[280px] rounded-2xl border overflow-hidden bg-white shadow-lg transition-transform duration-300 hover:-translate-y-1.5 hover:shadow-xl"
                      style={{ borderColor: "#E8E2D9", aspectRatio: "9 / 16" }}
                    >
                      {v.image && <Image src={v.image} alt={v.title} fill sizes="280px" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />}
                      <span className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-black/35 to-transparent" aria-hidden="true" />
                      <span className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/75 to-transparent" aria-hidden="true" />
                      <span className="absolute inset-x-0 bottom-0 p-4">
                        <span className="block text-sm font-black leading-snug mb-2" style={{ color: "#ffffff" }}>{v.title}</span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full" style={{ backgroundColor: "#F5B731", color: "#0a0a0a" }}>
                          {v.subtitle || "Watch on Instagram"}
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M9 7h8v8" /></svg>
                        </span>
                        <span className="sr-only"> (opens in a new tab)</span>
                      </span>
                    </a>
                  </FadeIn>
                ))}
              </div>
            </div>
          </section>
        )}

        {e.audience.length > 0 && (
          <section className="relative py-16 px-4">
            <div className="max-w-5xl mx-auto">
              <SectionHead n={nAudience} label="Who it's for">{e.audienceHeading || "Who it's for"}</SectionHead>
              <ul className="flex flex-wrap justify-center gap-4">
                {e.audience.map((line, i) => {
                  const [who, ...rest] = line.split(": ");
                  const c = CARDS[(i + 2) % CARDS.length];
                  const initials = who.replace(/&/g, " ").split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
                  return (
                    <li key={line} className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)] flex">
                      <FadeIn delay={(i % 3) * 90} className="w-full">
                        <div className="ev-card h-full rounded-2xl p-6" style={{ background: c.bg, border: `1px solid ${c.border}`, boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>
                          <div className="flex items-center gap-3 mb-4">
                            <span className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0" style={{ backgroundColor: c.avatar, color: "#ffffff" }}>{initials}</span>
                            <p className="text-xl font-extrabold leading-tight" style={{ color: "#0a0a0a" }}>{rest.length ? who : line}</p>
                          </div>
                          {rest.length > 0 && <p className="text-[15px] sm:text-base font-medium leading-relaxed" style={{ color: "#3D3D3D" }}>{rest.join(": ")}</p>}
                        </div>
                      </FadeIn>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        )}

        {e.giveawayText && (
          <section className="relative py-14 px-4">
            <div className="relative max-w-5xl mx-auto">
              <Note text="a free playbook, just for you" className="right-10 -top-[72px]" delay={0.4} arrow="down-left" />
              <FadeIn>
                <div className="rounded-3xl p-8 sm:p-12 border text-center shadow-sm" style={{ background: "linear-gradient(135deg,#FBEBC4 0%,#FDE4D8 45%,#EAE3FB 100%)", borderColor: "rgba(255,255,255,0.9)" }}>
                  <div className="flex justify-center mb-5"><span className="lp-icon-bob w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center text-3xl" aria-hidden="true">🎁</span></div>
                  <p className="inline-block text-[11px] font-bold uppercase tracking-[0.16em] px-3 py-1.5 rounded-full bg-white/80 mb-4" style={{ color: "#6B6480" }}>Bonus for everyone who joins live</p>
                  <h2 className="text-3xl sm:text-4xl font-black mb-4 leading-tight" style={{ color: "#0a0a0a" }}>{e.giveawayHeading || "A free resource for everyone who joins"}</h2>
                  <p className="text-base sm:text-lg leading-relaxed max-w-2xl mx-auto font-medium" style={{ color: "#1F1B3D" }}>{e.giveawayText}</p>
                </div>
              </FadeIn>
            </div>
          </section>
        )}

        {e.speakerName && (
          <section className="relative py-14 px-4">
            <div className="max-w-5xl mx-auto">
              <SectionHead n={nSpeaker} label="Your speaker">{e.speakerName}</SectionHead>
              <FadeIn>
                <div className="rounded-3xl border p-6 sm:p-8 flex flex-col sm:flex-row gap-6 sm:gap-8 shadow-sm" style={{ background: "linear-gradient(135deg, #ffffff 0%, #f5f3ff 100%)", borderColor: "rgba(167,139,250,0.28)" }}>
                  {e.speakerPhoto && (
                    <div className="relative w-40 sm:w-48 shrink-0 aspect-[4/5] rounded-2xl overflow-hidden shadow-md self-center sm:self-start" style={{ backgroundColor: "#D9D9D9" }}>
                      <Image src={e.speakerPhoto} alt={e.speakerName} fill sizes="192px" className="object-cover" />
                    </div>
                  )}
                  <div>
                    {e.speakerRole && <p className="text-sm font-bold mb-4" style={{ color: tone }}>{e.speakerRole}</p>}
                    <div className="space-y-3">
                      {paragraphs(e.speakerBio).map((p) => (
                        <p key={p} className="text-[15px] sm:text-base leading-relaxed" style={{ color: "#3D3D3D" }}>{p}</p>
                      ))}
                    </div>
                  </div>
                </div>
              </FadeIn>
            </div>
          </section>
        )}

        {ctaBand(upcoming ? "Join Tejas live" : "Watch the recording", upcoming ? "One hour. The exact setup behind 200+ meetings a month." : "Catch up whenever it suits you.")}

        <section className="relative py-10 px-4 text-center">
          <Link href="/events" className="text-sm font-bold" style={{ color: tone }}>&larr; Back to all events</Link>
        </section>
      </div>
    </InnerLayout>
  );
}
