import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function PageHeader({ crumbs, title, actions, children }: { crumbs?: { label: string; href?: string }[]; title: string; actions?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="border-b border-[var(--a-line)] bg-white px-4 py-5 sm:px-8">
      {crumbs && (
        <nav aria-label="Breadcrumb" className="mb-1.5 flex items-center gap-1 text-sm text-muted">
          {crumbs.map((c, i) => (
            <span key={i} className="flex items-center gap-1">
              {c.href ? <Link href={c.href} className="hover:text-ink">{c.label}</Link> : <span>{c.label}</span>}
              {i < crumbs.length - 1 && <ChevronRight size={14} aria-hidden />}
            </span>
          ))}
        </nav>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-ink">{title}</h1>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </header>
  );
}
export const Body = ({ children, wide }: { children: React.ReactNode; wide?: boolean }) => <div className={`px-4 py-6 sm:px-8 ${wide ? "" : "max-w-6xl"}`}>{children}</div>;
