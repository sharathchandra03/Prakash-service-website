import { query } from "@/lib/db";

/** Fixed-window limiter stored in Postgres (works across serverless instances). Returns true if allowed. */
export async function rateLimit(key: string, max: number, windowSeconds: number): Promise<boolean> {
  const rows = await query<{ count: number }>(
    `insert into rate_limits (key, window_start, count) values ($1, now(), 1)
     on conflict (key) do update set
       count = case when rate_limits.window_start < now() - make_interval(secs => $2::double precision) then 1 else rate_limits.count + 1 end,
       window_start = case when rate_limits.window_start < now() - make_interval(secs => $2::double precision) then now() else rate_limits.window_start end
     returning count`,
    [key, windowSeconds],
  );
  return rows[0].count <= max;
}
