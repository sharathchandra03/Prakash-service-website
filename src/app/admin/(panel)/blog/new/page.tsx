import { pagePerm } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { PostEditor } from "@/components/admin/editor/post-editor";
import { blankPost, editorOptions } from "@/lib/blog-admin";
import { queryOne } from "@/lib/db";

export default async function NewPost() {
  const u = await pagePerm("blog.write");
  const author = await queryOne<{ id: string }>("select id from authors where user_id=$1", [u.id]);
  return <PostEditor initial={blankPost(author?.id ?? null)} opts={await editorOptions(can(u.role, "blog.publish"))} recovered={null} />;
}
