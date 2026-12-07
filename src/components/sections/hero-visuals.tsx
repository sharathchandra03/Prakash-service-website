import Link from "next/link";
import { Clock } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { CmsImage } from "@/components/ui/cms-image";
import { listPosts } from "@/cms/blog-public";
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

/** Why Us: trust cards that cascade and float. */
export function StackVisual({ items }: { items: Chip[] }) {
  const icons = ["badge-check", "users", "shield-check", "zap", "star"];
  return (
    <ul className="mx-auto flex w-full max-w-sm flex-col gap-3 lg:max-w-md" aria-label="Why customers trust us">
      {items.slice(0, 5).map((c, i) => (
        <li key={i} className={cn("bob", i % 2 ? "lg:ml-10" : "lg:mr-10")} style={d(i * 0.45)}>
          <div className="card-shell !p-1.5"><div className="card-core flex items-center gap-3 !p-3.5">
            <span className="icon-tile !size-11 shrink-0"><Icon name={icons[i % icons.length]} /></span>
            <span className="min-w-0"><span className="block font-display text-base font-extrabold leading-tight text-ink">{c.value}</span><span className="block text-xs font-semibold text-muted">{c.label}</span></span>
          </div></div>
        </li>
      ))}
    </ul>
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

/** Blog: the latest real articles as floating cards. Empty when there are no posts yet. */
export async function ArticlesVisual() {
  const { posts } = await listPosts({ perPage: 3 });
  if (!posts.length) return null;
  const rot = ["-3deg", "2deg", "-1.5deg"];
  return (
    <ul className="mx-auto flex w-full max-w-sm flex-col gap-3 lg:max-w-md" aria-label="Latest articles">
      {posts.map((p, i) => (
        <li key={p.id} className={cn("bob-r", i === 1 && "lg:ml-8")} style={{ ...d(i * 0.6), "--r": rot[i] } as React.CSSProperties}>
          <Link href={`/blog/${p.slug}`} className="card-shell block !p-1.5">
            <span className="card-core flex gap-3 !p-3.5">
              <span className="relative hidden size-16 shrink-0 overflow-hidden rounded-xl bg-brand-tint sm:grid sm:place-items-center">
                {p.imageId ? <CmsImage src={`/media/${p.imageId}`} alt="" width={64} height={64} sizes="64px" className="size-full object-cover" /> : <Icon name="file-text" className="text-brand-deep" />}
              </span>
              <span className="min-w-0">
                {p.category && <span className="text-[0.68rem] font-bold uppercase tracking-wider text-brand-deep">{p.category.name}</span>}
                <span className="block line-clamp-2 font-display text-[0.95rem] font-bold leading-snug text-ink">{p.title}</span>
                <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-muted"><Clock size={12} aria-hidden />{p.minutes} min read</span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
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
