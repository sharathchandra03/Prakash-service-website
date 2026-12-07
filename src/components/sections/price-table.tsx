import { SectionHeader, SectionShell } from "./shared";

interface Content { eyebrow: string; heading: string; intro: string; rows: { service: string; device: string; price: string; time: string; popular: boolean }[]; note: string }

const Pop = () => <span className="ml-2 rounded-full bg-amber/15 px-2 py-0.5 text-[0.68rem] font-bold uppercase tracking-wide text-[#8a5a00]">Popular</span>;

export function PriceTable({ c }: { c: Content }) {
  return (
    <SectionShell id="pricing">
      <SectionHeader eyebrow={c.eyebrow} heading={c.heading} intro={c.intro} />
      {/* Desktop table */}
      <div className="card-shell hidden md:block">
        <div className="card-core !p-0 overflow-hidden">
          <table className="w-full text-left">
            <caption className="sr-only">{c.heading}</caption>
            <thead className="bg-brand-soft text-xs uppercase tracking-wider text-muted">
              <tr>{["Service", "Device type", "Starting price", "Typical time"].map((h) => <th key={h} scope="col" className="px-6 py-4 font-bold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {c.rows.map((r, i) => (
                <tr key={i} className="transition-colors hover:bg-brand-soft/60">
                  <th scope="row" className="px-6 py-4 font-semibold text-ink">{r.service}{r.popular && <Pop />}</th>
                  <td className="px-6 py-4">{r.device}</td>
                  <td className="px-6 py-4 font-display text-lg font-extrabold text-brand-deep">{r.price}</td>
                  <td className="px-6 py-4">{r.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* Mobile cards */}
      <ul className="space-y-3 md:hidden">
        {c.rows.map((r, i) => (
          <li key={i} className="card-shell !p-1.5">
            <div className="card-core !p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-ink">{r.service}{r.popular && <Pop />}</p>
                  <p className="mt-0.5 text-sm text-muted">{r.device} · {r.time}</p>
                </div>
                <p className="font-display text-xl font-extrabold text-brand-deep">{r.price}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {c.note && <p className="mt-6 max-w-3xl text-sm text-muted">{c.note}</p>}
    </SectionShell>
  );
}
