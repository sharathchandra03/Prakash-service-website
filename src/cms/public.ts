import "server-only";
import { unstable_cache } from "next/cache";
import { query, queryOne } from "@/lib/db";
import { SETTINGS, PAGES, NAV } from "./seed-data";
import type { Settings } from "./settings-fields";
import { validateSection, type SectionType } from "./sections";

export const CMS_TAG = "cms";
/** True when no database is configured in production (e.g. first deploy). Reads then return built-in defaults instead of throwing. */
const noDb = () => process.env.NODE_ENV === "production" && !process.env.DATABASE_URL && process.env.ALLOW_EMBEDDED_DB !== "1";
const opts = { tags: [CMS_TAG], revalidate: 60 };

export interface NavItem { id: string; label: string; href: string; newTab: boolean; parentId: string | null; children: NavItem[] }
export interface PageSeo { title: string; description: string; canonical: string; noindex: boolean; ogTitle: string; ogDescription: string; ogImage: string }
export interface PublicSection { id: string; type: SectionType; content: Record<string, unknown> }
export interface PublicPage { id: string; slug: string; path: string; title: string; seo: Partial<PageSeo>; sections: PublicSection[]; updatedAt: string }

/** Published settings merged over the built-in defaults so a missing key never breaks rendering. */
export const getSettings = unstable_cache(
  async (): Promise<Settings> => {
    if (noDb()) return SETTINGS as unknown as Settings;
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
    if (noDb()) {
      return (NAV[menu] as readonly (readonly [string, string])[]).map(([label, href], i) => ({
        id: `${menu}-${i}`, label, href, newTab: false, parentId: null, children: [],
      }));
    }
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
    if (noDb()) {
      const p = PAGES.find((x) => x.path === path);
      if (!p) return null;
      return {
        id: p.slug, slug: p.slug, path: p.path, title: p.title, seo: { title: p.seo.title, description: p.seo.description },
        sections: p.sections.map((s, i) => {
          const v = validateSection(s.type, s.content);
          return { id: `${p.slug}-${i}`, type: s.type, content: (v.success ? v.data : s.content) as Record<string, unknown> };
        }),
        updatedAt: new Date(0).toISOString(),
      };
    }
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
  async () => noDb() ? PAGES.map((p) => ({ path: p.path, updated_at: new Date(0).toISOString() })) : query<{ path: string; updated_at: string }>("select path, updated_at from pages where status='published' order by position"),
  ["page-paths"],
  opts,
);
export const getRedirects = unstable_cache(
  async () => noDb() ? [] : query<{ from_path: string; to_path: string; status_code: number }>("select from_path,to_path,status_code from redirects where enabled"),
  ["redirects"],
  opts,
);
