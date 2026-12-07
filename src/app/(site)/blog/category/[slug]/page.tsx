import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { queryOne } from "@/lib/db";
import { getSettings } from "@/cms/public";
import { listPosts } from "@/cms/blog-public";
import { BlogFeed } from "@/components/sections/blog-feed";
import { PageHero } from "@/components/sections/page-hero";
import { buildMetadata } from "@/lib/seo";

type P = { params: Promise<{ slug: string }>; searchParams: Promise<{ q?: string; page?: string }> };
const KIND = "category" as "category" | "tag";

async function load(slug: string) {
  return KIND === "category"
    ? queryOne<{ name: string; description: string }>("select name, description from blog_categories where slug=$1", [slug])
    : queryOne<{ name: string; description: string }>("select name, '' as description from blog_tags where slug=$1", [slug]);
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const [row, s] = await Promise.all([load(slug), getSettings()]);
  if (!row) return { title: "Not found", robots: { index: false } };
  const { total } = await listPosts({ [KIND]: slug, perPage: 1 });
  return buildMetadata(s, { path: `/blog/${KIND}/${slug}`, title: `${row.name} articles`, description: row.description || `Repair tips and guides about ${row.name}.`, seo: { noindex: total === 0 } });
}

export default async function Archive({ params, searchParams }: P) {
  const { slug } = await params;
  const row = await load(slug);
  if (!row) notFound();
  const sp = await searchParams;
  return (
    <>
      <PageHero c={{ eyebrow: KIND === "category" ? "Category" : "Tag", headline: row.name, sub: row.description, primaryCta: { label: "", href: "" }, secondaryCta: { label: "", href: "" }, highlights: [] }} />
      <BlogFeed c={{ eyebrow: "", heading: "", intro: "", perPage: 9 }} sp={sp} base={`/blog/${KIND}/${slug}`} {...(KIND === "category" ? { category: slug } : { tag: slug })} />
    </>
  );
}
