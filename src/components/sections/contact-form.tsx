"use client";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, ArrowUpRight } from "lucide-react";
import { enquirySchema, type EnquiryInput } from "@/lib/enquiry-schema";
import { readAttribution, track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

export interface FormConfig { formTitle: string; deviceOptions: string[]; modeOptions: string[]; submitLabel: string; successMessage: string }

export function ContactForm({ cfg, pagePath }: { cfg: FormConfig; pagePath: string }) {
  const started = useRef(0);
  const [done, setDone] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, setError, reset, formState: { errors, isSubmitting } } = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    mode: "onBlur",
    defaultValues: { name: "", phone: "", email: "", device: "", serviceMode: "", message: "", website: "" },
  });
  useEffect(() => { started.current = Date.now(); }, []);

  async function onSubmit(v: EnquiryInput) {
    setServerError(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...v, startedAt: started.current, sourcePage: pagePath, utm: readAttribution() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        track("generate_lead", { form: "repair_booking", device: v.device, service_mode: v.serviceMode, page: pagePath }, data.id ? `lead-${data.id}` : undefined);
        setDone(cfg.successMessage);
        reset();
        return;
      }
      if (data.fields) for (const [k, msg] of Object.entries(data.fields)) setError(k as keyof EnquiryInput, { message: String(msg) });
      setServerError(data.error ?? "Something went wrong. Please call or WhatsApp us.");
    } catch {
      setServerError("Network error. Please check your connection or call us.");
    }
  }

  const err = (k: keyof EnquiryInput) => errors[k]?.message as string | undefined;
  const props = (k: keyof EnquiryInput) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `e-${k}` : undefined });

  if (done) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-2xl bg-brand-soft p-8 text-center">
        <CheckCircle2 className="text-ok" size={44} aria-hidden />
        <p className="font-display text-xl font-extrabold text-ink">{done}</p>
        <button type="button" className="mt-2 text-sm font-semibold text-brand-deep underline underline-offset-4" onClick={() => setDone(null)}>Send another request</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate aria-label={cfg.formTitle} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 [&>*]:min-w-0">
        <div>
          <label htmlFor="f-name" className="field-label">Full name *</label>
          <input id="f-name" className="field" autoComplete="name" placeholder="e.g. Rahul Sharma" {...register("name")} {...props("name")} />
          {err("name") && <p id="e-name" className="field-error">{err("name")}</p>}
        </div>
        <div>
          <label htmlFor="f-phone" className="field-label">Phone number *</label>
          <input id="f-phone" type="tel" inputMode="tel" className="field" autoComplete="tel" placeholder="98765 43210" {...register("phone")} {...props("phone")} />
          {err("phone") && <p id="e-phone" className="field-error">{err("phone")}</p>}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 [&>*]:min-w-0">
        <div>
          <label htmlFor="f-device" className="field-label">Device *</label>
          <select id="f-device" className="field" {...register("device")} {...props("device")}>
            <option value="">Select your device</option>
            {cfg.deviceOptions.map((o) => <option key={o}>{o}</option>)}
          </select>
          {err("device") && <p id="e-device" className="field-error">{err("device")}</p>}
        </div>
        <div>
          <label htmlFor="f-mode" className="field-label">Service preference</label>
          <select id="f-mode" className="field" {...register("serviceMode")}>
            <option value="">No preference</option>
            {cfg.modeOptions.map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="f-email" className="field-label">Email <span className="font-normal text-muted">(optional)</span></label>
        <input id="f-email" type="email" inputMode="email" className="field" autoComplete="email" {...register("email")} {...props("email")} />
        {err("email") && <p id="e-email" className="field-error">{err("email")}</p>}
      </div>
      <div>
        <label htmlFor="f-msg" className="field-label">Describe the issue *</label>
        <textarea id="f-msg" rows={4} className="field resize-y" placeholder="e.g. Screen cracked after a drop, touch not working in the top half…" {...register("message")} {...props("message")} />
        {err("message") && <p id="e-message" className="field-error">{err("message")}</p>}
      </div>
      {/* Honeypot: hidden from people and assistive tech, bots fill it. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input tabIndex={-1} autoComplete="off" {...register("website")} /></label>
      </div>
      {serverError && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-danger">{serverError}</p>}
      <button type="submit" disabled={isSubmitting} className={cn("btn btn-primary w-full justify-between")}>
        <span>{isSubmitting ? "Sending…" : cfg.submitLabel}</span>
        <span className="btn-pill">{isSubmitting ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <ArrowUpRight size={18} aria-hidden />}</span>
      </button>
      <p className="text-center text-xs text-muted">We only use your details to reply about this repair.</p>
    </form>
  );
}
