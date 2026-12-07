/* Usage: npm run db:migrate | db:seed | db:reset (dev only) */
import { migrate } from "../src/lib/db/migrate";
import { getDb } from "../src/lib/db";
import { seedContent } from "../src/cms/seed";
import { ensureAdmin } from "../src/lib/admin-bootstrap";

async function main() {
  const cmd = process.argv[2];
  if (cmd === "migrate") {
    console.log("applied:", await migrate());
  } else if (cmd === "seed") {
    await migrate();
    console.log(await seedContent());
    await ensureAdmin();
  } else if (cmd === "reset") {
    if (process.env.DATABASE_URL) throw new Error("Refusing to reset a DATABASE_URL database. Dev embedded DB only.");
    const db = await getDb();
    await db.exec("drop schema public cascade; create schema public;");
    await migrate();
    console.log(await seedContent());
    await ensureAdmin();
  } else {
    console.log("usage: db.ts migrate|seed|reset");
    process.exit(1);
  }
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
