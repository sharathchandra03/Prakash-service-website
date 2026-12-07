import sanitizeHtml from "sanitize-html";
import { slugify } from "./utils";

const COLOR = [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i, /^hsla?\([\d\s.,%deg]+\)$/i, /^[a-z]{3,20}$/i];
const LEN = [/^-?\d+(\.\d+)?(px|em|rem|%)$/i, /^(normal|inherit)$/i, /^\d+(\.\d+)?$/];
const ALIGN = [/^(left|right|center|justify)$/i];
const FONT = [/^[\w\s,'"-]{1,80}$/];

const ALLOWED_STYLES = {
  "*": {
    color: COLOR, "background-color": COLOR, "text-align": ALIGN, "font-size": LEN, "line-height": LEN,
    "font-family": FONT, "margin-top": LEN, "margin-bottom": LEN, width: LEN, "max-width": LEN, float: [/^(left|right|none)$/], "min-width": LEN,
  },
};

const YT = ["www.youtube-nocookie.com", "www.youtube.com", "player.vimeo.com"];

/** Everything an article may contain. Anything else (scripts, handlers, javascript: URLs, unknown embeds) is stripped. */
export function sanitizeArticleHtml(dirty: string): string {
  const clean = sanitizeHtml(dirty, {
    allowedTags: [
      "p", "br", "h1", "h2", "h3", "h4", "h5", "h6", "strong", "b", "em", "i", "u", "s", "strike", "sub", "sup", "mark", "code", "pre",
      "blockquote", "hr", "ul", "ol", "li", "a", "img", "figure", "figcaption", "table", "thead", "tbody", "tfoot", "tr", "th", "td",
      "colgroup", "col", "span", "div", "iframe", "label", "input",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel", "id"],
      img: ["src", "alt", "title", "width", "height", "loading", "style", "data-align", "class"],
      th: ["colspan", "rowspan", "colwidth", "style"],
      td: ["colspan", "rowspan", "colwidth", "style"],
      col: ["style", "span"],
      ol: ["start", "type"],
      ul: ["data-type"],
      li: ["data-type", "data-checked"],
      input: ["type", "checked", "disabled"],
      div: ["class", "data-callout", "data-youtube-video", "style", "data-align"],
      iframe: ["src", "width", "height", "title", "allow", "allowfullscreen", "frameborder", "loading", "referrerpolicy"],
      figure: ["class", "style", "data-align"],
      span: ["style", "class"],
      mark: ["style", "data-color"],
      p: ["style", "class"],
      "h1": ["id", "style"], "h2": ["id", "style"], "h3": ["id", "style"], "h4": ["id", "style"], "h5": ["id", "style"], "h6": ["id", "style"],
      code: ["class"], pre: ["class"], label: [],
    },
    allowedStyles: ALLOWED_STYLES,
    allowedClasses: {
      "*": [/^callout(-[a-z]+)?$/, /^language-[\w-]+$/, /^align-(left|center|right)$/, /^img-(left|right|center)$/, /^video-wrap$/, /^task-list$/],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https"], iframe: ["https"] },
    allowedIframeHostnames: YT,
    allowIframeRelativeUrls: false,
    allowProtocolRelative: false,
    disallowedTagsMode: "discard",
    transformTags: {
      a: (tag, attribs) => {
        const href = attribs.href ?? "";
        const ext = /^https?:\/\//i.test(href);
        return { tagName: "a", attribs: { ...attribs, ...(ext ? { target: "_blank", rel: "noopener noreferrer" } : { rel: attribs.rel?.replace(/[^a-z ]/gi, "") ?? "" }) } };
      },
      img: (tag, attribs) => ({ tagName: "img", attribs: { ...attribs, loading: "lazy", alt: attribs.alt ?? "" } }),
      input: (tag, attribs) => ({ tagName: "input", attribs: { type: "checkbox", disabled: "disabled", ...(attribs.checked !== undefined ? { checked: "checked" } : {}) } }),
    },
    exclusiveFilter: (frame) => (frame.tag === "input" && frame.attribs.type !== "checkbox") || (frame.tag === "iframe" && !frame.attribs.src),
  });
  return clean;
}

export interface TocItem { id: string; text: string; level: number }

const stripTags = (s: string) => s.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'").replace(/&quot;/g, '"').trim();

/** Adds unique ids to h2-h4 (anchor targets) and returns the table of contents. */
export function withHeadingIds(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const seen = new Map<string, number>();
  const out = html.replace(/<(h[1-4])(\s[^>]*)?>([\s\S]*?)<\/\1>/gi, (m, tag: string, attrs = "", inner: string) => {
    const text = stripTags(inner);
    if (!text) return m;
    const level = Number(tag[1]);
    const base = slugify(text) || "section";
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    const id = n ? `${base}-${n}` : base;
    toc.push({ id, text, level });
    const cleaned = String(attrs).replace(/\sid="[^"]*"/i, "");
    return `<${tag}${cleaned} id="${id}">${inner}</${tag}>`;
  });
  return { html: out, toc };
}

/** Public rendering: the page already has an H1 (title), so an editor H1 becomes H2. */
export function demoteH1(html: string): string {
  return html.replace(/<h1(\s|>)/gi, "<h2$1").replace(/<\/h1>/gi, "</h2>");
}

export function plainText(html: string): string {
  return stripTags(html.replace(/<(br|\/p|\/h[1-6]|\/li|\/tr)\s*\/?>/gi, " "));
}
export function wordCount(html: string): number {
  const t = plainText(html);
  return t ? t.split(/\s+/).length : 0;
}
export function readingMinutes(html: string): number {
  return Math.max(1, Math.round(wordCount(html) / 200));
}
