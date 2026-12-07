import { Check } from "lucide-react";
import { HeroHeadline } from "@/components/ui/headline";
import { CtaLink } from "@/components/ui/cta-link";
import { hasLink, type LinkV } from "./shared";
import { cn } from "@/lib/utils";

interface Content {
  eyebrow: string; headline: string; sub: string; primaryCta: LinkV; secondaryCta: LinkV; trust: string[];
  badges: { value: string; label: string }[]; diagTitle: string; diagChecks: { label: string; state: "done" | "active" | "todo" }[]; diagEta: string;
}

function PhoneVisual({ c }: { c: Content }) {
  return (
    <div className="relative mx-auto w-full max-w-[22rem] lg:max-w-[26rem]" aria-hidden>
      <div className="absolute inset-0 -z-10 m-auto size-[110%] bg-[radial-gradient(closest-side,rgb(14_165_233/0.22),transparent)]" />
      <div className="relative mx-auto aspect-[9/17.5] w-[62%] sm:w-[58%] lg:w-[64%] rounded-[2.4rem] bg-ink p-[0.6rem] shadow-[0_30px_60px_-24px_rgb(3_105_161/0.5)]">
        <div className="absolute left-1/2 top-3 z-10 h-4 w-1/4 -translate-x-1/2 rounded-full bg-black" />
        <div className="relative flex h-full flex-col overflow-hidden rounded-[1.9rem] bg-gradient-to-b from-white to-brand-soft p-4 pt-9">
          <div className="absolute inset-x-0 top-0 h-1/5 bg-gradient-to-b from-brand/25 to-transparent [animation:scan_3.6s_linear_infinite]" />
          <div className="flex items-center gap-2 text-[0.7rem] font-bold text-ink">
            <span className="relative grid size-2 place-items-center"><span className="absolute size-2 rounded-full bg-ok [animation:pulse-ring_1.8s_ease-out_infinite]" /><span className="size-2 rounded-full bg-ok" /></span>
            {c.diagTitle}
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-sunken"><div className="h-full origin-left rounded-full bg-brand [animation:progress_4s_var(--ease-out-expo)_infinite_alternate]" /></div>
          <ul className="mt-4 space-y-2.5">
            {c.diagChecks.map((d, i) => (
              <li key={i} className={cn("flex items-center gap-2 text-[0.72rem] font-semibold", d.state === "todo" ? "text-muted" : "text-ink")}>
                <span className={cn("grid size-4 place-items-center rounded-full", d.state === "done" ? "bg-ok text-white" : d.state === "active" ? "bg-brand text-white" : "bg-sunken")}>
                  {d.state === "done" ? <Check size={10} strokeWidth={3} /> : null}
                </span>
                {d.label}
              </li>
            ))}
          </ul>
          <div className="mt-auto rounded-xl bg-brand-tint px-3 py-2 text-[0.7rem] font-bold text-brand-ink">{c.diagEta}</div>
        </div>
      </div>
      {c.badges.map((b, i) => (
        <div
          key={i}
          className={cn(
            "absolute rounded-2xl border border-line bg-white px-3.5 py-2.5 shadow-soft [animation:float-y_6s_ease-in-out_infinite]",
            i === 0 && "left-0 top-[10%] sm:-left-2",
            i === 1 && "right-0 top-[44%] sm:-right-2 [animation-delay:-2s]",
            i === 2 && "bottom-[8%] left-[2%] [animation-delay:-4s]",
          )}
        >
          <div className="font-display text-xl font-extrabold leading-none text-ink">{b.value}</div>
          <div className="mt-1 text-[0.7rem] font-semibold text-muted">{b.label}</div>
        </div>
      ))}
    </div>
  );
}

export function Hero({ c }: { c: Content }) {
  return (
    <section className="relative isolate overflow-hidden pb-14 pt-8 sm:pt-14 lg:pb-24 lg:pt-20">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_80%_-10%,var(--color-brand-tint),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-[0.5] [background-image:linear-gradient(var(--color-line)_1px,transparent_1px),linear-gradient(90deg,var(--color-line)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_30%_20%,black,transparent_70%)]" />
      <div className="container-x grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-6">
        <div>
          <p className="eyebrow hero-rise mb-5" style={{ "--d": "0ms" } as React.CSSProperties}>{c.eyebrow}</p>
          <h1 className="h1 max-w-[14ch] sm:max-w-none"><HeroHeadline text={c.headline} /></h1>
          <p className="lead hero-rise mt-5 sm:mt-6" style={{ "--d": "380ms" } as React.CSSProperties}>{c.sub}</p>
          <div className="hero-rise mt-7 flex flex-col gap-3 sm:flex-row" style={{ "--d": "480ms" } as React.CSSProperties}>
            {hasLink(c.primaryCta) && <CtaLink href={c.primaryCta.href} event="cta_primary" className="justify-between sm:justify-start">{c.primaryCta.label}</CtaLink>}
            {hasLink(c.secondaryCta) && <CtaLink href={c.secondaryCta.href} variant="secondary" event="cta_secondary" className="justify-between sm:justify-start">{c.secondaryCta.label}</CtaLink>}
          </div>
          <ul className="hero-rise no-scrollbar -mx-5 mt-8 flex gap-x-6 gap-y-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0" style={{ "--d": "580ms" } as React.CSSProperties}>
            {c.trust.map((t, i) => (
              <li key={i} className="flex shrink-0 items-center gap-2 text-sm font-semibold text-ink">
                <span className="grid size-5 place-items-center rounded-full bg-brand-tint text-brand-deep"><Check size={12} strokeWidth={3} aria-hidden /></span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="hero-rise" style={{ "--d": "300ms" } as React.CSSProperties}><PhoneVisual c={c} /></div>
      </div>
    </section>
  );
}
