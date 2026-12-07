import { Check } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { CtaLink } from "@/components/ui/cta-link";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { SectionHeader, SectionShell, hasLink, type LinkV } from "./shared";
import { cn } from "@/lib/utils";

interface Content {
  eyebrow: string; heading: string; intro: string;
  items: { title: string; icon: string; issues: string[]; price: string; cta: LinkV; featured: boolean }[];
}

export function ServicesGrid({ c }: { c: Content }) {
  return (
    <SectionShell id="services">
      <SectionHeader eyebrow={c.eyebrow} heading={c.heading} intro={c.intro} />
      {/* Mobile: swipeable cards. Desktop: grid. */}
      <Stagger className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3 lg:gap-5">
        {c.items.map((s, i) => (
          <StaggerItem key={i} className="w-[84%] shrink-0 snap-start md:w-auto">
            <article className="card-shell h-full">
              <div className={cn("card-core flex flex-col", s.featured && "!bg-ink text-white")}>
                <div className="flex items-start justify-between gap-3">
                  <span className={cn("icon-tile", s.featured && "!bg-white/10 !text-brand")}><Icon name={s.icon} /></span>
                  <div className="text-right">
                    <div className={cn("text-[0.7rem] font-semibold uppercase tracking-wider", s.featured ? "text-white/70" : "text-muted")}>Starting from</div>
                    <div className={cn("font-display text-2xl font-extrabold leading-none", s.featured ? "text-white" : "text-brand-deep")}>{s.price}</div>
                  </div>
                </div>
                <h3 className={cn("h3 mt-5", s.featured && "!text-white")}>{s.title}</h3>
                <ul className="mt-4 space-y-2 text-[0.95rem]">
                  {s.issues.map((t, j) => (
                    <li key={j} className="flex items-start gap-2.5">
                      <Check size={16} className={cn("mt-1 shrink-0", s.featured ? "text-brand" : "text-brand-deep")} aria-hidden />
                      <span className={s.featured ? "text-white/85" : undefined}>{t}</span>
                    </li>
                  ))}
                </ul>
                {hasLink(s.cta) && (
                  <div className="mt-auto pt-6">
                    <CtaLink href={s.cta.href} variant={s.featured ? "light" : "secondary"} size="sm" event="service_card_cta">{s.cta.label}</CtaLink>
                  </div>
                )}
              </div>
            </article>
          </StaggerItem>
        ))}
      </Stagger>
    </SectionShell>
  );
}
