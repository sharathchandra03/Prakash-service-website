"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { safeHref } from "@/lib/safe-url";

export interface HeaderItem { id: string; label: string; href: string; newTab: boolean; children: HeaderItem[] }
interface Props {
  items: HeaderItem[]; logoMain: string; logoAccent: string; logoSrc: string; logoAlt: string; companyName: string;
  ctaLabel: string; ctaHref: string;
}

function isActive(path: string, href: string) {
  const h = href.split("#")[0];
  return h === "/" ? path === "/" : !!h && (path === h || path.startsWith(h + "/"));
}

function Dropdown({ item, path }: { item: HeaderItem; path: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const out = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", out);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", out); document.removeEventListener("keydown", esc); };
  }, []);
  return (
    <li ref={ref} className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((o) => !o)}
        className={cn("flex min-h-11 items-center gap-1 rounded-full px-4 text-[0.95rem] font-semibold transition-colors hover:bg-brand-soft", item.children.some((c) => isActive(path, c.href)) ? "text-brand-deep" : "text-ink")}>
        {item.label}<ChevronDown size={16} aria-hidden className={cn("transition-transform duration-300", open && "rotate-180")} />
      </button>
      <div className={cn("absolute left-0 top-full pt-2 transition-[opacity,transform] duration-200 ease-[var(--ease-out-expo)]", open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0")}>
        <ul className="min-w-56 rounded-2xl border border-line bg-white p-2 shadow-lift">
          {item.children.map((c) => (
            <li key={c.id}><Link href={safeHref(c.href)} className="block rounded-xl px-4 py-2.5 text-sm font-semibold text-ink hover:bg-brand-soft" onClick={() => setOpen(false)}>{c.label}</Link></li>
          ))}
        </ul>
      </div>
    </li>
  );
}

export function SiteHeader({ items, logoMain, logoAccent, logoSrc, logoAlt, companyName, ctaLabel, ctaHref }: Props) {
  const path = usePathname();
  const dlg = useRef<HTMLDialogElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { dlg.current?.open && dlg.current.close(); }, [path]);

  const logo = logoSrc ? (
     
    <img src={logoSrc} alt={logoAlt || companyName} height={40} className="h-9 w-auto sm:h-10" />
  ) : (
    <span className="font-display text-[1.35rem] font-extrabold tracking-tight text-ink">{logoMain}<span className="text-brand-deep">{logoAccent}</span></span>
  );

  return (
    <header className={cn("sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300", scrolled ? "border-line bg-white/95 shadow-soft" : "border-transparent bg-white")}>
      <nav aria-label="Main navigation" className="container-x flex h-16 items-center justify-between gap-4 sm:h-[4.5rem]">
        <Link href="/" aria-label={`${companyName} home`} className="flex min-h-11 items-center">{logo}</Link>
        <ul className="hidden items-center gap-1 lg:flex">
          {items.map((i) =>
            i.children.length ? <Dropdown key={i.id} item={i} path={path} /> : (
              <li key={i.id}>
                <Link href={safeHref(i.href)} {...(i.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})} aria-current={isActive(path, i.href) ? "page" : undefined}
                  className={cn("flex min-h-11 items-center rounded-full px-4 text-[0.95rem] font-semibold transition-colors hover:bg-brand-soft", isActive(path, i.href) ? "bg-brand-soft text-brand-deep" : "text-ink")}>
                  {i.label}
                </Link>
              </li>
            ),
          )}
        </ul>
        <div className="flex items-center gap-2">
          <Link href={safeHref(ctaHref, "/contact")} data-track="header_cta" className="btn btn-primary btn-sm hidden sm:inline-flex">
            <span>{ctaLabel}</span><span className="btn-pill"><ArrowUpRight size={16} aria-hidden /></span>
          </Link>
          <button type="button" aria-label="Open menu" aria-haspopup="dialog" onClick={() => dlg.current?.showModal()} className="grid size-11 place-items-center rounded-full border border-line bg-white text-ink lg:hidden">
            <Menu size={22} aria-hidden />
          </button>
        </div>
      </nav>

      <dialog ref={dlg} className="drawer" aria-label="Menu" onClick={(e) => { if (e.target === dlg.current) dlg.current?.close(); }}>
        <div className="flex h-full flex-col p-5">
          <div className="flex items-center justify-between">
            <span aria-hidden>{logo}</span>
            <button type="button" aria-label="Close menu" onClick={() => dlg.current?.close()} className="grid size-11 place-items-center rounded-full border border-line"><X size={22} aria-hidden /></button>
          </div>
          <ul className="mt-6 flex-1 space-y-1 overflow-y-auto">
            {items.flatMap((i) => (i.children.length ? [i, ...i.children] : [i])).map((i, idx) => (
              <li key={i.id} style={{ animation: "rise 0.5s var(--ease-out-expo) both", animationDelay: `${120 + idx * 45}ms` }}>
                <Link href={safeHref(i.href)} aria-current={isActive(path, i.href) ? "page" : undefined}
                  className={cn("flex min-h-14 items-center justify-between rounded-2xl px-4 font-display text-xl font-bold", isActive(path, i.href) ? "bg-brand-soft text-brand-deep" : "text-ink")}>
                  {i.label}<ArrowUpRight size={18} aria-hidden className="text-muted" />
                </Link>
              </li>
            ))}
          </ul>
          <Link href={safeHref(ctaHref, "/contact")} data-track="drawer_cta" className="btn btn-primary mt-4 w-full justify-between"><span>{ctaLabel}</span><span className="btn-pill"><ArrowUpRight size={18} aria-hidden /></span></Link>
        </div>
      </dialog>
    </header>
  );
}
