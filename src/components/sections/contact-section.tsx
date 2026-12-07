import { Clock, Mail, MapPin, Phone, MessageCircle } from "lucide-react";
import { ContactForm } from "./contact-form";
import { SectionHeader, SectionShell } from "./shared";
import { Reveal } from "@/components/motion/reveal";
import { Icon } from "@/components/ui/icon";
import type { Settings } from "@/cms/settings-fields";

interface Content {
  eyebrow: string; heading: string; intro: string; formTitle: string; deviceOptions: string[]; modeOptions: string[];
  submitLabel: string; successMessage: string; showDetails: boolean; detailsHeading: string;
}

export function ContactSection({ c, s, path, id }: { c: Content; s: Settings; path: string; id: string }) {
  const k = s.contact;
  const rows = [
    { icon: Phone, label: "Phone", node: <a className="font-semibold text-ink hover:text-brand-deep" href={`tel:${k.phoneTel}`}>{k.phoneDisplay}</a> },
    { icon: MessageCircle, label: "WhatsApp", node: <a className="font-semibold text-ink hover:text-brand-deep" href={`https://wa.me/${k.whatsapp}`} target="_blank" rel="noopener noreferrer">{k.phoneDisplay}</a> },
    { icon: Mail, label: "Email", node: <a className="break-all font-semibold text-ink hover:text-brand-deep" href={`mailto:${k.email}`}>{k.email}</a> },
    { icon: MapPin, label: "Store address", node: <address className="whitespace-pre-line not-italic text-body">{k.address}</address> },
    { icon: Clock, label: "Working hours", node: <p className="text-body">{k.hoursSummary}<br />{k.hoursNote}</p> },
  ];
  return (
    <SectionShell id={path === "/" ? "contact" : "book"} surface>
      <SectionHeader eyebrow={c.eyebrow} heading={c.heading} intro={c.intro} />
      <div className={c.showDetails ? "grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] [&>*]:min-w-0" : "mx-auto max-w-2xl"}>
        <Reveal>
          <div className="card-shell">
            <div className="card-core !p-5 sm:!p-8">
              <h3 className="h3 mb-5">{c.formTitle}</h3>
              <ContactForm key={id} pagePath={path} cfg={{ formTitle: c.formTitle, deviceOptions: c.deviceOptions, modeOptions: c.modeOptions, submitLabel: c.submitLabel, successMessage: c.successMessage }} />
            </div>
          </div>
        </Reveal>
        {c.showDetails && (
          <Reveal delay={0.1}>
            <div className="card-shell h-full">
              <div className="card-core !p-5 sm:!p-8">
                <h3 className="h3 mb-5">{c.detailsHeading}</h3>
                <ul className="space-y-5">
                  {rows.map(({ icon: I, label, node }) => (
                    <li key={label} className="flex gap-4">
                      <span className="icon-tile !size-11 shrink-0"><I size={20} aria-hidden /></span>
                      <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wider text-muted">{label}</p>{node}</div>
                    </li>
                  ))}
                </ul>
                <a href={k.mapUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm mt-7 w-full justify-between" data-track="open_map">
                  <span>Get directions on Google Maps</span><span className="btn-pill"><Icon name="map-pin" size={16} /></span>
                </a>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </SectionShell>
  );
}
