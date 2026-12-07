"use client";
import { useState, useTransition } from "react";
import { Loader2, Save } from "lucide-react";
import { SETTINGS_GROUPS, type SettingsKey } from "@/cms/settings-fields";
import { saveSettings } from "@/cms/admin-actions";
import { FieldForm } from "./field-form";
import { cn } from "@/lib/utils";

export function SettingsEditor({ values, isSuper }: { values: Record<string, Record<string, unknown>>; isSuper: boolean }) {
  const groups = SETTINGS_GROUPS.filter((g) => !g.superOnly || isSuper);
  const [active, setActive] = useState<SettingsKey>(groups[0].key);
  const [data, setData] = useState(values);
  const [dirty, setDirty] = useState<Set<string>>(new Set());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ t: "ok" | "err"; s: string } | null>(null);
  const [pending, start] = useTransition();
  const g = groups.find((x) => x.key === active)!;
  const save = () => start(async () => {
    const r = await saveSettings(active, data[active]);
    if (r.ok) { setErrors({}); setDirty((d) => { const n = new Set(d); n.delete(active); return n; }); setMsg({ t: "ok", s: `${g.label} saved. The website is updated.` }); }
    else { setErrors(r.errors ?? {}); setMsg({ t: "err", s: r.error }); }
  });
  return (
    <div className="grid gap-6 lg:grid-cols-[14rem_1fr]">
      <nav aria-label="Settings groups" className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">
        {groups.map((x) => <button key={x.key} onClick={() => { setActive(x.key); setMsg(null); setErrors({}); }} aria-current={x.key === active} className={cn("shrink-0 rounded-lg px-3 py-2 text-left text-sm font-semibold", x.key === active ? "bg-white text-ink shadow-soft" : "text-body hover:bg-white/70")}>{x.label}{dirty.has(x.key) && <span className="ml-1 text-amber-600">•</span>}</button>)}
      </nav>
      <section className="a-card p-5 sm:p-6" aria-labelledby="sg">
        <h2 id="sg" className="text-lg font-bold text-ink">{g.label}</h2>
        <p className="mb-5 mt-1 text-sm text-muted">{g.description}</p>
        <FieldForm key={active} fields={g.fields} value={data[active]} errors={errors} onChange={(v) => { setData({ ...data, [active]: v }); setDirty(new Set(dirty).add(active)); }} />
        {msg && <p role={msg.t === "err" ? "alert" : "status"} className={cn("mt-5 rounded-lg p-3 text-sm font-semibold", msg.t === "ok" ? "bg-green-50 text-green-800" : "bg-red-50 text-danger")}>{msg.s}</p>}
        <div className="mt-6 flex justify-end"><button className="a-btn a-btn-primary" onClick={save} disabled={pending}>{pending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}Save {g.label.toLowerCase()}</button></div>
      </section>
    </div>
  );
}
