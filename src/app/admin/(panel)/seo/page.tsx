import Link from "next/link";
import { pagePerm } from "@/lib/auth/session";
import { query } from "@/lib/db";
import { PageHeader, Body } from "@/components/admin/page-header";

export default async function SeoManager() {
  await pagePerm("seo.edit");
  const pages = await query<{ id: string; title: string; path: string; seo_published: { title?: string; description?: string; noindex?: boolean } }>("select id,title,path,seo_published from pages order by position");
  const posts = await query<{ id: string; title: string; slug: string; seo: { title?: string; description?: string; noindex?: boolean }; excerpt: string; status: string }>("select id,title,slug,seo,excerpt,status from blog_posts where deleted_at is null order by created_at desc limit 100");
  const check = (title: string | undefined, desc: string | undefined, noindex?: boolean) => {
    const issues: string[] = [];
    if (!title) issues.push("No SEO title (page title is used)"); else if (title.length < 30 || title.length > 60) issues.push(`Title is ${title.length} characters (aim for 30–60)`);
    if (!desc) issues.push("No meta description"); else if (desc.length < 70 || desc.length > 160) issues.push(`Description is ${desc.length} characters (aim for 70–160)`);
    if (noindex) issues.push("Hidden from search engines");
    return issues;
  };
  const Row = ({ href, name, url, issues }: { href: string; name: string; url: string; issues: string[] }) => (
    <tr><td className="px-4 py-3"><Link href={href} className="font-bold text-ink hover:text-brand-deep">{name}</Link><div className="text-xs text-muted">{url}</div></td>
      <td className="px-4 py-3">{issues.length === 0 ? <span className="a-badge a-badge-green">Looks good</span> : <ul className="space-y-0.5 text-xs text-amber-800">{issues.map((i) => <li key={i}>• {i}</li>)}</ul>}</td></tr>
  );
  return (
    <>
      <PageHeader title="SEO Manager" crumbs={[{ label: "Workspace" }, { label: "SEO Manager" }]} />
      <Body>
        <p className="mb-4 max-w-2xl text-sm text-muted">A quick health check of titles and descriptions. Open a page or post to edit its SEO tab. These checks are guidance; they cannot guarantee search rankings.</p>
        <h2 className="mb-2 font-bold text-ink">Pages</h2>
        <div className="a-card mb-8 overflow-hidden"><table className="w-full text-left text-sm"><tbody className="divide-y divide-[var(--a-line)]">{pages.map((p) => <Row key={p.id} href={`/admin/pages/${p.id}`} name={p.title} url={p.path} issues={check(p.seo_published.title, p.seo_published.description, p.seo_published.noindex)} />)}</tbody></table></div>
        <h2 className="mb-2 font-bold text-ink">Blog posts</h2>
        <div className="a-card overflow-hidden"><table className="w-full text-left text-sm"><tbody className="divide-y divide-[var(--a-line)]">{posts.length === 0 ? <tr><td className="p-6 text-center text-muted">No posts yet.</td></tr> : posts.map((p) => <Row key={p.id} href={`/admin/blog/${p.id}`} name={p.title} url={`/blog/${p.slug} · ${p.status}`} issues={check(p.seo.title, p.seo.description ?? p.excerpt, p.seo.noindex)} />)}</tbody></table></div>
      </Body>
    </>
  );
}
