import { SiteChrome } from "@/components/site/chrome";
import { Analytics } from "@/components/site/analytics";
import { headers } from "next/headers";
import { getSettings } from "@/cms/public";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, nonce] = await Promise.all([getSettings(), headers().then((h) => h.get("x-nonce") ?? undefined)]);
  return (
    <>
      <SiteChrome>{children}</SiteChrome>
      <Analytics cfg={s.analytics} nonce={nonce} />
    </>
  );
}
