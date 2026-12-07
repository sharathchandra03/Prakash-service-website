"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, FileText, Loader2, Replace, Search, Trash2, UploadCloud, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MediaItem { id: string; filename: string; mime: string; size: number; width: number | null; height: number | null; title: string; alt: string; caption: string; folder: string; version: number }
const fmtSize = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const thumb = (m: MediaItem) => (m.mime.startsWith("image/") ? `/media/${m.id}?w=320&v=${m.version}` : null);

export function MediaLibrary({ picker, onPick, canDelete = true }: { picker?: boolean; onPick?: (m: MediaItem) => void; canDelete?: boolean }) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [q, setQ] = useState(""); const [type, setType] = useState(""); const [folder, setFolder] = useState("");
  const [folders, setFolders] = useState<string[]>([]);
  const [page, setPage] = useState(1); const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [sel, setSel] = useState<MediaItem | null>(null);
  const [msg, setMsg] = useState<{ t: "ok" | "err"; s: string } | null>(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const u = new URLSearchParams({ page: String(page) }); if (q) u.set("q", q); if (type) u.set("type", type); if (folder) u.set("folder", folder);
    const r = await fetch(`/api/admin/media?${u}`); const d = await r.json();
    setItems(d.items ?? []); setPages(d.pages ?? 1); setFolders(d.folders ?? []); setLoading(false);
  }, [page, q, type, folder]);
  useEffect(() => { const t = setTimeout(load, q ? 250 : 0); return () => clearTimeout(t); }, [load, q]);

  async function upload(files: FileList | File[]) {
    const list = Array.from(files); if (!list.length) return;
    setBusy(true); setMsg(null);
    const fd = new FormData(); list.forEach((f) => fd.append("files", f)); if (folder) fd.append("folder", folder);
    const r = await fetch("/api/admin/media", { method: "POST", body: fd }); const d = await r.json().catch(() => ({}));
    setBusy(false);
    const res: { ok: boolean; name: string; error?: string }[] = d.results ?? [];
    const bad = res.filter((x) => !x.ok);
    setMsg(bad.length ? { t: "err", s: bad.map((b) => `${b.name}: ${b.error}`).join(" · ") } : { t: "ok", s: `${res.length} file${res.length > 1 ? "s" : ""} uploaded.` });
    setPage(1); load();
  }
  async function save(m: MediaItem) {
    const r = await fetch(`/api/admin/media/${m.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ title: m.title, alt: m.alt, caption: m.caption, folder: m.folder }) });
    setMsg(r.ok ? { t: "ok", s: "Details saved." } : { t: "err", s: "Could not save." }); if (r.ok) load();
  }
  async function replace(m: MediaItem, f: File) {
    const fd = new FormData(); fd.append("file", f);
    const r = await fetch(`/api/admin/media/${m.id}`, { method: "PUT", body: fd }); const d = await r.json().catch(() => ({}));
    setMsg(r.ok ? { t: "ok", s: "File replaced. Every place using it now shows the new image." } : { t: "err", s: d.error ?? "Replace failed." }); load();
  }
  async function del(m: MediaItem) {
    if (!confirm(`Delete “${m.title || m.filename}”? This cannot be undone.`)) return;
    const r = await fetch(`/api/admin/media/${m.id}`, { method: "DELETE" }); const d = await r.json().catch(() => ({}));
    if (r.ok) { setSel(null); setMsg({ t: "ok", s: "File deleted." }); load(); }
    else setMsg({ t: "err", s: `${d.error ?? "Could not delete."}${d.usage ? " Used in: " + d.usage.map((u: { label: string }) => u.label).join(", ") : ""}` });
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_20rem]" onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}>
      <div>
        <div className="mb-3 flex flex-wrap gap-2">
          <div className="relative min-w-48 flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden /><input aria-label="Search media" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search by name or alt text" className="a-input !pl-9" /></div>
          <select aria-label="File type" value={type} onChange={(e) => { setType(e.target.value); setPage(1); }} className="a-input !w-auto"><option value="">All types</option><option value="image">Images</option><option value="document">Documents</option></select>
          <select aria-label="Folder" value={folder} onChange={(e) => { setFolder(e.target.value); setPage(1); }} className="a-input !w-auto"><option value="">All folders</option>{folders.map((f) => <option key={f}>{f}</option>)}</select>
          <button type="button" className="a-btn a-btn-primary" onClick={() => file.current?.click()} disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : <UploadCloud size={16} />}Upload</button>
          <input ref={file} type="file" multiple hidden accept="image/*,application/pdf" onChange={(e) => { if (e.target.files) upload(e.target.files); e.target.value = ""; }} />
        </div>
        {msg && <p role={msg.t === "err" ? "alert" : "status"} className={cn("mb-3 rounded-lg p-3 text-sm font-semibold", msg.t === "ok" ? "bg-green-50 text-green-800" : "bg-red-50 text-danger")}>{msg.s}</p>}
        <div className={cn("a-card min-h-64 p-3 transition-colors", drag && "border-brand bg-brand-soft")}>
          {loading ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton aspect-square" />)}</div>
            : items.length === 0 ? (
              <div className="grid min-h-60 place-items-center text-center text-muted"><div><UploadCloud className="mx-auto mb-2" /><p className="font-semibold text-ink">{q || type ? "No files match." : "No files yet"}</p><p className="text-sm">Drag files here or press Upload. JPG, PNG, WebP, AVIF, GIF, SVG and PDF up to 10 MB.</p></div></div>
            ) : (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {items.map((m) => (
                  <li key={m.id}>
                    <button type="button" onClick={() => (picker && !m.mime.startsWith("image/") ? null : setSel(m))} onDoubleClick={() => picker && onPick?.(m)}
                      className={cn("group block w-full overflow-hidden rounded-xl border bg-white text-left transition-shadow hover:shadow-soft", sel?.id === m.id ? "border-brand ring-2 ring-brand/40" : "border-[var(--a-line)]")}>
                      <span className="grid aspect-square place-items-center overflow-hidden bg-sunken">
                        {thumb(m) ?   <img src={thumb(m)!} alt={m.alt} loading="lazy" className="size-full object-cover" /> : <FileText className="text-muted" size={34} />}
                      </span>
                      <span className="block truncate px-2.5 py-2 text-xs font-semibold text-ink">{m.title || m.filename}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
        </div>
        {pages > 1 && <div className="mt-3 flex items-center justify-center gap-2 text-sm"><button className="a-btn a-btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {pages}</span><button className="a-btn a-btn-sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button></div>}
      </div>

      <aside className="a-card h-fit p-4 lg:sticky lg:top-4" aria-label="File details">
        {!sel ? <p className="text-sm text-muted">Select a file to see its details, edit the alt text, copy its link or replace it.</p> : (
          <Details key={sel.id + sel.version} m={sel} picker={picker} onPick={onPick} onSave={save} onReplace={replace} onDelete={del} canDelete={canDelete} />
        )}
      </aside>
    </div>
  );
}

function Details({ m, picker, onPick, onSave, onReplace, onDelete, canDelete }: { m: MediaItem; picker?: boolean; onPick?: (m: MediaItem) => void; onSave: (m: MediaItem) => void; onReplace: (m: MediaItem, f: File) => void; onDelete: (m: MediaItem) => void; canDelete: boolean }) {
  const [d, setD] = useState(m); const [copied, setCopied] = useState(false); const rep = useRef<HTMLInputElement>(null);
  const [usage, setUsage] = useState<{ label: string; href: string }[] | null>(null);
  useEffect(() => { fetch(`/api/admin/media/${m.id}`).then((r) => r.json()).then((j) => setUsage(j.usage ?? [])).catch(() => {}); }, [m.id]);
  const url = `/media/${m.id}`;
  const set = (k: keyof MediaItem, v: string) => setD({ ...d, [k]: v });
  return (
    <div className="space-y-3">
      {thumb(m) &&   <img src={`/media/${m.id}?w=640&v=${m.version}`} alt={d.alt} className="max-h-48 w-full rounded-lg bg-sunken object-contain" />}
      <p className="text-xs text-muted">{m.filename} · {fmtSize(m.size)}{m.width ? ` · ${m.width}×${m.height}` : ""}</p>
      <div><label className="a-label" htmlFor="m-title">Display title</label><input id="m-title" className="a-input" value={d.title} onChange={(e) => set("title", e.target.value)} /></div>
      {m.mime.startsWith("image/") && <div><label className="a-label" htmlFor="m-alt">Alternative text</label><input id="m-alt" className="a-input" value={d.alt} onChange={(e) => set("alt", e.target.value)} /><p className="a-help">Describe the image for screen readers and search engines.</p></div>}
      <div><label className="a-label" htmlFor="m-cap">Caption</label><input id="m-cap" className="a-input" value={d.caption} onChange={(e) => set("caption", e.target.value)} /></div>
      <div><label className="a-label" htmlFor="m-folder">Folder</label><input id="m-folder" className="a-input" value={d.folder} onChange={(e) => set("folder", e.target.value)} placeholder="e.g. blog" /></div>
      <div className="flex flex-wrap gap-2">
        <button className="a-btn a-btn-primary a-btn-sm" onClick={() => onSave(d)}>Save details</button>
        {picker && <button className="a-btn a-btn-sm" onClick={() => onPick?.(d)}>Use this file</button>}
        <button className="a-btn a-btn-sm" onClick={async () => { await navigator.clipboard.writeText(location.origin + url); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? <Check size={14} /> : <Copy size={14} />}Copy link</button>
        <button className="a-btn a-btn-sm" onClick={() => rep.current?.click()}><Replace size={14} />Replace</button>
        <input ref={rep} type="file" hidden accept="image/*,application/pdf" onChange={(e) => e.target.files?.[0] && onReplace(m, e.target.files[0])} />
        {canDelete && <button className="a-btn a-btn-sm a-btn-danger" onClick={() => onDelete(m)}><Trash2 size={14} />Delete</button>}
      </div>
      <div className="border-t border-[var(--a-line)] pt-3 text-xs"><p className="font-bold text-ink">Used in</p>{usage === null ? <p className="text-muted">Checking…</p> : usage.length === 0 ? <p className="text-muted">Not used anywhere. Safe to delete.</p> : <ul className="mt-1 space-y-1">{usage.map((u, i) => <li key={i}><a className="text-brand-deep underline" href={u.href}>{u.label}</a></li>)}</ul>}</div>
    </div>
  );
}
