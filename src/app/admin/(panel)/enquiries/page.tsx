import Link from "next/link";
import { Download } from "lucide-react";
import { pagePerm } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { query } from "@/lib/db";
import { enquiryWhere } from "@/lib/enquiry-query";
import { PageHeader, Body } from "@/components/admin/page-header";
import { EnquiryRow, type Enq } from "@/components/admin/enquiry-row";

type SP = { q?: string; status?: string; from?: string; to?: string; page?: string; open?: string };
export default async function Enquiries({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await pagePerm("enquiries.view");
  const sp = await searchParams;
  const { w, p } = enquiryWhere(sp);
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const [{ n }] = await query<{ n: number }>(`select count(*)::int n from enquiries ${w}`, p);
  const rows = await query<Enq>(`select id,name,phone,email,device,service_mode,message,source_page,utm,status,notes,created_at from enquiries ${w} order by created_at desc limit 25 offset ${(page - 1) * 25}`, p);
  const pages = Math.max(1, Math.ceil(n / 25));
  const qs = (o: Record<string, string | undefined>) => { const u2 = new URLSearchParams(); Object.entries({ ...sp, ...o }).forEach(([k, v]) => v && k !== "open" && u2.set(k, v)); return `?${u2}`; };
  const exportQs = new URLSearchParams(Object.entries({ q: sp.q, status: sp.status, from: sp.from, to: sp.to }).filter(([, v]) => v) as [string, string][]).toString();
  return (
    <>
      <PageHeader title="Enquiries" crumbs={[{ label: "Workspace" }, { label: "Enquiries" }]} actions={<a className="a-btn" href={`/api/admin/enquiries/export?${exportQs}`}><Download size={16} />Export CSV</a>} />
      <Body>
        <form className="a-card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_10rem_10rem_10rem_auto] lg:items-end" role="search">
          <div><label className="a-label" htmlFor="q">Search</label><input id="q" name="q" defaultValue={sp.q} placeholder="Name, phone, email or message" className="a-input" /></div>
          <div><label className="a-label" htmlFor="st">Status</label><select id="st" name="status" defaultValue={sp.status ?? ""} className="a-input"><option value="">All</option>{["new", "contacted", "booked", "completed", "closed", "spam"].map((s) => <option key={s}>{s}</option>)}</select></div>
          <div><label className="a-label" htmlFor="fr">From</label><input id="fr" type="date" name="from" defaultValue={sp.from} className="a-input" /></div>
          <div><label className="a-label" htmlFor="to">To</label><input id="to" type="date" name="to" defaultValue={sp.to} className="a-input" /></div>
          <button className="a-btn a-btn-primary">Filter</button>
        </form>
        <p className="mb-3 text-sm text-muted" aria-live="polite">{n} enquir{n === 1 ? "y" : "ies"}</p>
        {rows.length === 0 ? <div className="a-card p-10 text-center text-muted"><p className="font-semibold text-ink">No enquiries found</p><p className="text-sm">New booking requests from the website appear here.</p></div> : (
          <ul className="space-y-2">{rows.map((r) => <EnquiryRow key={r.id} e={{ ...r, created_at: new Date(r.created_at).toISOString() }} defaultOpen={sp.open === r.id} canManage={can(u.role, "enquiries.manage")} />)}</ul>
        )}
        {pages > 1 && <div className="mt-5 flex items-center justify-center gap-2 text-sm">{page > 1 && <Link className="a-btn" href={qs({ page: String(page - 1) })}>Previous</Link>}<span>Page {page} of {pages}</span>{page < pages && <Link className="a-btn" href={qs({ page: String(page + 1) })}>Next</Link>}</div>}
      </Body>
    </>
  );
}
