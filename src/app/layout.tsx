import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import { getSettings } from "@/cms/public";
import { siteUrl } from "@/lib/seo";
import { MotionProvider } from "@/components/motion/provider";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

export const viewport: Viewport = { themeColor: "#0EA5E9", width: "device-width", initialScale: 1 };

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const fav = s.company.favicon.src;
  return {
    metadataBase: new URL(siteUrl(s)),
    applicationName: s.company.name,
    icons: fav ? { icon: fav, apple: fav } : { icon: "/icon.svg" },
    verification: s.analytics.gscVerification ? { google: s.analytics.gscVerification } : undefined,
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${sans.variable}`}>
      <body>
        <noscript><style>{`[style*="opacity: 0"]{opacity:1!important;transform:none!important}.hero-word,.hero-rise{opacity:1!important}`}</style></noscript>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
