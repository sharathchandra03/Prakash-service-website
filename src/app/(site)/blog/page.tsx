import type { Metadata } from "next";
import { CmsPage } from "@/components/site/cms-page";
import { pageMetadata } from "@/lib/page-meta";

type SP = { searchParams: Promise<{ q?: string; category?: string; page?: string }> };
export async function generateMetadata({ searchParams }: SP): Promise<Metadata> {
  const m = await pageMetadata("/blog");
  const sp = await searchParams;
  // Filtered/paginated views should not compete with the main listing in search results.
  return sp.q || sp.category || (sp.page && sp.page !== "1") ? { ...m, robots: { index: false, follow: true } } : m;
}
export default async function BlogIndex({ searchParams }: SP) {
  return <CmsPage path="/blog" searchParams={await searchParams} />;
}
