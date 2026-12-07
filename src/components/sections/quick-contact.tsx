import { Icon } from "@/components/ui/icon";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeader, SectionShell } from "./shared";
import type { Settings } from "@/cms/settings-fields";

export function QuickContact({ c, s }: { c: { eyebrow: string; heading: string }; s: Settings }) {
  const k = s.contact;
  const items = [
    { icon: "phone", title: "Call Us", sub: k.phoneDisplay, href: `tel:${k.phoneTel}`, ext: false },
    { icon: "message-circle", title: "WhatsApp", sub: "Chat Now", href: `https://wa.me/${k.whatsapp}`, ext: true },
    { icon: "map-pin", title: "Find Us", sub: `${k.locality}, ${k.city}`, href: k.mapUrl, ext: true },
  ];
  return (
    <SectionShell>
      <SectionHeader eyebrow={c.eyebrow} heading={c.heading} />
      <div className="grid gap-4 sm:grid-cols-3">
        {items.map((i, idx) => (
          <Reveal key={i.title} delay={idx * 0.08}>
            <a href={i.href} data-track={`quick_${i.icon}`} {...(i.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="card-shell block h-full">
              <div className="card-core flex items-center gap-4">
                <span className="icon-tile shrink-0"><Icon name={i.icon} /></span>
                <span><span className="block font-display text-lg font-extrabold text-ink">{i.title}</span><span className="text-sm text-muted">{i.sub}</span></span>
              </div>
            </a>
          </Reveal>
        ))}
      </div>
    </SectionShell>
  );
}
