"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, LayoutTemplate, FileText, Image as ImageIcon, Menu as MenuIcon, Search, History, Settings, ExternalLink, LogOut, X, Inbox, ArrowRightLeft, UserCog } from "lucide-react";
import { cn } from "@/lib/utils";
import { logout } from "@/lib/auth/actions";

const ICONS = { dashboard: LayoutDashboard, pages: LayoutTemplate, blog: FileText, media: ImageIcon, nav: MenuIcon, enquiries: Inbox, seo: Search, redirects: ArrowRightLeft, logs: History, settings: Settings, users: UserCog };
export interface NavLink { href: string; label: string; icon: keyof typeof ICONS; badge?: number }

export function AdminShell({ links, user, children }: { links: NavLink[]; user: { name: string; role: string }; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const nav = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <div className="px-4 pb-4 pt-5"><p className="font-display text-lg font-extrabold text-ink">Prakash<span className="text-brand-deep"> Admin</span></p></div>
      <p className="px-5 pb-2 text-[0.68rem] font-bold uppercase tracking-widest text-muted">Workspace</p>
      <ul className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {links.map((l) => {
          const I = ICONS[l.icon];
          const active = l.href === "/admin" ? path === "/admin" : path.startsWith(l.href);
          return (
            <li key={l.href}>
              <Link href={l.href} aria-current={active ? "page" : undefined} className={cn("flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors", active ? "bg-sunken text-ink" : "text-body hover:bg-surface")}>
                <I size={18} aria-hidden />{l.label}
                {l.badge ? <span className="ml-auto rounded-full bg-brand-deep px-2 py-0.5 text-[0.68rem] font-bold text-white">{l.badge}</span> : null}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="space-y-1 border-t border-[var(--a-line)] p-3">
        <a href="/" target="_blank" className="flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-semibold text-body hover:bg-surface"><ExternalLink size={18} aria-hidden />View website</a>
        <div className="px-3 py-1"><p className="truncate text-sm font-bold text-ink">{user.name}</p><p className="text-xs text-muted">{user.role}</p></div>
        <form action={logout}><button className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-semibold text-body hover:bg-surface"><LogOut size={18} aria-hidden />Sign out</button></form>
      </div>
    </nav>
  );
  return (
    <div className="admin lg:grid lg:grid-cols-[15.5rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh border-r border-[var(--a-line)] bg-white lg:block">{nav}</aside>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--a-line)] bg-white px-4 py-2 lg:hidden">
        <p className="font-display font-extrabold text-ink">Prakash<span className="text-brand-deep"> Admin</span></p>
        <button aria-label="Open menu" onClick={() => setOpen(true)} className="a-btn !px-2.5"><MenuIcon size={20} /></button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button aria-label="Close menu" className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="relative h-full w-72 bg-white shadow-xl"><button aria-label="Close" onClick={() => setOpen(false)} className="absolute right-2 top-2 a-btn !px-2.5"><X size={18} /></button>{nav}</div>
        </div>
      )}
      <div className="min-w-0">{children}</div>
    </div>
  );
}
