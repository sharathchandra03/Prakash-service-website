import Link from "next/link";
import { Clock } from "lucide-react";
import { CmsImage } from "@/components/ui/cms-image";
import type { PostCard as P } from "@/cms/blog-public";
import { cn } from "@/lib/utils";

export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export function PostCard({ p, large }: { p: P; large?: boolean }) {
  return (
    <article className={cn("card-shell group h-full", large && "md:col-span-2 lg:col-span-3")}>
      <Link href={`/blog/${p.slug}`} className={cn("card-core flex h-full flex-col overflow-hidden !p-0", large && "md:flex-row")}>
        <div className={cn("relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-brand-tint to-brand-soft", large && "md:aspect-auto md:w-1/2")}>
          {p.imageId ? (
            <CmsImage src={`/media/${p.imageId}`} alt={p.imageAlt} width={800} height={450} sizes="(min-width:1024px) 400px, 100vw" className="size-full object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-105" />
          ) : (
            <span aria-hidden className="absolute inset-0 grid place-items-center font-display text-7xl font-extrabold text-brand/30">{p.title.charAt(0)}</span>
          )}
          {p.category && <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-brand-ink">{p.category.name}</span>}
        </div>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <h3 className={cn("h3 transition-colors group-hover:text-brand-deep", large && "md:!text-2xl")}>{p.title}</h3>
          <p className="mt-2 line-clamp-3 text-[0.95rem]">{p.excerpt}</p>
          <div className="mt-auto flex items-center gap-3 pt-5 text-xs font-semibold text-muted">
            <time dateTime={p.date}>{fmtDate(p.date)}</time>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1"><Clock size={13} aria-hidden />{p.minutes} min read</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
