import FadeIn from "@/app/components/FadeIn";
import { CARDS } from "@/components/events/EventPage";

// "What you can learn" as a step-by-step roadmap: a path down the middle with numbered milestones that alternate left
// and right (one column on small screens), and a light that keeps travelling down the path. Styles: .mm-travel and
// .mm-road in app/globals.css.
export default function LearnRoadmap({ items }: { items: string[] }) {
  return (
    <ol className="relative mx-auto max-w-4xl">
      <span aria-hidden="true" className="mm-road absolute bottom-6 left-5 top-6 w-1 -translate-x-1/2 rounded-full md:left-1/2" />
      <span aria-hidden="true" className="mm-travel absolute left-5 h-4 w-4 -translate-x-1/2 rounded-full md:left-1/2" />
      {items.map((t, i) => {
        const c = CARDS[i % CARDS.length];
        const left = i % 2 === 0;
        return (
          <li key={t} className="relative py-3 pl-16 md:grid md:grid-cols-2 md:gap-20 md:pl-0">
            <span className="absolute left-5 top-5 z-10 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full border-2 text-base font-black md:left-1/2" style={{ background: `linear-gradient(${c.avatar}26, ${c.avatar}26), #ffffff`, borderColor: `${c.avatar}88`, color: c.avatar }} aria-hidden="true">{i + 1}</span>
            <FadeIn delay={(i % 3) * 60} className={left ? "md:col-start-1" : "md:col-start-2"}>
              <div className="group rounded-2xl border-2 px-5 py-4 text-left transition-all duration-300 hover:-translate-y-0.5" style={{ borderColor: `${c.avatar}66` }}>
                <p className="mb-1 text-[11px] font-black uppercase tracking-[0.18em]" style={{ color: c.label }}>Step {String(i + 1).padStart(2, "0")}</p>
                <p className="text-lg font-extrabold leading-snug sm:text-xl" style={{ color: "#0a0a0a" }}>{t}</p>
              </div>
            </FadeIn>
          </li>
        );
      })}
    </ol>
  );
}
