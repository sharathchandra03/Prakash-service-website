import Link from "next/link";
import { Search } from "lucide-react";
import { listCategories, listPosts } from "@/cms/blog-public";
import { PostCard } from "@/components/blog/post-card";
import { SectionHeader, SectionShell } from "./shared";
import { cn } from "@/lib/utils";

interface Content { eyebrow: string; heading: string; intro: string; perPage: number }

export async function BlogFeed({ c, sp, base = "/blog", category, tag }: { c: Content; sp: { q?: string; category?: string; page?: string }; base?: string; category?: string; tag?: string }) {
  const q = sp.q?.trim().slice(0, 100) || undefined;
  const cat = category ?? (sp.category || undefined);
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const [{ posts, pages, total }, cats] = await Promise.all([listPosts({ q, category: cat, tag, page, perPage: c.perPage }), listCategories()]);
  const filtered = !!(q || cat || tag);
  const href = (p: number) => {
    const u = new URLSearchParams();
    if (q) u.set("q", q);
    if (!category && cat) u.set("category", cat);
    if (p > 1) u.set("page", String(p));
    const s = u.toString();
    return s ? `${base}?${s}` : base;
  };
  return (
    <SectionShell id="articles" surface>
      <SectionHeader eyebrow={c.eyebrow} heading={c.heading} intro={c.intro} />
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <form action="/blog" role="search" className="relative w-full lg:max-w-sm">
          <label htmlFor="blog-q" className="sr-only">Search articles</label>
          <Search size={18} aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input id="blog-q" name="q" defaultValue={q} placeholder="Search articles" className="field !pl-11" />
          {cat && !category && <input type="hidden" name="category" value={cat} />}
        </form>
        <nav aria-label="Categories" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-wrap lg:px-0">
          {[{ name: "All", slug: "" }, ...cats].map((ct) => {
            const active = (cat ?? "") === ct.slug;
            const to = ct.slug ? `/blog/category/${ct.slug}` : "/blog";
            return (
              <Link key={ct.slug || "all"} href={to} aria-current={active ? "page" : undefined}
                className={cn("shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors", active ? "border-brand-deep bg-brand-deep text-white" : "border-line bg-white text-body hover:border-brand")}>
                {ct.name}
              </Link>
            );
          })}
        </nav>
      </div>
      {posts.length === 0 ? (
        <div className="card-shell"><div className="card-core py-14 text-center">
          <p className="h3">{filtered ? "No articles match your search." : "New articles are on the way."}</p>
          {filtered && <Link className="mt-3 inline-block font-semibold text-brand-deep underline underline-offset-4" href="/blog">Clear filters</Link>}
        </div></div>
      ) : (
        <>
          <p className="mb-4 text-sm text-muted" aria-live="polite">{total} article{total === 1 ? "" : "s"}{q ? ` for “${q}”` : ""}</p>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p, i) => <PostCard key={p.id} p={p} large={page === 1 && !filtered && i === 0 && p.featured} />)}
          </div>
        </>
      )}
      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {page > 1 && <Link rel="prev" href={href(page - 1)} className="btn btn-secondary btn-sm !pr-4">Previous</Link>}
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={href(n)} aria-current={n === page ? "page" : undefined}
              className={cn("grid size-11 place-items-center rounded-full text-sm font-bold", n === page ? "bg-brand-deep text-white" : "border border-line bg-white hover:border-brand")}>{n}</Link>
          ))}
          {page < pages && <Link rel="next" href={href(page + 1)} className="btn btn-secondary btn-sm !pr-4">Next</Link>}
        </nav>
      )}
    </SectionShell>
  );
}
