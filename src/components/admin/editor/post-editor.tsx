"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Editor } from "@tiptap/react";
import { AlertTriangle, CheckCircle2, Clock, ExternalLink, History, Loader2, Monitor, RotateCcw, Save, Smartphone, X } from "lucide-react";
import { RichEditor, type Outline } from "./rich-editor";
import { PageHeader } from "../page-header";
import { MediaPicker } from "../media-picker";
import { autosavePost, getRevision, listRevisions, savePost, type Intent } from "@/cms/blog-actions";
import { seoChecks } from "@/lib/seo-checks";
import { readingMinutes } from "@/lib/html";
import { slugify, cn } from "@/lib/utils";

export interface PostSeo { title: string; description: string; focusKeyword: string; canonical: string; ogTitle: string; ogDescription: string; ogImage: string; noindex: boolean }
export interface PostData {
  id: string | null; title: string; slug: string; excerpt: string; contentJson: unknown; contentHtml: string; status: string; scheduledAt: string | null; publishedAt: string | null;
  categoryId: string | null; authorId: string | null; tags: string[]; featured: boolean; featuredMediaId: string | null; featuredAlt: string; seo: PostSeo;
}
interface Opts { categories: { id: string; name: string }[]; authors: { id: string; name: string }[]; tags: string[]; internalLinks: { label: string; href: string }[]; canPublish: boolean; siteUrl: string }
type Toast = { t: "ok" | "err"; s: string } | null;
const STATUS_BADGE: Record<string, string> = { draft: "a-badge-gray", scheduled: "a-badge-blue", published: "a-badge-green", archived: "a-badge-amber" };
const toLocalInput = (iso: string | null) => { if (!iso) return ""; const d = new Date(iso); const p = (n: number) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };

const snapOf = (d: PostData, html: string) => JSON.stringify([d.title, d.slug, d.excerpt, html, d.categoryId, d.authorId, d.tags, d.featured, d.featuredMediaId, d.featuredAlt, d.seo]);

export function PostEditor({ initial, opts, recovered, flash }: { initial: PostData; opts: Opts; recovered: { at: string; title: string; excerpt: string; json: unknown; html: string } | null; flash?: string }) {
  const router = useRouter();
  const [postId, setPostId] = useState(initial.id);
  const [d, setD] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const [body, setBody] = useState({ json: initial.contentJson, html: initial.contentHtml, words: 0, chars: 0, outline: [] as Outline[] });
  const [saved, setSaved] = useState(() => snapOf(initial, initial.contentHtml));
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [autoAt, setAutoAt] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast>(flash ? { t: "ok", s: flash } : null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<"post" | "seo" | "outline" | "history">("post");
  const [preview, setPreview] = useState<null | "desktop" | "mobile">(null);
  const [pending, setPending] = useState(false);
  const start = useCallback((fn: () => Promise<void>) => { setPending(true); fn().catch(() => setToast({ t: "err", s: "Something went wrong. Your text is still here; try saving again." })).finally(() => setPending(false)); }, []);
  const [pickFeatured, setPickFeatured] = useState(false);
  const [pickOg, setPickOg] = useState(false);
  const [tagDraft, setTagDraft] = useState("");
  const [schedule, setSchedule] = useState(toLocalInput(initial.scheduledAt));
  const [banner, setBanner] = useState(recovered);
  const editorRef = useRef<Editor | null>(null);
  const readyRef = useRef(false);

  const snapshot = useMemo(() => snapOf(d, body.html), [d, body.html]);
  const dirty = readyRef.current && snapshot !== saved;
  const set = <K extends keyof PostData>(k: K, v: PostData[K]) => setD((p) => ({ ...p, [k]: v }));
  const setSeo = <K extends keyof PostSeo>(k: K, v: PostSeo[K]) => setD((p) => ({ ...p, seo: { ...p.seo, [k]: v } }));

  useEffect(() => { const h = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } }; window.addEventListener("beforeunload", h); return () => window.removeEventListener("beforeunload", h); }, [dirty]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 7000); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { if (!slugTouched) setD((p) => ({ ...p, slug: slugify(p.title) })); }, [d.title, slugTouched]);

  const payload = useCallback((intent: Intent) => ({
    id: postId, title: d.title, slug: d.slug, excerpt: d.excerpt, contentJson: body.json, contentHtml: body.html, categoryId: d.categoryId, tags: d.tags, authorId: d.authorId,
    featuredMediaId: d.featuredMediaId, featuredAlt: d.featuredAlt, featured: d.featured, seo: d.seo, intent, scheduledAt: schedule ? new Date(schedule).toISOString() : null,
  }), [postId, d, body, schedule]);

  const run = useCallback((intent: Intent, okMsg: string) => start(async () => {
    const r = await savePost(payload(intent));
    if (!r.ok) { setErrors(r.errors ?? {}); setToast({ t: "err", s: r.error }); return; }
    setErrors({}); setPostId(r.id); setD((p) => ({ ...p, slug: r.slug, status: r.status, scheduledAt: intent === "schedule" ? new Date(schedule).toISOString() : p.scheduledAt }));
    setSlugTouched(true); setSaved(snapOf({ ...d, slug: r.slug }, body.html)); setSavedAt(r.savedAt); setToast({ t: "ok", s: okMsg });
    // A brand-new post now has an id: move to its permanent address (the page reloads with the saved data and shows the message).
    if (!postId) router.replace(`/admin/blog/${r.id}?msg=${encodeURIComponent(okMsg)}`);
  }), [payload, d, body.html, postId, schedule, router]);

  // Keyboard: Ctrl/Cmd+S saves.
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") { e.preventDefault(); run("draft", d.status === "published" ? "Updated. Changes are live." : "Draft saved."); } };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [run, d.status]);

  // Autosave every 25s while there are unsaved changes. It stores a recoverable copy; it never changes a live article.
  useEffect(() => {
    const t = setInterval(async () => {
      if (!readyRef.current || snapshot === saved || (!d.title.trim() && body.words === 0)) return;
      if (postId) { const r = await autosavePost(postId, { title: d.title, excerpt: d.excerpt, contentJson: body.json, contentHtml: body.html }); if (r.ok) setAutoAt(r.savedAt); }
      else if (d.title.trim()) { const r = await savePost(payload("draft")); if (r.ok) { setPostId(r.id); setSlugTouched(true); setSaved(snapOf({ ...d, slug: r.slug }, body.html)); setSavedAt(r.savedAt); setD((p) => ({ ...p, slug: r.slug })); router.replace(`/admin/blog/${r.id}`); } }
    }, 25000);
    return () => clearInterval(t);
  }, [snapshot, saved, postId, d, body, payload, router]);

  const onEditor = useCallback((x: { json: unknown; html: string; words: number; chars: number; outline: Outline[] }) => setBody(x), []);
  // The editor normalises HTML on load; treat that normalised form as "saved" so opening a post is not an edit.
  const onReady = useCallback((e: Editor) => { editorRef.current = e; setSaved(snapOf(initial, e.getHTML())); readyRef.current = true; }, [initial]);

  const checks = useMemo(() => seoChecks({ title: d.title, seoTitle: d.seo.title, description: d.seo.description || d.excerpt, slug: d.slug, keyword: d.seo.focusKeyword, html: body.html, hasFeaturedImage: !!d.featuredMediaId, featuredAlt: d.featuredAlt }), [d, body.html]);
  const bad = checks.filter((c) => c.level === "bad").length, warn = checks.filter((c) => c.level === "warn").length;
  const minutes = readingMinutes(body.html);
  const url = `${opts.siteUrl}/blog/${d.slug || "your-post"}`;
  const effective = d.status === "scheduled" && d.scheduledAt && new Date(d.scheduledAt) <= new Date() ? "published" : d.status;
  const tagAdd = () => { const t = tagDraft.trim(); if (t && !d.tags.some((x) => x.toLowerCase() === t.toLowerCase())) set("tags", [...d.tags, t]); setTagDraft(""); };

  const restore = async (revId: string) => {
    if (!postId || !confirm("Replace the editor content with this version? Your current text stays in history after you save.")) return;
    const r = await getRevision(postId, revId);
    if (!r) return;
    editorRef.current?.commands.setContent((r.content_json as object) ?? r.content_html);
    setD((p) => ({ ...p, title: r.title, excerpt: r.excerpt }));
    setToast({ t: "ok", s: "Version loaded into the editor. Save to keep it." });
  };

  return (
    <>
      <PageHeader
        title={postId ? "Edit post" : "New post"}
        crumbs={[{ label: "Blog Posts", href: "/admin/blog" }, { label: d.title || "Untitled" }]}
        actions={
          <>
            <span className={cn("a-badge", STATUS_BADGE[effective] ?? "a-badge-gray")}>{effective}</span>
            <span className="hidden text-xs text-muted sm:inline" aria-live="polite">
              {pending ? "Saving…" : dirty ? "Unsaved changes" : savedAt ? `Saved ${new Date(savedAt).toLocaleTimeString("en-IN", { timeStyle: "short" })}` : autoAt ? `Recovery copy ${new Date(autoAt).toLocaleTimeString("en-IN", { timeStyle: "short" })}` : "No changes"}
            </span>
            <button className="a-btn a-btn-sm" onClick={() => setPreview(preview ? null : "desktop")}>{preview ? "Back to editing" : "Preview"}</button>
            {effective === "published" && d.slug && <a className="a-btn a-btn-sm" target="_blank" href={`/blog/${d.slug}`}><ExternalLink size={14} />View live</a>}
            <button className="a-btn" onClick={() => run("draft", effective === "published" ? "Updated. Changes are live." : "Draft saved.")} disabled={pending}>{pending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}{effective === "published" ? "Update" : "Save draft"}</button>
            {opts.canPublish && effective !== "published" && <button className="a-btn a-btn-primary" onClick={() => run("publish", "Published. The article is live.")} disabled={pending || !d.title.trim()}>Publish</button>}
          </>
        }
      />
      {toast && <div role={toast.t === "err" ? "alert" : "status"} className={cn("fixed bottom-6 left-1/2 z-[80] max-w-[92vw] -translate-x-1/2 rounded-xl px-5 py-3 text-sm font-semibold shadow-lg", toast.t === "ok" ? "bg-green-700 text-white" : "bg-danger text-white")}>{toast.s}<button className="ml-3 underline" onClick={() => setToast(null)}>Dismiss</button></div>}

      {banner && (
        <div className="mx-4 mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 sm:mx-8" role="status">
          <AlertTriangle size={18} /> Unsaved work from {new Date(banner.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} was recovered.
          <button className="a-btn a-btn-sm" onClick={() => { editorRef.current?.commands.setContent((banner.json as object) ?? banner.html); setD((p) => ({ ...p, title: banner.title, excerpt: banner.excerpt })); setBanner(null); }}>Restore it</button>
          <button className="a-btn a-btn-sm" onClick={() => setBanner(null)}>Ignore</button>
        </div>
      )}

      <div className="grid gap-6 px-4 py-6 sm:px-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-4">
          <div>
            <label className="sr-only" htmlFor="p-title">Title</label>
            <input id="p-title" className="w-full border-0 bg-transparent font-display text-3xl font-extrabold tracking-tight text-ink outline-none placeholder:text-[#9aa9b9] sm:text-4xl" placeholder="Article title" value={d.title} onChange={(e) => set("title", e.target.value)} maxLength={200} aria-invalid={!!errors.title} />
            <p className="mt-1 text-xs text-muted">Permalink: <span className="font-mono">{url}</span> <button className="underline" onClick={() => setTab("post")}>Edit</button></p>
          </div>
          <div className={preview ? "hidden" : ""}>
            <RichEditor initialJson={initial.contentJson} initialHtml={initial.contentHtml} onChange={onEditor} onReady={onReady} internalLinks={opts.internalLinks} onUploadError={(s) => setToast({ t: "err", s })} />
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted" aria-label="Document statistics">
              <span><b className="text-ink">{body.words}</b> words</span><span><b className="text-ink">{body.chars}</b> characters</span><span className="inline-flex items-center gap-1"><Clock size={12} />~{minutes} min read</span>
              <span className="ml-auto hidden sm:inline">Shortcuts: Ctrl/⌘ + B bold · I italic · U underline · K link · S save · Z undo</span>
            </div>
          </div>
          {preview && (
            <div className="a-card p-3">
              <div className="mb-3 flex items-center gap-2"><button className={cn("a-btn a-btn-sm", preview === "desktop" && "!bg-sunken")} onClick={() => setPreview("desktop")}><Monitor size={14} />Desktop</button><button className={cn("a-btn a-btn-sm", preview === "mobile" && "!bg-sunken")} onClick={() => setPreview("mobile")}><Smartphone size={14} />Mobile</button><span className="text-xs text-muted">Shows how the article will look on the website.</span></div>
              <div className="overflow-x-auto bg-sunken p-3"><article className="mx-auto bg-white p-5 sm:p-8" style={{ maxWidth: preview === "mobile" ? 390 : 760 }}>
                <h1 className="h2 mb-3">{d.title || "Untitled"}</h1><p className="mb-6 text-muted">{d.excerpt}</p>
                <div className="prose-article" dangerouslySetInnerHTML={{ __html: body.html }} /></article></div>
            </div>
          )}
        </div>

        <aside className="min-w-0 xl:sticky xl:top-4 xl:self-start" aria-label="Post settings">
          <div role="tablist" className="mb-3 flex gap-1 overflow-x-auto">
            {(["post", "seo", "outline", "history"] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold capitalize", tab === t ? "bg-white shadow-soft" : "text-body hover:bg-white/70")}>{t === "seo" ? <>SEO {(bad || warn) ? <span className={cn("ml-1 rounded-full px-1.5 text-[0.65rem] text-white", bad ? "bg-danger" : "bg-amber-500")}>{bad + warn}</span> : null}</> : t}</button>)}
          </div>

          {tab === "post" && (
            <div className="a-card space-y-4 p-4">
              <div><label className="a-label" htmlFor="slug">URL slug</label><input id="slug" className="a-input font-mono" value={d.slug} onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)); }} /></div>
              <div><label className="a-label" htmlFor="exc">Excerpt</label><textarea id="exc" rows={3} className="a-input" maxLength={400} value={d.excerpt} onChange={(e) => set("excerpt", e.target.value)} /><p className="a-help">Shown on blog cards and as the default search description. {d.excerpt.length}/400</p></div>
              <div><label className="a-label" htmlFor="cat">Category</label><select id="cat" className="a-input" value={d.categoryId ?? ""} onChange={(e) => set("categoryId", e.target.value || null)}><option value="">None</option>{opts.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              <div><label className="a-label" htmlFor="tg">Tags</label>
                <div className="mb-2 flex flex-wrap gap-1.5">{d.tags.map((t) => <span key={t} className="a-badge a-badge-blue">{t}<button aria-label={`Remove tag ${t}`} onClick={() => set("tags", d.tags.filter((x) => x !== t))}><X size={12} /></button></span>)}</div>
                <input id="tg" list="tag-list" className="a-input" placeholder="Type a tag and press Enter" value={tagDraft} onChange={(e) => setTagDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); tagAdd(); } }} /><datalist id="tag-list">{opts.tags.map((t) => <option key={t} value={t} />)}</datalist></div>
              <div><label className="a-label" htmlFor="au">Author</label><select id="au" className="a-input" value={d.authorId ?? ""} onChange={(e) => set("authorId", e.target.value || null)}><option value="">None</option>{opts.authors.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
              <div>
                <p className="a-label">Featured image</p>
                {d.featuredMediaId ?   <img src={`/media/${d.featuredMediaId}?w=480`} alt={d.featuredAlt} className="mb-2 aspect-video w-full rounded-lg object-cover" /> : <div className="mb-2 grid aspect-video place-items-center rounded-lg bg-sunken text-xs text-muted">No image</div>}
                <div className="flex gap-2"><button className="a-btn a-btn-sm" onClick={() => setPickFeatured(true)}>{d.featuredMediaId ? "Replace" : "Choose image"}</button>{d.featuredMediaId && <button className="a-btn a-btn-sm" onClick={() => { set("featuredMediaId", null); set("featuredAlt", ""); }}>Remove</button>}</div>
                {d.featuredMediaId && <><input aria-label="Featured image alternative text" className="a-input mt-2" placeholder="Alternative text" value={d.featuredAlt} onChange={(e) => set("featuredAlt", e.target.value)} /><p className="a-help">Describe the image for screen readers and search engines.</p></>}
              </div>
              {opts.canPublish && (
                <>
                  <label className="flex cursor-pointer items-center gap-3"><input type="checkbox" className="size-5 accent-[#0369A1]" checked={d.featured} onChange={(e) => set("featured", e.target.checked)} /><span className="text-sm font-semibold text-ink">Feature this post (shown large at the top)</span></label>
                  <div className="space-y-2 rounded-xl bg-surface p-3">
                    <p className="text-sm font-bold text-ink">Publishing</p>
                    <label className="a-label" htmlFor="sch">Schedule for</label><input id="sch" type="datetime-local" className="a-input" value={schedule} onChange={(e) => setSchedule(e.target.value)} />
                    {errors.scheduledAt && <p role="alert" className="text-xs font-semibold text-danger">{errors.scheduledAt}</p>}
                    <p className="a-help">Uses this device’s time zone. The article goes live automatically at that time.</p>
                    <div className="flex flex-wrap gap-2">
                      <button className="a-btn a-btn-sm" disabled={pending || !schedule || !d.title.trim()} onClick={() => run("schedule", "Scheduled. It will publish automatically.")}>Schedule</button>
                      {effective === "published" && <button className="a-btn a-btn-sm" disabled={pending} onClick={() => confirm("Take this article offline and move it back to drafts?") && run("unpublish", "Unpublished. The article is now a draft.")}>Unpublish</button>}
                      {effective !== "archived" && postId && <button className="a-btn a-btn-sm" disabled={pending} onClick={() => confirm("Archive this article? It will no longer appear on the website.") && run("archive", "Archived.")}>Archive</button>}
                    </div>
                    {d.status === "scheduled" && d.scheduledAt && <p className="text-xs font-semibold text-blue-800">Scheduled for {new Date(d.scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>}
                  </div>
                </>
              )}
              {!opts.canPublish && <p className="rounded-lg bg-brand-soft p-3 text-xs text-brand-ink">You can write and save drafts. An editor will review and publish your post.</p>}
            </div>
          )}

          {tab === "seo" && (
            <div className="a-card space-y-4 p-4">
              <div className="rounded-lg border border-[var(--a-line)] p-3" aria-label="Search result preview"><p className="text-xs text-muted">Google preview</p><p className="mt-1 truncate text-base text-[#1a0dab]">{d.seo.title || d.title || "Article title"}</p><p className="truncate text-xs text-[#0b6b3a]">{url}</p><p className="mt-0.5 line-clamp-2 text-xs text-[#4d5156]">{d.seo.description || d.excerpt || "Add a meta description."}</p></div>
              <div className="overflow-hidden rounded-lg border border-[var(--a-line)]" aria-label="Social share preview"><div className="grid aspect-[1.91/1] place-items-center bg-sunken text-xs text-muted">{(d.seo.ogImage || d.featuredMediaId) ?   <img alt="" className="size-full object-cover" src={d.seo.ogImage || `/media/${d.featuredMediaId}?w=640`} /> : "Share image"}</div><div className="bg-surface p-2.5"><p className="text-[0.65rem] uppercase text-muted">{new URL(opts.siteUrl).hostname}</p><p className="truncate text-sm font-bold text-ink">{d.seo.ogTitle || d.seo.title || d.title}</p><p className="line-clamp-1 text-xs text-muted">{d.seo.ogDescription || d.seo.description || d.excerpt}</p></div></div>
              <div><label className="a-label" htmlFor="kw">Focus keyword</label><input id="kw" className="a-input" value={d.seo.focusKeyword} onChange={(e) => setSeo("focusKeyword", e.target.value)} placeholder="e.g. iphone battery replacement" /></div>
              <div><label className="a-label" htmlFor="st">SEO title <span className="font-normal text-muted">({(d.seo.title || d.title).length}/60)</span></label><input id="st" className="a-input" value={d.seo.title} onChange={(e) => setSeo("title", e.target.value)} placeholder={d.title} /></div>
              <div><label className="a-label" htmlFor="sd">Meta description <span className="font-normal text-muted">({(d.seo.description || d.excerpt).length}/160)</span></label><textarea id="sd" rows={3} className="a-input" value={d.seo.description} onChange={(e) => setSeo("description", e.target.value)} placeholder={d.excerpt} /></div>
              <div><label className="a-label" htmlFor="cn">Canonical URL (optional)</label><input id="cn" className="a-input" value={d.seo.canonical} onChange={(e) => setSeo("canonical", e.target.value)} placeholder="Leave empty unless this is a copy of another page" />{errors["seo.canonical"] && <p role="alert" className="text-xs text-danger">{errors["seo.canonical"]}</p>}</div>
              <div><label className="a-label" htmlFor="ot">Social title</label><input id="ot" className="a-input" value={d.seo.ogTitle} onChange={(e) => setSeo("ogTitle", e.target.value)} /></div>
              <div><label className="a-label" htmlFor="od">Social description</label><textarea id="od" rows={2} className="a-input" value={d.seo.ogDescription} onChange={(e) => setSeo("ogDescription", e.target.value)} /></div>
              <div><p className="a-label">Social image</p><button className="a-btn a-btn-sm" onClick={() => setPickOg(true)}>{d.seo.ogImage ? "Replace" : "Choose image"}</button>{d.seo.ogImage && <button className="a-btn a-btn-sm ml-2" onClick={() => setSeo("ogImage", "")}>Remove</button>}<p className="a-help">Defaults to the featured image.</p></div>
              <label className="flex cursor-pointer items-center gap-3"><input type="checkbox" className="size-5 accent-[#0369A1]" checked={d.seo.noindex} onChange={(e) => setSeo("noindex", e.target.checked)} /><span className="text-sm font-semibold text-ink">Hide from search engines (noindex)</span></label>
              <div>
                <p className="mb-2 font-bold text-ink">SEO checks</p>
                <ul className="space-y-1.5 text-sm">{checks.map((c) => <li key={c.id} className="flex gap-2"><span className={cn("mt-1 size-2.5 shrink-0 rounded-full", c.level === "good" ? "bg-green-600" : c.level === "warn" ? "bg-amber-500" : "bg-danger")} aria-label={c.level} /><span><span className="font-semibold text-ink">{c.title}</span>{c.detail && <span className="block text-xs text-muted">{c.detail}</span>}</span></li>)}</ul>
                <p className="mt-3 text-xs text-muted">These are guidelines to improve quality. They cannot guarantee any search ranking.</p>
              </div>
            </div>
          )}

          {tab === "outline" && (
            <div className="a-card p-4"><p className="mb-2 font-bold text-ink">Content outline</p>{body.outline.length === 0 ? <p className="text-sm text-muted">Add headings (H2, H3…) and they appear here. Click one to jump to it.</p> : (
              <ol className="space-y-1">{body.outline.map((o, i) => <li key={i} style={{ paddingLeft: `${(o.level - 1) * 0.75}rem` }}><button className="w-full truncate rounded px-2 py-1 text-left text-sm hover:bg-sunken" onClick={() => { editorRef.current?.chain().focus().setTextSelection(o.pos + 1).scrollIntoView().run(); }}><span className="mr-1 text-xs font-bold text-muted">H{o.level}</span>{o.text || "(empty heading)"}</button></li>)}</ol>)}</div>
          )}
          {tab === "history" && <History2 postId={postId} onRestore={restore} />}
        </aside>
      </div>
      <MediaPicker open={pickFeatured} onClose={() => setPickFeatured(false)} onPick={(m) => { set("featuredMediaId", m.id); if (!d.featuredAlt) set("featuredAlt", m.alt); }} />
      <MediaPicker open={pickOg} onClose={() => setPickOg(false)} onPick={(m) => setSeo("ogImage", `/media/${m.id}`)} />
      <p className="px-4 pb-8 text-xs text-muted sm:px-8"><CheckCircle2 className="mr-1 inline" size={12} />Autosave keeps a recovery copy every 25 seconds. It never changes a published article. <Link href="/admin/blog" className="underline">Back to all posts</Link></p>
    </>
  );
}

function History2({ postId, onRestore }: { postId: string | null; onRestore: (id: string) => void }) {
  const [rows, setRows] = useState<{ id: string; reason: string; title: string; created_at: string; by: string | null }[] | null>(null);
  useEffect(() => { if (postId) listRevisions(postId).then(setRows); else setRows([]); }, [postId]);
  return (
    <div className="a-card p-4"><p className="mb-2 flex items-center gap-2 font-bold text-ink"><History size={16} />Revision history</p>
      {rows === null ? <div className="skeleton h-20" /> : rows.length === 0 ? <p className="text-sm text-muted">Revisions appear after your first save.</p> : (
        <ul className="divide-y divide-[var(--a-line)]">{rows.map((r) => <li key={r.id} className="flex items-center justify-between gap-2 py-2 text-sm"><span><b className="capitalize text-ink">{r.reason === "autosave" ? "Recovery copy" : r.reason}</b><span className="block text-xs text-muted">{new Date(r.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} · {r.by ?? ""}</span></span><button className="a-btn a-btn-sm" onClick={() => onRestore(r.id)}><RotateCcw size={13} />Restore</button></li>)}</ul>)}
    </div>
  );
}
