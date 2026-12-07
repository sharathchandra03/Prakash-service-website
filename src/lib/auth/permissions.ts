export type Role = "super_admin" | "content_editor" | "blog_author";
export type Perm =
  | "pages.edit" | "pages.publish" | "nav.edit" | "settings.edit" | "settings.secret" | "seo.edit"
  | "blog.write" | "blog.publish" | "blog.delete" | "blog.taxonomy" | "blog.all"
  | "media.upload" | "media.manage" | "enquiries.view" | "enquiries.manage" | "users.manage" | "logs.view" | "redirects.edit";

const EDITOR: Perm[] = ["pages.edit", "pages.publish", "nav.edit", "settings.edit", "seo.edit", "blog.write", "blog.publish", "blog.delete", "blog.taxonomy", "blog.all", "media.upload", "media.manage", "enquiries.view", "enquiries.manage", "redirects.edit"];
export const ROLE_PERMS: Record<Role, ReadonlySet<Perm>> = {
  super_admin: new Set<Perm>([...EDITOR, "settings.secret", "users.manage", "logs.view"]),
  content_editor: new Set<Perm>(EDITOR),
  // Authors write and submit their own posts; an editor/admin publishes.
  blog_author: new Set<Perm>(["blog.write", "media.upload"]),
};
export const ROLE_LABEL: Record<Role, string> = { super_admin: "Super Admin", content_editor: "Content Editor", blog_author: "Blog Author" };
export const can = (role: Role, p: Perm) => ROLE_PERMS[role].has(p);
