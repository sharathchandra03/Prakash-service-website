import { Icon } from "@/components/ui/icon";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeader, SectionShell } from "./shared";

interface Content { eyebrow: string; heading: string; intro: string; items: { title: string; icon: string; text: string }[] }

export function FeatureCards({ c, surface }: { c: Content; surface?: boolean }) {
  return (
    <SectionShell id="why-choose-us" surface={surface}>
      <SectionHeader eyebrow={c.eyebrow} heading={c.heading} intro={c.intro} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {c.items.map((f, i) => (
          <Reveal key={i} delay={(i % 3) * 0.07}>
            <article className="card-shell h-full">
              <div className="card-core flex gap-4 sm:block">
                <span className="icon-tile shrink-0"><Icon name={f.icon} /></span>
                <div>
                  <h3 className="h3 sm:mt-5">{f.title}</h3>
                  <p className="mt-2 text-[0.95rem]">{f.text}</p>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </SectionShell>
  );
}
