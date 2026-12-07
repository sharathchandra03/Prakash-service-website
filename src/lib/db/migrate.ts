import fs from "node:fs";
import path from "node:path";
import { getDb } from "./index";

/** Applies every .sql file in src/db/migrations once, in filename order. Each file runs atomically. */
export async function migrate(dir = path.join(process.cwd(), "src/db/migrations")) {
  const db = await getDb();
  await db.exec(
    "create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const done = new Set((await db.query<{ name: string }>("select name from _migrations")).map((r) => r.name));
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
  const applied: string[] = [];
  for (const f of files) {
    if (done.has(f)) continue;
    const sql = fs.readFileSync(path.join(dir, f), "utf8");
    try {
      await db.exec(`begin;\n${sql}\n;insert into _migrations(name) values ('${f.replace(/'/g, "''")}');\ncommit;`);
    } catch (e) {
      await db.exec("rollback").catch(() => {});
      throw new Error(`Migration ${f} failed: ${(e as Error).message}`);
    }
    applied.push(f);
  }
  return applied;
}
