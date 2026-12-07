/**
 * Database access. One interface, two drivers:
 *  - DATABASE_URL set  -> node-postgres pool (Render Postgres, Neon, Vercel Postgres, any Postgres)
 *  - otherwise (dev)   -> embedded PGlite stored in ./.data/pglite
 * All queries are parameterised ($1, $2 ...). Never interpolate user input into SQL.
 */
import type { Pool } from "pg";
import type { PGlite } from "@electric-sql/pglite";

export type Row = Record<string, unknown>;
export interface Queryable {
  query<T = Row>(sql: string, params?: unknown[]): Promise<T[]>;
}
export interface Db extends Queryable {
  tx<R>(fn: (q: Queryable) => Promise<R>): Promise<R>;
  exec(sql: string): Promise<void>;
  driver: "pg" | "pglite";
}

const g = globalThis as unknown as { __db?: Promise<Db> };

async function create(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { Pool } = await import("pg");
    const ssl =
      process.env.DATABASE_SSL === "false" || /localhost|127\.0\.0\.1/.test(url)
        ? undefined
        : { rejectUnauthorized: false };
    const pool: Pool = new Pool({ connectionString: url, max: Number(process.env.DATABASE_POOL_MAX ?? 10), ssl });
    return {
      driver: "pg",
      async query<T>(sql: string, params: unknown[] = []) {
        return (await pool.query(sql, params)).rows as T[];
      },
      async exec(sql) {
        await pool.query(sql);
      },
      async tx(fn) {
        const c = await pool.connect();
        try {
          await c.query("BEGIN");
          const r = await fn({
            query: async <T>(s: string, p: unknown[] = []) => (await c.query(s, p)).rows as T[],
          });
          await c.query("COMMIT");
          return r;
        } catch (e) {
          await c.query("ROLLBACK");
          throw e;
        } finally {
          c.release();
        }
      },
    };
  }

  if (process.env.NODE_ENV === "production" && process.env.ALLOW_EMBEDDED_DB !== "1") {
    throw new Error(
      "DATABASE_URL is not set. Production needs a PostgreSQL database (see docs/SETUP.md). " +
        "Set ALLOW_EMBEDDED_DB=1 only to try a production build locally.",
    );
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = process.env.PGLITE_DIR ?? "./.data/pglite";
  const lite: PGlite = dir === "memory://" ? new PGlite() : new PGlite(dir);
  await lite.waitReady;
  return {
    driver: "pglite",
    async query<T>(sql: string, params: unknown[] = []) {
      return (await lite.query(sql, params)).rows as T[];
    },
    async exec(sql) {
      await lite.exec(sql);
    },
    async tx(fn) {
      return lite.transaction(async (t) =>
        fn({ query: async <T>(s: string, p: unknown[] = []) => (await t.query(s, p)).rows as T[] }),
      );
    },
  };
}

export function getDb(): Promise<Db> {
  return (g.__db ??= create());
}

export async function query<T = Row>(sql: string, params: unknown[] = []): Promise<T[]> {
  return (await getDb()).query<T>(sql, params);
}
export async function queryOne<T = Row>(sql: string, params: unknown[] = []): Promise<T | null> {
  return (await query<T>(sql, params))[0] ?? null;
}
export async function tx<R>(fn: (q: Queryable) => Promise<R>): Promise<R> {
  return (await getDb()).tx(fn);
}
