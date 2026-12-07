"use client";
import Script from "next/script";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { captureAttribution } from "@/lib/analytics";

interface Cfg { ga4Id: string; gtmId: string; metaPixelId: string; googleAdsId: string; consentRequired: boolean }
const KEY = "ps_consent";
// IDs are re-validated here before being placed in inline scripts.
const ok = (v: string, re: RegExp) => (re.test(v) ? v : "");

export function Analytics({ cfg, nonce }: { cfg: Cfg; nonce?: string }) {
  const path = usePathname();
  const gtm = ok(cfg.gtmId, /^GTM-[A-Z0-9]{4,12}$/);
  const ga4 = ok(cfg.ga4Id, /^G-[A-Z0-9]{4,14}$/);
  const pixel = ok(cfg.metaPixelId, /^\d{5,20}$/);
  const ads = ok(cfg.googleAdsId, /^AW-\d{5,14}$/);
  const any = !!(gtm || ga4 || pixel || ads);
  const [choice, setChoice] = useState<"granted" | "denied" | null | undefined>(undefined);

  useEffect(() => { captureAttribution(); }, [path]);
  useEffect(() => {
    const v = localStorage.getItem(KEY);
    setChoice(!cfg.consentRequired ? "granted" : v === "granted" || v === "denied" ? v : null);
  }, [cfg.consentRequired]);
  useEffect(() => { // SPA page views for Meta Pixel (GA4/GTM detect history changes themselves)
    const w = window as unknown as { fbq?: (...a: unknown[]) => void; __pxFirst?: boolean };
    if (!w.fbq) return;
    if (!w.__pxFirst) { w.__pxFirst = true; return; }
    w.fbq("track", "PageView");
  }, [path]);

  // Delegated click tracking for every [data-track] CTA: one listener, no per-component duplicates.
  useEffect(() => {
    if (choice !== "granted") return;
    const on = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-track]");
      if (!el) return;
      const name = el.dataset.track!;
      const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void };
      w.dataLayer?.push({ event: "cta_click", cta: name });
      if (!gtm) w.gtag?.("event", "cta_click", { cta: name });
    };
    document.addEventListener("click", on);
    return () => document.removeEventListener("click", on);
  }, [choice, gtm]);

  const decide = (v: "granted" | "denied") => { localStorage.setItem(KEY, v); setChoice(v); };

  return (
    <>
      {any && choice === "granted" && (
        <>
          {gtm ? (
            <Script id="gtm" nonce={nonce} strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}</Script>
          ) : (ga4 || ads) ? (
            <>
              <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4 || ads}`} nonce={nonce} strategy="afterInteractive" />
              <Script id="gtag" nonce={nonce} strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());${ga4 ? `gtag('config','${ga4}');` : ""}${ads ? `gtag('config','${ads}');` : ""}`}</Script>
            </>
          ) : null}
          {pixel && !gtm && (
            <Script id="meta-pixel" nonce={nonce} strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}</Script>
          )}
        </>
      )}
      {any && cfg.consentRequired && choice === null && (
        <div role="dialog" aria-label="Cookie consent" className="fixed inset-x-3 bottom-20 z-50 mx-auto max-w-xl rounded-2xl border border-line bg-white p-4 shadow-lift md:bottom-6 md:left-6 md:right-auto md:mx-0">
          <p className="text-sm text-body">We use cookies to measure how the site is used and to improve our ads. You can accept or decline; the site works either way.</p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => decide("granted")} className="btn btn-primary btn-sm !pr-5">Accept</button>
            <button type="button" onClick={() => decide("denied")} className="btn btn-secondary btn-sm !pr-5">Decline</button>
          </div>
        </div>
      )}
    </>
  );
}
