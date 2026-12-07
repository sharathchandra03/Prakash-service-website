import { HeroHeadline } from "@/components/ui/headline";
import { CtaLink } from "@/components/ui/cta-link";
import { hasLink, type LinkV } from "./shared";
import { ArticlesVisual, ChannelsVisual, OrbitVisual, PathVisual, StackVisual } from "./hero-visuals";
import type { Settings } from "@/cms/settings-fields";

export type HeroVisual = "none" | "orbit" | "stack" | "path" | "articles" | "channels";
interface Content {
  eyebrow: string; headline: string; sub: string; primaryCta: LinkV; secondaryCta: LinkV; highlights: { value: string; label: string }[];
  visual?: HeroVisual; visualItems?: string[];
}
const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export function PageHero({ c, s }: { c: Content; s?: Settings }) {
  const v: HeroVisual = c.visual ?? "none";
  const usesHighlights = v === "stack" || v === "channels";
  const stats = !usesHighlights && c.highlights.length > 0;
  const hasVisual = v !== "none" && !(v === "channels" && !s) && !(v === "path" && !(c.visualItems?.length));
  return (
    <section className="relative isolate overflow-hidden pb-12 pt-10 sm:pt-16 lg:pb-20">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50rem_24rem_at_90%_-20%,var(--color-brand-tint),transparent_70%)]" />
      {hasVisual && <div aria-hidden className="pointer-events-none absolute -right-24 top-10 -z-10 hidden size-[28rem] rounded-full border border-brand/15 lg:block" />}
      <div className={hasVisual ? "container-x grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8" : "container-x"}>
        <div>
          {c.eyebrow && <p className="eyebrow hero-rise mb-5" style={d(0)}>{c.eyebrow}</p>}
          <h1 className="h1"><HeroHeadline text={c.headline} /></h1>
          <p className="lead hero-rise mt-5" style={d(300)}>{c.sub}</p>
          {(hasLink(c.primaryCta) || hasLink(c.secondaryCta)) && (
            <div className="hero-rise mt-7 flex flex-col gap-3 sm:flex-row" style={d(400)}>
              {hasLink(c.primaryCta) && <CtaLink href={c.primaryCta.href} event="cta_primary" className="justify-between sm:justify-start">{c.primaryCta.label}</CtaLink>}
              {hasLink(c.secondaryCta) && <CtaLink href={c.secondaryCta.href} variant="secondary" event="cta_secondary" className="justify-between sm:justify-start">{c.secondaryCta.label}</CtaLink>}
            </div>
          )}
          {stats && (
            <dl className="hero-rise mt-9 grid grid-cols-2 gap-x-6 gap-y-4 sm:flex sm:flex-wrap sm:gap-x-8" style={d(520)}>
              {c.highlights.map((h, i) => (
                <div key={i} className="sm:border-l sm:border-line sm:pl-5 sm:first:border-0 sm:first:pl-0">
                  <dt className="font-display text-xl font-extrabold leading-none text-brand-deep sm:text-2xl">{h.value}</dt>
                  <dd className="mt-1 text-xs font-semibold text-muted">{h.label}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        {hasVisual && (
          <div className="hero-slide">
            {v === "orbit" && <OrbitVisual />}
            {v === "stack" && <StackVisual items={c.highlights} />}
            {v === "path" && <PathVisual labels={c.visualItems ?? []} />}
            {v === "articles" && <ArticlesVisual />}
            {v === "channels" && s && <ChannelsVisual items={c.highlights} s={s} />}
          </div>
        )}
      </div>
    </section>
  );
}
