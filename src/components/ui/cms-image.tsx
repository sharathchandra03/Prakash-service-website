 
import { cn } from "@/lib/utils";

const WIDTHS = [320, 480, 640, 828, 1080, 1440];

/**
 * Images uploaded through the Media Library are served from /media/:id with on-the-fly resizing.
 * Other URLs (external) are rendered as-is. Width/height are required to prevent layout shift.
 */
export function CmsImage({
  src, alt, width, height, sizes = "100vw", priority, className,
}: { src: string; alt: string; width: number; height: number; sizes?: string; priority?: boolean; className?: string }) {
  const local = /^\/media\/[0-9a-f-]{36}/i.test(src);
  const base = local ? src.split("?")[0] : src;
  return (
    <img
      src={local ? `${base}?w=828` : src}
      srcSet={local ? WIDTHS.map((w) => `${base}?w=${w} ${w}w`).join(", ") : undefined}
      sizes={local ? sizes : undefined}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={cn("h-auto max-w-full", className)}
    />
  );
}
