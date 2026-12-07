"use client";
import { useEffect, useRef, useState } from "react";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, ChevronDown, Copy, GripVertical, ImageIcon, Plus, Trash2, X } from "lucide-react";
import type { Field } from "@/cms/fields";
import { emptyContent } from "@/cms/fields";
import { cn } from "@/lib/utils";
import { MediaPicker } from "./media-picker";

type V = Record<string, unknown>;
export interface FieldErrors { [path: string]: string }

export function FieldForm({ fields, value, onChange, path = "", errors = {} }: { fields: Field[]; value: V; onChange: (v: V) => void; path?: string; errors?: FieldErrors }) {
  return (
    <div className="space-y-5">
      {fields.map((f) => (
        <FieldInput key={f.name} f={f} v={value[f.name]} path={`${path}${f.name}`} errors={errors} onChange={(nv) => onChange({ ...value, [f.name]: nv })} />
      ))}
    </div>
  );
}

function Label({ f, id }: { f: Field; id: string }) {
  return (
    <div className="mb-1 flex flex-wrap items-center gap-x-2">
      <label htmlFor={id} className="a-label !mb-0">{f.label}</label>
      {f.controls && <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[0.68rem] font-semibold text-brand-ink" title="Where this appears on the website">Shows as: {f.controls}</span>}
    </div>
  );
}

function FieldInput({ f, v, onChange, path, errors }: { f: Field; v: unknown; onChange: (v: unknown) => void; path: string; errors: FieldErrors }) {
  const id = `f-${path}`;
  const err = errors[path];
  const help = f.help ? <p className="a-help">{f.help}</p> : null;
  const e = err ? <p role="alert" className="mt-1 text-xs font-semibold text-danger">{err}</p> : null;
  const inv = err ? { "aria-invalid": true } : {};
  switch (f.kind) {
    case "text":
      return <div><Label f={f} id={id} /><input id={id} className="a-input" value={String(v ?? "")} maxLength={f.max} placeholder={f.placeholder} onChange={(x) => onChange(x.target.value)} {...inv} />{help}{e}</div>;
    case "textarea":
      return <div><Label f={f} id={id} /><textarea id={id} className="a-input" rows={f.rows ?? 3} value={String(v ?? "")} maxLength={f.max} onChange={(x) => onChange(x.target.value)} {...inv} />{help}{e}</div>;
    case "number":
      return <div><Label f={f} id={id} /><input id={id} type="number" className="a-input" value={Number(v ?? 0)} min={f.min} max={f.max} step={f.step ?? 1} onChange={(x) => onChange(x.target.value === "" ? 0 : Number(x.target.value))} {...inv} />{help}{e}</div>;
    case "boolean":
      return <div><label className="flex min-h-10 cursor-pointer items-center gap-3"><input type="checkbox" className="size-5 accent-[#0369A1]" checked={!!v} onChange={(x) => onChange(x.target.checked)} /><span className="text-sm font-semibold text-ink">{f.label}</span>{f.controls && <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[0.68rem] font-semibold text-brand-ink">{f.controls}</span>}</label>{help}</div>;
    case "select":
      return <div><Label f={f} id={id} /><select id={id} className="a-input" value={String(v ?? "")} onChange={(x) => onChange(x.target.value)}>{f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>{help}</div>;
    case "link": {
      const l = (v as { label: string; href: string }) ?? { label: "", href: "" };
      return (
        <fieldset><legend className="mb-1 flex flex-wrap items-center gap-x-2"><span className="a-label !mb-0">{f.label}</span>{f.controls && <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[0.68rem] font-semibold text-brand-ink">Shows as: {f.controls}</span>}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            <div><input aria-label={`${f.label}: button text`} className="a-input" placeholder="Button text" value={l.label} maxLength={80} onChange={(x) => onChange({ ...l, label: x.target.value })} /></div>
            <div><input aria-label={`${f.label}: link`} className="a-input" placeholder="/contact, #contact, https://…, tel:…" value={l.href} onChange={(x) => onChange({ ...l, href: x.target.value })} {...inv} /></div>
          </div>
          {help}{e}
        </fieldset>
      );
    }
    case "image":
      return <ImageField f={f} id={id} v={v as { src: string; alt: string }} onChange={onChange} help={help} e={e} />;
    case "strings":
      return <StringsField f={f} id={id} v={(v as string[]) ?? []} onChange={onChange} help={help} />;
    case "list":
      return <ListField f={f} id={id} v={(v as V[]) ?? []} onChange={onChange} path={path} errors={errors} help={help} />;
  }
}

function ImageField({ f, id, v, onChange, help, e }: { f: Extract<Field, { kind: "image" }>; id: string; v: { src: string; alt: string }; onChange: (v: unknown) => void; help: React.ReactNode; e: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const img = v ?? { src: "", alt: "" };
  const preview = /^\/media\/[0-9a-f-]{36}/i.test(img.src) ? `${img.src.split("?")[0]}?w=480` : img.src;
  return (
    <div>
      <Label f={f} id={id} />
      <div className="flex flex-col gap-3 rounded-xl border border-dashed border-[#cfd8e2] p-3 sm:flex-row">
        <div className="grid h-28 w-full shrink-0 place-items-center overflow-hidden rounded-lg bg-sunken sm:w-40">
          {preview ?   <img src={preview} alt={img.alt} className="size-full object-contain" /> : <ImageIcon className="text-muted" />}
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" className="a-btn a-btn-sm" onClick={() => setOpen(true)}>{img.src ? "Replace image" : "Choose image"}</button>
            {img.src && <button type="button" className="a-btn a-btn-sm" onClick={() => onChange({ src: "", alt: "" })}>Remove</button>}
          </div>
          <input id={id} className="a-input" aria-label={`${f.label}: alternative text`} placeholder="Alternative text (describe the image)" value={img.alt} onChange={(x) => onChange({ ...img, alt: x.target.value })} />
          <input className="a-input" aria-label={`${f.label}: image address`} placeholder="…or paste an image address (https://…)" value={img.src.startsWith("/media/") ? "" : img.src} onChange={(x) => onChange({ ...img, src: x.target.value })} />
        </div>
      </div>
      {help}{e}
      <MediaPicker open={open} onClose={() => setOpen(false)} onPick={(m) => onChange({ src: `/media/${m.id}`, alt: img.alt || m.alt })} />
    </div>
  );
}

function StringsField({ f, id, v, onChange, help }: { f: Extract<Field, { kind: "strings" }>; id: string; v: string[]; onChange: (v: unknown) => void; help: React.ReactNode }) {
  const [draft, setDraft] = useState("");
  const add = () => { const t = draft.trim(); if (t && v.length < (f.maxItems ?? 50)) { onChange([...v, t]); setDraft(""); } };
  const move = (i: number, d: number) => { const j = i + d; if (j >= 0 && j < v.length) onChange(arrayMove(v, i, j)); };
  return (
    <div>
      <Label f={f} id={id} />
      <ul className="space-y-1.5">
        {v.map((s, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <input aria-label={`${f.itemLabel} ${i + 1}`} className="a-input" value={s} maxLength={f.max} onChange={(x) => onChange(v.map((o, k) => (k === i ? x.target.value : o)))} />
            <button type="button" aria-label="Move up" className="a-btn a-btn-sm !px-2" onClick={() => move(i, -1)} disabled={i === 0}><ArrowUp size={14} /></button>
            <button type="button" aria-label="Move down" className="a-btn a-btn-sm !px-2" onClick={() => move(i, 1)} disabled={i === v.length - 1}><ArrowDown size={14} /></button>
            <button type="button" aria-label={`Remove ${f.itemLabel}`} className="a-btn a-btn-sm a-btn-danger !px-2" onClick={() => onChange(v.filter((_, k) => k !== i))}><X size={14} /></button>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex gap-2">
        <input id={id} className="a-input" placeholder={`Add ${f.itemLabel.toLowerCase()}…`} value={draft} maxLength={f.max} onChange={(x) => setDraft(x.target.value)} onKeyDown={(x) => { if (x.key === "Enter") { x.preventDefault(); add(); } }} />
        <button type="button" className="a-btn" onClick={add}><Plus size={16} />Add</button>
      </div>
      {help}
    </div>
  );
}

const uid = () => Math.random().toString(36).slice(2, 9);

function ListField({ f, id, v, onChange, path, errors, help }: { f: Extract<Field, { kind: "list" }>; id: string; v: V[]; onChange: (v: unknown) => void; path: string; errors: FieldErrors; help: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>(() => v.map(uid));
  const [open, setOpen] = useState<Set<string>>(new Set());
  const seen = useRef(v.length);
  // Keep stable ids when the parent replaces the array (e.g. after restoring a version).
  useEffect(() => { if (v.length !== ids.length) setIds(v.map((_, i) => ids[i] ?? uid())); seen.current = v.length; }, [v.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const move = (from: number, to: number) => { if (to < 0 || to >= v.length) return; setIds(arrayMove(ids, from, to)); onChange(arrayMove(v, from, to)); };
  const onEnd = (e: DragEndEvent) => { if (!e.over || e.active.id === e.over.id) return; move(ids.indexOf(String(e.active.id)), ids.indexOf(String(e.over.id))); };
  const add = () => { const nid = uid(); setIds([...ids, nid]); setOpen(new Set(open).add(nid)); onChange([...v, emptyContent(f.fields)]); };
  const remove = (i: number) => { if (!confirm(`Remove this ${f.itemLabel.toLowerCase()}?`)) return; setIds(ids.filter((_, k) => k !== i)); onChange(v.filter((_, k) => k !== i)); };
  const dup = (i: number) => { const nid = uid(); setIds([...ids.slice(0, i + 1), nid, ...ids.slice(i + 1)]); onChange([...v.slice(0, i + 1), structuredClone(v[i]), ...v.slice(i + 1)]); };
  const toggle = (k: string) => { const s = new Set(open); if (s.has(k)) s.delete(k); else s.add(k); setOpen(s); };
  const max = f.maxItems ?? 50;
  return (
    <div>
      <Label f={f} id={id} />
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onEnd}>
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <ul className="space-y-2">
            {v.map((item, i) => (
              <Row key={ids[i] ?? i} id={ids[i] ?? String(i)} title={String(item[f.titleField] ?? "") || `${f.itemLabel} ${i + 1}`} index={i} count={v.length} isOpen={open.has(ids[i])} onToggle={() => toggle(ids[i])}
                onUp={() => move(i, i - 1)} onDown={() => move(i, i + 1)} onDup={() => dup(i)} onRemove={() => remove(i)} hasErr={Object.keys(errors).some((k) => k.startsWith(`${path}.${i}.`))} itemLabel={f.itemLabel}>
                <FieldForm fields={f.fields} value={item} path={`${path}.${i}.`} errors={errors} onChange={(nv) => onChange(v.map((o, k) => (k === i ? nv : o)))} />
              </Row>
            ))}
          </ul>
        </SortableContext>
      </DndContext>
      <button type="button" className="a-btn mt-2 w-full border-dashed" onClick={add} disabled={v.length >= max}><Plus size={16} />Add {f.itemLabel.toLowerCase()}</button>
      {help}
    </div>
  );
}

function Row({ id, title, index, count, isOpen, onToggle, onUp, onDown, onDup, onRemove, hasErr, itemLabel, children }: {
  id: string; title: string; index: number; count: number; isOpen: boolean; onToggle: () => void; onUp: () => void; onDown: () => void; onDup: () => void; onRemove: () => void; hasErr: boolean; itemLabel: string; children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={cn("rounded-xl border bg-white", hasErr ? "border-danger" : "border-[var(--a-line)]", isDragging && "z-10 shadow-lg")}>
      <div className="flex items-center gap-1 px-2 py-1.5">
        <button type="button" aria-label={`Drag to reorder ${itemLabel.toLowerCase()} ${index + 1}`} className="grid size-8 cursor-grab touch-none place-items-center rounded-md text-muted hover:bg-surface" {...attributes} {...listeners}><GripVertical size={16} /></button>
        <button type="button" aria-expanded={isOpen} onClick={onToggle} className="flex min-h-9 flex-1 items-center gap-2 truncate text-left text-sm font-semibold text-ink"><span className="text-muted">{index + 1}.</span><span className="truncate">{title}</span><ChevronDown size={16} className={cn("ml-auto shrink-0 transition-transform", isOpen && "rotate-180")} /></button>
        <button type="button" aria-label="Move up" className="a-btn a-btn-sm !px-2" onClick={onUp} disabled={index === 0}><ArrowUp size={14} /></button>
        <button type="button" aria-label="Move down" className="a-btn a-btn-sm !px-2" onClick={onDown} disabled={index === count - 1}><ArrowDown size={14} /></button>
        <button type="button" aria-label="Duplicate" className="a-btn a-btn-sm !px-2" onClick={onDup}><Copy size={14} /></button>
        <button type="button" aria-label="Remove" className="a-btn a-btn-sm a-btn-danger !px-2" onClick={onRemove}><Trash2 size={14} /></button>
      </div>
      {isOpen && <div className="border-t border-[var(--a-line)] p-3">{children}</div>}
    </li>
  );
}
