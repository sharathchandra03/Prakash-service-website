import type { PublicSection } from "@/cms/public";
import type { Settings } from "@/cms/settings-fields";
import { applyTokens, tokenMap } from "@/cms/tokens";
import { Hero } from "./hero";
import { PageHero } from "./page-hero";
import { Stats } from "./stats";
import { ServicesGrid } from "./services-grid";
import { ServiceGroups } from "./service-groups";
import { PriceTable } from "./price-table";
import { Steps } from "./steps";
import { FeatureCards } from "./feature-cards";
import { ServiceModes } from "./service-modes";
import { Brands } from "./brands";
import { Testimonials } from "./testimonials";
import { Faq } from "./faq";
import { CtaBanner } from "./cta-banner";
import { ContactSection } from "./contact-section";
import { QuickContact } from "./quick-contact";
import { BlogFeed } from "./blog-feed";

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function SectionRenderer({ sections, settings, path, searchParams }: { sections: PublicSection[]; settings: Settings; path: string; searchParams?: { q?: string; category?: string; page?: string } }) {
  const t = tokenMap(settings);
  return (
    <>
      {sections.map((s) => {
        const c = applyTokens(s.content, t) as any;
        switch (s.type) {
          case "hero": return <Hero key={s.id} c={c} />;
          case "page_hero": return <PageHero key={s.id} c={c} s={settings} />;
          case "stats": return <Stats key={s.id} c={c} />;
          case "services_grid": return <ServicesGrid key={s.id} c={c} />;
          case "service_groups": return <ServiceGroups key={s.id} c={c} />;
          case "price_table": return <PriceTable key={s.id} c={c} />;
          case "steps": return <Steps key={s.id} c={c} />;
          case "feature_cards": return <FeatureCards key={s.id} c={c} />;
          case "service_modes": return <ServiceModes key={s.id} c={c} />;
          case "brands": return <Brands key={s.id} c={c} />;
          case "testimonials": return <Testimonials key={s.id} c={c} />;
          case "faq": return <Faq key={s.id} c={c} />;
          case "cta_banner": return <CtaBanner key={s.id} c={c} />;
          case "contact_form": return <ContactSection key={s.id} id={s.id} c={c} s={settings} path={path} />;
          case "quick_contact": return <QuickContact key={s.id} c={c} s={settings} />;
          case "blog_feed": return <BlogFeed key={s.id} c={c} sp={searchParams ?? {}} />;
          default: return null;
        }
      })}
    </>
  );
}
