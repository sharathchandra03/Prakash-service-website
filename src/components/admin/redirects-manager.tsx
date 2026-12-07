"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteRedirect, saveRedirect } from "@/cms/admin-actions";

export function RedirectsManager({ rows }: { rows: { id: string; from_path: string; to_path: string; status_code: number }[] }) {
  const [from, setFrom] = useState(""); const [to, setTo] = useState(""); const [code, setCode] = useState(301);
  const [err, setErr] = useState(""); const [pending, start] = useTransition(); const router = useRouter();
  return (
    <div className="space-y-5">
      <form className="a-card grid gap-3 p-4 sm:grid-cols-[1fr_1fr_8rem_auto] sm:items-end" onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await saveRedirect(from, to, code); if (r.ok) { setFrom(""); setTo(""); setErr(""); router.refresh(); } else setErr(r.error); }); }}>
        <div><label className="a-label" htmlFor="rf">Old address</label><input id="rf" className="a-input" placeholder="/old-page" value={from} onChange={(e) => setFrom(e.target.value)} required /></div>
        <div><label className="a-label" htmlFor="rt">Send visitors to</label><input id="rt" className="a-input" placeholder="/new-page" value={to} onChange={(e) => setTo(e.target.value)} required /></div>
        <div><label className="a-label" htmlFor="rc">Type</label><select id="rc" className="a-input" value={code} onChange={(e) => setCode(Number(e.target.value))}><option value={301}>301 Permanent</option><option value={302}>302 Temporary</option></select></div>
        <button className="a-btn a-btn-primary" disabled={pending}>Add redirect</button>
        {err && <p role="alert" className="text-sm font-semibold text-danger sm:col-span-4">{err}</p>}
      </form>
      <div className="a-card overflow-hidden"><table className="w-full text-left text-sm"><thead className="bg-surface text-xs uppercase tracking-wider text-muted"><tr><th className="px-4 py-3">From</th><th className="px-4 py-3">To</th><th className="px-4 py-3">Type</th><th className="w-12" /></tr></thead>
        <tbody className="divide-y divide-[var(--a-line)]">
          {rows.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-muted">No custom redirects yet. The old “.html” addresses already redirect automatically.</td></tr>}
          {rows.map((r) => <tr key={r.id}><td className="px-4 py-3"><code>{r.from_path}</code></td><td className="px-4 py-3"><code>{r.to_path}</code></td><td className="px-4 py-3">{r.status_code}</td><td className="px-2"><button aria-label="Delete redirect" className="a-btn a-btn-sm a-btn-danger !px-2" onClick={() => confirm("Delete this redirect?") && start(async () => { await deleteRedirect(r.id); router.refresh(); })}><Trash2 size={14} /></button></td></tr>)}
        </tbody></table></div>
    </div>
  );
}
