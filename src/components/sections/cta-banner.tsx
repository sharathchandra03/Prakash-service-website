import { CtaLink } from "@/components/ui/cta-link";
import { Reveal } from "@/components/motion/reveal";
import { hasLink, type LinkV } from "./shared";

interface Content { eyebrow: string; heading: string; text: string; primaryCta: LinkV; secondaryCta: LinkV }

export function CtaBanner({ c }: { c: Content }) {
  return (
    <section className="section-y !pt-0">
      <div className="container-x">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-brand-deep px-6 py-12 text-white sm:px-12 sm:py-16 lg:px-16">
            <div aria-hidden className="absolute -right-24 -top-24 -z-10 size-96 rounded-full bg-brand/40 blur-3xl" />
            <div aria-hidden className="absolute inset-0 -z-10 opacity-20 [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(120deg,black,transparent_60%)]" />
            {c.eyebrow && <p className="mb-3 text-sm font-bold uppercase tracking-widest text-brand-tint">{c.eyebrow}</p>}
            <h2 className="h2 max-w-2xl !text-white">{c.heading}</h2>
            <p className="mt-4 max-w-xl text-lg text-white/85">{c.text}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {hasLink(c.primaryCta) && <CtaLink href={c.primaryCta.href} variant="light" event="cta_banner_primary" className="justify-between sm:justify-start">{c.primaryCta.label}</CtaLink>}
              {hasLink(c.secondaryCta) && (
                <CtaLink href={c.secondaryCta.href} variant="secondary" event="cta_banner_secondary" className="justify-between !border-white/40 !bg-transparent !text-white hover:!border-white sm:justify-start [&_.btn-pill]:!bg-white/15 [&_.btn-pill]:!text-white">
                  {c.secondaryCta.label}
                </CtaLink>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
