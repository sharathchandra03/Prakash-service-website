import { Icon } from "@/components/ui/icon";
import { Reveal } from "@/components/motion/reveal";
import { SectionShell } from "./shared";

interface Content { groups: { id: string; icon: string; heading: string; intro: string; items: { title: string; text: string; price: string }[] }[] }

export function ServiceGroups({ c }: { c: Content }) {
  return (
    <>
      {c.groups.map((g, gi) => (
        <SectionShell key={g.id || gi} id={g.id || undefined} surface={gi % 2 === 1}>
          <Reveal className="mb-10 flex max-w-3xl items-start gap-4">
            <span className="icon-tile mt-1 shrink-0"><Icon name={g.icon} /></span>
            <div>
              <h2 className="h2">{g.heading}</h2>
              <p className="lead mt-3">{g.intro}</p>
            </div>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((it, i) => (
              <Reveal key={i} delay={(i % 3) * 0.06}>
                <article className="card-shell h-full">
                  <div className="card-core flex flex-col">
                    <h3 className="h3">{it.title}</h3>
                    <p className="mt-2 text-[0.95rem]">{it.text}</p>
                    <p className="mt-auto pt-5 font-display text-lg font-extrabold text-brand-deep">{it.price}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </SectionShell>
      ))}
    </>
  );
}
