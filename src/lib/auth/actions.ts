"use server";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { query, queryOne } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { hashIp } from "@/lib/request";
import { createSession, currentUser, destroySession, logActivity } from "./session";

export type FormState = { error?: string; ok?: string; email?: string } | undefined;
// Used to keep response time similar when the email does not exist.
let dummy: string | undefined;
const DUMMY = () => (dummy ??= bcrypt.hashSync("not-a-real-password", 12));
const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const given = String(fd.get("email") ?? "").slice(0, 200);
  const p = z.object({ email: z.string().email().max(200), password: z.string().min(1).max(200) }).safeParse({ email: fd.get("email"), password: fd.get("password") });
  if (!p.success) return { error: "Enter your email and password.", email: given };
  const email = p.data.email.toLowerCase();
  const h = await headers();
  const ip = hashIp((h.get("x-forwarded-for") ?? "unknown").split(",")[0].trim());
  if (!(await rateLimit(`login:${ip}`, 20, 900)) || !(await rateLimit(`login-e:${email}`, 6, 900))) {
    return { error: "Too many attempts. Please wait 15 minutes and try again.", email: given };
  }
  const u = await queryOne<{ id: string; password_hash: string; disabled: boolean; email: string }>("select id, password_hash, disabled, email from users where lower(email)=$1", [email]);
  const ok = await bcrypt.compare(p.data.password, u?.password_hash ?? DUMMY());
  if (!u || !ok || u.disabled) return { error: "Incorrect email or password.", email: given };
  await createSession(u.id);
  await query("update users set last_login_at=now() where id=$1", [u.id]);
  await logActivity({ id: u.id, email: u.email }, "login", "user", u.id, "Signed in");
  redirect("/admin");
}

export async function logout() {
  const u = await currentUser();
  if (u) await logActivity(u, "logout", "user", u.id, "Signed out");
  await destroySession();
  redirect("/admin/login");
}

const pw = z.string().min(10, "Use at least 10 characters.").max(200);

export async function changeOwnPassword(_: FormState, fd: FormData): Promise<FormState> {
  const u = await currentUser();
  if (!u) return { error: "Not signed in." };
  const next = pw.safeParse(fd.get("next"));
  if (!next.success) return { error: next.error.issues[0].message };
  const row = await queryOne<{ password_hash: string }>("select password_hash from users where id=$1", [u.id]);
  if (!row || !(await bcrypt.compare(String(fd.get("current") ?? ""), row.password_hash))) return { error: "Current password is incorrect." };
  await query("update users set password_hash=$2, updated_at=now() where id=$1", [u.id, await bcrypt.hash(next.data, 12)]);
  await logActivity(u, "password_change", "user", u.id, "Changed own password");
  return { ok: "Password updated." };
}

/** Completes an admin-issued reset link. Single use, 1 hour. */
export async function completeReset(token: string, _: FormState, fd: FormData): Promise<FormState> {
  const next = pw.safeParse(fd.get("next"));
  if (!next.success) return { error: next.error.issues[0].message };
  if (fd.get("next") !== fd.get("confirm")) return { error: "Passwords do not match." };
  const r = await queryOne<{ id: string; user_id: string }>("select id, user_id from password_resets where token_hash=$1 and used_at is null and expires_at > now()", [sha(token)]);
  if (!r) return { error: "This reset link is invalid or has expired. Ask your administrator for a new one." };
  await query("update users set password_hash=$2, updated_at=now() where id=$1", [r.user_id, await bcrypt.hash(next.data, 12)]);
  await query("update password_resets set used_at=now() where id=$1", [r.id]);
  await query("delete from sessions where user_id=$1", [r.user_id]);
  await logActivity({ id: r.user_id, email: "" }, "password_reset", "user", r.user_id, "Password reset via link");
  redirect("/admin/login?reset=1");
}
