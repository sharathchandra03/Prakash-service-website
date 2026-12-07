import type { Settings } from "./settings-fields";

/** {{token}} values taken from Settings so a phone/email change updates every mention. */
export function tokenMap(s: Settings): Record<string, string> {
  return {
    phone: s.contact.phoneDisplay,
    phone_tel: s.contact.phoneTel,
    whatsapp: s.contact.whatsapp,
    email: s.contact.email,
    company: s.company.name,
    map_url: s.contact.mapUrl,
    hours: s.contact.hoursSummary,
    year: String(new Date().getFullYear()),
  };
}
export function applyTokensToString(text: string, map: Record<string, string>): string {
  return text.replace(/\{\{([a-z_]+)\}\}/g, (m, k: string) => (k in map ? map[k] : m));
}
export function applyTokens<T>(value: T, map: Record<string, string>): T {
  if (typeof value === "string") return applyTokensToString(value, map) as T;
  if (Array.isArray(value)) return value.map((v) => applyTokens(v, map)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, applyTokens(v, map)])) as T;
  }
  return value;
}
