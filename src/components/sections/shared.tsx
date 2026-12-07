import { Headline } from "@/components/ui/headline";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

export interface LinkV { label: string; href: string }
export const hasLink = (l?: LinkV) => !!l && l.label.trim() !== "" && l.href.trim() !== "";

export function SectionHeader({ eyebrow, heading, intro, className, children }: { eyebrow?: string; heading?: string; intro?: string; className?: string; children?: React.ReactNode }) {
  if (!eyebrow && !heading && !intro) return null;
  return (
    <Reveal className={cn("mb-10 max-w-3xl sm:mb-14", className)}>
      {eyebrow ? <p className="eyebrow mb-4">{eyebrow}</p> : null}
      {heading ? <h2 className="h2"><Headline text={heading} /></h2> : null}
      {intro ? <p className="lead mt-4">{intro}</p> : null}
      {children}
    </Reveal>
  );
}
export function SectionShell({ id, surface, children, className }: { id?: string; surface?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("section-y", surface && "section-surface", className)}>
      <div className="container-x">{children}</div>
    </section>
  );
}
