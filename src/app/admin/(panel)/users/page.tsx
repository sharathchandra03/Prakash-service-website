import { pagePerm } from "@/lib/auth/session";
import { query } from "@/lib/db";
import { PageHeader, Body } from "@/components/admin/page-header";
import { UsersManager } from "@/components/admin/users-manager";
import { ChangePassword } from "@/components/admin/change-password";

export default async function Users() {
  const me = await pagePerm("users.manage");
  const users = await query<{ id: string; email: string; full_name: string; role: "super_admin" | "content_editor" | "blog_author"; disabled: boolean; last_login_at: string | null }>("select id,email,full_name,role,disabled,last_login_at from users order by created_at");
  return (<><PageHeader title="Users" crumbs={[{ label: "Workspace" }, { label: "Users" }]} /><Body><div className="grid gap-6 lg:grid-cols-[1fr_20rem]"><UsersManager users={users} me={me.id} /><ChangePassword /></div></Body></>);
}
