import Link from "next/link";
import FadeIn from "@/app/components/FadeIn";
import { CARDS } from "@/components/events/EventPage";

// The free tools and guides as two slowly rotating rings round a central hub (tools inside, guides outside, turning
// opposite ways). Hovering or tabbing to a node pauses the rotation and shows what it is. Below the lg breakpoint there
// is no room for rings, so the same links show as a plain wrapped list of chips. Styles: .orbit-* in app/globals.css.
export interface OrbitItem {
  label: string; // the short name on the node
  desc: string; // one line shown on hover
  tag: string; // "Best for"
  href: string;
}

const SIZE = 900; // px, the square the rings sit in
const INNER_R = 200;
const OUTER_R = 355;

function Ring({ items, radius, reverse, duration, tone }: { items: OrbitItem[]; radius: number; reverse?: boolean; duration: number; tone: (typeof CARDS)[number] }) {
  return (
    <div className={`orbit-ring ${reverse ? "orbit-ring-rev" : ""}`} style={{ ["--orbit-dur" as string]: `${duration}s` }}>
      {items.map((it, i) => {
        const a = (360 / items.length) * i - 90;
        const external = it.href.startsWith("http");
        return (
          <div key={it.href} className="orbit-slot" style={{ transform: `rotate(${a}deg) translateX(${radius}px) rotate(${-a}deg) translate(-50%, -50%)` }}>
            <div className="orbit-counter">
              <Link
                href={it.href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="orbit-node"
                style={{ background: tone.bg, borderColor: tone.border, color: "#0a0a0a", width: radius === INNER_R ? 108 : 150 }}
              >
                <span className="block text-[11.5px] font-extrabold leading-tight">{it.label}</span>
                <span className="orbit-tip" role="tooltip">
                  <span className="block text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: tone.label }}>{it.tag}</span>
                  <span className="block text-[12px] font-medium leading-snug" style={{ color: "#3D3D3D" }}>{it.desc}</span>
                </span>
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function ResourceOrbit({ tools, guides }: { tools: OrbitItem[]; guides: OrbitItem[] }) {
  const toolTone = CARDS[4]; // warm gold
  const guideTone = CARDS[2]; // violet
  return (
    <>
      {/* Wide screens: the orbit */}
      <FadeIn className="hidden lg:block">
        <div className="orbit relative mx-auto" style={{ width: SIZE, height: SIZE, maxWidth: "100%" }}>
          <div aria-hidden="true" className="absolute rounded-full border border-dashed" style={{ inset: SIZE / 2 - INNER_R, borderColor: "rgba(124,58,237,0.28)" }} />
          <div aria-hidden="true" className="absolute rounded-full border border-dashed" style={{ inset: SIZE / 2 - OUTER_R, borderColor: "rgba(245,183,49,0.5)" }} />

          <Ring items={tools} radius={INNER_R} duration={80} tone={toolTone} />
          <Ring items={guides} radius={OUTER_R} duration={120} reverse tone={guideTone} />

          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-[210px] w-[210px] flex-col items-center justify-center rounded-full text-center shadow-lg" style={{ background: "linear-gradient(135deg,#FBEBC4 0%,#FDE4D8 45%,#EAE3FB 100%)", border: "4px solid rgba(255,255,255,0.9)" }}>
            <span className="text-3xl" aria-hidden="true">🎁</span>
            <span className="mt-1 text-lg font-black leading-tight" style={{ color: "#0a0a0a" }}>Included free</span>
            <span className="mt-1 text-[12px] font-semibold leading-snug" style={{ color: "#4A4560" }}>12 tools · 12 guides<br />No sign-up</span>
          </div>
        </div>
        <p className="mt-2 flex items-center justify-center gap-5 text-xs font-bold" style={{ color: "#52525B" }}>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#F5B731" }} />Inner ring: tools</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#7C3AED" }} />Outer ring: guides</span>
          <span>Hover to pause</span>
        </p>
      </FadeIn>

      {/* Smaller screens: plain chips */}
      <div className="lg:hidden space-y-8">
        {[
          { title: "Free tools", items: tools, tone: toolTone },
          { title: "Free guides and playbooks", items: guides, tone: guideTone },
        ].map((g) => (
          <FadeIn key={g.title}>
            <h3 className="text-lg font-black mb-3" style={{ color: "#0a0a0a" }}>{g.title}</h3>
            <ul className="flex flex-wrap gap-2">
              {g.items.map((it) => (
                <li key={it.href}>
                  <Link href={it.href} className="inline-block rounded-full border px-3.5 py-2 text-[13px] font-bold" style={{ background: g.tone.bg, borderColor: g.tone.border, color: "#0a0a0a" }}>{it.label}</Link>
                </li>
              ))}
            </ul>
          </FadeIn>
        ))}
      </div>
    </>
  );
}
