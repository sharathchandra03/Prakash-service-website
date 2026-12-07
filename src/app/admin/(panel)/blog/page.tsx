import Link from "next/link";
import { Plus, Settings2 } from "lucide-react";
import { pagePerm } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { query } from "@/lib/db";
import { PageHeader, Body } from "@/components/admin/page-header";
import { PostActions } from "@/components/admin/post-actions";
import { cn } from "@/lib/utils";

type SP = { status?: string; q?: string; category?: string; page?: string };
const TABS = [["", "All"], ["draft", "Drafts"], ["scheduled", "Scheduled"], ["published", "Published"], ["archived", "Archived"], ["trash", "Trash"]] as const;
const BADGE: Record<string, string> = { draft: "a-badge-gray", scheduled: "a-badge-blue", published: "a-badge-green", archived: "a-badge-amber" };

export default async function BlogList({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await pagePerm("blog.write");
  const sp = await searchParams;
  const all = can(u.role, "blog.all");
  const where: string[] = []; const p: unknown[] = [];
  const trash = sp.status === "trash";
  where.push(trash ? "p.deleted_at is not null" : "p.deleted_at is null");
  if (!all) { p.push(u.id); where.push(`p.created_by=$${p.length}`); }
  // A scheduled post whose time has passed is shown (and filtered) as published.
  const eff = "(case when p.status='scheduled' and p.scheduled_at <= now() then 'published' else p.status end)";
  if (sp.status && !trash && ["draft", "scheduled", "published", "archived"].includes(sp.status)) { p.push(sp.status); where.push(`${eff}=$${p.length}`); }
  if (sp.q) { p.push(sp.q.slice(0, 100)); where.push(`p.title ilike '%'||$${p.length}||'%'`); }
  if (sp.category) { p.push(sp.category); where.push(`c.slug=$${p.length}`); }
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const from = `from blog_posts p left join blog_categories c on c.id=p.category_id left join authors a on a.id=p.author_id where ${where.join(" and ")}`;
  const [{ n }] = await query<{ n: number }>(`select count(*)::int n ${from}`, p);
  const rows = await query<{ id: string; title: string; slug: string; status: string; featured: boolean; scheduled_at: Date | null; published_at: Date | null; updated_at: Date; deleted_at: Date | null; category: string | null; author: string | null }>(
    `select p.id,p.title,p.slug,${eff} as status,p.featured,p.scheduled_at,p.published_at,p.updated_at,p.deleted_at,c.name as category,a.name as author ${from} order by p.updated_at desc limit 20 offset ${(page - 1) * 20}`, p);
  const cats = await query<{ slug: string; name: string }>("select slug,name from blog_categories order by name");
  const pages = Math.max(1, Math.ceil(n / 20));
  const qs = (o: Record<string, string | undefined>) => { const x = new URLSearchParams(); Object.entries({ ...sp, ...o }).forEach(([k, v]) => v && x.set(k, v)); return `?${x}`; };
  const fmt = (d: Date | null) => d ? new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "-";
  return (
    <>
      <PageHeader title="Blog Posts" crumbs={[{ label: "Workspace" }, { label: "Blog Posts" }]} actions={<>
        {can(u.role, "blog.taxonomy") && <Link className="a-btn" href="/admin/blog/taxonomy"><Settings2 size={16} />Categories, tags &amp; authors</Link>}
        <Link className="a-btn a-btn-primary" href="/admin/blog/new"><Plus size={16} />New post</Link></>} />
      <Body>
        <div role="tablist" className="mb-3 flex gap-1 overflow-x-auto">{TABS.map(([k, l]) => <Link key={k} role="tab" aria-selected={(sp.status ?? "") === k} href={qs({ status: k || undefined, page: undefined })} className={cn("shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold", (sp.status ?? "") === k ? "bg-white shadow-soft" : "text-body hover:bg-white/70")}>{l}</Link>)}</div>
        <form className="a-card mb-4 flex flex-wrap items-end gap-3 p-3" role="search">
          {sp.status && <input type="hidden" name="status" value={sp.status} />}
          <div className="min-w-48 flex-1"><label className="a-label" htmlFor="q">Search titles</label><input id="q" name="q" defaultValue={sp.q} className="a-input" /></div>
          <div><label className="a-label" htmlFor="c">Category</label><select id="c" name="category" defaultValue={sp.category ?? ""} className="a-input"><option value="">All</option>{cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
          <button className="a-btn a-btn-primary">Filter</button>
        </form>
        <div className="a-card overflow-x-auto">
          <table className="w-full min-w-[46rem] text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-muted"><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Date</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-[var(--a-line)]">
              {rows.length === 0 && <tr><td colSpan={5} className="px-4 py-12 text-center text-muted"><p className="font-semibold text-ink">{trash ? "Trash is empty" : "No posts found"}</p>{!trash && <p className="text-sm">Write your first post with the New post button.</p>}</td></tr>}
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-surface/60">
                  <td className="px-4 py-3"><Link href={`/admin/blog/${r.id}`} className="font-bold text-ink hover:text-brand-deep">{r.title}</Link>{r.featured && <span className="a-badge a-badge-amber ml-2">Featured</span>}<div className="text-xs text-muted">/blog/{r.slug} · {r.author ?? "No author"}</div></td>
                  <td className="px-4 py-3"><span className={cn("a-badge", BADGE[r.status])}>{r.status}</span></td>
                  <td className="px-4 py-3 text-muted">{r.category ?? "-"}</td>
                  <td className="px-4 py-3 text-xs text-muted">{r.status === "scheduled" ? <>Goes live<br />{fmt(r.scheduled_at)}</> : r.status === "published" ? <>Published<br />{fmt(r.published_at ?? r.scheduled_at)}</> : <>Edited<br />{fmt(r.updated_at)}</>}</td>
                  <td className="px-4 py-3"><PostActions id={r.id} status={r.status} slug={r.slug} featured={r.featured} trashed={!!r.deleted_at} canPublish={can(u.role, "blog.publish")} canDelete={can(u.role, "blog.delete")} isSuper={can(u.role, "users.manage")} /></td>
                </tr>))}
            </tbody>
          </table>
        </div>
        {pages > 1 && <div className="mt-4 flex items-center justify-center gap-2 text-sm">{page > 1 && <Link className="a-btn" href={qs({ page: String(page - 1) })}>Previous</Link>}<span>Page {page} of {pages}</span>{page < pages && <Link className="a-btn" href={qs({ page: String(page + 1) })}>Next</Link>}</div>}
      </Body>
    </>
  );
}
