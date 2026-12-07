import { Extension, Node, mergeAttributes } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Table, TableRow, TableCell, TableHeader } from "@tiptap/extension-table";
import { TaskList, TaskItem } from "@tiptap/extension-list";
import { TextStyle, Color, FontFamily, FontSize, LineHeight } from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import CharacterCount from "@tiptap/extension-character-count";
import { toEmbedUrl } from "@/lib/embed";

/** Image with alignment, width and caption. Saved as <figure class="img-center" style="width:50%"><img><figcaption>. */
export const RichImage = Image.extend({
  draggable: true,
  addAttributes() {
    return {
      ...this.parent?.(),
      width: { default: null, parseHTML: (el: HTMLElement) => el.closest("figure")?.style.width || null },
      align: { default: "center", parseHTML: (el: HTMLElement) => el.closest("figure")?.getAttribute("data-align") || "center" },
      caption: { default: "", parseHTML: (el: HTMLElement) => el.closest("figure")?.querySelector("figcaption")?.textContent ?? "" },
    };
  },
  parseHTML() {
    return [{ tag: "figure", getAttrs: (el: HTMLElement | string) => (typeof el !== "string" && el.querySelector("img") ? {} : false), contentElement: "img" }, { tag: "img[src]" }];
  },
  renderHTML({ node }: { node: { attrs: Record<string, string | null> } }) {
    const { src, alt, align, width, caption } = node.attrs;
    const fig: Record<string, string> = { class: `img-${align}`, "data-align": String(align) };
    if (width) fig.style = `width:${width}`;
    return ["figure", fig, ["img", { src: String(src), alt: alt ?? "", loading: "lazy" }], ...(caption ? [["figcaption", {}, caption]] : [])] as never;
  },
});

export const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "block+",
  defining: true,
  parseHTML: () => [{ tag: "div[data-callout]" }],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { class: "callout", "data-callout": "info" }), 0],
  addCommands() {
    return { toggleCallout: () => ({ commands }: { commands: { toggleWrap: (n: string) => boolean } }) => commands.toggleWrap(this.name) } as never;
  },
});

export const VideoEmbed = Node.create({
  name: "video",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes() {
    return { src: { default: "" } };
  },
  parseHTML: () => [{ tag: "div.video-wrap", getAttrs: (el: HTMLElement | string) => { const s = typeof el === "string" ? "" : el.querySelector("iframe")?.getAttribute("src") ?? ""; return toEmbedUrl(s) ? { src: s } : false; } }],
  renderHTML: ({ node }) => ["div", { class: "video-wrap" }, ["iframe", { src: node.attrs.src, title: "Embedded video", loading: "lazy", allowfullscreen: "true", referrerpolicy: "strict-origin-when-cross-origin" }]],
  addCommands() {
    return {
      setVideo: (url: string) => ({ commands }: { commands: { insertContent: (c: unknown) => boolean } }) => {
        const src = toEmbedUrl(url);
        return src ? commands.insertContent({ type: this.name, attrs: { src } }) : false;
      },
    } as never;
  },
});

/** Per-paragraph spacing (margin below) that survives save and paste. */
export const Spacing = Extension.create({
  name: "spacing",
  addGlobalAttributes() {
    return [
      {
        types: ["paragraph", "heading"],
        attributes: {
          spacing: {
            default: null,
            parseHTML: (el: HTMLElement) => el.style.marginBottom || null,
            renderHTML: (a: { spacing?: string | null }) => (a.spacing ? { style: `margin-bottom:${a.spacing}` } : {}),
          },
        },
      },
    ];
  },
  addCommands() {
    return {
      setSpacing: (v: string | null) => ({ commands }: { commands: { updateAttributes: (t: string, a: object) => boolean } }) =>
        commands.updateAttributes("paragraph", { spacing: v }) && commands.updateAttributes("heading", { spacing: v }),
    } as never;
  },
});

export function buildExtensions(placeholder = "Start writing, or paste from Word or Google Docs…") {
  return [
    StarterKit.configure({ heading: { levels: [1, 2, 3, 4, 5, 6] }, link: { openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener noreferrer" } } }),
    TextStyle, Color, FontFamily, FontSize, LineHeight,
    Highlight.configure({ multicolor: true }),
    Subscript, Superscript,
    TextAlign.configure({ types: ["heading", "paragraph"] }),
    TaskList, TaskItem.configure({ nested: true }),
    Table.configure({ resizable: false }), TableRow, TableHeader, TableCell,
    RichImage, Callout, VideoEmbed, Spacing,
    Placeholder.configure({ placeholder }),
    CharacterCount,
  ];
}
