"use client";
/**
 * Single entry point for conversion/interaction events. Pushes to dataLayer (GTM), gtag (GA4/Ads) and fbq (Meta).
 * Each eventId fires once per page-load, which prevents duplicate conversions on re-renders or double clicks.
 */
type W = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void; __fired?: Set<string> };

export function track(event: string, params: Record<string, unknown> = {}, eventId?: string) {
  const w = window as W;
  w.__fired ??= new Set();
  if (eventId) {
    if (w.__fired.has(eventId)) return;
    w.__fired.add(eventId);
  }
  w.dataLayer?.push({ event, ...params, event_id: eventId });
  w.gtag?.("event", event, params);
  if (event === "generate_lead") w.fbq?.("track", "Lead", {}, eventId ? { eventID: eventId } : undefined);
}

const KEY = "ps_attr";
const PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid", "gbraid", "wbraid"];
/** Keeps campaign parameters for the whole visit so they reach the enquiry even after navigating. */
export function captureAttribution() {
  try {
    const q = new URLSearchParams(window.location.search);
    const found: Record<string, string> = {};
    for (const p of PARAMS) { const v = q.get(p); if (v) found[p] = v.slice(0, 200); }
    if (Object.keys(found).length) {
      const prev = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
      sessionStorage.setItem(KEY, JSON.stringify({ ...prev, ...found }));
    }
    if (!sessionStorage.getItem(KEY + "_ref") && document.referrer) sessionStorage.setItem(KEY + "_ref", document.referrer.slice(0, 200));
  } catch {}
}
export function readAttribution(): Record<string, string> {
  try {
    const a = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
    const ref = sessionStorage.getItem(KEY + "_ref");
    return ref ? { ...a, referrer: ref } : a;
  } catch { return {}; }
}
