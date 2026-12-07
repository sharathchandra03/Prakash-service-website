"use client";
import { useState, useTransition } from "react";
import { Loader2, Save } from "lucide-react";
import type { Field } from "@/cms/fields";
import { saveMenu } from "@/cms/admin-actions";
import { FieldForm } from "./field-form";
import { cn } from "@/lib/utils";

type Menu = "header" | "footer_services" | "footer_links";
const LABELS: Record<Menu, { name: string; help: string; dropdown: boolean }> = {
  header: { name: "Header menu", help: "The main navigation at the top of every page. Add sub-items to an entry to create a dropdown.", dropdown: true },
  footer_services: { name: "Footer: services column", help: "Links in the first footer column.", dropdown: false },
  footer_links: { name: "Footer: quick links column", help: "Links in the second footer column.", dropdown: false },
};
const leaf: Field[] = [
  { kind: "text", name: "label", label: "Menu text", max: 60 },
  { kind: "text", name: "href", label: "Link", max: 300, help: "/page, /page#section, https://… , tel:… or mailto:…" },
  { kind: "boolean", name: "newTab", label: "Open in a new tab" },
  { kind: "boolean", name: "enabled", label: "Show this item" },
];
const fieldsFor = (dropdown: boolean): Field[] => [{ kind: "list", name: "items", label: "Menu items", itemLabel: "Item", titleField: "label", maxItems: 20, fields: dropdown ? [...leaf, { kind: "list", name: "children", label: "Dropdown sub-items (optional)", itemLabel: "Sub-item", titleField: "label", maxItems: 12, fields: leaf }] : leaf }];

export function MenuEditor({ initial }: { initial: Record<Menu, Record<string, unknown>[]> }) {
  const [active, setActive] = useState<Menu>("header");
  const [data, setData] = useState(initial);
  const [msg, setMsg] = useState<{ t: "ok" | "err"; s: string } | null>(null);
  const [pending, start] = useTransition();
  const m = LABELS[active];
  const save = () => start(async () => {
    const r = await saveMenu(active, data[active]);
    setMsg(r.ok ? { t: "ok", s: "Menu saved. The website is updated." } : { t: "err", s: r.error });
  });
  return (
    <div className="max-w-3xl">
      <div role="tablist" className="mb-4 flex gap-1 overflow-x-auto">{(Object.keys(LABELS) as Menu[]).map((k) => <button key={k} role="tab" aria-selected={k === active} onClick={() => { setActive(k); setMsg(null); }} className={cn("shrink-0 rounded-lg px-3 py-2 text-sm font-semibold", k === active ? "bg-white shadow-soft" : "text-body hover:bg-white/70")}>{LABELS[k].name}</button>)}</div>
      <section className="a-card p-5">
        <p className="mb-4 text-sm text-muted">{m.help} Drag the handle to reorder.</p>
        <FieldForm key={active} fields={fieldsFor(m.dropdown)} value={{ items: data[active] }} onChange={(v) => setData({ ...data, [active]: v.items as Record<string, unknown>[] })} />
        {msg && <p role={msg.t === "err" ? "alert" : "status"} className={cn("mt-4 rounded-lg p-3 text-sm font-semibold", msg.t === "ok" ? "bg-green-50 text-green-800" : "bg-red-50 text-danger")}>{msg.s}</p>}
        <div className="mt-5 flex justify-end"><button className="a-btn a-btn-primary" onClick={save} disabled={pending}>{pending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}Save menu</button></div>
      </section>
    </div>
  );
}
