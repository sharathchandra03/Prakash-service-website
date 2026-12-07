import "server-only";
import crypto from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { query, queryOne } from "@/lib/db";
import { can, type Perm, type Role } from "./permissions";

export const COOKIE = "ps_session";
const DAYS = 7;
const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export interface SessionUser { id: string; email: string; name: string; role: Role }

export async function createSession(userId: string) {
  const token = crypto.randomBytes(32).toString("base64url");
  const h = await headers();
  await query(
    "insert into sessions (user_id, token_hash, expires_at, user_agent, ip) values ($1,$2, now() + make_interval(days => $3), $4, $5)",
    [userId, sha(token), DAYS, (h.get("user-agent") ?? "").slice(0, 200), (h.get("x-forwarded-for") ?? "").split(",")[0].trim().slice(0, 64)],
  );
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production", maxAge: DAYS * 86400,
  });
  await query("delete from sessions where expires_at < now()");
}

export async function destroySession() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t) await query("delete from sessions where token_hash=$1", [sha(t)]);
  jar.delete(COOKIE);
}

/** Validated against the database on every request (revocable; disabled users lose access immediately). */
export const currentUser = cache(async (): Promise<SessionUser | null> => {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const r = await queryOne<{ id: string; email: string; full_name: string; role: Role }>(
    `select u.id, u.email, u.full_name, u.role from sessions s join users u on u.id=s.user_id
     where s.token_hash=$1 and s.expires_at > now() and not u.disabled`,
    [sha(t)],
  );
  return r ? { id: r.id, email: r.email, name: r.full_name || r.email, role: r.role } : null;
});

export async function requireUser(): Promise<SessionUser> {
  const u = await currentUser();
  if (!u) redirect("/admin/login");
  return u;
}
/** For server actions and pages: throws/redirects unless the signed-in user holds the permission. */
export async function requirePerm(p: Perm): Promise<SessionUser> {
  const u = await requireUser();
  if (!can(u.role, p)) throw new Error("You do not have permission to do that.");
  return u;
}
export async function pagePerm(p: Perm): Promise<SessionUser> {
  const u = await requireUser();
  if (!can(u.role, p)) redirect("/admin?denied=1");
  return u;
}

export async function logActivity(u: Pick<SessionUser, "id" | "email"> | null, action: string, entity: string, entityId: string, summary: string, meta: Record<string, unknown> = {}) {
  await query("insert into activity_logs (actor_id, actor_email, action, entity, entity_id, summary, meta) values ($1,$2,$3,$4,$5,$6,$7::jsonb)", [
    u?.id ?? null, u?.email ?? null, action, entity, entityId, summary.slice(0, 300), JSON.stringify(meta),
  ]);
}
