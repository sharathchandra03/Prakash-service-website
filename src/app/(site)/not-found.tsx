import { CtaLink } from "@/components/ui/cta-link";
export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="section-y">
      <div className="container-x max-w-2xl text-center">
        <p className="font-display text-8xl font-extrabold text-brand-tint">404</p>
        <h1 className="h2 mt-2">This page doesn’t exist</h1>
        <p className="lead mx-auto mt-4">The link may be old or mistyped. Here are the places most people are looking for.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <CtaLink href="/">Go to home page</CtaLink>
          <CtaLink href="/services" variant="secondary">View services</CtaLink>
        </div>
      </div>
    </section>
  );
}
