import { Accordion } from "@/components/ui/accordion";
import { CtaLink } from "@/components/ui/cta-link";
import { Headline } from "@/components/ui/headline";
import { Reveal } from "@/components/motion/reveal";
import { SectionShell, hasLink, type LinkV } from "./shared";

interface Content { eyebrow: string; heading: string; intro: string; cta: LinkV; items: { q: string; a: string }[] }

export function Faq({ c }: { c: Content }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: c.items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
  return (
    <SectionShell id="faq">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          {c.eyebrow && <p className="eyebrow mb-4">{c.eyebrow}</p>}
          <h2 className="h2"><Headline text={c.heading} /></h2>
          {c.intro && <p className="lead mt-4">{c.intro}</p>}
          {hasLink(c.cta) && <div className="mt-6"><CtaLink href={c.cta.href} event="faq_cta">{c.cta.label}</CtaLink></div>}
        </Reveal>
        <Reveal><Accordion items={c.items} /></Reveal>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </SectionShell>
  );
}
