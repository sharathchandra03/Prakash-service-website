import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, ChevronRight } from "lucide-react";
import { getPost, relatedPosts } from "@/cms/blog-public";
import { getSettings } from "@/cms/public";
import { applyTokensToString, tokenMap } from "@/cms/tokens";
import { ArticleBody } from "@/components/blog/article-body";
import { PostCard, fmtDate } from "@/components/blog/post-card";
import { ShareButtons } from "@/components/blog/share-buttons";
import { CmsImage } from "@/components/ui/cms-image";
import { CtaLink } from "@/components/ui/cta-link";
import { demoteH1, withHeadingIds } from "@/lib/html";
import { abs, breadcrumbLd, buildMetadata, ld, siteUrl } from "@/lib/seo";
import type { PageSeo } from "@/cms/public";

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const [{ slug }, s] = await Promise.all([params, getSettings()]);
  const post = await getPost(slug);
  if (!post) return { title: "Article not found", robots: { index: false } };
  const seo = post.seo as Partial<PageSeo>;
  return buildMetadata(s, {
    path: `/blog/${post.slug}`, title: post.title, description: post.excerpt, seo, type: "article",
    image: seo.ogImage || (post.imageId ? `/media/${post.imageId}?w=1200` : undefined), publishedTime: post.date, modifiedTime: post.updatedAt,
  });
}

export default async function PostPage({ params }: P) {
  const { slug } = await params;
  const [post, s] = await Promise.all([getPost(slug), getSettings()]);
  if (!post) notFound();
  const related = await relatedPosts(post.id, post.category?.slug ?? null);
  const { toc } = withHeadingIds(demoteH1(post.html));
  const tokens = tokenMap(s);
  const url = abs(s, `/blog/${post.slug}`);
  const article = {
    "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.excerpt,
    datePublished: post.date, dateModified: post.updatedAt, mainEntityOfPage: url,
    image: post.imageId ? [abs(s, `/media/${post.imageId}?w=1200`)] : undefined,
    author: { "@type": "Person", name: post.author || s.company.name },
    publisher: { "@type": "Organization", name: s.company.name, url: siteUrl(s) },
  };
  const crumbs = [{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, ...(post.category ? [{ name: post.category.name, path: `/blog/category/${post.category.slug}` }] : []), { name: post.title, path: `/blog/${post.slug}` }];

  return (
    <article>
      <header className="relative isolate overflow-hidden pb-8 pt-8 sm:pt-12">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50rem_20rem_at_80%_-20%,var(--color-brand-tint),transparent_70%)]" />
        <div className="container-x max-w-3xl">
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-muted">
              {crumbs.map((c, i) => (
                <li key={c.path} className="flex items-center gap-1">
                  {i < crumbs.length - 1 ? <Link href={c.path} className="font-semibold hover:text-brand-deep">{c.name}</Link> : <span aria-current="page" className="line-clamp-1 max-w-[16rem] text-ink">{c.name}</span>}
                  {i < crumbs.length - 1 && <ChevronRight size={14} aria-hidden />}
                </li>
              ))}
            </ol>
          </nav>
          {post.category && <Link href={`/blog/category/${post.category.slug}`} className="eyebrow">{post.category.name}</Link>}
          <h1 className="h2 mt-3 !text-[clamp(2rem,5.5vw,3.4rem)]">{post.title}</h1>
          <p className="lead mt-4">{post.excerpt}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold text-muted">
            {post.author && <span className="text-ink">By {post.author}</span>}
            <time dateTime={post.date}>{fmtDate(post.date)}</time>
            {post.updatedAt.slice(0, 10) !== post.date.slice(0, 10) && <span>Updated <time dateTime={post.updatedAt}>{fmtDate(post.updatedAt)}</time></span>}
            <span className="inline-flex items-center gap-1"><Clock size={14} aria-hidden />{post.minutes} min read</span>
          </div>
        </div>
      </header>

      {post.imageId && (
        <div className="container-x max-w-4xl">
          <CmsImage src={`/media/${post.imageId}`} alt={post.imageAlt} width={1200} height={675} priority sizes="(min-width:1024px) 896px, 100vw" className="w-full rounded-3xl object-cover" />
        </div>
      )}

      <div className="container-x mt-10 grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,44rem)_16rem] lg:justify-center lg:gap-14">
        <div>
          {toc.length > 2 && (
            <details className="mb-8 rounded-2xl border border-line bg-surface p-4 lg:hidden" open>
              <summary className="cursor-pointer font-display font-bold text-ink">In this article</summary>
              <TocList toc={toc} />
            </details>
          )}
          <ArticleBody html={applyTokensToString(post.html, tokens)} />
          {post.tags.length > 0 && (
            <ul className="mt-10 flex flex-wrap gap-2" aria-label="Tags">
              {post.tags.map((t) => <li key={t.slug}><Link href={`/blog/tag/${t.slug}`} className="rounded-full bg-sunken px-3 py-1.5 text-sm font-semibold text-body hover:bg-brand-tint">#{t.name}</Link></li>)}
            </ul>
          )}
          <div className="mt-10 border-t border-line pt-6"><ShareButtons url={url} title={post.title} /></div>
          {post.author && post.authorBio && (
            <aside className="card-shell mt-10"><div className="card-core flex items-start gap-4">
              <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-tint font-display text-lg font-extrabold text-brand-deep">{post.author.charAt(0)}</span>
              <div><p className="font-bold text-ink">{post.author}</p><p className="mt-1 text-sm">{post.authorBio}</p></div>
            </div></aside>
          )}
        </div>
        {toc.length > 2 && (
          <aside className="hidden lg:block">
            <div className="sticky top-28 rounded-2xl border border-line bg-surface p-5">
              <p className="font-display font-bold text-ink">In this article</p>
              <TocList toc={toc} />
            </div>
          </aside>
        )}
      </div>

      <section className="container-x mt-14 max-w-3xl">
        <div className="relative overflow-hidden rounded-3xl bg-brand-deep p-7 text-white sm:p-10">
          <h2 className="h3 !text-2xl !text-white">Is your device acting up?</h2>
          <p className="mt-2 text-white/85">Free diagnosis and a clear quote before any work begins.</p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <CtaLink href="/contact" variant="light" event="blog_cta_book">Book My Repair</CtaLink>
            <CtaLink href={`https://wa.me/${s.contact.whatsapp}`} variant="secondary" event="blog_cta_whatsapp" className="!border-white/40 !bg-transparent !text-white [&_.btn-pill]:!bg-white/15 [&_.btn-pill]:!text-white">WhatsApp Us</CtaLink>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-y" aria-labelledby="related">
          <div className="container-x">
            <h2 id="related" className="h2 mb-8">Related articles</h2>
            <div className="grid gap-5 md:grid-cols-3">{related.map((r) => <PostCard key={r.id} p={r} />)}</div>
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(article) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(breadcrumbLd(s, crumbs)) }} />
    </article>
  );
}

function TocList({ toc }: { toc: { id: string; text: string; level: number }[] }) {
  return (
    <ol className="mt-3 space-y-1.5 text-sm">
      {toc.map((t) => (
        <li key={t.id} style={{ paddingLeft: `${(Math.max(t.level, 2) - 2) * 0.9}rem` }}>
          <a href={`#${t.id}`} className="block py-1 font-medium text-body hover:text-brand-deep">{t.text}</a>
        </li>
      ))}
    </ol>
  );
}
