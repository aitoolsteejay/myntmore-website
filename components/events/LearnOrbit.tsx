import FadeIn from "@/app/components/FadeIn";
import { CARDS } from "@/components/events/EventPage";

// "What you can learn" as one slowly rotating ring of numbered items round a central hub (the look of the Pinterest
// orbit reference). Hovering pauses it. Styles: .orbit-* in app/globals.css. Used from lg up; smaller screens keep the
// card grid in MentorshipPage.
const SIZE = 780; // px, the square the ring sits in
const RADIUS = 290;
const NODE_W = 170;

export default function LearnOrbit({ items }: { items: string[] }) {
  return (
    <FadeIn className="hidden lg:block">
      <div className="orbit relative mx-auto" style={{ width: SIZE, height: SIZE, maxWidth: "100%" }}>
        <div aria-hidden="true" className="absolute rounded-full border border-dashed" style={{ inset: SIZE / 2 - RADIUS, borderColor: "rgba(124,58,237,0.3)" }} />
        <div className="orbit-ring" style={{ ["--orbit-dur" as string]: "110s" }}>
          {items.map((t, i) => {
            const a = (360 / items.length) * i - 90;
            const c = CARDS[i % CARDS.length];
            return (
              <div key={t} className="orbit-slot" style={{ transform: `rotate(${a}deg) translateX(${RADIUS}px) rotate(${-a}deg) translate(-50%, -50%)` }}>
                <div className="orbit-counter">
                  <div className="orbit-node" style={{ background: c.bg, borderColor: c.border, width: NODE_W, padding: "10px 12px", display: "flex", alignItems: "center", gap: 10, textAlign: "left" }}>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold" style={{ backgroundColor: c.avatar, color: "#fff" }}>{i + 1}</span>
                    <span className="text-[12.5px] font-bold leading-snug" style={{ color: "#1f1f1f" }}>{t}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-[200px] w-[200px] flex-col items-center justify-center rounded-full px-5 text-center shadow-lg" style={{ background: "linear-gradient(135deg,#FBEBC4 0%,#FDE4D8 45%,#EAE3FB 100%)", border: "4px solid rgba(255,255,255,0.9)" }}>
          <span className="text-3xl" aria-hidden="true">🎯</span>
          <span className="mt-1 text-lg font-black leading-tight" style={{ color: "#0a0a0a" }}>What you&apos;ll learn</span>
          <span className="mt-1 text-[12px] font-semibold" style={{ color: "#4A4560" }}>9 things, hands-on</span>
        </div>
      </div>
    </FadeIn>
  );
}
