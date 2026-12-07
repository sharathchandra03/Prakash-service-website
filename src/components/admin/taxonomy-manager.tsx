"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteAuthor, deleteCategory, deleteTag, renameTag, saveAuthor, saveCategory } from "@/cms/blog-actions";

type Cat = { id: string; name: string; description: string; n: number }; type Tag = { id: string; name: string; n: number }; type Au = { id: string; name: string; bio: string; n: number };
export function TaxonomyManager({ cats, tags, authors }: { cats: Cat[]; tags: Tag[]; authors: Au[] }) {
  const router = useRouter(); const [pending, start] = useTransition(); const [err, setErr] = useState("");
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) => start(async () => { const r = await fn(); setErr(r.ok ? "" : r.error ?? "Failed"); router.refresh(); });
  const [c, setC] = useState({ name: "", description: "" }); const [a, setA] = useState({ name: "", bio: "" });
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {err && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-danger lg:col-span-3">{err}</p>}
      <section className="a-card p-4"><h2 className="mb-3 font-bold text-ink">Categories</h2>
        <ul className="divide-y divide-[var(--a-line)]">{cats.map((x) => <li key={x.id} className="flex items-center justify-between gap-2 py-2 text-sm"><span><b className="text-ink">{x.name}</b> <span className="text-muted">({x.n})</span></span><span className="flex gap-1"><button className="a-btn a-btn-sm" onClick={() => { const n = prompt("Rename category", x.name); if (n) run(() => saveCategory(x.id, n, x.description)); }}>Rename</button><button className="a-btn a-btn-sm a-btn-danger !px-2" aria-label={`Delete ${x.name}`} onClick={() => confirm(`Delete “${x.name}”? Posts keep existing but lose this category.`) && run(() => deleteCategory(x.id))}><Trash2 size={14} /></button></span></li>)}</ul>
        <form className="mt-3 space-y-2" onSubmit={(e) => { e.preventDefault(); run(async () => { const r = await saveCategory(null, c.name, c.description); if (r.ok) setC({ name: "", description: "" }); return r; }); }}><label className="a-label" htmlFor="cn">New category</label><input id="cn" className="a-input" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} required /><input aria-label="Description" className="a-input" placeholder="Short description (optional)" value={c.description} onChange={(e) => setC({ ...c, description: e.target.value })} /><button className="a-btn a-btn-primary a-btn-sm" disabled={pending}>Add category</button></form></section>
      <section className="a-card p-4"><h2 className="mb-3 font-bold text-ink">Tags</h2>
        <ul className="divide-y divide-[var(--a-line)]">{tags.length === 0 && <li className="py-2 text-sm text-muted">Tags are created while writing a post.</li>}{tags.map((x) => <li key={x.id} className="flex items-center justify-between gap-2 py-2 text-sm"><span><b className="text-ink">{x.name}</b> <span className="text-muted">({x.n})</span></span><span className="flex gap-1"><button className="a-btn a-btn-sm" onClick={() => { const n = prompt("Rename tag", x.name); if (n) run(() => renameTag(x.id, n)); }}>Rename</button><button className="a-btn a-btn-sm a-btn-danger !px-2" aria-label={`Delete ${x.name}`} onClick={() => confirm(`Delete tag “${x.name}”?`) && run(() => deleteTag(x.id))}><Trash2 size={14} /></button></span></li>)}</ul></section>
      <section className="a-card p-4"><h2 className="mb-3 font-bold text-ink">Authors</h2>
        <ul className="divide-y divide-[var(--a-line)]">{authors.map((x) => <li key={x.id} className="flex items-center justify-between gap-2 py-2 text-sm"><span><b className="text-ink">{x.name}</b> <span className="text-muted">({x.n})</span></span><span className="flex gap-1"><button className="a-btn a-btn-sm" onClick={() => { const n = prompt("Author name", x.name); if (n) { const b = prompt("Short bio", x.bio) ?? x.bio; run(() => saveAuthor(x.id, n, b)); } }}>Edit</button><button className="a-btn a-btn-sm a-btn-danger !px-2" aria-label={`Delete ${x.name}`} onClick={() => confirm(`Delete author “${x.name}”?`) && run(() => deleteAuthor(x.id))}><Trash2 size={14} /></button></span></li>)}</ul>
        <form className="mt-3 space-y-2" onSubmit={(e) => { e.preventDefault(); run(async () => { const r = await saveAuthor(null, a.name, a.bio); if (r.ok) setA({ name: "", bio: "" }); return r; }); }}><label className="a-label" htmlFor="an">New author</label><input id="an" className="a-input" value={a.name} onChange={(e) => setA({ ...a, name: e.target.value })} required /><textarea aria-label="Bio" rows={2} className="a-input" placeholder="Short bio (shown under articles)" value={a.bio} onChange={(e) => setA({ ...a, bio: e.target.value })} /><button className="a-btn a-btn-primary a-btn-sm" disabled={pending}>Add author</button></form></section>
    </div>
  );
}
