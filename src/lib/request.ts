import crypto from "node:crypto";

export function clientIp(req: Request): string {
  const xf = req.headers.get("x-forwarded-for");
  return (xf ? xf.split(",")[0] : req.headers.get("x-real-ip") ?? "unknown").trim();
}
export function hashIp(ip: string): string {
  return crypto.createHash("sha256").update((process.env.IP_HASH_SALT ?? "ps-salt") + ip).digest("hex").slice(0, 32);
}
/** Same-origin check for state-changing API routes (defence in depth alongside SameSite cookies). */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
/** Blocks webhook targets that point at the server's own network. */
export function isPublicHttpsUrl(u: string): boolean {
  try {
    const url = new URL(u);
    if (url.protocol !== "https:") return false;
    const h = url.hostname;
    if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal")) return false;
    if (/^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.|\[?::1\]?$|\[?f[cd])/i.test(h)) return false;
    return true;
  } catch {
    return false;
  }
}
