import "server-only";
import { unstable_cache } from "next/cache";
import { query, queryOne } from "@/lib/db";
import { SETTINGS } from "./seed-data";
import type { Settings } from "./settings-fields";
import type { SectionType } from "./sections";

export const CMS_TAG = "cms";
const opts = { tags: [CMS_TAG], revalidate: 60 };

export interface NavItem { id: string; label: string; href: string; newTab: boolean; parentId: string | null; children: NavItem[] }
export interface PageSeo { title: string; description: string; canonical: string; noindex: boolean; ogTitle: string; ogDescription: string; ogImage: string }
export interface PublicSection { id: string; type: SectionType; content: Record<string, unknown> }
export interface PublicPage { id: string; slug: string; path: string; title: string; seo: Partial<PageSeo>; sections: PublicSection[]; updatedAt: string }

/** Published settings merged over the built-in defaults so a missing key never breaks rendering. */
export const getSettings = unstable_cache(
  async (): Promise<Settings> => {
    const rows = await query<{ key: string; value: Record<string, unknown> }>("select key, value from site_settings");
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(SETTINGS)) {
      const row = rows.find((r) => r.key === k);
      out[k] = { ...v, ...(row?.value ?? {}) };
    }
    return out as Settings;
  },
  ["settings"],
  opts,
);

export const getNav = unstable_cache(
  async (menu: "header" | "footer_services" | "footer_links"): Promise<NavItem[]> => {
    const rows = await query<{ id: string; label: string; href: string; new_tab: boolean; parent_id: string | null }>(
      "select id,label,href,new_tab,parent_id from nav_items where menu=$1 and enabled order by position",
      [menu],
    );
    const items: NavItem[] = rows.map((r) => ({ id: r.id, label: r.label, href: r.href, newTab: r.new_tab, parentId: r.parent_id, children: [] }));
    const byId = new Map(items.map((i) => [i.id, i]));
    const roots: NavItem[] = [];
    for (const i of items) {
      const parent = i.parentId ? byId.get(i.parentId) : undefined;
      if (parent) parent.children.push(i);
      else if (!i.parentId) roots.push(i);
    }
    return roots;
  },
  ["nav"],
  opts,
);

export const getPublicPage = unstable_cache(
  async (path: string): Promise<PublicPage | null> => {
    const page = await queryOne<{ id: string; slug: string; path: string; title: string; seo_published: Partial<PageSeo>; updated_at: Date }>(
      "select id,slug,path,title,seo_published,updated_at from pages where path=$1 and status='published'",
      [path],
    );
    if (!page) return null;
    const sections = await query<{ id: string; type: SectionType; published: Record<string, unknown> }>(
      `select id,type,published from page_sections
       where page_id=$1 and published is not null and coalesce(enabled_published,true)
       order by position_published, position`,
      [page.id],
    );
    return {
      id: page.id, slug: page.slug, path: page.path, title: page.title, seo: page.seo_published,
      sections: sections.map((s) => ({ id: s.id, type: s.type, content: s.published })),
      updatedAt: new Date(page.updated_at).toISOString(),
    };
  },
  ["page"],
  opts,
);

export const getAllPublishedPaths = unstable_cache(
  async () => query<{ path: string; updated_at: string }>("select path, updated_at from pages where status='published' order by position"),
  ["page-paths"],
  opts,
);
export const getRedirects = unstable_cache(
  async () => query<{ from_path: string; to_path: string; status_code: number }>("select from_path,to_path,status_code from redirects where enabled"),
  ["redirects"],
  opts,
);
