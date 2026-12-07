"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Archive, Copy, ExternalLink, Pencil, RotateCcw, Star, Trash2, Undo2, Globe } from "lucide-react";
import { duplicatePost, quickStatus, restorePost, setFeatured, trashPost, permanentlyDeletePost } from "@/cms/blog-actions";

export function PostActions({ id, status, slug, featured, trashed, canPublish, canDelete, isSuper }: { id: string; status: string; slug: string; featured: boolean; trashed: boolean; canPublish: boolean; canDelete: boolean; isSuper: boolean }) {
  const [pending, start] = useTransition(); const router = useRouter();
  const go = (fn: () => Promise<unknown>) => start(async () => { await fn(); router.refresh(); });
  const B = "a-btn a-btn-sm !px-2";
  if (trashed) return (
    <div className="flex justify-end gap-1.5">
      <button className="a-btn a-btn-sm" disabled={pending} onClick={() => go(() => restorePost(id))}><RotateCcw size={14} />Restore</button>
      {isSuper && <button className="a-btn a-btn-sm a-btn-danger" disabled={pending} onClick={() => confirm("Permanently delete this post? This cannot be undone.") && go(() => permanentlyDeletePost(id))}>Delete forever</button>}
    </div>
  );
  return (
    <div className="flex flex-wrap justify-end gap-1">
      <a className={B} href={`/admin/blog/${id}`} aria-label="Edit"><Pencil size={14} /></a>
      {status === "published" && <a className={B} href={`/blog/${slug}`} target="_blank" aria-label="View live"><ExternalLink size={14} /></a>}
      <button className={B} aria-label="Duplicate" disabled={pending} onClick={() => go(() => duplicatePost(id))}><Copy size={14} /></button>
      {canPublish && <button className={B} aria-label={featured ? "Remove featured" : "Make featured"} aria-pressed={featured} disabled={pending} onClick={() => go(() => setFeatured(id, !featured))}><Star size={14} className={featured ? "fill-amber text-amber" : ""} /></button>}
      {canPublish && status !== "published" && <button className={B} aria-label="Publish now" title="Publish now" disabled={pending} onClick={() => confirm("Publish this post now?") && go(() => quickStatus(id, "published"))}><Globe size={14} /></button>}
      {canPublish && status === "published" && <button className={B} aria-label="Unpublish" title="Unpublish" disabled={pending} onClick={() => confirm("Unpublish this post?") && go(() => quickStatus(id, "draft"))}><Undo2 size={14} /></button>}
      {canPublish && status !== "archived" && <button className={B} aria-label="Archive" disabled={pending} onClick={() => go(() => quickStatus(id, "archived"))}><Archive size={14} /></button>}
      {canDelete && <button className={`${B} a-btn-danger`} aria-label="Move to trash" disabled={pending} onClick={() => confirm("Move this post to trash? You can restore it later.") && go(() => trashPost(id))}><Trash2 size={14} /></button>}
    </div>
  );
}
