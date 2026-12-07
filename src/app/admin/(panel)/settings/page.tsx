import { pagePerm } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { getSettings } from "@/cms/public";
import { PageHeader, Body } from "@/components/admin/page-header";
import { SettingsEditor } from "@/components/admin/settings-editor";
import { query } from "@/lib/db";
import { SETTINGS } from "@/cms/seed-data";

export default async function SettingsPage() {
  const u = await pagePerm("settings.edit");
  // Read straight from the database (not the public cache) so the form always shows what is saved.
  const rows = await query<{ key: string; value: Record<string, unknown> }>("select key,value from site_settings");
  const values = Object.fromEntries(Object.entries(SETTINGS).map(([k, v]) => [k, { ...v, ...(rows.find((r) => r.key === k)?.value ?? {}) }]));
  void getSettings;
  return (
    <>
      <PageHeader title="Settings" crumbs={[{ label: "Workspace" }, { label: "Settings" }]} />
      <Body wide><p className="mb-5 max-w-2xl text-sm text-muted">Settings go live as soon as you save them. Phone, email and hours here update the header, footer, booking form and any {"{{phone}}"} or {"{{email}}"} written inside page text.</p><SettingsEditor values={values as Record<string, Record<string, unknown>>} isSuper={can(u.role, "settings.secret")} /></Body>
    </>
  );
}
