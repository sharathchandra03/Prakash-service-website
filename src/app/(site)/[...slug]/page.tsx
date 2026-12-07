import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { CmsPage } from "@/components/site/cms-page";
import { getPublicPage, getRedirects } from "@/cms/public";
import { pageMetadata } from "@/lib/page-meta";

type P = { params: Promise<{ slug: string[] }> };
const toPath = (slug: string[]) => "/" + slug.map(decodeURIComponent).join("/");

export async function generateMetadata({ params }: P): Promise<Metadata> {
  return pageMetadata(toPath((await params).slug));
}

/** Any CMS page ("/services", "/contact", ...). Unknown paths check the editable redirect table before 404. */
export default async function Page({ params }: P) {
  const path = toPath((await params).slug);
  if (path.length > 200) notFound();
  if (!(await getPublicPage(path))) {
    const hit = (await getRedirects()).find((r) => r.from_path === path);
    if (hit) (hit.status_code === 301 || hit.status_code === 308 ? permanentRedirect : redirect)(hit.to_path);
    notFound();
  }
  return <CmsPage path={path} />;
}
