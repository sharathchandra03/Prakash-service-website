import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { query, queryOne } from "@/lib/db";
import { can } from "@/lib/auth/permissions";
import { requireUser } from "@/lib/auth/session";
import { getSettings } from "@/cms/public";
import { SectionRenderer } from "@/components/sections/renderer";
import { SiteChrome } from "@/components/site/chrome";
import type { SectionType } from "@/cms/sections";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

/** Draft preview. Same components as the live site, fed with unpublished content. Signed-in staff only. */
export default async function Preview({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ q?: string; category?: string; page?: string }> }) {
  const u = await requireUser();
  if (!can(u.role, "pages.edit")) notFound();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const page = await queryOne<{ path: string }>("select path from pages where id=$1", [id]);
  if (!page) notFound();
  const rows = await query<{ id: string; type: SectionType; draft: Record<string, unknown> }>("select id,type,draft from page_sections where page_id=$1 and not removed and enabled order by position", [id]);
  const settings = await getSettings();
  return (
    <>
      <div className="sticky top-0 z-[60] bg-amber-400 px-3 py-1.5 text-center text-xs font-bold text-black">Draft preview. Visitors do not see this until you publish.</div>
      <SiteChrome>
        <SectionRenderer sections={rows.map((r) => ({ id: r.id, type: r.type, content: r.draft }))} settings={settings} path={page.path} searchParams={await searchParams} />
      </SiteChrome>
    </>
  );
}
