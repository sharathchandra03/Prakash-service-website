import type { Metadata } from "next";
import type { Settings } from "@/cms/settings-fields";
import type { PageSeo } from "@/cms/public";

export function siteUrl(s: Settings): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || s.seo.siteUrl || "http://localhost:3000").replace(/\/$/, "");
}
export function abs(s: Settings, path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return siteUrl(s) + (path.startsWith("/") ? path : "/" + path);
}
export function withSuffix(title: string, s: Settings): string {
  const name = s.seo.siteName.toLowerCase();
  return title.toLowerCase().includes(name) ? title : title + s.seo.titleSuffix;
}

export function buildMetadata(s: Settings, o: {
  path: string; title: string; description?: string; seo?: Partial<PageSeo>; image?: string; type?: "website" | "article";
  publishedTime?: string; modifiedTime?: string;
}): Metadata {
  const seo = o.seo ?? {};
  const title = withSuffix(seo.title || o.title, s);
  const description = seo.description || o.description || s.seo.defaultDescription;
  const canonical = seo.canonical || abs(s, o.path);
  const img = seo.ogImage || o.image || s.seo.ogImage.src;
  const images = img ? [{ url: abs(s, img), width: 1200, height: 630, alt: s.seo.ogImage.alt || title }] : undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    robots: seo.noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: o.type ?? "website", title: seo.ogTitle || title, description: seo.ogDescription || description, url: canonical,
      siteName: s.seo.siteName, locale: s.seo.locale, images,
      ...(o.type === "article" ? { publishedTime: o.publishedTime, modifiedTime: o.modifiedTime } : {}),
    },
    twitter: { card: images ? "summary_large_image" : "summary", title: seo.ogTitle || title, description: seo.ogDescription || description, images: images?.map((i) => i.url) },
  };
}

export function localBusinessLd(s: Settings) {
  const base = siteUrl(s);
  const c = s.contact;
  const sameAs = [s.social.instagram, s.social.facebook, s.social.youtube, s.social.x].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        "@id": `${base}/#business`,
        name: s.company.name,
        description: s.seo.defaultDescription,
        url: base,
        telephone: c.phoneTel,
        email: c.email,
        image: s.seo.ogImage.src ? abs(s, s.seo.ogImage.src) : undefined,
        foundingDate: String(s.company.foundedYear),
        address: {
          "@type": "PostalAddress",
          streetAddress: c.address.replace(/\n/g, " ").replace(/\s+/g, " "),
          addressLocality: c.locality, addressRegion: c.region, postalCode: c.postalCode, addressCountry: c.country,
        },
        openingHoursSpecification: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          opens: c.opens, closes: c.closes,
        },
        hasMap: c.mapUrl,
        sameAs: sameAs.length ? sameAs : undefined,
      },
      { "@type": "WebSite", "@id": `${base}/#website`, url: base, name: s.seo.siteName, publisher: { "@id": `${base}/#business` } },
    ],
  };
}
export function breadcrumbLd(s: Settings, trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: abs(s, t.path) })),
  };
}
export const ld = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");
