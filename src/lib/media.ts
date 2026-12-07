import "server-only";
import sharp from "sharp";
import { query } from "@/lib/db";

export const MAX_BYTES = 10 * 1024 * 1024;
const RASTER = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"]);
export const ALLOWED = new Set([...RASTER, "image/svg+xml", "application/pdf"]);

export interface Processed { mime: string; data: Buffer; width: number | null; height: number | null }

/** Detects the real type from file contents (never trusts the browser-supplied type or extension) and optimises images. */
export async function processUpload(buf: Buffer): Promise<Processed> {
  if (buf.length === 0) throw new Error("The file is empty.");
  if (buf.length > MAX_BYTES) throw new Error("The file is larger than 10 MB.");
  if (buf.subarray(0, 5).toString("latin1") === "%PDF-") return { mime: "application/pdf", data: buf, width: null, height: null };

  const head = buf.subarray(0, 512).toString("utf8").trimStart().toLowerCase();
  if (head.startsWith("<svg") || (head.startsWith("<?xml") && buf.toString("utf8", 0, 2000).toLowerCase().includes("<svg"))) {
    const text = buf.toString("utf8");
    if (/<script|<foreignobject|\son[a-z]+\s*=|javascript:|<iframe|<embed|<object|data:text\/html/i.test(text)) throw new Error("This SVG contains scripts or unsafe elements and was rejected.");
    return { mime: "image/svg+xml", data: buf, width: null, height: null };
  }
  let meta: Awaited<ReturnType<ReturnType<typeof sharp>["metadata"]>>;
  try { meta = await sharp(buf, { animated: false, limitInputPixels: 80_000_000 }).metadata(); } catch { throw new Error("Unsupported or corrupted file. Use JPG, PNG, WebP, AVIF, GIF, SVG or PDF."); }
  const fmt = meta.format;
  const mime = fmt === "jpeg" ? "image/jpeg" : fmt === "png" ? "image/png" : fmt === "webp" ? "image/webp" : (fmt === "heif" && meta.compression === "av1") ? "image/avif" : fmt === "gif" ? "image/gif" : null;
  if (!mime) throw new Error("Unsupported image format.");
  if (mime === "image/gif") return { mime, data: buf, width: meta.width ?? null, height: meta.height ?? null };
  // Re-encode: strips EXIF/GPS metadata, applies rotation, caps size at 2560px wide.
  let pipe = sharp(buf, { limitInputPixels: 80_000_000 }).rotate().resize({ width: 2560, withoutEnlargement: true });
  pipe = mime === "image/jpeg" ? pipe.jpeg({ quality: 85, mozjpeg: true }) : mime === "image/png" ? pipe.png({ compressionLevel: 9 }) : mime === "image/webp" ? pipe.webp({ quality: 85 }) : pipe.avif({ quality: 60 });
  const { data, info } = await pipe.toBuffer({ resolveWithObject: true });
  return { mime, data, width: info.width, height: info.height };
}

export interface Usage { kind: string; label: string; href: string }
/** Where an asset is referenced. Used to block deleting media that is live on the site. */
export async function mediaUsage(id: string): Promise<Usage[]> {
  const like = `%/media/${id}%`;
  const out: Usage[] = [];
  const secs = await query<{ page_id: string; title: string; label: string }>(
    `select distinct s.page_id, p.title, s.label from page_sections s join pages p on p.id=s.page_id
     where s.draft::text like $1 or s.published::text like $1`, [like]);
  secs.forEach((s) => out.push({ kind: "page", label: `${s.title} › ${s.label}`, href: `/admin/pages/${s.page_id}` }));
  const posts = await query<{ id: string; title: string; status: string }>(
    `select id, title, status from blog_posts where deleted_at is null and (featured_media_id=$2 or content_html like $1 or seo::text like $1)`, [like, id]);
  posts.forEach((p) => out.push({ kind: "post", label: `Blog: ${p.title} (${p.status})`, href: `/admin/blog/${p.id}` }));
  const set = await query<{ key: string }>("select key from site_settings where value::text like $1", [like]);
  set.forEach((s) => out.push({ kind: "settings", label: `Settings: ${s.key}`, href: "/admin/settings" }));
  const au = await query<{ name: string }>("select name from authors where avatar_media_id=$1", [id]);
  au.forEach((a) => out.push({ kind: "author", label: `Author: ${a.name}`, href: "/admin/blog/taxonomy" }));
  return out;
}
