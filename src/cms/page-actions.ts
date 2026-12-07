"use server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { query, queryOne, tx } from "@/lib/db";
import { logActivity, requirePerm } from "@/lib/auth/session";
import { CMS_TAG } from "./public";
import { defaultContent, isSectionType, validateSection, type SectionType } from "./sections";
import { isSafeHref } from "@/lib/safe-url";

export interface EditorSection { key: string; id: string | null; type: SectionType; label: string; enabled: boolean; content: Record<string, unknown>; changed?: boolean }
export interface PageSeoForm { title: string; description: string; canonical: string; noindex: boolean; ogTitle: string; ogDescription: string; ogImage: string }
export type SaveResult = { ok: true; sections: EditorSection[]; savedAt: string } | { ok: false; error: string; errors?: Record<string, Record<string, string>> };

const seoSchema = z.object({
  title: z.string().max(120), description: z.string().max(320),
  canonical: z.string().max(300).refine((v) => v === "" || /^https?:\/\//i.test(v), "Use a full https:// address"),
  noindex: z.boolean(), ogTitle: z.string().max(120), ogDescription: z.string().max(320),
  ogImage: z.string().max(400).refine(isSafeHref),
});
const payload = z.object({
  seo: seoSchema,
  sections: z.array(z.object({ id: z.string().uuid().nullable(), type: z.string(), label: z.string().trim().min(1).max(60), enabled: z.boolean(), content: z.record(z.string(), z.unknown()) })).max(40),
});

const bump = () => revalidateTag(CMS_TAG);

export async function loadSections(pageId: string): Promise<EditorSection[]> {
  const rows = await query<{ id: string; type: SectionType; label: string; enabled: boolean; draft: Record<string, unknown>; changed: boolean }>(
    `select id, type, label, enabled, draft,
       (published is null or draft is distinct from published or enabled is distinct from enabled_published or position is distinct from position_published) as changed
     from page_sections where page_id=$1 and not removed order by position`, [pageId]);
  // Fill any field added after this content was saved, so editors never see missing controls.
  return rows.map((r) => ({ key: r.id, id: r.id, type: r.type, label: r.label, enabled: r.enabled, content: { ...defaultContent(r.type), ...r.draft }, changed: r.changed }));
}

export async function saveDraft(pageId: string, input: unknown): Promise<SaveResult> {
  const user = await requirePerm("pages.edit");
  const p = payload.safeParse(input);
  if (!p.success) return { ok: false, error: "Some fields are not valid: " + p.error.issues[0].message };

  const errors: Record<string, Record<string, string>> = {};
  const clean: { id: string | null; type: SectionType; label: string; enabled: boolean; content: Record<string, unknown> }[] = [];
  p.data.sections.forEach((s, i) => {
    if (!isSectionType(s.type)) { errors[i] = { _: "Unknown section type" }; return; }
    const v = validateSection(s.type, s.content);
    if (!v.success) { errors[i] = Object.fromEntries(v.error.issues.map((x) => [x.path.join("."), x.message])); return; }
    clean.push({ id: s.id, type: s.type, label: s.label, enabled: s.enabled, content: v.data as Record<string, unknown> });
  });
  if (Object.keys(errors).length) return { ok: false, error: "Please fix the highlighted fields.", errors };

  await tx(async (q) => {
    const page = await q.query<{ id: string }>("select id from pages where id=$1 for update", [pageId]);
    if (!page.length) throw new Error("Page not found");
    const existing = new Set((await q.query<{ id: string }>("select id from page_sections where page_id=$1", [pageId])).map((r) => r.id));
    const keep = new Set<string>();
    for (const [pos, s] of clean.entries()) {
      if (s.id && existing.has(s.id)) {
        keep.add(s.id);
        await q.query("update page_sections set label=$2, enabled=$3, draft=$4::jsonb, position=$5, removed=false, updated_at=now(), updated_by=$6 where id=$1", [s.id, s.label, s.enabled, JSON.stringify(s.content), pos, user.id]);
      } else {
        await q.query("insert into page_sections (page_id,type,label,position,enabled,draft,updated_by) values ($1,$2,$3,$4,$5,$6::jsonb,$7)", [pageId, s.type, s.label, pos, s.enabled, JSON.stringify(s.content), user.id]);
      }
    }
    for (const id of existing) if (!keep.has(id)) await q.query("update page_sections set removed=true, updated_at=now() where id=$1", [id]);
    await q.query("update pages set seo_draft=$2::jsonb, updated_at=now(), updated_by=$3 where id=$1", [pageId, JSON.stringify(p.data.seo), user.id]);
  });
  const t = await queryOne<{ title: string }>("select title from pages where id=$1", [pageId]);
  await logActivity(user, "page_draft", "page", pageId, `saved draft of ${t?.title}`);
  return { ok: true, sections: await loadSections(pageId), savedAt: new Date().toISOString() };
}

export async function publishPage(pageId: string): Promise<{ ok: boolean; error?: string }> {
  const user = await requirePerm("pages.publish");
  await tx(async (q) => {
    const pg = await q.query<{ title: string; seo_draft: unknown }>("select title, seo_draft from pages where id=$1 for update", [pageId]);
    if (!pg.length) throw new Error("Page not found");
    await q.query("delete from page_sections where page_id=$1 and removed", [pageId]);
    await q.query("update page_sections set published=draft, enabled_published=enabled, position_published=position where page_id=$1", [pageId]);
    await q.query("update pages set seo_published=seo_draft, status='published', published_at=now(), updated_at=now(), updated_by=$2 where id=$1", [pageId, user.id]);
    const secs = await q.query("select type,label,enabled,draft as content from page_sections where page_id=$1 order by position", [pageId]);
    await q.query("insert into content_versions (entity, entity_id, label, snapshot, created_by) values ('page',$1,$2,$3::jsonb,$4)", [pageId, `Published ${new Date().toISOString()}`, JSON.stringify({ seo: pg[0].seo_draft, sections: secs }), user.id]);
    await q.query("delete from content_versions where id in (select id from content_versions where entity='page' and entity_id=$1 order by created_at desc offset 30)", [pageId]);
  });
  const t = await queryOne<{ title: string }>("select title from pages where id=$1", [pageId]);
  await logActivity(user, "page_publish", "page", pageId, `published ${t?.title}`);
  bump();
  return { ok: true };
}

export async function discardDraft(pageId: string) {
  const user = await requirePerm("pages.edit");
  await tx(async (q) => {
    await q.query("delete from page_sections where page_id=$1 and published is null", [pageId]);
    await q.query("update page_sections set draft=published, enabled=enabled_published, position=position_published, removed=false where page_id=$1", [pageId]);
    await q.query("update pages set seo_draft=seo_published, updated_at=now() where id=$1", [pageId]);
  });
  await logActivity(user, "page_discard", "page", pageId, "discarded unpublished changes");
  return { ok: true };
}

export async function setPageStatus(pageId: string, status: "draft" | "published") {
  const user = await requirePerm("pages.publish");
  await query("update pages set status=$2, updated_at=now() where id=$1", [pageId, status]);
  await logActivity(user, status === "draft" ? "page_unpublish" : "page_publish", "page", pageId, status === "draft" ? "unpublished page" : "re-published page");
  bump();
  return { ok: true };
}

export async function listVersions(pageId: string) {
  await requirePerm("pages.edit");
  return query<{ id: string; created_at: string; by: string | null }>(
    "select v.id, v.created_at, u.email as by from content_versions v left join users u on u.id=v.created_by where v.entity='page' and v.entity_id=$1 order by v.created_at desc limit 30", [pageId]);
}

/** Loads an older published version into the draft. It does not go live until you publish. */
export async function restoreVersion(pageId: string, versionId: string) {
  const user = await requirePerm("pages.edit");
  const v = await queryOne<{ snapshot: { seo: PageSeoForm; sections: { type: SectionType; label: string; enabled: boolean; content: Record<string, unknown> }[] } }>("select snapshot from content_versions where id=$1 and entity='page' and entity_id=$2", [versionId, pageId]);
  if (!v) return { ok: false, error: "Version not found" };
  await tx(async (q) => {
    await q.query("update page_sections set removed=true where page_id=$1", [pageId]);
    for (const [i, s] of v.snapshot.sections.entries()) {
      const c = validateSection(s.type, { ...defaultContent(s.type), ...s.content });
      await q.query("insert into page_sections (page_id,type,label,position,enabled,draft,updated_by) values ($1,$2,$3,$4,$5,$6::jsonb,$7)", [pageId, s.type, s.label, i, s.enabled, JSON.stringify(c.success ? c.data : defaultContent(s.type)), user.id]);
    }
    await q.query("update pages set seo_draft=$2::jsonb, updated_at=now() where id=$1", [pageId, JSON.stringify(v.snapshot.seo)]);
  });
  await logActivity(user, "page_restore", "page", pageId, "restored an earlier version into the draft");
  return { ok: true };
}
