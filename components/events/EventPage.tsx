import Image from "next/image";
import Link from "next/link";
import InnerLayout from "@/app/components/InnerLayout";
import Breadcrumbs from "@/app/components/Breadcrumbs";
import JsonLd from "@/app/components/JsonLd";
import Countdown from "@/components/events/Countdown";
import RegisterButton from "@/components/events/RegisterButton";
import RegistrationModal from "@/components/events/RegistrationModal";
import { buildEventSchema, SITE_URL } from "@/lib/schema";
import { textTone } from "@/lib/colors";
import { jakarta } from "@/app/fonts/jakarta";
import { eventBySlug, isUpcoming, type EventItem } from "@/lib/events-data";

// One template for every event detail page (/events/<slug>). The text comes from content/events/<slug>.json,
// edited in the Keystatic admin ("Events"); scripts/generate-event-pages.mjs writes the thin page that renders this.
// Before the event ends, "Register now" opens the Zoho registration form in a window on this page (if the event has an
// embedded registration page) or goes to the registration link; afterwards the recording link replaces it.

// "#8b5cf6" + 0.22 -> "rgba(139,92,246,0.22)", for the soft background glow in the event's colour.
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const Arrow = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
);

// The banner's yellow to white to lilac wash, used as the background of the highlighted sections.
const WASH = "linear-gradient(100deg,#FBE7A0 0%,#FFF6DA 26%,#FFFFFF 48%,#EFE3FC 74%,#D9BDF7 100%)";

// The look of the Myntmore client reports: a soft lavender to cream wash, white and pastel cards, a gradient number
// badge with a small uppercase label above a bold heading.
const SOFT = "linear-gradient(160deg,#F1ECFC 0%,#F9F6F1 52%,#FDEFE2 100%)";
const BADGE = "linear-gradient(135deg,#B79CF2 0%,#F5A98E 100%)";
const PASTELS = ["#EAE3FB", "#DDE7FB", "#FDE4D8", "#FBDDDA", "#FBEBC4", "#E6E0FA"];

const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

// "2026-12-12" -> "Saturday, 12th December 2026"
function fullDate(iso: string) {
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

const SectionHead = ({ n, label, children }: { n: string; label: string; children: React.ReactNode }) => (
  <div className="mb-8">
    <p className="inline-flex items-center gap-2.5 mb-4">
      <span className="w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-black text-white" style={{ background: BADGE }}>{n}</span>
      <span className="text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: "#6B6480" }}>{label}</span>
    </p>
    <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight" style={{ color: "#0a0a0a" }}>{children}</h2>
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

  // The "Register now" button: opens the registration window, or links out, or (after the event) links the recording.
  const Cta = ({ variant = "gold", className = "" }: { variant?: "gold" | "dark"; className?: string }) =>
    embed ? (
      <RegisterButton href={e.registrationUrl || e.embedUrl} variant={variant} className={className} />
    ) : linkCta ? (
      <a href={linkCta.href} target="_blank" rel="noopener noreferrer" className={`btn-dark px-8 py-4 text-base font-bold inline-flex items-center gap-2 ${className}`}>
        {linkCta.label}
        <Arrow />
      </a>
    ) : null;

  const topics = e.topics.length > 0;
  // Sections are numbered in the order they appear: outcomes, reels, audience, giveaway, speaker.
  let k = 0;
  const nTopics = topics ? String(++k).padStart(2, "0") : "";
  const nVideos = e.videos.length > 0 ? String(++k).padStart(2, "0") : "";
  const nAudience = e.audience.length > 0 ? String(++k).padStart(2, "0") : "";
  const nSpeaker = e.speakerName ? String(++k).padStart(2, "0") : "";
  const ctaBand = (heading: string, text: string) =>
    hasCta && (
      <section className="py-14 px-4 border-t" style={{ borderColor: "#E8E2D9", background: SOFT }}>
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-black mb-2" style={{ color: "#0a0a0a" }}>{heading}</h2>
          <p className="text-sm mb-6" style={{ color: "#52525B" }}>{text}</p>
          <Cta variant="dark" />
        </div>
      </section>
    );

  return (
    <InnerLayout>
      <div className={`${jakarta.variable} font-[family-name:var(--font-jakarta)] [word-spacing:0.08em] [&_h2]:tracking-[-0.01em]`}>
      <JsonLd data={schema} />
      {embed && <RegistrationModal e={e} />}

      <section className="relative pt-32 pb-14 px-4 overflow-hidden" style={{ backgroundColor: "#F8F6F2" }}>
        <div aria-hidden="true" style={{ position: "absolute", top: "-140px", left: "-160px", width: "650px", height: "650px", borderRadius: "50%", background: `radial-gradient(circle, ${rgba(e.accent, 0.22)} 0%, ${rgba(e.accent, 0.08)} 40%, transparent 68%)`, filter: "blur(55px)", pointerEvents: "none" }} />
        <div aria-hidden="true" style={{ position: "absolute", top: "-100px", right: "-160px", width: "600px", height: "600px", borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.18) 0%, rgba(124,58,237,0.07) 40%, transparent 68%)", filter: "blur(55px)", pointerEvents: "none" }} />

        <div className="relative z-10 max-w-5xl mx-auto">
          <Breadcrumbs items={[{ label: "Events", href: "/events" }, { label: e.breadcrumbLabel, href: `/events/${e.slug}` }]} />

          {e.bannerImage && (
            <div className="relative w-full overflow-hidden rounded-2xl border shadow-lg mb-10" style={{ borderColor: "#E8E2D9", aspectRatio: "1200 / 307" }}>
              <Image src={e.bannerImage} alt={`${e.title} banner`} fill priority quality={90} sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" />
            </div>
          )}

          <span className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full mb-5" style={{ backgroundColor: rgba(e.accent, 0.12), color: tone, border: `1px solid ${rgba(e.accent, 0.3)}` }}>
            {upcoming && <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: e.accent }} />}
            {badge}
          </span>

          {/* The banner already carries the title; the h1 stays for search engines and screen readers. */}
          <h1 className="sr-only">{e.title}</h1>

          {/* Date, time, countdown and place in one card that has to stand out. */}
          <div className={`grid gap-px rounded-3xl border overflow-hidden shadow-[0_18px_50px_-18px_rgba(120,80,10,0.35)] ${upcoming ? "sm:grid-cols-2 lg:grid-cols-[1.1fr_0.95fr_1.3fr_1.45fr]" : "sm:grid-cols-[1.1fr_0.95fr_1.45fr]"}`} style={{ backgroundColor: rgba(e.accent, 0.4), borderColor: rgba(e.accent, 0.55), borderWidth: 2 }}>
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

      <section className="py-16 px-4 border-t" style={{ borderColor: "#E8E2D9", backgroundColor: "#ffffff" }}>
        <div className="max-w-5xl mx-auto">
          {/* A blank line in the description starts a new paragraph; the first one is the lead. */}
          <div className="max-w-3xl space-y-5">
            {paragraphs(e.longDescription).map((para, i) =>
              i === 0 ? (
                <p key={para} className="text-xl sm:text-[22px] font-semibold leading-snug pl-5 border-l-4" style={{ color: "#1F1B3D", borderColor: e.accent }}>{para}</p>
              ) : (
                <p key={para} className="text-[17px] sm:text-lg font-medium leading-8" style={{ color: "#3A3548" }}>{para}</p>
              )
            )}
          </div>
        </div>
      </section>

      {topics && (
        <section className="py-16 px-4 border-t" style={{ borderColor: "#E8E2D9", background: SOFT }}>
          <div className="max-w-5xl mx-auto">
            <SectionHead n={nTopics} label="What you'll learn">{e.topicsHeading || "What you'll learn"}</SectionHead>
            <ol className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {e.topics.map((t, i) => (
                <li key={t} className="rounded-2xl p-6 border border-white/80 shadow-sm" style={{ backgroundColor: PASTELS[i % PASTELS.length] }}>
                  <p className="text-4xl font-black leading-none tabular-nums" style={{ color: "#1F1B3D" }}>{String(i + 1).padStart(2, "0")}</p>
                  <span className="block h-1 w-12 rounded-full mt-3 mb-4" style={{ background: BADGE }} aria-hidden="true" />
                  <p className="text-[15px] font-semibold leading-snug" style={{ color: "#1F1B3D" }}>{t}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {e.videos.length > 0 && (
        <section className="py-16 px-4 border-t" style={{ borderColor: "#E8E2D9", background: WASH }}>
          <div className="max-w-5xl mx-auto">
            <SectionHead n={nVideos} label="See Tejas in action">{e.videosHeading || "Watch in action"}</SectionHead>
            {e.videosSubheading && <p className="text-base -mt-4 mb-8" style={{ color: "#52525B" }}>{e.videosSubheading}</p>}
            <div className="grid gap-6 sm:grid-cols-3 justify-items-center">
              {e.videos.map((v) => (
                <a
                  key={v.url}
                  href={v.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative block w-full max-w-[280px] rounded-2xl border overflow-hidden bg-white shadow-lg transition-transform duration-300 hover:-translate-y-1 hover:shadow-xl"
                  style={{ borderColor: "#E8E2D9", aspectRatio: "9 / 16" }}
                >
                  {v.image && <Image src={v.image} alt={v.title} fill sizes="280px" className="object-cover" />}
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
              ))}
            </div>
          </div>
        </section>
      )}

      {e.audience.length > 0 && (
        <section className="py-16 px-4 border-t" style={{ borderColor: "#E8E2D9", background: SOFT }}>
          <div className="max-w-5xl mx-auto">
            <SectionHead n={nAudience} label="Who it's for">{e.audienceHeading || "Who it's for"}</SectionHead>
            <ul className="flex flex-wrap justify-center gap-4">
              {e.audience.map((line, i) => {
                const [who, ...rest] = line.split(": ");
                return (
                  <li key={line} className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)] rounded-2xl p-6 border border-white/80 shadow-sm" style={{ backgroundColor: PASTELS[i % PASTELS.length] }}>
                    <span className="w-10 h-10 rounded-xl bg-white/80 flex items-center justify-center mb-4">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#1F1B3D" strokeWidth={2.5} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                    </span>
                    {rest.length ? (
                      <>
                        <p className="text-xs font-bold uppercase tracking-[0.14em] mb-1.5" style={{ color: "#4B4466" }}>{who}</p>
                        <p className="text-[15px] font-semibold leading-snug" style={{ color: "#1F1B3D" }}>{rest.join(": ")}</p>
                      </>
                    ) : (
                      <p className="text-[15px] font-semibold leading-snug" style={{ color: "#1F1B3D" }}>{line}</p>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {e.giveawayText && (
        <section className="py-16 px-4 border-t" style={{ borderColor: "#E8E2D9", backgroundColor: "#ffffff" }}>
          <div className="max-w-5xl mx-auto rounded-3xl p-8 sm:p-12 border text-center shadow-sm" style={{ background: "linear-gradient(135deg,#FBEBC4 0%,#FDE4D8 45%,#EAE3FB 100%)", borderColor: "rgba(255,255,255,0.9)" }}>
            <span className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center mx-auto mb-5 text-3xl" aria-hidden="true">🎁</span>
            <p className="inline-block text-[11px] font-bold uppercase tracking-[0.16em] px-3 py-1.5 rounded-full bg-white/80 mb-4" style={{ color: "#6B6480" }}>Bonus for everyone who joins live</p>
            <h2 className="text-3xl sm:text-4xl font-black mb-4 leading-tight" style={{ color: "#0a0a0a" }}>{e.giveawayHeading || "A free resource for everyone who joins"}</h2>
            <p className="text-base sm:text-lg leading-relaxed max-w-2xl mx-auto font-medium" style={{ color: "#1F1B3D" }}>{e.giveawayText}</p>
          </div>
        </section>
      )}

      {ctaBand(upcoming ? "Ready to save your seat?" : "Watch the recording", upcoming ? `Live on ${fullDate(e.isoDate)}, ${timeRange(e.time)}. Seats are limited.` : `Held live on ${e.longDate}. Get the recording and we'll send it straight to your inbox.`)}

      {e.speakerName && (
        <section className="py-14 px-4 border-t" style={{ borderColor: "#E8E2D9", backgroundColor: "#ffffff" }}>
          <div className="max-w-5xl mx-auto">
            <SectionHead n={nSpeaker} label="Your speaker">{e.speakerName}</SectionHead>
            <div className="rounded-3xl border p-6 sm:p-8 flex flex-col sm:flex-row gap-6 sm:gap-8" style={{ background: SOFT, borderColor: "#ECE6F5" }}>
              {e.speakerPhoto && (
                <div className="relative w-40 sm:w-48 shrink-0 aspect-[4/5] rounded-2xl overflow-hidden shadow-md self-center sm:self-start" style={{ backgroundColor: "#D9D9D9" }}>
                  <Image src={e.speakerPhoto} alt={e.speakerName} fill sizes="192px" className="object-cover" />
                </div>
              )}
              <div>
                {e.speakerRole && <p className="text-sm font-bold mb-4" style={{ color: tone }}>{e.speakerRole}</p>}
                <div className="space-y-3">
                  {paragraphs(e.speakerBio).map((p) => (
                    <p key={p} className="text-sm sm:text-base leading-relaxed" style={{ color: "#52525B" }}>{p}</p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {ctaBand(upcoming ? "Join Tejas live" : "Watch the recording", upcoming ? "One hour. The exact setup behind 200+ meetings a month." : "Catch up whenever it suits you.")}

      <section className="py-10 px-4 border-t text-center" style={{ borderColor: "#E8E2D9" }}>
        <Link href="/events" className="text-sm font-bold" style={{ color: tone }}>&larr; Back to all events</Link>
      </section>
      </div>
    </InnerLayout>
  );
}
