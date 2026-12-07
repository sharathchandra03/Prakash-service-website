import { requireUser } from "@/lib/auth/session";
import { can, ROLE_LABEL } from "@/lib/auth/permissions";
import { AdminShell, type NavLink } from "@/components/admin/sidebar";
import { queryOne } from "@/lib/db";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const u = await requireUser();
  const enq = can(u.role, "enquiries.view") ? await queryOne<{ n: number }>("select count(*)::int n from enquiries where status='new'") : null;
  const all: (NavLink & { perm?: Parameters<typeof can>[1] })[] = [
    { href: "/admin", label: "Dashboard", icon: "dashboard" },
    { href: "/admin/pages", label: "Pages", icon: "pages", perm: "pages.edit" },
    { href: "/admin/blog", label: "Blog Posts", icon: "blog", perm: "blog.write" },
    { href: "/admin/media", label: "Media Library", icon: "media", perm: "media.upload" },
    { href: "/admin/navigation", label: "Navigation", icon: "nav", perm: "nav.edit" },
    { href: "/admin/enquiries", label: "Enquiries", icon: "enquiries", perm: "enquiries.view", badge: enq?.n },
    { href: "/admin/seo", label: "SEO Manager", icon: "seo", perm: "seo.edit" },
    { href: "/admin/redirects", label: "Redirects", icon: "redirects", perm: "redirects.edit" },
    { href: "/admin/activity", label: "Activity Logs", icon: "logs", perm: "logs.view" },
    { href: "/admin/users", label: "Users", icon: "users", perm: "users.manage" },
    { href: "/admin/settings", label: "Settings", icon: "settings", perm: "settings.edit" },
  ];
  const links = all.filter((l) => !l.perm || can(u.role, l.perm)).map(({ perm: _p, ...l }) => l);
  return <AdminShell links={links} user={{ name: u.name, role: ROLE_LABEL[u.role] }}>{children}</AdminShell>;
}
