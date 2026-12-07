"use client";
import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AccordionItem { q: string; a: string }

/** One open at a time. Height animates with grid-template-rows (no layout-thrashing JS). */
export function Accordion({ items }: { items: AccordionItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  return (
    <div className="space-y-3">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={i} className={cn("rounded-2xl border bg-white transition-colors", isOpen ? "border-brand/50 shadow-soft" : "border-line")}>
            <h3>
              <button
                type="button"
                id={`${base}-b${i}`}
                aria-expanded={isOpen}
                aria-controls={`${base}-p${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full min-h-14 items-center justify-between gap-4 px-5 py-4 text-left font-display text-[1.05rem] font-bold tracking-tight text-ink"
              >
                <span>{it.q}</span>
                <span className={cn("grid size-8 shrink-0 place-items-center rounded-full bg-brand-tint text-brand-deep transition-transform duration-300", isOpen && "rotate-45")}>
                  <Plus size={18} aria-hidden />
                </span>
              </button>
            </h3>
            <div
              id={`${base}-p${i}`}
              role="region"
              aria-labelledby={`${base}-b${i}`}
              className={cn("grid transition-[grid-template-rows] duration-300 ease-[var(--ease-out-expo)]", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 text-[0.98rem] text-body">{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
