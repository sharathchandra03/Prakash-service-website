import type { MetadataRoute } from "next";
import { getSettings } from "@/cms/public";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";
export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = siteUrl(await getSettings());
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/preview"] }], sitemap: `${base}/sitemap.xml` };
}
