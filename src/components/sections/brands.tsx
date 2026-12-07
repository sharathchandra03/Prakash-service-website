interface Content { eyebrow: string; heading: string; items: string[] }

export function Brands({ c }: { c: Content }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-10 pr-10" aria-hidden={hidden || undefined}>
      {c.items.map((b, i) => <li key={i} className="font-display text-2xl font-extrabold tracking-tight text-ink/65 sm:text-3xl">{b}</li>)}
    </ul>
  );
  return (
    <section className="border-y border-line py-12 sm:py-16" aria-label={c.heading}>
      <div className="container-x mb-8 text-center">
        <p className="eyebrow">{c.eyebrow}</p>
        <h2 className="h3 mt-2 text-muted">{c.heading}</h2>
      </div>
      <div className="marquee overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
        <div className="marquee-track">{row(false)}{row(true)}</div>
      </div>
    </section>
  );
}
