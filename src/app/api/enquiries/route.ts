import { NextResponse } from "next/server";
import { enquirySchema } from "@/lib/enquiry-schema";
import { queryOne, query } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp, hashIp, isPublicHttpsUrl, sameOrigin } from "@/lib/request";
import { getSettings } from "@/cms/public";
import { sendMail, smtpConfigured } from "@/lib/mailer";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });

  let body: unknown;
  try {
    if (Number(req.headers.get("content-length") ?? 0) > 20_000) throw new Error("too large");
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  const ip = hashIp(clientIp(req));
  if (!(await rateLimit(`enq:${ip}`, 5, 600))) {
    return NextResponse.json({ ok: false, error: "Too many requests. Please call us instead." }, { status: 429 });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0] ?? "form")] = i.message;
    // A filled honeypot is reported as a generic success so bots learn nothing.
    if (fields.website) return NextResponse.json({ ok: true });
    return NextResponse.json({ ok: false, error: "Please check the highlighted fields.", fields }, { status: 422 });
  }
  const d = parsed.data;
  // Submitted faster than a human can type: treat as bot, pretend success.
  if (d.startedAt && Date.now() - d.startedAt < 2000) return NextResponse.json({ ok: true });

  const row = await queryOne<{ id: string }>(
    `insert into enquiries (name, phone, email, device, service_mode, message, source_page, utm, ip_hash)
     values ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9) returning id`,
    [d.name, d.phone, d.email || null, d.device, d.serviceMode, d.message, d.sourcePage, JSON.stringify(d.utm), ip],
  );

  // Integrations never block or fail the customer's submission.
  const log: Record<string, unknown>[] = [];
  try {
    const settings = await getSettings();
    const hook = settings.forms.webhookUrl;
    if (hook) {
      if (!isPublicHttpsUrl(hook)) log.push({ type: "webhook", ok: false, error: "URL not allowed" });
      else {
        try {
          const r = await fetch(hook, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ id: row!.id, name: d.name, phone: d.phone, email: d.email, device: d.device, serviceMode: d.serviceMode, message: d.message, sourcePage: d.sourcePage, utm: d.utm, createdAt: new Date().toISOString() }),
            signal: AbortSignal.timeout(5000),
          });
          log.push({ type: "webhook", ok: r.ok, status: r.status, at: new Date().toISOString() });
        } catch (e) {
          log.push({ type: "webhook", ok: false, error: (e as Error).message.slice(0, 120), at: new Date().toISOString() });
        }
      }
    }
    const to = settings.forms.notifyEmail;
    if (to) {
      if (!smtpConfigured()) log.push({ type: "email", ok: false, error: "SMTP is not configured on the server" });
      else {
        try {
          await sendMail(to, `New repair enquiry: ${d.name} (${d.device})`, [`Name: ${d.name}`, `Phone: ${d.phone}`, `Email: ${d.email || "-"}`, `Device: ${d.device}`, `Service: ${d.serviceMode || "-"}`, `Page: ${d.sourcePage || "-"}`, "", d.message].join("\n"), d.email || undefined);
          log.push({ type: "email", ok: true, at: new Date().toISOString() });
        } catch (e) {
          log.push({ type: "email", ok: false, error: (e as Error).message.slice(0, 120), at: new Date().toISOString() });
        }
      }
    }
  } catch (e) {
    log.push({ type: "settings", ok: false, error: (e as Error).message.slice(0, 120) });
  }
  if (log.length) await query("update enquiries set integration_log=$2::jsonb where id=$1", [row!.id, JSON.stringify(log)]);

  return NextResponse.json({ ok: true, id: row!.id });
}
