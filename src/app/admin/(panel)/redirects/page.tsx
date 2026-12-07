import { pagePerm } from "@/lib/auth/session";
import { query } from "@/lib/db";
import { PageHeader, Body } from "@/components/admin/page-header";
import { RedirectsManager } from "@/components/admin/redirects-manager";

export default async function Redirects() {
  await pagePerm("redirects.edit");
  const rows = await query<{ id: string; from_path: string; to_path: string; status_code: number }>("select id,from_path,to_path,status_code from redirects order by created_at desc");
  return (<><PageHeader title="Redirects" crumbs={[{ label: "Workspace" }, { label: "Redirects" }]} /><Body><p className="mb-4 max-w-2xl text-sm text-muted">If you change a page address, add a permanent redirect so old links and Google results keep working.</p><RedirectsManager rows={rows} /></Body></>);
}
