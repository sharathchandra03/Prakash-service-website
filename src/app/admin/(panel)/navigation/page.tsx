import { pagePerm } from "@/lib/auth/session";
import { query } from "@/lib/db";
import { PageHeader, Body } from "@/components/admin/page-header";
import { MenuEditor } from "@/components/admin/menu-editor";

type Row = { id: string; menu: string; parent_id: string | null; label: string; href: string; new_tab: boolean; enabled: boolean };
export default async function NavPage() {
  await pagePerm("nav.edit");
  const rows = await query<Row>("select id,menu,parent_id,label,href,new_tab,enabled from nav_items order by position");
  const build = (menu: string) => rows.filter((r) => r.menu === menu && !r.parent_id).map((r) => ({
    id: r.id, label: r.label, href: r.href, newTab: r.new_tab, enabled: r.enabled,
    children: rows.filter((c) => c.parent_id === r.id).map((c) => ({ id: c.id, label: c.label, href: c.href, newTab: c.new_tab, enabled: c.enabled })),
  }));
  return (
    <>
      <PageHeader title="Navigation" crumbs={[{ label: "Workspace" }, { label: "Navigation" }]} />
      <Body wide><MenuEditor initial={{ header: build("header"), footer_services: build("footer_services"), footer_links: build("footer_links") }} /></Body>
    </>
  );
}
