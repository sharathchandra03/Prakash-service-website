"use client";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, ExternalLink, Eye, EyeOff, GripVertical, History, Loader2, Monitor, Plus, RotateCcw, Save, Smartphone, Tablet, Trash2, UploadCloud, X } from "lucide-react";
import { SECTIONS, SECTION_LIST, defaultContent, type SectionType } from "@/cms/sections";
import { discardDraft, listVersions, publishPage, restoreVersion, saveDraft, setPageStatus, type EditorSection, type PageSeoForm } from "@/cms/page-actions";
import { FieldForm } from "./field-form";
import { PageHeader } from "./page-header";
import { cn } from "@/lib/utils";

interface PageInfo { id: string; title: string; path: string; status: "draft" | "published" }
type Toast = { t: "ok" | "err"; s: string } | null;
const pad = (n: number) => String(n).padStart(2, "0");
const uid = () => Math.random().toString(36).slice(2, 10);
const snap = (s: EditorSection[], seo: PageSeoForm) => JSON.stringify({ s: s.map((x) => [x.id, x.type, x.label, x.enabled, x.content]), seo });

export function PageEditor({ page, initial, initialSeo, canPublish }: { page: PageInfo; initial: EditorSection[]; initialSeo: PageSeoForm; canPublish: boolean }) {
  const [sections, setSections] = useState<EditorSection[]>(initial);
  const [seo, setSeo] = useState<PageSeoForm>(initialSeo);
  const [saved, setSaved] = useState(() => snap(initial, initialSeo));
  const [open, setOpen] = useState<string | null>(initial[0]?.key ?? null);
  const [tab, setTab] = useState<"content" | "seo" | "versions">("content");
  const [errors, setErrors] = useState<Record<string, Record<string, string>>>({});
  const [toast, setToast] = useState<Toast>(null);
  const [pending, start] = useTransition();
  const [status, setStatus] = useState(page.status);
  const [previewOn, setPreviewOn] = useState(true);
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [nonce, setNonce] = useState(0);
  const [adding, setAdding] = useState(false);
  const dirty = useMemo(() => snap(sections, seo) !== saved, [sections, seo, saved]);
  const hasUnpublished = dirty || sections.some((s) => s.changed) || status === "draft";

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 6000); return () => clearTimeout(t); }, [toast]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const onEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const a = sections.findIndex((s) => s.key === e.active.id), b = sections.findIndex((s) => s.key === e.over!.id);
    setSections(arrayMove(sections, a, b));
  };
  const patch = (key: string, p: Partial<EditorSection>) => setSections((all) => all.map((s) => (s.key === key ? { ...s, ...p } : s)));

  const save = useCallback(async (): Promise<boolean> => {
    const res = await saveDraft(page.id, { seo, sections: sections.map((s) => ({ id: s.id, type: s.type, label: s.label, enabled: s.enabled, content: s.content })) });
    if (!res.ok) {
      setErrors(res.errors ?? {});
      const first = res.errors ? Number(Object.keys(res.errors)[0]) : NaN;
      if (!Number.isNaN(first) && sections[first]) { setOpen(sections[first].key); setTab("content"); }
      setToast({ t: "err", s: res.error });
      return false;
    }
    setErrors({});
    const next = res.sections.map((s) => ({ ...s, key: s.id ?? s.key }));
    setSections(next);
    setSaved(snap(next, seo));
    setNonce((n) => n + 1);
    return true;
  }, [page.id, sections, seo]);

  const onSave = () => start(async () => { if (await save()) setToast({ t: "ok", s: "Draft saved. Visitors still see the published version." }); });
  const onPublish = () => start(async () => {
    if (!(await save())) return;
    const r = await publishPage(page.id);
    if (r.ok) { setStatus("published"); setSections((s) => s.map((x) => ({ ...x, changed: false }))); setNonce((n) => n + 1); setToast({ t: "ok", s: "Published. The live website is updated." }); }
    else setToast({ t: "err", s: r.error ?? "Could not publish." });
  });
  const onDiscard = () => {
    if (!confirm("Discard all unpublished changes on this page and go back to the live version?")) return;
    start(async () => { await discardDraft(page.id); location.reload(); });
  };
  const addSection = (type: SectionType) => {
    const key = "new-" + uid();
    setSections([...sections, { key, id: null, type, label: SECTIONS[type].label, enabled: true, content: defaultContent(type) }]);
    setOpen(key); setAdding(false);
  };
  const removeSection = (key: string) => { if (confirm("Remove this section from the page? It stays live until you publish, and you can restore it from Versions.")) setSections(sections.filter((s) => s.key !== key)); };

  const w = device === "desktop" ? "100%" : device === "tablet" ? "768px" : "390px";

  return (
    <>
      <PageHeader
        title={`Edit ${page.title}`}
        crumbs={[{ label: "Pages", href: "/admin/pages" }, { label: page.title }]}
        actions={
          <>
            <span className={cn("a-badge", status === "draft" ? "a-badge-gray" : hasUnpublished ? "a-badge-amber" : "a-badge-green")}>{status === "draft" ? "Unpublished page" : dirty ? "Unsaved changes" : hasUnpublished ? "Draft has unpublished changes" : "Published"}</span>
            <a href={page.path} target="_blank" className="a-btn a-btn-sm"><ExternalLink size={14} />Live page</a>
            <button type="button" className="a-btn a-btn-sm hidden xl:inline-flex" onClick={() => setPreviewOn(!previewOn)}>{previewOn ? <EyeOff size={14} /> : <Eye size={14} />}{previewOn ? "Hide preview" : "Show preview"}</button>
            <button type="button" className="a-btn" onClick={onSave} disabled={pending || !dirty}>{pending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}Save draft</button>
            {canPublish && <button type="button" className="a-btn a-btn-primary" onClick={onPublish} disabled={pending || !hasUnpublished}><UploadCloud size={16} />Publish</button>}
          </>
        }
      >
        <div role="tablist" aria-label="Editor sections" className="-mb-5 mt-4 flex gap-1">
          {(["content", "seo", "versions"] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("border-b-2 px-3 py-2 text-sm font-semibold capitalize", tab === t ? "border-brand-deep text-ink" : "border-transparent text-muted hover:text-ink")}>{t === "seo" ? "SEO" : t}</button>
          ))}
        </div>
      </PageHeader>

      {toast && <div role={toast.t === "err" ? "alert" : "status"} className={cn("fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-xl px-5 py-3 text-sm font-semibold shadow-lg lg:bottom-6", toast.t === "ok" ? "bg-green-700 text-white" : "bg-danger text-white")}>{toast.s}<button className="ml-3 underline" onClick={() => setToast(null)}>Dismiss</button></div>}

      <div className={cn("grid gap-6 px-4 py-6 sm:px-8", previewOn && "xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]")}>
        <div className="min-w-0">
          {tab === "content" && (
            <>
              <p className="mb-3 text-sm text-muted">Sections are listed in the order they appear on the page. Drag the handle to reorder, switch a section off to hide it, and open it to edit.</p>
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onEnd}>
                <SortableContext items={sections.map((s) => s.key)} strategy={verticalListSortingStrategy}>
                  <ul className="space-y-3">
                    {sections.map((s, i) => (
                      <SectionCard key={s.key} s={s} index={i} isOpen={open === s.key} errors={errors[i] ?? {}} onToggleOpen={() => setOpen(open === s.key ? null : s.key)} onPatch={(p) => patch(s.key, p)} onRemove={() => removeSection(s.key)} />
                    ))}
                  </ul>
                </SortableContext>
              </DndContext>
              <div className="mt-3">
                {adding ? (
                  <div className="a-card p-3"><div className="mb-2 flex items-center justify-between"><p className="font-bold text-ink">Add a section</p><button className="a-btn a-btn-sm !px-2" aria-label="Close" onClick={() => setAdding(false)}><X size={14} /></button></div>
                    <ul className="grid gap-2 sm:grid-cols-2">{SECTION_LIST.map((d) => <li key={d.type}><button className="a-btn h-full w-full flex-col !items-start !justify-start py-2 text-left" onClick={() => addSection(d.type)}><span>{d.label}</span><span className="text-xs font-normal text-muted">{d.description}</span></button></li>)}</ul></div>
                ) : <button className="a-btn w-full border-dashed" onClick={() => setAdding(true)}><Plus size={16} />Add section</button>}
              </div>
              {hasUnpublished && status === "published" && <button className="mt-4 text-sm font-semibold text-danger underline" onClick={onDiscard}>Discard unpublished changes</button>}
            </>
          )}
          {tab === "seo" && <SeoTab seo={seo} onChange={setSeo} pageTitle={page.title} path={page.path} />}
          {tab === "versions" && <Versions pageId={page.id} onRestored={() => { setToast({ t: "ok", s: "Version loaded into your draft. Review it, then publish." }); setTimeout(() => location.reload(), 600); }} disabled={dirty} />}
          {status === "published" && canPublish && tab === "content" && <button className="mt-2 block text-xs text-muted underline" onClick={() => confirm("Take this page offline? Visitors will see a 404 until you publish again.") && start(async () => { await setPageStatus(page.id, "draft"); setStatus("draft"); })}>Take this page offline</button>}
          {status === "draft" && canPublish && <button className="mt-2 block text-xs text-muted underline" onClick={() => start(async () => { await setPageStatus(page.id, "published"); setStatus("published"); })}>Put this page back online</button>}
        </div>

        {previewOn && (
          <aside className="hidden min-w-0 xl:block" aria-label="Preview">
            <div className="sticky top-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-bold text-ink">Draft preview <span className="font-normal text-muted">(updates when you save)</span></p>
                <div className="flex gap-1">
                  {([["desktop", Monitor], ["tablet", Tablet], ["mobile", Smartphone]] as const).map(([d, I]) => <button key={d} aria-label={`${d} preview`} aria-pressed={device === d} onClick={() => setDevice(d)} className={cn("a-btn a-btn-sm !px-2", device === d && "!bg-sunken")}><I size={16} /></button>)}
                  <Link href={`/preview/${page.id}`} target="_blank" className="a-btn a-btn-sm"><ExternalLink size={14} />Open</Link>
                </div>
              </div>
              <div className="a-card overflow-hidden bg-sunken p-2"><iframe key={nonce} title="Draft preview" src={`/preview/${page.id}?t=${nonce}`} style={{ width: w, maxWidth: "100%", height: "calc(100dvh - 9rem)" }} className="mx-auto block rounded-lg border-0 bg-white" /></div>
            </div>
          </aside>
        )}
      </div>
      {/* Mobile save bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-[var(--a-line)] bg-white p-2 xl:hidden">
        <button className="a-btn flex-1" onClick={onSave} disabled={pending || !dirty}>Save draft</button>
        {canPublish && <button className="a-btn a-btn-primary flex-1" onClick={onPublish} disabled={pending || !hasUnpublished}>Publish</button>}
        <Link href={`/preview/${page.id}`} target="_blank" className="a-btn"><Eye size={16} />Preview</Link>
      </div>
      <div className="h-16 xl:hidden" />
    </>
  );
}

function SectionCard({ s, index, isOpen, errors, onToggleOpen, onPatch, onRemove }: { s: EditorSection; index: number; isOpen: boolean; errors: Record<string, string>; onToggleOpen: () => void; onPatch: (p: Partial<EditorSection>) => void; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: s.key });
  const def = SECTIONS[s.type];
  const hasErr = Object.keys(errors).length > 0;
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={cn("a-card", hasErr && "!border-danger", isDragging && "z-10 shadow-xl", !s.enabled && "opacity-75")}>
      <div className="flex items-center gap-1 px-2 py-2">
        <button type="button" aria-label={`Drag to reorder ${s.label}`} className="grid size-9 cursor-grab touch-none place-items-center rounded-md text-muted hover:bg-surface" {...attributes} {...listeners}><GripVertical size={18} /></button>
        <button type="button" aria-expanded={isOpen} onClick={onToggleOpen} className="flex min-h-10 flex-1 items-center gap-2 text-left">
          <span className="text-base font-bold text-ink">{pad(index + 1)}. {s.label}</span>
          {s.changed && <span className="a-badge a-badge-amber">{s.id ? "Edited" : "New"}</span>}
          {!s.enabled && <span className="a-badge a-badge-gray">Hidden</span>}
          {hasErr && <span className="a-badge a-badge-red">Needs attention</span>}
          <ChevronDown size={18} className={cn("ml-auto shrink-0 text-muted transition-transform", isOpen && "rotate-180")} />
        </button>
        <label className="flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-2 text-xs font-semibold text-body hover:bg-surface"><input type="checkbox" className="size-4 accent-[#0369A1]" checked={s.enabled} onChange={(e) => onPatch({ enabled: e.target.checked })} />Show</label>
      </div>
      {isOpen && (
        <div className="border-t border-[var(--a-line)] p-4">
          <p className="mb-4 rounded-lg bg-brand-soft px-3 py-2 text-xs text-brand-ink"><b>{def.label}.</b> {def.description}</p>
          {hasErr && <ul className="mb-4 space-y-0.5 rounded-lg bg-red-50 p-3 text-xs font-semibold text-danger">{Object.entries(errors).slice(0, 5).map(([k, m]) => <li key={k}>{k.replace(/\./g, " › ")}: {m}</li>)}</ul>}
          <div className="mb-5"><label className="a-label" htmlFor={`lbl-${s.key}`}>Section name (only shown here in the admin)</label><input id={`lbl-${s.key}`} className="a-input" value={s.label} maxLength={60} onChange={(e) => onPatch({ label: e.target.value })} /></div>
          <FieldForm fields={def.fields} value={s.content} errors={errors} onChange={(content) => onPatch({ content })} />
          <div className="mt-6 flex justify-end border-t border-[var(--a-line)] pt-3"><button type="button" className="a-btn a-btn-sm a-btn-danger" onClick={onRemove}><Trash2 size={14} />Remove section</button></div>
        </div>
      )}
    </li>
  );
}

function SeoTab({ seo, onChange, pageTitle, path }: { seo: PageSeoForm; onChange: (s: PageSeoForm) => void; pageTitle: string; path: string }) {
  const set = <K extends keyof PageSeoForm>(k: K, v: PageSeoForm[K]) => onChange({ ...seo, [k]: v });
  const tl = seo.title.length, dl = seo.description.length;
  return (
    <div className="a-card space-y-5 p-5">
      <div className="rounded-xl border border-[var(--a-line)] bg-white p-4" aria-label="Search result preview">
        <p className="text-xs text-muted">Google preview</p>
        <p className="mt-1 truncate text-lg text-[#1a0dab]">{seo.title || pageTitle}</p>
        <p className="text-xs text-[#0b6b3a]">https://your-site.com{path}</p>
        <p className="mt-1 line-clamp-2 text-sm text-[#4d5156]">{seo.description || "Add a description so searchers know what this page offers."}</p>
      </div>
      <div><label className="a-label" htmlFor="seo-title">SEO title</label><input id="seo-title" className="a-input" value={seo.title} onChange={(e) => set("title", e.target.value)} /><p className={cn("a-help", (tl < 30 || tl > 60) && tl > 0 && "!text-amber-700")}>{tl} characters. Aim for 30–60.</p></div>
      <div><label className="a-label" htmlFor="seo-desc">Meta description</label><textarea id="seo-desc" rows={3} className="a-input" value={seo.description} onChange={(e) => set("description", e.target.value)} /><p className={cn("a-help", (dl < 70 || dl > 160) && dl > 0 && "!text-amber-700")}>{dl} characters. Aim for 70–160.</p></div>
      <div><label className="a-label" htmlFor="seo-can">Canonical URL (optional)</label><input id="seo-can" className="a-input" value={seo.canonical} onChange={(e) => set("canonical", e.target.value)} placeholder="Leave empty to use this page’s own address" /></div>
      <div><label className="a-label" htmlFor="og-t">Social share title</label><input id="og-t" className="a-input" value={seo.ogTitle} onChange={(e) => set("ogTitle", e.target.value)} placeholder="Defaults to the SEO title" /></div>
      <div><label className="a-label" htmlFor="og-d">Social share description</label><textarea id="og-d" rows={2} className="a-input" value={seo.ogDescription} onChange={(e) => set("ogDescription", e.target.value)} /></div>
      <div><label className="a-label" htmlFor="og-i">Social share image address</label><input id="og-i" className="a-input" value={seo.ogImage} onChange={(e) => set("ogImage", e.target.value)} placeholder="/media/… or https://…  (1200×630 works best)" /><p className="a-help">Copy a link from the Media Library.</p></div>
      <label className="flex cursor-pointer items-center gap-3"><input type="checkbox" className="size-5 accent-[#0369A1]" checked={seo.noindex} onChange={(e) => set("noindex", e.target.checked)} /><span className="text-sm font-semibold text-ink">Hide this page from search engines (noindex)</span></label>
      <p className="text-xs text-muted">Good SEO helps search engines understand the page. It does not guarantee a ranking.</p>
    </div>
  );
}

function Versions({ pageId, onRestored, disabled }: { pageId: string; onRestored: () => void; disabled: boolean }) {
  const [list, setList] = useState<{ id: string; created_at: string; by: string | null }[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  useEffect(() => { listVersions(pageId).then(setList); }, [pageId]);
  return (
    <div className="a-card p-5">
      <h2 className="flex items-center gap-2 font-bold text-ink"><History size={18} />Version history</h2>
      <p className="mt-1 text-sm text-muted">A snapshot is saved every time you publish. Restoring loads that version into your draft; nothing goes live until you publish.</p>
      {disabled && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Save or discard your current edits before restoring a version.</p>}
      {list === null ? <div className="skeleton mt-4 h-24" /> : list.length === 0 ? <p className="mt-4 text-sm text-muted">No versions yet. The first one is created when you publish.</p> : (
        <ul className="mt-4 divide-y divide-[var(--a-line)]">
          {list.map((v) => (
            <li key={v.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span><b className="text-ink">{new Date(v.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}</b><span className="ml-2 text-muted">{v.by ?? ""}</span></span>
              <button className="a-btn a-btn-sm" disabled={disabled || !!busy} onClick={async () => { if (!confirm("Load this version into your draft?")) return; setBusy(v.id); const r = await restoreVersion(pageId, v.id); setBusy(null); if (r.ok) onRestored(); }}>{busy === v.id ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />}Restore</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
