import Link from "next/link";
import { Clock, Star, ArrowUpRight } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { CmsImage } from "@/components/ui/cms-image";
import { listPosts } from "@/cms/blog-public";
import { BLOG_SEED } from "@/cms/seed-data";
import type { Settings } from "@/cms/settings-fields";
import { cn } from "@/lib/utils";

type Chip = { value: string; label: string };
const d = (s: number) => ({ animationDelay: `${s}s` }) as React.CSSProperties;

/** Services: a ring of device icons orbiting a "free diagnosis" core. */
export function OrbitVisual() {
  const items = ["smartphone", "laptop", "tablet", "watch", "battery-charging", "camera"];
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[22rem] [--rad:8rem] sm:max-w-[26rem] sm:[--rad:9.6rem]" aria-hidden>
      <div className="absolute inset-[6%] rounded-full border-2 border-dashed border-brand/35" />
      <div className="absolute inset-[24%] rounded-full border border-brand/25 bg-brand-soft" />
      <div className="orbit-spin absolute inset-0">
        {items.map((n, i) => (
          <div key={n} className="absolute left-1/2 top-1/2 size-0" style={{ transform: `rotate(${i * 60}deg) translateY(calc(var(--rad) * -1))` }}>
            <div style={{ transform: `rotate(${-i * 60}deg)` }}>
              <span className="orbit-spin-rev -ml-6 -mt-6 grid size-12 place-items-center rounded-2xl border border-line bg-white text-brand-deep shadow-soft sm:-ml-7 sm:-mt-7 sm:size-14"><Icon name={n} size={24} /></span>
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-0 grid place-items-center">
        <div className="relative grid size-[34%] place-items-center rounded-full bg-brand-deep text-white shadow-lift">
          <span className="ping absolute inset-0 rounded-full border-2 border-brand" />
          <Icon name="wrench" size={34} />
        </div>
      </div>
    </div>
  );
}

/** Why Us: four trust tiles plus one featured "proof" card. Each tile bobs gently on its own delay. */
export function StackVisual({ items }: { items: Chip[] }) {
  const icons = ["badge-check", "users", "shield-check", "zap"];
  const tiles = items.slice(0, 4);
  const proof = items[4];
  return (
    <div className="relative mx-auto w-full max-w-sm lg:max-w-md" aria-label="Why customers trust us" role="list">
      <div aria-hidden className="pointer-events-none absolute -inset-4 -z-10 rounded-[2rem] bg-[radial-gradient(closest-side,var(--color-brand-tint),transparent)] opacity-80" />
      <div className="grid grid-cols-2 gap-3">
        {tiles.map((c, i) => (
          <div key={i} role="listitem" className={cn("bob", i % 2 && "mt-5")} style={d(i * 0.45)}>
            <div className="card-shell h-full !p-1.5"><div className="card-core flex h-full flex-col gap-3 !p-4">
              <span className="relative grid size-11 place-items-center rounded-2xl bg-brand-tint text-brand-deep">
                <Icon name={icons[i % icons.length]} size={22} />
                <span aria-hidden className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-brand-deep text-[0.6rem] font-extrabold text-white">{i + 1}</span>
              </span>
              <span><span className="block font-display text-[0.95rem] font-extrabold leading-tight text-ink">{c.value}</span><span className="mt-1 block text-xs font-semibold text-muted">{c.label}</span></span>
            </div></div>
          </div>
        ))}
      </div>
      {proof && (
        <div role="listitem" className="bob mt-4" style={d(1.8)}>
          <div className="relative overflow-hidden rounded-3xl bg-brand-deep p-5 text-white shadow-lift">
            <span aria-hidden className="absolute -right-8 -top-8 size-32 rounded-full border border-white/15" />
            <span aria-hidden className="absolute -bottom-12 right-6 size-28 rounded-full bg-white/10" />
            <div className="relative flex items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/15"><Icon name="star" size={28} /></span>
              <span className="min-w-0">
                <span className="block font-display text-xl font-extrabold leading-tight">{proof.value}</span>
                <span className="mt-1 flex items-center gap-2 text-sm font-semibold text-white/85">
                  <span className="flex" aria-hidden>{[0, 1, 2, 3, 4].map((n) => <Star key={n} size={14} className="fill-amber-300 text-amber-300" />)}</span>
                  {proof.label}
                </span>
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
/** How it works: numbered nodes that light up one after another along a line. */
export function PathVisual({ labels }: { labels: string[] }) {
  const icons = ["calendar-check", "scan-search", "wrench", "package-check", "badge-check"];
  const steps = labels.slice(0, 5);
  return (
    <ol className="relative mx-auto w-full max-w-xs space-y-6 py-2" aria-label="Repair steps">
      <span aria-hidden className="absolute bottom-6 left-[1.4rem] top-6 w-0.5 bg-line" />
      <span aria-hidden className="line-fill absolute bottom-6 left-[1.4rem] top-6 w-0.5 bg-brand" />
      {steps.map((l, i) => (
        <li key={i} className="relative flex items-center gap-4">
          <span className="node-on relative z-10 grid size-11 shrink-0 place-items-center rounded-full border-2 border-brand-deep bg-white text-brand-deep" style={d((i * 7.2) / Math.max(steps.length, 1) / 1.6)}><Icon name={icons[i % icons.length]} size={20} /></span>
          <span className="card-shell !p-1 flex-1"><span className="card-core block !p-3 font-display font-bold text-ink"><span className="mr-2 text-brand-deep">{i + 1}</span>{l}</span></span>
        </li>
      ))}
    </ol>
  );
}

/** Blog: a featured article card with two smaller ones beneath. Uses the latest posts, or the starter topics until posts exist. */
export async function ArticlesVisual() {
  const { posts } = await listPosts({ perPage: 3 });
  type Item = { key: string; href?: string; title: string; category: string; minutes: number; imageId: string | null };
  const items: Item[] = posts.length
    ? posts.map((p) => ({ key: p.id, href: `/blog/${p.slug}`, title: p.title, category: p.category?.name ?? "", minutes: p.minutes, imageId: p.imageId }))
    : BLOG_SEED.slice(0, 3).map((b) => ({ key: b.slug, title: b.title, category: b.category, minutes: b.minutes, imageId: null }));
  const catIcon: Record<string, string> = { Battery: "battery-charging", "Water Damage": "droplets", "Screen Repair": "smartphone", "Laptop Tips": "laptop", Warranty: "shield-check" };
  const [main, ...rest] = items;
  const wrap = (it: Item, cls: string, children: React.ReactNode) =>
    it.href ? <Link href={it.href} className={cls}>{children}</Link> : <div className={cls}>{children}</div>;
  return (
    <div className="relative mx-auto w-full max-w-sm lg:max-w-md" aria-label="Latest articles" role="list">
      <div aria-hidden className="pointer-events-none absolute -inset-4 -z-10 rounded-[2rem] bg-[radial-gradient(closest-side,var(--color-brand-tint),transparent)] opacity-80" />
      <div role="listitem" className="bob">
        {wrap(main, "card-shell block !p-1.5", (
          <span className="card-core block overflow-hidden !p-0">
            <span className="relative grid h-32 place-items-center overflow-hidden bg-brand-deep text-white">
              {main.imageId
                ? <CmsImage src={`/media/${main.imageId}`} alt="" width={448} height={128} sizes="(min-width:1024px) 28rem, 90vw" className="size-full object-cover" />
                : <>
                    <span aria-hidden className="absolute -left-6 -top-10 size-36 rounded-full border border-white/15" />
                    <span aria-hidden className="absolute -bottom-14 right-4 size-36 rounded-full bg-white/10" />
                    <Icon name={catIcon[main.category] ?? "file-text"} size={44} className="relative" />
                  </>}
              <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-brand-deep">Featured</span>
            </span>
            <span className="flex items-start gap-3 p-4">
              <span className="min-w-0 flex-1">
                {main.category && <span className="text-[0.68rem] font-bold uppercase tracking-wider text-brand-deep">{main.category}</span>}
                <span className="block line-clamp-2 font-display text-base font-extrabold leading-snug text-ink">{main.title}</span>
                <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-muted"><Clock size={12} aria-hidden />{main.minutes} min read</span>
              </span>
              <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-tint text-brand-deep"><ArrowUpRight size={16} /></span>
            </span>
          </span>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {rest.map((it, i) => (
          <div key={it.key} role="listitem" className={cn("bob-r", i === 1 && "mt-4")} style={{ ...d(0.6 + i * 0.5), "--r": i ? "1.5deg" : "-1.5deg" } as React.CSSProperties}>
            {wrap(it, "card-shell block h-full !p-1.5", (
              <span className="card-core flex h-full flex-col gap-2 !p-3.5">
                <span className="grid size-9 place-items-center rounded-xl bg-brand-tint text-brand-deep"><Icon name={catIcon[it.category] ?? "file-text"} size={18} /></span>
                {it.category && <span className="text-[0.65rem] font-bold uppercase tracking-wider text-brand-deep">{it.category}</span>}
                <span className="line-clamp-3 font-display text-sm font-bold leading-snug text-ink">{it.title}</span>
                <span className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-muted"><Clock size={12} aria-hidden />{it.minutes} min</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
/** Contact: live channel cards (links come from Settings). */
export function ChannelsVisual({ items, s }: { items: Chip[]; s: Settings }) {
  const k = s.contact;
  const defs = [
    { icon: "message-circle", href: `https://wa.me/${k.whatsapp}`, ext: true },
    { icon: "phone", href: `tel:${k.phoneTel}`, ext: false },
    { icon: "mail", href: `mailto:${k.email}`, ext: false },
    { icon: "map-pin", href: k.mapUrl, ext: true },
  ];
  return (
    <ul className="mx-auto grid w-full max-w-md grid-cols-2 gap-3" aria-label="Ways to reach us">
      {items.slice(0, 4).map((c, i) => {
        const def = defs[i];
        return (
          <li key={i} className={cn(i % 2 ? "bob" : "bob-r")} style={d(i * 0.5)}>
            <a href={def.href} data-track={`hero_${def.icon}`} {...(def.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="card-shell block h-full !p-1.5">
              <span className="card-core flex h-full flex-col items-start gap-3 !p-4">
                <span className="relative grid size-12 place-items-center rounded-2xl bg-brand-tint text-brand-deep">
                  <span aria-hidden className="ping absolute inset-0 rounded-2xl border-2 border-brand/60" style={d(i * 0.6)} />
                  <Icon name={def.icon} size={24} />
                </span>
                <span><span className="block font-display text-base font-extrabold text-ink">{c.value}</span><span className="block text-xs font-semibold text-muted">{c.label}</span></span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
