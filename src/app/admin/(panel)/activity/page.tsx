import Link from "next/link";
import { pagePerm } from "@/lib/auth/session";
import { query } from "@/lib/db";
import { PageHeader, Body } from "@/components/admin/page-header";

export default async function Activity({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await pagePerm("logs.view");
  const page = Math.max(1, parseInt((await searchParams).page ?? "1", 10) || 1);
  const rows = await query<{ id: number; actor_email: string | null; action: string; summary: string; created_at: Date }>("select id,actor_email,action,summary,created_at from activity_logs order by created_at desc limit 51 offset $1", [(page - 1) * 50]);
  const more = rows.length > 50;
  return (
    <><PageHeader title="Activity Logs" crumbs={[{ label: "Workspace" }, { label: "Activity Logs" }]} />
      <Body><div className="a-card overflow-x-auto"><table className="w-full min-w-[36rem] text-left text-sm"><thead className="bg-surface text-xs uppercase tracking-wider text-muted"><tr><th className="px-4 py-3">When</th><th className="px-4 py-3">Who</th><th className="px-4 py-3">What</th></tr></thead>
        <tbody className="divide-y divide-[var(--a-line)]">{rows.slice(0, 50).map((r) => <tr key={r.id}><td className="whitespace-nowrap px-4 py-2.5 text-muted">{new Date(r.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}</td><td className="px-4 py-2.5 font-semibold text-ink">{r.actor_email ?? "System"}</td><td className="px-4 py-2.5">{r.summary} <span className="a-badge a-badge-gray ml-1">{r.action}</span></td></tr>)}</tbody></table></div>
        <div className="mt-4 flex justify-center gap-2">{page > 1 && <Link className="a-btn" href={`?page=${page - 1}`}>Newer</Link>}{more && <Link className="a-btn" href={`?page=${page + 1}`}>Older</Link>}</div></Body></>
  );
}
