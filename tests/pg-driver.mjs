// Exercises the production `pg` driver path (pool, transactions, rollback, parameters, migrations, seed)
// against a PostgreSQL-protocol server (PGlite over TCP), because Docker/psql are not available in every environment.
// Run: node --import tsx tests/pg-driver.mjs
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
process.env.DATABASE_URL = "postgres://postgres:postgres@127.0.0.1:5544/postgres"; process.env.DATABASE_SSL = "false"; process.env.DATABASE_POOL_MAX = "1";
const lite = await PGlite.create(); const server = new PGLiteSocketServer({ db: lite, port: 5544, host: "127.0.0.1" }); await server.start();
const { getDb, query, tx } = await import("../src/lib/db/index.ts");
const { migrate } = await import("../src/lib/db/migrate.ts");
const { seedContent } = await import("../src/cms/seed.ts");
const { rateLimit } = await import("../src/lib/rate-limit.ts");
let n = 0; const ok = (m) => console.log("PASS " + m, ++n && "");
try {
  assert.equal((await getDb()).driver, "pg"); ok("uses the pg driver");
  assert.deepEqual(await migrate(), ["001_init.sql"]); assert.deepEqual(await migrate(), []); ok("migrations apply once and are idempotent");
  const s = await seedContent(); assert.equal(s.pages, 6); assert.equal(s.sections, 31); assert.equal(s.posts, 6); ok("seed loads 6 pages, 31 sections, 6 posts");
  assert.equal((await query("select count(*)::int n from nav_items"))[0].n, 17); ok("navigation migrated");
  await assert.rejects(tx(async (q) => { await q.query("insert into redirects (from_path,to_path) values ('/a','/b')"); await q.query("insert into redirects (from_path,to_path,status_code) values ('/c','/d',999)"); }));
  assert.equal((await query("select count(*)::int n from redirects"))[0].n, 0); ok("a failed transaction rolls back completely");
  await tx(async (q) => { await q.query("insert into redirects (from_path,to_path) values ('/a','/b')"); }); assert.equal((await query("select count(*)::int n from redirects"))[0].n, 1); ok("a successful transaction commits");
  assert.equal((await query("select $1::text as v", ["'; drop table pages;--"]))[0].v, "'; drop table pages;--"); assert.equal((await query("select count(*)::int n from pages"))[0].n, 6); ok("parameters are bound, never interpolated");
  const r = []; for (let i = 0; i < 7; i++) r.push(await rateLimit("pg:x", 5, 600)); assert.deepEqual(r, [true, true, true, true, true, false, false]); ok("rate limiter works through the pool");
  await query("insert into media_assets (filename,mime,size,data) values ('a.bin','application/pdf',3,$1)", [Buffer.from([1, 2, 3])]);
  const back = (await query("select data from media_assets limit 1"))[0].data; assert.ok(Buffer.isBuffer(back) && back.length === 3); ok("binary (media) data round-trips as a Buffer");
  const d = (await query("select created_at from pages limit 1"))[0].created_at; assert.ok(d instanceof Date); ok("timestamps come back as Date objects");
  const j = (await query("select published from page_sections limit 1"))[0].published; assert.equal(typeof j, "object"); ok("jsonb comes back parsed");
  console.log(`\n${n} checks passed through the pg driver`);
} catch (e) { console.error("FAIL", e); process.exitCode = 1; }
await server.stop(); await lite.close(); process.exit(process.exitCode ?? 0);
