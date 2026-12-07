import { CountUp } from "@/components/motion/count-up";
import { SectionHeader, SectionShell } from "./shared";

interface Content { eyebrow: string; heading: string; items: { end: number; prefix: string; suffix: string; decimals: number; label: string }[] }

export function Stats({ c }: { c: Content }) {
  const titled = !!(c.eyebrow || c.heading);
  return (
    <SectionShell surface={titled} className={titled ? "" : "!py-10 sm:!py-14 border-y border-line"}>
      <SectionHeader eyebrow={c.eyebrow} heading={c.heading} />
      <dl className="grid grid-cols-2 gap-y-8 lg:grid-cols-4 lg:divide-x lg:divide-line">
        {c.items.map((s, i) => (
          <div key={i} className="px-2 text-left sm:px-6 lg:first:pl-0">
            <dd className="font-display text-[clamp(2.4rem,6vw,3.8rem)] font-extrabold leading-none tracking-tight text-brand-deep">
              <CountUp end={s.end} decimals={s.decimals} prefix={s.prefix} suffix={s.suffix} />
            </dd>
            <dt className="mt-2 text-sm font-semibold text-body">{s.label}</dt>
          </div>
        ))}
      </dl>
    </SectionShell>
  );
}
