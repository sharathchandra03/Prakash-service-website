import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { query } from "@/lib/db";

/**
 * Creates the first Super Admin from ADMIN_EMAIL / ADMIN_PASSWORD (env, never hardcoded).
 * If ADMIN_PASSWORD is not set, a random one is generated and printed ONCE to the console.
 * Does nothing if any user already exists.
 */
export async function ensureAdmin() {
  const [{ n }] = await query<{ n: number }>("select count(*)::int n from users");
  if (n > 0) return console.log("admin: users already exist, skipped");
  const email = (process.env.ADMIN_EMAIL ?? "admin@example.com").toLowerCase();
  let password = process.env.ADMIN_PASSWORD;
  let generated = false;
  if (!password) {
    password = crypto.randomBytes(12).toString("base64url");
    generated = true;
  }
  if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters");
  const hash = await bcrypt.hash(password, 12);
  await query("insert into users (email, full_name, password_hash, role) values ($1,$2,$3,'super_admin')", [email, "Site Owner", hash]);
  console.log(`admin: created super admin ${email}`);
  if (generated) console.log(`admin: generated password (shown once, change it after login): ${password}`);
}
