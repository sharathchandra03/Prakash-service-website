import { Header } from "./header-server";
import { Footer } from "./footer";
import { FloatingActions } from "./floating-actions";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-full bg-brand-deep px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <FloatingActions />
    </>
  );
}
