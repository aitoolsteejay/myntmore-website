import Image from "next/image";
import Link from "next/link";
import InnerLayout from "@/app/components/InnerLayout";
import Breadcrumbs from "@/app/components/Breadcrumbs";
import JsonLd from "@/app/components/JsonLd";
import AddToCalendar from "@/components/events/AddToCalendar";
import { buildEventSchema, SITE_URL } from "@/lib/schema";
import { textTone } from "@/lib/colors";
import { eventBySlug, isUpcoming } from "@/lib/events-data";

// One template for every event detail page (/events/<slug>). The text comes from content/events/<slug>.json,
// edited in the Keystatic admin ("Events"); scripts/generate-event-pages.mjs writes the thin page that renders this.
// Before the event ends it shows the registration (inline if the event has an embedded registration page, else a link);
// afterwards, the recording link if there is one.

// "#8b5cf6" + 0.22 -> "rgba(139,92,246,0.22)", for the soft background glow in the event's colour.
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const Arrow = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
);

const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

export default function EventPage({ slug }: { slug: string }) {
  const e = eventBySlug(slug);
  const url = `${SITE_URL}/events/${e.slug}`;
  const upcoming = isUpcoming(e);
  const tone = textTone(e.accent);
  const cta = upcoming
    ? e.registrationUrl ? { href: e.registrationUrl, label: "Register Free" } : null
    : e.recordingUrl ? { href: e.recordingUrl, label: "Get the Recording" } : null;
  const badge = upcoming ? `${e.tag} · ${e.format.split(" · ")[0]}` : e.recordingUrl ? "Webinar Recording · On-Demand" : "Past Event";
  const schema = buildEventSchema({
    name: e.title,
    description: e.longDescription,
    url,
    startDate: e.isoStartDateTime,
    endDate: e.isoEndDateTime,
    image: e.bannerImage ? `${SITE_URL}${e.bannerImage}` : undefined,
  });
  const embed = upcoming && e.embedUrl;

  return (
    <InnerLayout>
      <JsonLd data={schema} />
      <section className="relative pt-32 pb-12 px-4 overflow-hidden" style={{ backgroundColor: "#F8F6F2" }}>
        <div aria-hidden="true" style={{ position: "absolute", top: "-140px", left: "-160px", width: "650px", height: "650px", borderRadius: "50%", background: `radial-gradient(circle, ${rgba(e.accent, 0.22)} 0%, ${rgba(e.accent, 0.08)} 40%, transparent 68%)`, filter: "blur(55px)", pointerEvents: "none" }} />
        <div aria-hidden="true" style={{ position: "absolute", top: "-100px", right: "-160px", width: "600px", height: "600px", borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.18) 0%, rgba(124,58,237,0.07) 40%, transparent 68%)", filter: "blur(55px)", pointerEvents: "none" }} />

        <div className="relative z-10 max-w-6xl mx-auto">
          <Breadcrumbs items={[{ label: "Events", href: "/events" }, { label: e.breadcrumbLabel, href: `/events/${e.slug}` }]} />

          {e.bannerImage && (
            <div className="relative w-full overflow-hidden rounded-2xl border shadow-lg mb-10" style={{ borderColor: "#E8E2D9", aspectRatio: "1024 / 262" }}>
              <Image src={e.bannerImage} alt={`${e.title} banner`} fill priority sizes="(min-width: 1152px) 1152px, 100vw" className="object-cover" />
            </div>
          )}

          <span className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full mb-6" style={{ backgroundColor: rgba(e.accent, 0.12), color: tone, border: `1px solid ${rgba(e.accent, 0.3)}` }}>
            {upcoming && <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: e.accent }} />}
            {badge}
          </span>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-6 leading-tight max-w-4xl" style={{ color: "#0a0a0a" }}>
            {e.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mb-8 text-sm font-semibold" style={{ color: "#3D3D3D" }}>
            <span className="inline-flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke={tone} strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              {e.longDate}
            </span>
            <span className="inline-flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke={tone} strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              {e.time}
            </span>
            <span className="inline-flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke={tone} strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.55-2.28A1 1 0 0121 8.62v6.76a1 1 0 01-1.45.9L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
              {e.format}
            </span>
          </div>

          {upcoming && (
            <div className="mb-2">
              <AddToCalendar e={e} />
            </div>
          )}
        </div>
      </section>

      <section className="py-14 px-4 border-t" style={{ borderColor: "#E8E2D9", backgroundColor: "#ffffff" }}>
        <div className={`max-w-6xl mx-auto grid gap-10 lg:gap-12 items-start ${embed ? "lg:grid-cols-12" : ""}`}>
          <div className={embed ? "lg:col-span-6" : "max-w-3xl mx-auto w-full"}>
            {/* A blank line in the description starts a new paragraph. */}
            <div className="mb-10 space-y-4">
              {paragraphs(e.longDescription).map((para) => (
                <p key={para} className="text-base sm:text-lg leading-relaxed" style={{ color: "#52525B" }}>{para}</p>
              ))}
            </div>

            {e.topics.length > 0 && (
              <div className="mb-10">
                <h2 className="text-2xl font-black mb-5" style={{ color: "#0a0a0a" }}>What you&apos;ll learn</h2>
                <ul className="grid sm:grid-cols-2 gap-3">
                  {e.topics.map((t) => (
                    <li key={t} className="flex items-start gap-3 rounded-xl p-4 border text-sm font-semibold" style={{ backgroundColor: "#F8F6F2", borderColor: "#E8E2D9", color: "#3D3D3D" }}>
                      <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke={tone} strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {e.speakerName && (
              <div>
                <h2 className="text-2xl font-black mb-5" style={{ color: "#0a0a0a" }}>Your speaker</h2>
                <div className="rounded-2xl border p-6 flex flex-col sm:flex-row gap-5" style={{ backgroundColor: "#F8F6F2", borderColor: "#E8E2D9" }}>
                  {e.speakerPhoto && (
                    <div className="relative w-24 h-24 rounded-2xl overflow-hidden shrink-0 border-2 border-white shadow-md" style={{ backgroundColor: rgba(e.accent, 0.15) }}>
                      <Image src={e.speakerPhoto} alt={e.speakerName} fill sizes="96px" className="object-cover" />
                    </div>
                  )}
                  <div>
                    <p className="text-lg font-black" style={{ color: "#0a0a0a" }}>{e.speakerName}</p>
                    {e.speakerRole && <p className="text-sm font-semibold mb-3" style={{ color: tone }}>{e.speakerRole}</p>}
                    <div className="space-y-3">
                      {paragraphs(e.speakerBio).map((p) => (
                        <p key={p} className="text-sm leading-relaxed" style={{ color: "#52525B" }}>{p}</p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {embed && (
            <div id="register" className="lg:col-span-6 lg:sticky lg:top-24 scroll-mt-24">
              <div className="rounded-2xl border overflow-hidden shadow-lg bg-white" style={{ borderColor: "#E8E2D9" }}>
                <div className="px-6 py-4 border-b flex items-center justify-between gap-3" style={{ borderColor: "#E8E2D9", backgroundColor: "#F8F6F2" }}>
                  <div>
                    <h2 className="text-lg font-black" style={{ color: "#0a0a0a" }}>Save your seat</h2>
                    <p className="text-xs" style={{ color: "#71675E" }}>{e.longDate} · {e.time}</p>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ backgroundColor: rgba(e.accent, 0.15), color: tone }}>Free</span>
                </div>
                <iframe
                  src={e.embedUrl}
                  title={`Register for ${e.title}`}
                  loading="lazy"
                  className="w-full block"
                  style={{ height: 820, border: 0 }}
                  allow="clipboard-write"
                />
              </div>
              <p className="text-xs mt-3 text-center" style={{ color: "#71675E" }}>
                Form not loading?{" "}
                <a href={e.embedUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline" style={{ color: tone }}>Open the registration page</a>
              </p>
            </div>
          )}
        </div>
      </section>

      {cta && !embed && (
        <section className="py-16 px-4 border-t" style={{ borderColor: "#E8E2D9", backgroundColor: "#F8F6F2" }}>
          <div className="max-w-2xl mx-auto text-center rounded-2xl border p-10" style={{ backgroundColor: "#ffffff", borderColor: "#E8E2D9" }}>
            <h2 className="text-2xl font-black mb-3" style={{ color: "#0a0a0a" }}>{upcoming ? "Save your seat" : "Watch the recording"}</h2>
            <p className="text-sm mb-8" style={{ color: "#52525B" }}>
              {upcoming
                ? `Live on ${e.longDate}, ${e.time}. Register and we'll send the joining link straight to your inbox.`
                : <>Held live on {e.longDate}. Get the recording and we&apos;ll send it straight to your inbox.</>}
            </p>
            <a href={cta.href} target="_blank" rel="noopener noreferrer" className="btn-dark px-8 py-4 text-base font-bold inline-flex items-center gap-2">
              {cta.label}
              <Arrow />
            </a>
          </div>
        </section>
      )}

      <section className="py-10 px-4 border-t text-center" style={{ borderColor: "#E8E2D9" }}>
        <Link href="/events" className="text-sm font-bold" style={{ color: tone }}>&larr; Back to all events</Link>
      </section>
    </InnerLayout>
  );
}
