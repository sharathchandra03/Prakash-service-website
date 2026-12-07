import type { MetadataRoute } from "next";
import { getAllPublishedPaths, getSettings } from "@/cms/public";
import { allPostSlugs } from "@/cms/blog-public";
import { listCategories } from "@/cms/blog-public";
import { abs } from "@/lib/seo";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [s, pages, posts, cats] = await Promise.all([getSettings(), getAllPublishedPaths(), allPostSlugs(), listCategories()]);
  return [
    ...pages.map((p) => ({ url: abs(s, p.path), lastModified: new Date(p.updated_at), changeFrequency: "weekly" as const, priority: p.path === "/" ? 1 : 0.8 })),
    ...cats.map((c) => ({ url: abs(s, `/blog/category/${c.slug}`), changeFrequency: "weekly" as const, priority: 0.4 })),
    ...posts.filter((p) => !p.noindex).map((p) => ({ url: abs(s, `/blog/${p.slug}`), lastModified: new Date(p.updated_at), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
