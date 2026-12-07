import { notFound } from "next/navigation";
import { queryOne } from "@/lib/db";
import { can } from "@/lib/auth/permissions";
import { pagePerm } from "@/lib/auth/session";
import { loadSections } from "@/cms/page-actions";
import { PageEditor } from "@/components/admin/page-editor";
import type { PageSeoForm } from "@/cms/page-actions";

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const u = await pagePerm("pages.edit");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const page = await queryOne<{ id: string; title: string; path: string; status: string; seo_draft: Partial<PageSeoForm> }>("select id,title,path,status,seo_draft from pages where id=$1", [id]);
  if (!page) notFound();
  const sections = await loadSections(id);
  const seo: PageSeoForm = { title: "", description: "", canonical: "", noindex: false, ogTitle: "", ogDescription: "", ogImage: "", ...page.seo_draft };
  return <PageEditor page={{ id: page.id, title: page.title, path: page.path, status: page.status as "draft" | "published" }} initial={sections} initialSeo={seo} canPublish={can(u.role, "pages.publish")} />;
}
