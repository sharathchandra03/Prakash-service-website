/** Allow-list for any URL an admin can type into a field. Blocks javascript:, data:, vbscript: etc. */
const OK = /^(\/(?!\/)|#|https:\/\/|http:\/\/|tel:\+?[0-9 ()-]+$|mailto:[^\s]+$)/i;

export function isSafeHref(v: string): boolean {
  // {{tokens}} are expanded from Settings at render time (and Settings values are validated too).
  const s = v.trim().replace(/^\{\{map_url\}\}$/, "https://example.com").replace(/\{\{[a-z_]+\}\}/g, "1");
  if (s === "") return true;
  return OK.test(s) && !/[\u0000-\u001f]/.test(s);
}
export function safeHref(v: string | undefined | null, fallback = "#"): string {
  return v && isSafeHref(v) && v.trim() !== "" ? v.trim() : fallback;
}
export function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}
