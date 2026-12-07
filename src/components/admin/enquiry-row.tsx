"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteEnquiry, updateEnquiry } from "@/cms/admin-actions";
import { cn } from "@/lib/utils";

export interface Enq { id: string; name: string; phone: string; email: string | null; device: string; service_mode: string; message: string; source_page: string; utm: Record<string, string>; status: string; notes: string; created_at: string }
const BADGE: Record<string, string> = { new: "a-badge-blue", contacted: "a-badge-amber", booked: "a-badge-green", completed: "a-badge-green", closed: "a-badge-gray", spam: "a-badge-red" };

export function EnquiryRow({ e, defaultOpen, canManage }: { e: Enq; defaultOpen: boolean; canManage: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const [status, setStatus] = useState(e.status); const [notes, setNotes] = useState(e.notes);
  const [msg, setMsg] = useState(""); const [pending, start] = useTransition(); const router = useRouter();
  const when = new Date(e.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
  return (
    <li className="a-card">
      <button className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-left" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="min-w-32 font-bold text-ink">{e.name}</span>
        <span className="text-muted">{e.phone}</span><span className="text-muted">{e.device}</span>
        <span className={cn("a-badge", BADGE[status])}>{status}</span>
        <span className="ml-auto text-xs text-muted">{when}</span>
      </button>
      {open && (
        <div className="space-y-4 border-t border-[var(--a-line)] p-4 text-sm">
          <p className="whitespace-pre-wrap rounded-lg bg-surface p-3 text-ink">{e.message}</p>
          <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
            <div><dt className="inline font-semibold">Phone: </dt><dd className="inline"><a className="text-brand-deep underline" href={`tel:${e.phone}`}>{e.phone}</a> · <a className="text-brand-deep underline" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${e.phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}`}>WhatsApp</a></dd></div>
            {e.email && <div><dt className="inline font-semibold">Email: </dt><dd className="inline"><a className="text-brand-deep underline" href={`mailto:${e.email}`}>{e.email}</a></dd></div>}
            <div><dt className="inline font-semibold">Service: </dt><dd className="inline">{e.service_mode || "No preference"}</dd></div>
            <div><dt className="inline font-semibold">Source page: </dt><dd className="inline">{e.source_page || "-"}</dd></div>
            {Object.keys(e.utm ?? {}).length > 0 && <div className="sm:col-span-2"><dt className="inline font-semibold">Campaign: </dt><dd className="inline text-muted">{Object.entries(e.utm).map(([k, v]) => `${k}=${v}`).join(" · ")}</dd></div>}
          </dl>
          {canManage && (
            <div className="grid gap-3 sm:grid-cols-[12rem_1fr]">
              <div><label className="a-label" htmlFor={`s-${e.id}`}>Status</label><select id={`s-${e.id}`} className="a-input" value={status} onChange={(x) => setStatus(x.target.value)}>{["new", "contacted", "booked", "completed", "closed", "spam"].map((s) => <option key={s}>{s}</option>)}</select></div>
              <div><label className="a-label" htmlFor={`n-${e.id}`}>Internal notes (never shown to the customer)</label><textarea id={`n-${e.id}`} rows={2} className="a-input" value={notes} onChange={(x) => setNotes(x.target.value)} /></div>
              <div className="flex items-center gap-2 sm:col-span-2">
                <button className="a-btn a-btn-primary a-btn-sm" disabled={pending} onClick={() => start(async () => { const r = await updateEnquiry(e.id, status, notes); setMsg(r.ok ? "Saved." : r.error); router.refresh(); })}>Save</button>
                <button className="a-btn a-btn-sm a-btn-danger" onClick={() => confirm("Delete this enquiry permanently?") && start(async () => { await deleteEnquiry(e.id); router.refresh(); })}><Trash2 size={14} />Delete</button>
                {msg && <span role="status" className="text-xs font-semibold text-green-700">{msg}</span>}
              </div>
            </div>
          )}
        </div>
      )}
    </li>
  );
}
