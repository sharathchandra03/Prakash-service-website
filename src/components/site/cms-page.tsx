import { notFound } from "next/navigation";
import { getPublicPage, getSettings } from "@/cms/public";
import { SectionRenderer } from "@/components/sections/renderer";
import { breadcrumbLd, ld, localBusinessLd } from "@/lib/seo";

export async function CmsPage({ path, searchParams }: { path: string; searchParams?: { q?: string; category?: string; page?: string } }) {
  const [page, settings] = await Promise.all([getPublicPage(path), getSettings()]);
  if (!page) notFound();
  const json = path === "/" ? localBusinessLd(settings) : breadcrumbLd(settings, [{ name: "Home", path: "/" }, { name: page.title.replace(/ Page$/, ""), path }]);
  return (
    <>
      <SectionRenderer sections={page.sections} settings={settings} path={path} searchParams={searchParams} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(json) }} />
    </>
  );
}
