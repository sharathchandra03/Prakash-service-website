import { NextResponse, type NextRequest } from "next/server";

const dev = process.env.NODE_ENV !== "production";
// Only force https upgrades when the site is actually served over https (not on http://localhost test runs).
const upgrade = !dev && (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://");

function csp(nonce: string) {
  return [
    "default-src 'self'",
    // 'strict-dynamic' lets the nonce'd Next.js/analytics loaders pull in their own scripts; everything else inline is blocked.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.doubleclick.net https://www.facebook.com https://connect.facebook.net",
    "frame-src https://www.youtube-nocookie.com https://player.vimeo.com https://www.googletagmanager.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    ...(upgrade ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // Fast gate for the admin area: no session cookie, no entry. The real check (DB session, role) runs in the layout and every action.
  const open = pathname === "/admin/login" || pathname.startsWith("/admin/reset/");
  if (pathname.startsWith("/admin") && !open && !req.cookies.has("ps_session")) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  const nonce = btoa(crypto.randomUUID());
  const policy = csp(nonce);
  const headers = new Headers(req.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", policy);
  const res = NextResponse.next({ request: { headers } });
  res.headers.set("Content-Security-Policy", policy);
  if (pathname.startsWith("/admin") || pathname.startsWith("/preview")) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "no-store");
  }
  return res;
}
export const config = {
  matcher: [{ source: "/((?!_next/static|_next/image|icon.svg|media/).*)", missing: [{ type: "header", key: "next-router-prefetch" }, { type: "header", key: "purpose", value: "prefetch" }] }],
};
