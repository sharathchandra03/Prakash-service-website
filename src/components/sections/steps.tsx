import { Check } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeader, SectionShell } from "./shared";

interface Content { eyebrow: string; heading: string; intro: string; items: { title: string; icon: string; text: string; bullets: string[] }[] }

export function Steps({ c }: { c: Content }) {
  const detailed = c.items.some((s) => s.bullets.length > 0);
  if (detailed) {
    return (
      <SectionShell surface>
        <SectionHeader eyebrow={c.eyebrow} heading={c.heading} intro={c.intro} />
        <ol className="relative space-y-5 before:absolute before:bottom-6 before:left-[1.375rem] before:top-6 before:w-px before:bg-line sm:before:left-[1.625rem]">
          {c.items.map((s, i) => (
            <Reveal as="li" key={i} className="relative grid grid-cols-[2.75rem_1fr] gap-4 sm:grid-cols-[3.25rem_1fr] sm:gap-6">
              <span className="relative z-10 grid size-11 place-items-center rounded-full bg-brand-deep font-display text-lg font-extrabold text-white shadow-[0_0_0_6px_var(--color-surface)] sm:size-[3.25rem]">{i + 1}</span>
              <div className="card-shell">
                <div className="card-core grid gap-5 md:grid-cols-[1.1fr_0.9fr]">
                  <div>
                    <h3 className="h3 flex items-center gap-2"><Icon name={s.icon} size={20} className="text-brand-deep" />{s.title}</h3>
                    <p className="mt-2">{s.text}</p>
                  </div>
                  <ul className="space-y-2 rounded-xl bg-surface p-4 text-[0.92rem]">
                    {s.bullets.map((b, j) => (
                      <li key={j} className="flex items-start gap-2.5"><Check size={16} className="mt-1 shrink-0 text-brand-deep" aria-hidden />{b}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          ))}
        </ol>
      </SectionShell>
    );
  }
  return (
    <SectionShell id="how-it-works" surface>
      <SectionHeader eyebrow={c.eyebrow} heading={c.heading} intro={c.intro} />
      <ol className="grid gap-5 md:grid-cols-3">
        {c.items.map((s, i) => (
          <Reveal as="li" key={i} delay={i * 0.1}>
            <div className="card-shell h-full">
              <div className="card-core relative overflow-hidden">
                <span aria-hidden className="pointer-events-none absolute -right-2 -top-6 font-display text-[7rem] font-extrabold leading-none text-brand-tint">{i + 1}</span>
                <span className="icon-tile relative"><Icon name={s.icon} /></span>
                <h3 className="h3 relative mt-5"><span className="sr-only">Step {i + 1}: </span>{s.title}</h3>
                <p className="relative mt-2">{s.text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </ol>
    </SectionShell>
  );
}
