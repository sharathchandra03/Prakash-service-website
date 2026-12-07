"use client";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import {
  AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, ClipboardPaste, Code, CodeSquare, Eraser, Expand, Highlighter, ImageIcon, Indent, Italic, Link2, List, ListChecks,
  ListOrdered, Minimize2, Minus, Outdent, Quote, Redo2, Strikethrough, Subscript, Superscript, Table as TableIcon, Underline, Undo2, Video, Info, X, Unlink,
} from "lucide-react";
import { buildExtensions } from "./extensions";
import { cleanPastedHtml } from "@/lib/paste-clean";
import { toEmbedUrl } from "@/lib/embed";
import { MediaPicker } from "../media-picker";
import { cn } from "@/lib/utils";

export interface Outline { text: string; level: number; pos: number }
export interface RichEditorApi { editor: Editor | null }

const FONTS = [["Default", ""], ["Plus Jakarta Sans", "var(--font-jakarta)"], ["Bricolage Grotesque", "var(--font-bricolage)"], ["Georgia", "Georgia, serif"], ["Arial", "Arial, sans-serif"], ["Courier New", "'Courier New', monospace"]] as const;
const SIZES = ["", "14px", "16px", "18px", "20px", "24px", "30px", "36px"];
const LINES = [["Default", ""], ["1.2", "1.2"], ["1.5", "1.5"], ["1.8", "1.8"], ["2", "2"], ["2.4", "2.4"]] as const;
const SPACING = [["Default", ""], ["Tight", "0.5rem"], ["Normal", "1rem"], ["Roomy", "1.75rem"], ["Wide", "2.5rem"]] as const;

function Btn({ label, active, onClick, disabled, children }: { label: string; active?: boolean; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={active} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={onClick}
      className={cn("grid size-8 shrink-0 place-items-center rounded-md text-body transition-colors hover:bg-sunken disabled:opacity-40", active && "bg-brand-tint text-brand-ink")}>
      {children}
    </button>
  );
}
const Sep = () => <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-[var(--a-line)]" />;
const sel = "a-input !min-h-8 !w-auto shrink-0 !py-0 !text-xs";

const showBubble = ({ editor: e, from, to }: { editor: Editor; from: number; to: number }) => from !== to && !e.isActive("image");

function readState(e: Editor) {
  return ({
      bold: e.isActive("bold"), italic: e.isActive("italic"), underline: e.isActive("underline"), strike: e.isActive("strike"), sub: e.isActive("subscript"), sup: e.isActive("superscript"), code: e.isActive("code"),
      ul: e.isActive("bulletList"), ol: e.isActive("orderedList"), task: e.isActive("taskList"), quote: e.isActive("blockquote"), codeBlock: e.isActive("codeBlock"), callout: e.isActive("callout"), link: e.isActive("link"),
      left: e.isActive({ textAlign: "left" }), center: e.isActive({ textAlign: "center" }), right: e.isActive({ textAlign: "right" }), justify: e.isActive({ textAlign: "justify" }),
      heading: [1, 2, 3, 4, 5, 6].find((l) => e.isActive("heading", { level: l })) ?? 0,
      font: (e.getAttributes("textStyle").fontFamily as string) ?? "", size: (e.getAttributes("textStyle").fontSize as string) ?? "", line: (e.getAttributes("textStyle").lineHeight as string) ?? "",
      color: (e.getAttributes("textStyle").color as string) ?? "#0b1b2b", highlight: (e.getAttributes("highlight").color as string) ?? "#fef08a",
      inTable: e.isActive("table"), image: e.isActive("image"), imgAttrs: e.getAttributes("image"), canUndo: e.can().undo(), canRedo: e.can().redo(),
    });
}

export function RichEditor({
  initialJson, initialHtml, onChange, onReady, internalLinks, onUploadError,
}: {
  initialJson: unknown; initialHtml: string; onChange: (d: { json: unknown; html: string; words: number; chars: number; outline: Outline[] }) => void;
  onReady: (e: Editor) => void; internalLinks: { label: string; href: string }[]; onUploadError: (m: string) => void;
}) {
  const [full, setFull] = useState(false);
  const [picker, setPicker] = useState<null | "image">(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [videoOpen, setVideoOpen] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoErr, setVideoErr] = useState("");
  const [tableMenu, setTableMenu] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<Editor | null>(null);

  const emit = useCallback((e: Editor) => {
    const outline: Outline[] = [];
    e.state.doc.descendants((n, pos) => { if (n.type.name === "heading") outline.push({ text: n.textContent, level: n.attrs.level, pos }); });
    onChange({ json: e.getJSON(), html: e.getHTML(), words: e.storage.characterCount.words(), chars: e.storage.characterCount.characters(), outline });
  }, [onChange]);

  const upload = useCallback(async (file: File): Promise<{ id: string } | null> => {
    const fd = new FormData(); fd.append("files", file); fd.append("folder", "blog");
    const r = await fetch("/api/admin/media", { method: "POST", body: fd });
    const d = await r.json().catch(() => ({}));
    const res = d.results?.[0];
    if (!res?.ok) { onUploadError(res?.error ?? "Upload failed"); return null; }
    return { id: res.item.id };
  }, [onUploadError]);

  const insertFiles = useCallback(async (files: File[], pos?: number) => {
    for (const f of files.filter((x) => x.type.startsWith("image/"))) {
      const up = await upload(f);
      if (up) editorRef.current?.chain().focus().insertContentAt(pos ?? editorRef.current.state.selection.to, { type: "image", attrs: { src: `/media/${up.id}`, alt: f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ") } }).run();
    }
  }, [upload]);

  const editor = useEditor({
    extensions: buildExtensions(),
    content: initialJson && typeof initialJson === "object" ? (initialJson as object) : initialHtml,
    immediatelyRender: false,
    editorProps: {
      attributes: { class: "prose-article min-h-[26rem] px-4 py-5 outline-none sm:px-8", "aria-label": "Article content", role: "textbox", "aria-multiline": "true" },
      transformPastedHTML: (html) => cleanPastedHtml(html),
      handlePaste: (_v, ev) => {
        const files = Array.from(ev.clipboardData?.files ?? []);
        if (files.some((f) => f.type.startsWith("image/")) && !ev.clipboardData?.getData("text/html")) { ev.preventDefault(); void insertFiles(files); return true; }
        return false;
      },
      handleDrop: (view, ev) => {
        const files = Array.from(ev.dataTransfer?.files ?? []);
        if (!files.some((f) => f.type.startsWith("image/"))) return false;
        ev.preventDefault();
        const pos = view.posAtCoords({ left: ev.clientX, top: ev.clientY })?.pos;
        void insertFiles(files, pos);
        return true;
      },
      handleKeyDown: (_v, ev) => {
        if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k") { ev.preventDefault(); setLinkUrl(editorRef.current?.getAttributes("link").href ?? ""); setLinkOpen(true); return true; }
        return false;
      },
    },
    onUpdate: ({ editor: e }) => emit(e),
    onCreate: ({ editor: e }) => { editorRef.current = e; emit(e); onReady(e); },
  });

  useEffect(() => { editorRef.current = editor; }, [editor]);
  useEffect(() => { document.body.style.overflow = full ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [full]);

  const [, bump] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    if (!editor) return;
    // Only re-render for transactions that can change toolbar state (ignores plugin bookkeeping transactions).
    const onTr = ({ transaction: t }: { transaction: { docChanged: boolean; selectionSet: boolean; storedMarksSet: boolean } }) => { if (t.docChanged || t.selectionSet || t.storedMarksSet) bump(); };
    editor.on("transaction", onTr);
    return () => { editor.off("transaction", onTr); };
  }, [editor]);
  const st = editor ? readState(editor) : null;
  if (!editor || !st) return <div className="skeleton h-96" aria-busy="true" />;
  const c = () => editor.chain().focus();
  // Commands from custom extensions are typed loosely.
  const x = c() as unknown as Record<string, (...a: unknown[]) => { run: () => boolean }>;

  const applyLink = () => {
    const url = linkUrl.trim();
    if (!url) c().unsetLink().run();
    else if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(url)) c().extendMarkRange("link").setLink({ href: url }).run();
    else c().extendMarkRange("link").setLink({ href: "https://" + url }).run();
    setLinkOpen(false);
  };
  const pastePlain = async () => {
    try { const t = await navigator.clipboard.readText(); if (t) editor.chain().focus().insertContent(t.split(/\n{2,}/).map((p) => ({ type: "paragraph", content: p ? [{ type: "text", text: p.replace(/\n/g, " ") }] : [] }))).run(); }
    catch { onUploadError("Your browser blocked clipboard access. Press Ctrl+Shift+V (Cmd+Shift+V on Mac) to paste as plain text."); }
  };
  const img = st.imgAttrs as { width?: string | null; align?: string; caption?: string; alt?: string };

  return (
    <div className={cn("a-card overflow-hidden", full && "fixed inset-0 z-[70] flex flex-col !rounded-none")}>
      <div className="sticky top-0 z-20 border-b border-[var(--a-line)] bg-white" role="toolbar" aria-label="Formatting">
        <div className="no-scrollbar flex flex-nowrap items-center gap-0.5 overflow-x-auto px-2 py-1.5 md:flex-wrap md:overflow-visible">
          <Btn label="Undo (Ctrl+Z)" onClick={() => c().undo().run()} disabled={!st.canUndo}><Undo2 size={16} /></Btn>
          <Btn label="Redo (Ctrl+Shift+Z)" onClick={() => c().redo().run()} disabled={!st.canRedo}><Redo2 size={16} /></Btn>
          <Sep />
          <select aria-label="Paragraph style" className={sel} value={st.heading} onChange={(e) => { const l = Number(e.target.value); if (l) c().setHeading({ level: l as 1 }).run(); else c().setParagraph().run(); }}>
            <option value={0}>Paragraph</option>{[1, 2, 3, 4, 5, 6].map((l) => <option key={l} value={l}>Heading {l}</option>)}
          </select>
          <select aria-label="Font" className={sel} value={st.font} onChange={(e) => (e.target.value ? c().setFontFamily(e.target.value).run() : c().unsetFontFamily().run())}>
            {FONTS.map(([n, v]) => <option key={n} value={v}>{n}</option>)}
          </select>
          <select aria-label="Font size" className={sel} value={st.size} onChange={(e) => (e.target.value ? c().setFontSize(e.target.value).run() : c().unsetFontSize().run())}>
            {SIZES.map((s) => <option key={s} value={s}>{s ? s.replace("px", "") : "Size"}</option>)}
          </select>
          <Sep />
          <Btn label="Bold (Ctrl+B)" active={st.bold} onClick={() => c().toggleBold().run()}><Bold size={16} /></Btn>
          <Btn label="Italic (Ctrl+I)" active={st.italic} onClick={() => c().toggleItalic().run()}><Italic size={16} /></Btn>
          <Btn label="Underline (Ctrl+U)" active={st.underline} onClick={() => c().toggleUnderline().run()}><Underline size={16} /></Btn>
          <Btn label="Strikethrough" active={st.strike} onClick={() => c().toggleStrike().run()}><Strikethrough size={16} /></Btn>
          <Btn label="Superscript" active={st.sup} onClick={() => c().toggleSuperscript().run()}><Superscript size={16} /></Btn>
          <Btn label="Subscript" active={st.sub} onClick={() => c().toggleSubscript().run()}><Subscript size={16} /></Btn>
          <Btn label="Inline code" active={st.code} onClick={() => c().toggleCode().run()}><Code size={16} /></Btn>
          <label className="relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-md hover:bg-sunken" title="Text colour"><span className="text-sm font-black" style={{ color: st.color }}>A</span><span className="absolute inset-x-1.5 bottom-1 h-0.5 rounded" style={{ background: st.color }} /><input type="color" aria-label="Text colour" value={/^#[0-9a-f]{6}$/i.test(st.color) ? st.color : "#0b1b2b"} onChange={(e) => c().setColor(e.target.value).run()} className="absolute inset-0 size-full cursor-pointer opacity-0" /></label>
          <label className="relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-md hover:bg-sunken" title="Highlight colour"><Highlighter size={16} /><span className="absolute inset-x-1.5 bottom-1 h-0.5 rounded" style={{ background: st.highlight }} /><input type="color" aria-label="Highlight colour" value={/^#[0-9a-f]{6}$/i.test(st.highlight) ? st.highlight : "#fef08a"} onChange={(e) => c().setHighlight({ color: e.target.value }).run()} className="absolute inset-0 size-full cursor-pointer opacity-0" /></label>
          <Sep />
          <Btn label="Align left" active={st.left} onClick={() => c().setTextAlign("left").run()}><AlignLeft size={16} /></Btn>
          <Btn label="Align centre" active={st.center} onClick={() => c().setTextAlign("center").run()}><AlignCenter size={16} /></Btn>
          <Btn label="Align right" active={st.right} onClick={() => c().setTextAlign("right").run()}><AlignRight size={16} /></Btn>
          <Btn label="Justify" active={st.justify} onClick={() => c().setTextAlign("justify").run()}><AlignJustify size={16} /></Btn>
          <select aria-label="Line spacing" className={sel} value={st.line} onChange={(e) => (e.target.value ? c().setLineHeight(e.target.value).run() : c().unsetLineHeight().run())}>
            {LINES.map(([n, v]) => <option key={n} value={v}>{v ? `Line ${n}` : "Line"}</option>)}
          </select>
          <select aria-label="Paragraph spacing" className={sel} defaultValue="" onChange={(e) => { x.setSpacing(e.target.value || null).run(); e.target.value = ""; }}>
            <option value="">Spacing</option>{SPACING.slice(1).map(([n, v]) => <option key={n} value={v}>{n}</option>)}<option value="">Reset</option>
          </select>
          <Sep />
          <Btn label="Bullet list" active={st.ul} onClick={() => c().toggleBulletList().run()}><List size={16} /></Btn>
          <Btn label="Numbered list" active={st.ol} onClick={() => c().toggleOrderedList().run()}><ListOrdered size={16} /></Btn>
          <Btn label="Task list" active={st.task} onClick={() => c().toggleTaskList().run()}><ListChecks size={16} /></Btn>
          <Btn label="Indent (nest list item)" onClick={() => { if (!c().sinkListItem("listItem").run()) c().sinkListItem("taskItem").run(); }}><Indent size={16} /></Btn>
          <Btn label="Outdent" onClick={() => { if (!c().liftListItem("listItem").run()) c().liftListItem("taskItem").run(); }}><Outdent size={16} /></Btn>
          <Sep />
          <Btn label="Quote" active={st.quote} onClick={() => c().toggleBlockquote().run()}><Quote size={16} /></Btn>
          <Btn label="Callout box" active={st.callout} onClick={() => x.toggleCallout().run()}><Info size={16} /></Btn>
          <Btn label="Code block" active={st.codeBlock} onClick={() => c().toggleCodeBlock().run()}><CodeSquare size={16} /></Btn>
          <Btn label="Divider" onClick={() => c().setHorizontalRule().run()}><Minus size={16} /></Btn>
          <Sep />
          <Btn label="Link (Ctrl+K)" active={st.link} onClick={() => { setLinkUrl(editor.getAttributes("link").href ?? ""); setLinkOpen(true); }}><Link2 size={16} /></Btn>
          <Btn label="Image" onClick={() => setPicker("image")}><ImageIcon size={16} /></Btn>
          <Btn label="Video embed" onClick={() => { setVideoOpen(true); setVideoErr(""); }}><Video size={16} /></Btn>
          <Btn label="Table" active={st.inTable} onClick={() => (st.inTable ? setTableMenu(!tableMenu) : c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run())}><TableIcon size={16} /></Btn>
          <Sep />
          <Btn label="Clear formatting" onClick={() => c().unsetAllMarks().clearNodes().run()}><Eraser size={16} /></Btn>
          <Btn label="Paste as plain text" onClick={pastePlain}><ClipboardPaste size={16} /></Btn>
          <Btn label={full ? "Exit full screen" : "Full screen writing"} onClick={() => setFull(!full)}>{full ? <Minimize2 size={16} /> : <Expand size={16} />}</Btn>
        </div>

        {linkOpen && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--a-line)] bg-surface px-3 py-2">
            <label className="sr-only" htmlFor="lnk">Link address</label>
            <input id="lnk" autoFocus className="a-input !w-64 flex-1" placeholder="https://… or /services" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyLink(); } if (e.key === "Escape") setLinkOpen(false); }} />
            <select aria-label="Internal page" className="a-input !w-auto" value="" onChange={(e) => e.target.value && setLinkUrl(e.target.value)}><option value="">Link to a page on this site…</option>{internalLinks.map((l) => <option key={l.href} value={l.href}>{l.label}</option>)}</select>
            <button className="a-btn a-btn-primary a-btn-sm" onClick={applyLink}>Apply</button>
            <button className="a-btn a-btn-sm" onClick={() => { c().unsetLink().run(); setLinkOpen(false); }}><Unlink size={14} />Remove</button>
            <button className="a-btn a-btn-sm !px-2" aria-label="Close" onClick={() => setLinkOpen(false)}><X size={14} /></button>
          </div>
        )}
        {videoOpen && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--a-line)] bg-surface px-3 py-2">
            <label className="sr-only" htmlFor="vid">Video address</label>
            <input id="vid" autoFocus className="a-input !w-72 flex-1" placeholder="Paste a YouTube or Vimeo link" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} />
            <button className="a-btn a-btn-primary a-btn-sm" onClick={() => { if (!toEmbedUrl(videoUrl)) return setVideoErr("Use a YouTube or Vimeo link that starts with https://"); x.setVideo(videoUrl).run(); setVideoOpen(false); setVideoUrl(""); }}>Embed</button>
            <button className="a-btn a-btn-sm !px-2" aria-label="Close" onClick={() => setVideoOpen(false)}><X size={14} /></button>
            {videoErr && <p role="alert" className="w-full text-xs font-semibold text-danger">{videoErr}</p>}
            <p className="w-full text-xs text-muted">Only YouTube and Vimeo are allowed, for visitor safety.</p>
          </div>
        )}
        {st.inTable && tableMenu && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--a-line)] bg-surface px-3 py-2 text-xs">
            {([["Row above", () => c().addRowBefore().run()], ["Row below", () => c().addRowAfter().run()], ["Delete row", () => c().deleteRow().run()], ["Column left", () => c().addColumnBefore().run()], ["Column right", () => c().addColumnAfter().run()], ["Delete column", () => c().deleteColumn().run()], ["Header row", () => c().toggleHeaderRow().run()], ["Header column", () => c().toggleHeaderColumn().run()], ["Merge cells", () => c().mergeCells().run()], ["Split cell", () => c().splitCell().run()]] as [string, () => void][]).map(([l, f]) => <button key={l} className="a-btn a-btn-sm" onClick={f}>{l}</button>)}
            <button className="a-btn a-btn-sm a-btn-danger" onClick={() => { c().deleteTable().run(); setTableMenu(false); }}>Delete table</button>
            <span className="text-muted">Use the alignment and colour buttons above to format the selected cell’s text.</span>
          </div>
        )}
        {st.image && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--a-line)] bg-surface px-3 py-2 text-xs" aria-label="Image settings">
            <b className="text-ink">Image</b>
            {([["25%", "Small"], ["50%", "Medium"], ["75%", "Large"], ["100%", "Full"]] as const).map(([w, l]) => <button key={w} className={cn("a-btn a-btn-sm", (img.width ?? "100%") === w && "!bg-brand-tint")} onClick={() => c().updateAttributes("image", { width: w === "100%" ? null : w }).run()}>{l}</button>)}
            {(["left", "center", "right"] as const).map((a) => <button key={a} className={cn("a-btn a-btn-sm capitalize", (img.align ?? "center") === a && "!bg-brand-tint")} onClick={() => c().updateAttributes("image", { align: a }).run()}>{a}</button>)}
            <input aria-label="Alternative text" className="a-input !min-h-8 !w-48 !text-xs" placeholder="Alternative text" value={img.alt ?? ""} onChange={(e) => c().updateAttributes("image", { alt: e.target.value }).run()} />
            <input aria-label="Caption" className="a-input !min-h-8 !w-48 !text-xs" placeholder="Caption (optional)" value={img.caption ?? ""} onChange={(e) => c().updateAttributes("image", { caption: e.target.value }).run()} />
            <button className="a-btn a-btn-sm" onClick={() => setPicker("image")}>Replace</button>
            <button className="a-btn a-btn-sm a-btn-danger" onClick={() => c().deleteSelection().run()}>Remove</button>
          </div>
        )}
      </div>

      <BubbleMenu editor={editor} shouldShow={showBubble} className="flex gap-0.5 rounded-lg border border-[var(--a-line)] bg-white p-1 shadow-lg">
        <Btn label="Bold" active={st.bold} onClick={() => c().toggleBold().run()}><Bold size={15} /></Btn>
        <Btn label="Italic" active={st.italic} onClick={() => c().toggleItalic().run()}><Italic size={15} /></Btn>
        <Btn label="Underline" active={st.underline} onClick={() => c().toggleUnderline().run()}><Underline size={15} /></Btn>
        <Btn label="Heading 2" active={st.heading === 2} onClick={() => c().toggleHeading({ level: 2 }).run()}><span className="text-xs font-black">H2</span></Btn>
        <Btn label="Link" active={st.link} onClick={() => { setLinkUrl(editor.getAttributes("link").href ?? ""); setLinkOpen(true); }}><Link2 size={15} /></Btn>
      </BubbleMenu>

      <div className={cn("relative", full && "min-h-0 flex-1 overflow-y-auto")} onDragOver={(e) => e.preventDefault()}>
        <div className={cn(full && "mx-auto max-w-3xl")}><EditorContent editor={editor} /></div>
      </div>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { if (e.target.files) void insertFiles(Array.from(e.target.files)); e.target.value = ""; }} />
      <div className="flex items-center justify-between border-t border-[var(--a-line)] bg-surface px-3 py-1.5 text-xs text-muted">
        <span>Tip: paste from Word or Google Docs, or drop images into the page. <button type="button" className="font-semibold text-brand-deep underline" onClick={() => fileRef.current?.click()}>Upload from computer</button></span>
      </div>
      <MediaPicker open={picker === "image"} onClose={() => setPicker(null)} onPick={(m) => {
        if (st.image) c().updateAttributes("image", { src: `/media/${m.id}` }).run();
        else c().setImage({ src: `/media/${m.id}`, alt: m.alt || m.title }).run();
      }} />
    </div>
  );
}
