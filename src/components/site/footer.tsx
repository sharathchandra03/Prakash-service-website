import Link from "next/link";
import { SocialIcon } from "./social-icon";
import { getNav, getSettings } from "@/cms/public";
import { applyTokensToString, tokenMap } from "@/cms/tokens";
import { safeHref } from "@/lib/safe-url";

export async function Footer() {
  const [s, svc, links] = await Promise.all([getSettings(), getNav("footer_services"), getNav("footer_links")]);
  const t = tokenMap(s);
  const social = [
    { href: s.social.instagram, label: "Instagram", n: "instagram" },
    { href: s.social.facebook, label: "Facebook", n: "facebook" },
    { href: s.social.youtube, label: "YouTube", n: "youtube" },
    { href: s.social.x, label: "X", n: "x" },
  ].filter((x) => x.href);
  const colTitle = "mb-4 font-display text-base font-bold text-white";
  const a = "inline-flex min-h-9 items-center text-[0.95rem] text-white/75 transition-colors hover:text-white";
  return (
    <footer className="bg-ink pb-24 pt-14 text-white md:pb-10 sm:pt-20">
      <div className="container-x grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <p className="font-display text-2xl font-extrabold">{s.company.logoMain}<span className="text-brand">{s.company.logoAccent}</span></p>
          <p className="mt-3 max-w-xs text-[0.95rem] text-white/75">{s.footer.blurb}</p>
          {social.length > 0 && (
            <ul className="mt-5 flex gap-2">
              {social.map(({ href, label, n }) => (
                <li key={label}><a href={safeHref(href)} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-11 place-items-center rounded-full bg-white/10 transition-colors hover:bg-brand-deep"><SocialIcon name={n} /></a></li>
              ))}
            </ul>
          )}
        </div>
        <nav aria-label={s.footer.servicesHeading}>
          <h2 className={colTitle}>{s.footer.servicesHeading}</h2>
          <ul>{svc.map((i) => <li key={i.id}><Link className={a} href={safeHref(i.href)}>{i.label}</Link></li>)}</ul>
        </nav>
        <nav aria-label={s.footer.linksHeading}>
          <h2 className={colTitle}>{s.footer.linksHeading}</h2>
          <ul>{links.map((i) => <li key={i.id}><Link className={a} href={safeHref(i.href)}>{i.label}</Link></li>)}</ul>
        </nav>
        <div>
          <h2 className={colTitle}>{s.footer.contactHeading}</h2>
          <ul className="space-y-2 text-[0.95rem] text-white/75">
            <li><a className="hover:text-white" href={`tel:${s.contact.phoneTel}`}>{s.contact.phoneDisplay}</a></li>
            <li><a className="break-all hover:text-white" href={`mailto:${s.contact.email}`}>{s.contact.email}</a></li>
            <li>{s.contact.addressShort}</li>
            <li>{s.contact.hoursSummary}</li>
          </ul>
        </div>
      </div>
      <div className="container-x mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-sm text-white/60">
        <p>{applyTokensToString(s.footer.copyright, t)}</p>
        <p>{s.footer.disclaimer}</p>
      </div>
    </footer>
  );
}
