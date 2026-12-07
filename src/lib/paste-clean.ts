/**
 * Normalises HTML pasted from Word, Google Docs, ChatGPT and web pages before the editor parses it.
 * Keeps meaning (headings, bold/italic/underline, links, lists, tables, images with http(s) sources)
 * and drops layout noise (mso-* styles, classes, fonts, colours, comments, empty spans, local file images).
 * The server sanitises again on save, so this is for quality, not security.
 */
export function cleanPastedHtml(html: string, doc: Document = document): string {
  const parser = new (doc.defaultView as unknown as { DOMParser: typeof DOMParser }).DOMParser();
  // Drop Word conditional comments and fragment markers before parsing.
  const src = html.replace(/<!--\[if[\s\S]*?<!\[endif\]-->/gi, "").replace(/<!--[\s\S]*?-->/g, "").replace(/<\/?o:p[^>]*>/gi, "");
  const d = parser.parseFromString(src, "text/html");
  const body = d.body;

  body.querySelectorAll("style,script,meta,link,title,xml,iframe,object,embed,form,input,button,select,textarea,svg,canvas").forEach((n) => n.remove());

  // Google Docs wraps everything in <b style="font-weight:normal" id="docs-internal-guid-...">
  body.querySelectorAll("b[id^='docs-internal-guid']").forEach((b) => b.replaceWith(...Array.from(b.childNodes)));

  // Convert styled spans to semantic tags before styles are stripped.
  body.querySelectorAll<HTMLElement>("span,font,p,td,th,li,div").forEach((el) => {
    const st = (el.getAttribute("style") ?? "").toLowerCase();
    if (!st || !["SPAN", "FONT"].includes(el.tagName)) return;
    const wrap = (tag: string) => {
      const w = d.createElement(tag);
      while (el.firstChild) w.appendChild(el.firstChild);
      el.appendChild(w);
    };
    if (/font-weight:\s*(bold|[6-9]00)/.test(st)) wrap("strong");
    if (/font-style:\s*italic/.test(st)) wrap("em");
    if (/text-decoration[^;]*underline/.test(st) && !el.closest("a")) wrap("u");
    if (/text-decoration[^;]*line-through/.test(st)) wrap("s");
    if (/vertical-align:\s*super/.test(st)) wrap("sup");
    if (/vertical-align:\s*sub/.test(st)) wrap("sub");
  });

  // Unwrap spans/fonts entirely (their meaning is already captured above).
  body.querySelectorAll("span,font").forEach((el) => el.replaceWith(...Array.from(el.childNodes)));
  // <b> and <i> become strong/em.
  body.querySelectorAll("b").forEach((el) => { const s = d.createElement("strong"); s.append(...Array.from(el.childNodes)); el.replaceWith(s); });
  body.querySelectorAll("i").forEach((el) => { const s = d.createElement("em"); s.append(...Array.from(el.childNodes)); el.replaceWith(s); });

  // Word "fake lists": <p class="MsoListParagraph"> with a bullet glyph or number prefix.
  body.querySelectorAll("p").forEach((p) => {
    const cls = p.getAttribute("class") ?? "";
    const txt = (p.textContent ?? "").replace(/\u00a0/g, " ").trimStart();
    if (/MsoListParagraph/i.test(cls) || /^[•·o§▪–-]\s{1,}\S/.test(txt) && /MsoList/i.test(cls)) {
      const ordered = /^\d+[.)]\s/.test(txt);
      const li = d.createElement("li");
      li.innerHTML = p.innerHTML.replace(/&nbsp;/g, "\u00a0").replace(/^[\s\u00a0]*(?:[•·o§▪–-]|\d+[.)])[\s\u00a0]+/, "");
      const prev = p.previousElementSibling as HTMLElement | null;
      const tag = ordered ? "OL" : "UL";
      if (prev && prev.tagName === tag && prev.dataset.fromWord) prev.appendChild(li);
      else { const list = d.createElement(tag.toLowerCase()); list.dataset.fromWord = "1"; list.appendChild(li); p.replaceWith(list); return; }
      p.remove();
    }
  });
  body.querySelectorAll<HTMLElement>("[data-from-word]").forEach((l) => l.removeAttribute("data-from-word"));

  // Remove all presentation attributes; keep only what carries meaning.
  const KEEP: Record<string, string[]> = { A: ["href", "title"], IMG: ["src", "alt", "title", "width", "height"], TD: ["colspan", "rowspan"], TH: ["colspan", "rowspan"], OL: ["start"] };
  body.querySelectorAll<HTMLElement>("*").forEach((el) => {
    const keep = KEEP[el.tagName] ?? [];
    Array.from(el.attributes).forEach((a) => { if (!keep.includes(a.name)) el.removeAttribute(a.name); });
  });

  // Images: keep only real web images (clipboard files are handled separately by the editor).
  body.querySelectorAll("img").forEach((img) => { if (!/^https?:\/\//i.test(img.getAttribute("src") ?? "")) img.remove(); });
  // Links: only safe schemes.
  body.querySelectorAll("a").forEach((a) => { const h = a.getAttribute("href") ?? ""; if (!/^(https?:|mailto:|tel:|\/|#)/i.test(h)) a.replaceWith(...Array.from(a.childNodes)); });
  // Headings: strip bold wrappers Word adds inside them.
  body.querySelectorAll("h1,h2,h3,h4,h5,h6").forEach((h) => h.querySelectorAll("strong,em").forEach((s) => s.replaceWith(...Array.from(s.childNodes))));
  // Tables: remove colgroup widths and wrapper paragraphs inside cells for cleaner structure.
  body.querySelectorAll("colgroup").forEach((c) => c.remove());
  body.querySelectorAll("td > p:only-child, th > p:only-child").forEach((p) => p.replaceWith(...Array.from(p.childNodes)));
  // Empty inline elements and runs of &nbsp;.
  for (let i = 0; i < 3; i++) body.querySelectorAll("strong,em,u,s,sub,sup,a:not([href])").forEach((el) => { if (!(el.textContent ?? "").trim() && !el.querySelector("img")) el.remove(); });
  body.querySelectorAll("p").forEach((p) => { if (!(p.textContent ?? "").replace(/\u00a0/g, "").trim() && !p.querySelector("img,br")) p.remove(); });

  return body.innerHTML.replace(/\u00a0/g, " ");
}
