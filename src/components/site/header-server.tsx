import { getNav, getSettings } from "@/cms/public";
import { SiteHeader } from "./header";

export async function Header() {
  const [s, items] = await Promise.all([getSettings(), getNav("header")]);
  return (
    <SiteHeader
      items={items} companyName={s.company.name} logoMain={s.company.logoMain} logoAccent={s.company.logoAccent}
      logoSrc={s.company.logo.src} logoAlt={s.company.logo.alt} ctaLabel={s.header.ctaLabel} ctaHref={s.header.ctaHref}
    />
  );
}
