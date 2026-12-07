import Link from "next/link";
import { ExternalLink, Pencil, Eye } from "lucide-react";
import { query } from "@/lib/db";
import { pagePerm } from "@/lib/auth/session";
import { PageHeader, Body } from "@/components/admin/page-header";

export default async function PagesList() {
  await pagePerm("pages.edit");
  const rows = await query<{ id: string; title: string; path: string; status: string; updated_at: Date; changed: boolean; sections: number }>(
    `select p.id, p.title, p.path, p.status, p.updated_at,
       exists (select 1 from page_sections s where s.page_id=p.id and (s.removed or s.published is null or s.draft is distinct from s.published or s.enabled is distinct from s.enabled_published or s.position is distinct from s.position_published)) as changed,
       (select count(*)::int from page_sections s where s.page_id=p.id and not s.removed) as sections
     from pages p order by p.position`);
  return (
    <>
      <PageHeader title="Pages" crumbs={[{ label: "Workspace" }, { label: "Pages" }]} />
      <Body>
        <p className="mb-4 max-w-2xl text-sm text-muted">Choose a page to edit its sections in the same order visitors see them. Changes stay private as a draft until you press Publish.</p>
        <div className="a-card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-muted"><tr><th className="px-4 py-3">Page</th><th className="hidden px-4 py-3 sm:table-cell">URL</th><th className="px-4 py-3">Status</th><th className="hidden px-4 py-3 md:table-cell">Last modified</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-[var(--a-line)]">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-surface/60">
                  <td className="px-4 py-3"><Link href={`/admin/pages/${r.id}`} className="font-bold text-ink hover:text-brand-deep">{r.title}</Link><div className="text-xs text-muted">{r.sections} sections</div></td>
                  <td className="hidden px-4 py-3 text-muted sm:table-cell"><code>{r.path}</code></td>
                  <td className="px-4 py-3">{r.status === "draft" ? <span className="a-badge a-badge-gray">Unpublished</span> : r.changed ? <span className="a-badge a-badge-amber">Unpublished changes</span> : <span className="a-badge a-badge-green">Published</span>}</td>
                  <td className="hidden px-4 py-3 text-muted md:table-cell">{new Date(r.updated_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}</td>
                  <td className="px-4 py-3"><div className="flex justify-end gap-1.5">
                    <Link className="a-btn a-btn-sm" href={`/admin/pages/${r.id}`}><Pencil size={14} />Edit</Link>
                    <Link className="a-btn a-btn-sm" href={`/preview/${r.id}`} target="_blank"><Eye size={14} />Preview</Link>
                    <a className="a-btn a-btn-sm !px-2" aria-label={`Open ${r.title} on the live website`} href={r.path} target="_blank"><ExternalLink size={14} /></a>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Body>
    </>
  );
}
