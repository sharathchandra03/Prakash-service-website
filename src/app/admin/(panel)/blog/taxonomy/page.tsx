import { pagePerm } from "@/lib/auth/session";
import { query } from "@/lib/db";
import { PageHeader, Body } from "@/components/admin/page-header";
import { TaxonomyManager } from "@/components/admin/taxonomy-manager";

export default async function Taxonomy() {
  await pagePerm("blog.taxonomy");
  const [cats, tags, authors] = await Promise.all([
    query<{ id: string; name: string; description: string; n: number }>("select c.id,c.name,c.description,(select count(*)::int from blog_posts p where p.category_id=c.id and p.deleted_at is null) n from blog_categories c order by c.name"),
    query<{ id: string; name: string; n: number }>("select t.id,t.name,(select count(*)::int from blog_post_tags x where x.tag_id=t.id) n from blog_tags t order by t.name"),
    query<{ id: string; name: string; bio: string; n: number }>("select a.id,a.name,a.bio,(select count(*)::int from blog_posts p where p.author_id=a.id and p.deleted_at is null) n from authors a order by a.name"),
  ]);
  return (<><PageHeader title="Categories, tags & authors" crumbs={[{ label: "Blog Posts", href: "/admin/blog" }, { label: "Taxonomy" }]} /><Body wide><TaxonomyManager cats={cats} tags={tags} authors={authors} /></Body></>);
}
