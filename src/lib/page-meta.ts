import "server-only";
import type { Metadata } from "next";
import { getPublicPage, getSettings } from "@/cms/public";
import { buildMetadata } from "@/lib/seo";

export async function pageMetadata(path: string): Promise<Metadata> {
  const [page, s] = await Promise.all([getPublicPage(path), getSettings()]);
  if (!page) return { title: "Page not found", robots: { index: false } };
  return buildMetadata(s, { path, title: page.title, seo: page.seo });
}
