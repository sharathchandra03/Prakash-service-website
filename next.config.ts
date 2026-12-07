import type { NextConfig } from "next";

const legacy = ["index", "services", "how-it-works", "why-us", "blog", "contact"];

const config: NextConfig = {
  poweredByHeader: false,
  // Always put <title>/<meta> in the initial <head> (never streamed into <body>) so every crawler and audit sees them.
  htmlLimitedBots: /.*/,
  reactStrictMode: true,
  serverExternalPackages: ["@electric-sql/pglite", "pg", "sharp", "sanitize-html", "bcryptjs", "nodemailer"],
  experimental: { optimizePackageImports: ["lucide-react", "motion"] },
  async redirects() {
    // Old static-site URLs -> clean URLs, permanently (keeps existing search rankings and bookmarks).
    return legacy.map((n) => ({ source: `/${n}.html`, destination: n === "index" ? "/" : `/${n}`, permanent: true }));
  },
  async headers() {
    const common = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    ];
    return [{ source: "/:path*", headers: common }];
  },
};
export default config;
