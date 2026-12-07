import { Check } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { CtaLink } from "@/components/ui/cta-link";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeader, SectionShell, hasLink, type LinkV } from "./shared";
import { cn } from "@/lib/utils";

interface Content { eyebrow: string; heading: string; intro: string; items: { title: string; icon: string; badge: string; text: string; bullets: string[]; cta: LinkV }[] }

export function ServiceModes({ c }: { c: Content }) {
  return (
    <SectionShell id="service-modes" surface>
      <SectionHeader eyebrow={c.eyebrow} heading={c.heading} intro={c.intro} />
      <div className="grid gap-5 md:grid-cols-3">
        {c.items.map((m, i) => (
          <Reveal key={i} delay={i * 0.08}>
            <article className="card-shell h-full">
              <div className={cn("card-core relative flex flex-col", m.badge && "ring-2 ring-brand/60")}>
                {m.badge && <span className="absolute right-4 top-4 rounded-full bg-brand-deep px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wide text-white">{m.badge}</span>}
                <span className="icon-tile"><Icon name={m.icon} /></span>
                <h3 className="h3 mt-5">{m.title}</h3>
                <p className="mt-2 text-[0.95rem]">{m.text}</p>
                {m.bullets.length > 0 && (
                  <ul className="mt-4 space-y-2 text-[0.92rem]">
                    {m.bullets.map((b, j) => <li key={j} className="flex items-start gap-2.5"><Check size={16} className="mt-1 shrink-0 text-brand-deep" aria-hidden />{b}</li>)}
                  </ul>
                )}
                {hasLink(m.cta) && <div className="mt-auto pt-6"><CtaLink href={m.cta.href} variant={m.badge ? "primary" : "secondary"} size="sm" event="service_mode_cta">{m.cta.label}</CtaLink></div>}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </SectionShell>
  );
}
