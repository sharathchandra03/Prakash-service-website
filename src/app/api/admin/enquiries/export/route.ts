import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { currentUser, logActivity } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { csvCell, enquiryWhere } from "@/lib/enquiry-query";

export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const u = await currentUser();
  if (!u || !can(u.role, "enquiries.view")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const { w, p } = enquiryWhere(sp);
  const rows = await query<Record<string, unknown>>(`select created_at, name, phone, email, device, service_mode, message, source_page, status, notes, utm::text as utm from enquiries ${w} order by created_at desc limit 20000`, p);
  const head = ["Date", "Name", "Phone", "Email", "Device", "Service mode", "Message", "Source page", "Status", "Notes", "Campaign data"];
  const body = rows.map((r) => [r.created_at, r.name, r.phone, r.email, r.device, r.service_mode, r.message, r.source_page, r.status, r.notes, r.utm].map(csvCell).join(","));
  await logActivity(u, "enquiry_export", "enquiry", "", `exported ${rows.length} enquiries to CSV`);
  return new NextResponse("\ufeff" + [head.map(csvCell).join(","), ...body].join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="enquiries-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" },
  });
}
