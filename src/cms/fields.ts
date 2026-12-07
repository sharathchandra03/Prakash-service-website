import "@/lib/zod-config";
import { z } from "zod";
import { isSafeHref } from "@/lib/safe-url";

/**
 * A section is described once, as a list of Fields. The same description drives
 *  1) the admin form (labels, help text, which part of the site it controls),
 *  2) server-side validation (buildSchema),
 *  3) default content for new sections.
 * That is what keeps every admin control connected to a real frontend component.
 */
interface Base {
  name: string;
  label: string;
  /** Plain-language help shown under the field. */
  help?: string;
  /** Where this appears on the public page, shown as a small tag next to the label. */
  controls?: string;
}
export type Field =
  | (Base & { kind: "text"; max?: number; placeholder?: string })
  | (Base & { kind: "textarea"; max?: number; rows?: number })
  | (Base & { kind: "number"; min?: number; max?: number; step?: number })
  | (Base & { kind: "boolean" })
  | (Base & { kind: "select"; options: { value: string; label: string }[] })
  | (Base & { kind: "link" }) // { label, href }
  | (Base & { kind: "image" }) // { src, alt }
  | (Base & { kind: "strings"; itemLabel: string; max?: number; maxItems?: number })
  | (Base & { kind: "list"; itemLabel: string; titleField: string; fields: Field[]; maxItems?: number });

export type Link = { label: string; href: string };
export type Img = { src: string; alt: string };

const href = z.string().max(500).refine(isSafeHref, "Use a full https:// link, a /page link, #anchor, tel: or mailto:");

function fieldSchema(f: Field): z.ZodTypeAny {
  switch (f.kind) {
    case "text":
      return z.string().max(f.max ?? 300);
    case "textarea":
      return z.string().max(f.max ?? 4000);
    case "number": {
      let n = z.number();
      if (f.min !== undefined) n = n.min(f.min);
      if (f.max !== undefined) n = n.max(f.max);
      return n;
    }
    case "boolean":
      return z.boolean();
    case "select":
      return z.enum(f.options.map((o) => o.value) as [string, ...string[]]);
    case "link":
      return z.object({ label: z.string().max(80), href });
    case "image":
      return z.object({ src: href, alt: z.string().max(300) });
    case "strings":
      return z.array(z.string().max(f.max ?? 300)).max(f.maxItems ?? 50);
    case "list":
      return z.array(buildSchema(f.fields)).max(f.maxItems ?? 50);
  }
}

export function buildSchema(fields: Field[]) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of fields) shape[f.name] = fieldSchema(f);
  return z.object(shape).strip();
}

export function emptyValue(f: Field): unknown {
  switch (f.kind) {
    case "text":
    case "textarea":
      return "";
    case "number":
      return f.min ?? 0;
    case "boolean":
      return false;
    case "select":
      return f.options[0].value;
    case "link":
      return { label: "", href: "" };
    case "image":
      return { src: "", alt: "" };
    case "strings":
    case "list":
      return [];
  }
}
export function emptyContent(fields: Field[]): Record<string, unknown> {
  return Object.fromEntries(fields.map((f) => [f.name, emptyValue(f)]));
}
