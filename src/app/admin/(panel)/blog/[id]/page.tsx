import { notFound, redirect } from "next/navigation";
import { pagePerm } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { PostEditor } from "@/components/admin/editor/post-editor";
import { editorOptions, loadPost } from "@/lib/blog-admin";

export default async function EditPost({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ msg?: string }> }) {
  const u = await pagePerm("blog.write");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const p = await loadPost(id);
  if (!p) notFound();
  if (!can(u.role, "blog.all") && p.created_by !== u.id) redirect("/admin/blog");
  return <PostEditor key={id} initial={p.data} opts={await editorOptions(can(u.role, "blog.publish"))} recovered={p.recovered} flash={(await searchParams).msg?.slice(0, 120)} />;
}
