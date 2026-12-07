import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { isExternal, safeHref } from "@/lib/safe-url";

interface Props {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "light";
  size?: "md" | "sm";
  className?: string;
  event?: string;
}
/** Button-in-button CTA. Renders nothing-safe links only (see safeHref). */
export function CtaLink({ href, children, variant = "primary", size = "md", className, event }: Props) {
  const h = safeHref(href);
  const cls = cn("btn", variant === "primary" && "btn-primary", variant === "secondary" && "btn-secondary", variant === "light" && "btn-light", size === "sm" && "btn-sm", className);
  const inner = (
    <>
      <span>{children}</span>
      <span className="btn-pill"><ArrowUpRight size={18} aria-hidden /></span>
    </>
  );
  const track = event ? { "data-track": event } : {};
  if (/^(tel:|mailto:)/i.test(h) || isExternal(h)) {
    return (
      <a href={h} className={cls} {...track} {...(isExternal(h) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {inner}
      </a>
    );
  }
  return <Link href={h} className={cls} {...track}>{inner}</Link>;
}
