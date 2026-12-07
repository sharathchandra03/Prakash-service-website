import { pagePerm } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { PageHeader, Body } from "@/components/admin/page-header";
import { MediaLibrary } from "@/components/admin/media-library";

export default async function MediaPage() {
  const u = await pagePerm("media.upload");
  return (
    <>
      <PageHeader title="Media Library" crumbs={[{ label: "Workspace" }, { label: "Media Library" }]} />
      <Body wide><MediaLibrary canDelete={can(u.role, "media.manage")} /></Body>
    </>
  );
}
