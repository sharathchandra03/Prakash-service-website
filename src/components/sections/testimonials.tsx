import { Star } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { SectionHeader, SectionShell } from "./shared";

interface Content { eyebrow: string; heading: string; intro: string; items: { text: string; name: string; location: string; rating: number }[] }

export function Testimonials({ c }: { c: Content }) {
  return (
    <SectionShell id="testimonials" surface>
      <SectionHeader eyebrow={c.eyebrow} heading={c.heading} intro={c.intro} />
      <Stagger className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0 md:gap-5">
        {c.items.map((t, i) => (
          <StaggerItem key={i} className="w-[88%] shrink-0 snap-start md:w-auto">
            <figure className="card-shell h-full">
              <div className="card-core flex flex-col">
                <div className="flex gap-0.5 text-amber" role="img" aria-label={`${t.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, s) => <Star key={s} size={18} fill={s < t.rating ? "currentColor" : "none"} strokeWidth={1.5} aria-hidden />)}
                </div>
                <blockquote className="mt-4 text-[1rem] leading-relaxed text-ink">“{t.text}”</blockquote>
                <figcaption className="mt-auto flex items-center gap-3 pt-6">
                  <span className="grid size-10 place-items-center rounded-full bg-brand-tint font-display font-extrabold text-brand-deep" aria-hidden>{t.name.charAt(0)}</span>
                  <span>
                    <span className="block text-sm font-bold text-ink">{t.name}</span>
                    <span className="block text-xs text-muted">{t.location}</span>
                  </span>
                </figcaption>
              </div>
            </figure>
          </StaggerItem>
        ))}
      </Stagger>
    </SectionShell>
  );
}
