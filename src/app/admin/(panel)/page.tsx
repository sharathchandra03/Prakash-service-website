import Link from "next/link";
import { FileText, LayoutTemplate, Inbox, FilePen, ExternalLink, PenLine, Image as Img } from "lucide-react";
import { query, queryOne } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { PageHeader, Body } from "@/components/admin/page-header";

const ago = (d: Date) => {
  const m = Math.round((Date.now() - new Date(d).getTime()) / 60000);
  return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`;
};

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const [counts, recentPages, recentEnq, activity] = await Promise.all([
    queryOne<{ pages: number; pub: number; draft: number; sched: number; unpub: number; enq: number }>(
      `select (select count(*)::int from pages) pages,
              (select count(*)::int from blog_posts where deleted_at is null and status='published' and published_at<=now()) pub,
              (select count(*)::int from blog_posts where deleted_at is null and status='draft') draft,
              (select count(*)::int from blog_posts where deleted_at is null and status='scheduled' and scheduled_at>now()) sched,
              (select count(distinct page_id)::int from page_sections where removed or draft is distinct from published or enabled is distinct from enabled_published or position is distinct from position_published) unpub,
              (select count(*)::int from enquiries where status='new') enq`,
    ),
    query<{ id: string; title: string; updated_at: Date }>("select id,title,updated_at from pages order by updated_at desc limit 5"),
    can(u.role, "enquiries.view") ? query<{ id: string; name: string; device: string; created_at: Date }>("select id,name,device,created_at from enquiries order by created_at desc limit 5") : Promise.resolve([]),
    can(u.role, "logs.view") ? query<{ id: number; actor_email: string; summary: string; created_at: Date }>("select id,actor_email,summary,created_at from activity_logs order by created_at desc limit 8") : Promise.resolve([]),
  ]);
  const c = counts!;
  const stats = [
    { label: "Website pages", v: c.pages, icon: LayoutTemplate, href: "/admin/pages" },
    { label: "Published posts", v: c.pub, icon: FileText, href: "/admin/blog?status=published" },
    { label: "Draft posts", v: c.draft, icon: FilePen, href: "/admin/blog?status=draft" },
    { label: "New enquiries", v: c.enq, icon: Inbox, href: "/admin/enquiries?status=new" },
  ];
  return (
    <>
      <PageHeader title="Dashboard" actions={<Link className="a-btn" href="/" target="_blank"><ExternalLink size={16} />Preview website</Link>} />
      <Body>
        {sp.denied && <p role="alert" className="mb-4 rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">Your role does not have access to that area.</p>}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((s) => (
            <Link key={s.label} href={s.href} className="a-card flex items-center gap-4 p-5 transition-shadow hover:shadow-soft">
              <span className="grid size-11 place-items-center rounded-xl bg-brand-tint text-brand-deep"><s.icon size={22} /></span>
              <span><span className="block text-2xl font-extrabold text-ink">{s.v}</span><span className="text-sm text-muted">{s.label}</span></span>
            </Link>
          ))}
        </div>
        {c.unpub > 0 && can(u.role, "pages.publish") && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900"><b>{c.unpub} page{c.unpub > 1 ? "s have" : " has"} unpublished changes.</b> Open Pages to review and publish.</p>}
        <section className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="a-card p-5 lg:col-span-1">
            <h2 className="font-bold text-ink">Quick actions</h2>
            <div className="mt-3 grid gap-2">
              {can(u.role, "blog.write") && <Link href="/admin/blog/new" className="a-btn a-btn-primary justify-start"><PenLine size={16} />Write a blog post</Link>}
              {can(u.role, "pages.edit") && <Link href="/admin/pages" className="a-btn justify-start"><LayoutTemplate size={16} />Edit a page</Link>}
              {can(u.role, "media.upload") && <Link href="/admin/media" className="a-btn justify-start"><Img size={16} />Upload media</Link>}
              {can(u.role, "settings.edit") && <Link href="/admin/settings" className="a-btn justify-start">Update contact details</Link>}
            </div>
            <p className="mt-4 text-xs text-muted">Scheduled posts waiting: <b>{c.sched}</b></p>
          </div>
          <div className="a-card p-5">
            <h2 className="font-bold text-ink">Recently updated pages</h2>
            <ul className="mt-3 divide-y divide-[var(--a-line)]">
              {recentPages.map((p) => <li key={p.id} className="flex items-center justify-between py-2.5"><Link className="font-semibold text-ink hover:text-brand-deep" href={`/admin/pages/${p.id}`}>{p.title}</Link><span className="text-xs text-muted">{ago(p.updated_at)}</span></li>)}
            </ul>
          </div>
          {can(u.role, "enquiries.view") && (
            <div className="a-card p-5">
              <h2 className="font-bold text-ink">Recent enquiries</h2>
              {recentEnq.length === 0 ? <p className="mt-3 text-sm text-muted">No enquiries yet. They appear here when someone submits the booking form.</p> : (
                <ul className="mt-3 divide-y divide-[var(--a-line)]">
                  {recentEnq.map((e) => <li key={e.id} className="flex items-center justify-between py-2.5"><Link className="font-semibold text-ink hover:text-brand-deep" href={`/admin/enquiries?open=${e.id}`}>{e.name}<span className="ml-2 font-normal text-muted">{e.device}</span></Link><span className="text-xs text-muted">{ago(e.created_at)}</span></li>)}
                </ul>
              )}
            </div>
          )}
        </section>
        {activity.length > 0 && (
          <section className="a-card mt-6 p-5">
            <h2 className="font-bold text-ink">Recent activity</h2>
            <ul className="mt-3 divide-y divide-[var(--a-line)]">
              {activity.map((a) => <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"><span><b className="text-ink">{a.actor_email ?? "System"}</b> {a.summary}</span><span className="text-xs text-muted">{ago(a.created_at)}</span></li>)}
            </ul>
          </section>
        )}
      </Body>
    </>
  );
}
