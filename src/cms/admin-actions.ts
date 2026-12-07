"use server";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { query, queryOne, tx } from "@/lib/db";
import { logActivity, requirePerm } from "@/lib/auth/session";
import { CMS_TAG } from "./public";
import { SETTINGS_GROUPS, type SettingsKey } from "./settings-fields";
import { buildSchema } from "./fields";
import { isPublicHttpsUrl } from "@/lib/request";
import { isSafeHref } from "@/lib/safe-url";

const bump = () => revalidateTag(CMS_TAG);
type R = { ok: true } | { ok: false; error: string; errors?: Record<string, string> };

/* ───────── Settings ───────── */
const FORMAT: Partial<Record<SettingsKey, Record<string, [RegExp | ((v: string) => boolean), string]>>> = {
  contact: {
    phoneTel: [/^\+?\d{8,15}$/, "Digits only, with country code. Example: +917676400900"],
    whatsapp: [/^\d{8,15}$/, "Digits only, no + sign. Example: 917676400900"],
    email: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"],
    opens: [/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour time like 10:00"],
    closes: [/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour time like 20:00"],
    mapUrl: [(v) => /^https:\/\//.test(v), "Must start with https://"],
    country: [/^[A-Z]{2}$/, "Two capital letters, e.g. IN"],
  },
  social: Object.fromEntries(["instagram", "facebook", "youtube", "x"].map((k) => [k, [(v: string) => v === "" || /^https:\/\//.test(v), "Must start with https://"] as [(v: string) => boolean, string]])),
  header: { ctaHref: [isSafeHref, "Use /page, #anchor or https:// link"] },
  seo: { siteUrl: [(v) => /^https?:\/\/[^\s/]+(\/[^\s]*)?$/.test(v) && !v.endsWith("/"), "Full address with https:// and no trailing slash"] },
  analytics: {
    ga4Id: [(v) => v === "" || /^G-[A-Z0-9]{4,14}$/.test(v), "Looks like G-XXXXXXXXXX"],
    gtmId: [(v) => v === "" || /^GTM-[A-Z0-9]{4,12}$/.test(v), "Looks like GTM-XXXXXXX"],
    metaPixelId: [(v) => v === "" || /^\d{5,20}$/.test(v), "Digits only"],
    googleAdsId: [(v) => v === "" || /^AW-\d{5,14}$/.test(v), "Looks like AW-123456789"],
    gscVerification: [(v) => v === "" || /^[\w-]{10,100}$/.test(v), "Only the code, not the whole tag"],
  },
  forms: {
    notifyEmail: [(v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Enter a valid email address"],
    webhookUrl: [(v) => v === "" || isPublicHttpsUrl(v), "Must be a public https:// address"],
  },
};

export async function saveSettings(key: SettingsKey, input: unknown): Promise<R> {
  const group = SETTINGS_GROUPS.find((g) => g.key === key);
  if (!group) return { ok: false, error: "Unknown settings group" };
  const user = await requirePerm(group.superOnly ? "settings.secret" : "settings.edit");
  const parsed = buildSchema(group.fields).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", errors: Object.fromEntries(parsed.error.issues.map((i) => [i.path.join("."), i.message])) };
  const data = parsed.data as Record<string, unknown>;
  const errors: Record<string, string> = {};
  for (const [f, [rule, msg]] of Object.entries(FORMAT[key] ?? {})) {
    const v = String(data[f] ?? "");
    const ok = typeof rule === "function" ? rule(v) : rule.test(v);
    if (!ok) errors[f] = msg;
  }
  if (Object.keys(errors).length) return { ok: false, error: "Please fix the highlighted fields.", errors };
  await query("insert into site_settings (key,value,updated_by) values ($1,$2::jsonb,$3) on conflict (key) do update set value=excluded.value, updated_at=now(), updated_by=excluded.updated_by", [key, JSON.stringify(data), user.id]);
  await logActivity(user, "settings_update", "settings", key, `updated ${group.label} settings`);
  bump();
  return { ok: true };
}

/* ───────── Navigation ───────── */
const navItem = z.object({
  id: z.string().uuid().nullable(), label: z.string().trim().min(1, "Label required").max(60), href: z.string().trim().min(1, "Link required").max(300).refine(isSafeHref, "Use /page, #anchor, https://, tel: or mailto:"),
  newTab: z.boolean(), enabled: z.boolean(), children: z.array(z.object({ id: z.string().uuid().nullable(), label: z.string().trim().min(1).max(60), href: z.string().trim().min(1).max(300).refine(isSafeHref), newTab: z.boolean(), enabled: z.boolean() })).max(12).default([]),
});
export async function saveMenu(menu: "header" | "footer_services" | "footer_links", items: unknown): Promise<R> {
  const user = await requirePerm("nav.edit");
  const p = z.array(navItem).max(20).safeParse(items);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  await tx(async (q) => {
    await q.query("delete from nav_items where menu=$1", [menu]);
    for (const [i, it] of p.data.entries()) {
      const [row] = await q.query<{ id: string }>("insert into nav_items (menu,label,href,new_tab,enabled,position) values ($1,$2,$3,$4,$5,$6) returning id", [menu, it.label, it.href, it.newTab, it.enabled, i]);
      for (const [j, c] of it.children.entries()) await q.query("insert into nav_items (menu,parent_id,label,href,new_tab,enabled,position) values ($1,$2,$3,$4,$5,$6,$7)", [menu, row.id, c.label, c.href, c.newTab, c.enabled, j]);
    }
  });
  await logActivity(user, "nav_update", "navigation", menu, `updated ${menu.replace("_", " ")} menu`);
  bump();
  return { ok: true };
}

/* ───────── Enquiries ───────── */
export async function updateEnquiry(id: string, status: string, notes: string): Promise<R> {
  const user = await requirePerm("enquiries.manage");
  const p = z.object({ status: z.enum(["new", "contacted", "booked", "completed", "closed", "spam"]), notes: z.string().max(4000) }).safeParse({ status, notes });
  if (!p.success) return { ok: false, error: "Invalid data" };
  await query("update enquiries set status=$2, notes=$3, updated_at=now() where id=$1", [id, p.data.status, p.data.notes]);
  await logActivity(user, "enquiry_update", "enquiry", id, `set enquiry to ${p.data.status}`);
  return { ok: true };
}
export async function deleteEnquiry(id: string): Promise<R> {
  const user = await requirePerm("enquiries.manage");
  await query("delete from enquiries where id=$1", [id]);
  await logActivity(user, "enquiry_delete", "enquiry", id, "deleted an enquiry");
  return { ok: true };
}

/* ───────── Redirects ───────── */
export async function saveRedirect(from: string, to: string, code: number): Promise<R> {
  const user = await requirePerm("redirects.edit");
  const p = z.object({ from: z.string().regex(/^\/[A-Za-z0-9\-._~/]*$/, "Start with / and use letters, numbers, - . _ ~ /").max(200), to: z.string().max(300).refine((v) => /^\/(?!\/)/.test(v) || /^https:\/\//.test(v), "Use /page or https://…"), code: z.union([z.literal(301), z.literal(302), z.literal(307), z.literal(308)]) }).safeParse({ from, to, code });
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  if (p.data.from === p.data.to) return { ok: false, error: "From and To are the same." };
  await query("insert into redirects (from_path,to_path,status_code) values ($1,$2,$3) on conflict (from_path) do update set to_path=excluded.to_path, status_code=excluded.status_code, enabled=true", [p.data.from, p.data.to, p.data.code]);
  await logActivity(user, "redirect_save", "redirect", p.data.from, `redirect ${p.data.from} → ${p.data.to}`);
  bump();
  return { ok: true };
}
export async function deleteRedirect(id: string): Promise<R> {
  const user = await requirePerm("redirects.edit");
  await query("delete from redirects where id=$1", [id]);
  await logActivity(user, "redirect_delete", "redirect", id, "deleted a redirect");
  bump();
  return { ok: true };
}

/* ───────── Users ───────── */
const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");
export async function createUser(email: string, name: string, role: string, password: string): Promise<R> {
  const actor = await requirePerm("users.manage");
  const p = z.object({ email: z.string().email().max(200), name: z.string().trim().min(1).max(100), role: z.enum(["super_admin", "content_editor", "blog_author"]), password: z.string().min(10, "Password needs at least 10 characters").max(200) }).safeParse({ email, name, role, password });
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  if (await queryOne("select 1 from users where lower(email)=lower($1)", [p.data.email])) return { ok: false, error: "A user with this email already exists." };
  const row = await queryOne<{ id: string }>("insert into users (email,full_name,password_hash,role) values ($1,$2,$3,$4) returning id", [p.data.email.toLowerCase(), p.data.name, await bcrypt.hash(p.data.password, 12), p.data.role]);
  await logActivity(actor, "user_create", "user", row!.id, `created ${p.data.role} account for ${p.data.email}`);
  return { ok: true };
}
export async function updateUser(id: string, role: string, disabled: boolean): Promise<R> {
  const actor = await requirePerm("users.manage");
  const p = z.object({ role: z.enum(["super_admin", "content_editor", "blog_author"]) }).safeParse({ role });
  if (!p.success) return { ok: false, error: "Invalid role" };
  if (id === actor.id && (disabled || role !== "super_admin")) return { ok: false, error: "You cannot lower or disable your own account." };
  await query("update users set role=$2, disabled=$3, updated_at=now() where id=$1", [id, role, disabled]);
  if (disabled) await query("delete from sessions where user_id=$1", [id]);
  await logActivity(actor, "user_update", "user", id, `changed user to ${role}${disabled ? " (disabled)" : ""}`);
  return { ok: true };
}
/** Returns a one-time reset path (valid 1 hour). The admin sends it to the user. */
export async function createResetLink(userId: string): Promise<{ ok: true; path: string } | { ok: false; error: string }> {
  const actor = await requirePerm("users.manage");
  const token = crypto.randomBytes(32).toString("base64url");
  await query("insert into password_resets (user_id, token_hash, expires_at, created_by) values ($1,$2, now() + interval '1 hour', $3)", [userId, sha(token), actor.id]);
  await logActivity(actor, "reset_link", "user", userId, "created a password reset link");
  return { ok: true, path: `/admin/reset/${token}` };
}
