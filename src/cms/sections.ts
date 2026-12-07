import { buildSchema, emptyContent, type Field, type Link, type Img } from "./fields";
import { ICON_NAMES } from "./icons";

export type SectionType =
  | "hero"
  | "page_hero"
  | "stats"
  | "services_grid"
  | "service_groups"
  | "price_table"
  | "steps"
  | "feature_cards"
  | "service_modes"
  | "brands"
  | "testimonials"
  | "faq"
  | "cta_banner"
  | "contact_form"
  | "quick_contact"
  | "blog_feed";

const iconOptions = ICON_NAMES.map((v) => ({ value: v, label: v.replace(/-/g, " ") }));
const HL = "Wrap the word you want in blue in *asterisks*, e.g. Your Device, *Fixed* Today. Start a new line with Enter.";

const eyebrow = (controls: string): Field => ({
  kind: "text",
  name: "eyebrow",
  label: "Small label above the heading",
  controls,
  max: 80,
});
const heading = (controls: string): Field => ({
  kind: "text",
  name: "heading",
  label: "Heading",
  controls,
  max: 160,
});
const intro: Field = { kind: "textarea", name: "intro", label: "Intro paragraph", controls: "Text under the heading", rows: 2, max: 500 };

export interface SectionDef {
  type: SectionType;
  label: string;
  description: string;
  fields: Field[];
}

export const SECTIONS: Record<SectionType, SectionDef> = {
  hero: {
    type: "hero",
    label: "Home hero",
    description: "The big opening area of the home page with the phone illustration.",
    fields: [
      { kind: "text", name: "eyebrow", label: "Small label above the headline", controls: "Pill above the headline", max: 80 },
      { kind: "textarea", name: "headline", label: "Main headline", help: HL, controls: "Giant headline", rows: 2, max: 120 },
      { kind: "textarea", name: "sub", label: "Description", controls: "Paragraph under the headline", rows: 3, max: 400 },
      { kind: "link", name: "primaryCta", label: "Main button", controls: "Solid blue button", help: "Label and where it goes. Use #contact to jump to the booking form." },
      { kind: "link", name: "secondaryCta", label: "Second button", controls: "Outlined button next to the main one" },
      { kind: "strings", name: "trust", label: "Trust points", itemLabel: "Trust point", controls: "Ticks under the buttons", max: 40, maxItems: 5 },
      {
        kind: "list", name: "badges", label: "Floating badges on the phone", itemLabel: "Badge", titleField: "label", controls: "Small cards around the phone", maxItems: 3,
        fields: [
          { kind: "text", name: "value", label: "Big value", max: 12 },
          { kind: "text", name: "label", label: "Caption", max: 30 },
        ],
      },
      { kind: "text", name: "diagTitle", label: "Phone screen title", controls: "Title inside the phone illustration", max: 40 },
      {
        kind: "list", name: "diagChecks", label: "Phone screen checklist", itemLabel: "Step", titleField: "label", controls: "Checklist inside the phone", maxItems: 6,
        fields: [
          { kind: "text", name: "label", label: "Step", max: 40 },
          { kind: "select", name: "state", label: "State", options: [{ value: "done", label: "Done" }, { value: "active", label: "In progress" }, { value: "todo", label: "Waiting" }] },
        ],
      },
      { kind: "text", name: "diagEta", label: "Ready-by text", controls: "Line at the bottom of the phone", max: 40, help: "Example: Ready: Today 4 PM" },
    ],
  },
  page_hero: {
    type: "page_hero",
    label: "Page header",
    description: "The opening banner of an inner page.",
    fields: [
      { kind: "text", name: "eyebrow", label: "Small label above the headline", controls: "Pill above the headline", max: 80 },
      { kind: "textarea", name: "headline", label: "Page headline (H1)", help: HL, controls: "Main page title", rows: 2, max: 120 },
      { kind: "textarea", name: "sub", label: "Description", controls: "Paragraph under the headline", rows: 3, max: 500 },
      { kind: "link", name: "primaryCta", label: "Main button", controls: "Solid blue button", help: "Leave the label empty to hide the button." },
      { kind: "link", name: "secondaryCta", label: "Second button", controls: "Outlined button", help: "Leave the label empty to hide the button." },
      {
        kind: "select", name: "visual", label: "Animated graphic beside the headline", controls: "Right side of the page header",
        help: "Orbit: rotating device icons. Floating cards: uses the highlight items below. Step path: uses the graphic labels. Latest articles: your newest blog posts. Contact cards: call, WhatsApp, email and map (links come from Settings).",
        options: [
          { value: "none", label: "None (text only)" }, { value: "orbit", label: "Orbit of devices" }, { value: "stack", label: "Floating cards (from highlights)" },
          { value: "path", label: "Step path (from graphic labels)" }, { value: "articles", label: "Latest blog articles" }, { value: "channels", label: "Contact cards (from highlights)" },
        ],
      },
      { kind: "strings", name: "visualItems", label: "Graphic labels (for the step path)", itemLabel: "Label", max: 30, maxItems: 5, controls: "Step names in the animated path", help: "Example: Book, Diagnose, Repair, Collect" },
      {
        kind: "list", name: "highlights", label: "Highlight items", itemLabel: "Item", titleField: "value", controls: "Fact row under the buttons, or the floating/contact cards", maxItems: 6,
        fields: [
          { kind: "text", name: "value", label: "Value", max: 40 },
          { kind: "text", name: "label", label: "Caption", max: 40 },
        ],
      },
    ],
  },
  stats: {
    type: "stats",
    label: "Statistics",
    description: "Animated number counters.",
    fields: [
      eyebrow("Label above the numbers"),
      { kind: "text", name: "heading", label: "Heading (optional)", controls: "Title above the numbers", max: 160 },
      {
        kind: "list", name: "items", label: "Numbers", itemLabel: "Number", titleField: "label", maxItems: 6, controls: "Each counter",
        fields: [
          { kind: "number", name: "end", label: "Number", step: 0.1, min: 0 },
          { kind: "text", name: "prefix", label: "Before the number", max: 4 },
          { kind: "text", name: "suffix", label: "After the number", max: 6, help: "Examples: + or K+ or M+ or ★ or %" },
          { kind: "number", name: "decimals", label: "Decimal places", min: 0, max: 2 },
          { kind: "text", name: "label", label: "Caption", max: 60 },
        ],
      },
    ],
  },
  services_grid: {
    type: "services_grid",
    label: "Service cards",
    description: "Cards for each device type, with issues and a starting price.",
    fields: [
      eyebrow("Label above the heading"),
      heading("Section title"),
      intro,
      {
        kind: "list", name: "items", label: "Service cards", itemLabel: "Card", titleField: "title", maxItems: 12, controls: "One card each",
        fields: [
          { kind: "text", name: "title", label: "Card title", max: 60 },
          { kind: "select", name: "icon", label: "Icon", options: iconOptions },
          { kind: "strings", name: "issues", label: "Issues we fix", itemLabel: "Issue", max: 60, maxItems: 10 },
          { kind: "text", name: "price", label: "Starting price", max: 20, help: "Example: ₹2,500" },
          { kind: "link", name: "cta", label: "Card button" },
          { kind: "boolean", name: "featured", label: "Make this the large featured card" },
        ],
      },
    ],
  },
  service_groups: {
    type: "service_groups",
    label: "Service lists",
    description: "Groups of services with description and price (services page).",
    fields: [
      {
        kind: "list", name: "groups", label: "Groups", itemLabel: "Group", titleField: "heading", maxItems: 8, controls: "Each titled block",
        fields: [
          { kind: "text", name: "id", label: "Anchor id", max: 40, help: "Used for links like /services#mobile-repair. Letters, numbers and dashes." },
          { kind: "select", name: "icon", label: "Icon", options: iconOptions },
          { kind: "text", name: "heading", label: "Group heading", max: 100 },
          { kind: "textarea", name: "intro", label: "Group intro", rows: 2, max: 400 },
          {
            kind: "list", name: "items", label: "Services", itemLabel: "Service", titleField: "title", maxItems: 20,
            fields: [
              { kind: "text", name: "title", label: "Service name", max: 80 },
              { kind: "textarea", name: "text", label: "Description", rows: 3, max: 400 },
              { kind: "text", name: "price", label: "Price", max: 30, help: "Example: From ₹2,500" },
            ],
          },
        ],
      },
    ],
  },
  price_table: {
    type: "price_table",
    label: "Price table",
    description: "Starting-from prices in a table (cards on mobile).",
    fields: [
      eyebrow("Label above the heading"),
      heading("Section title"),
      intro,
      {
        kind: "list", name: "rows", label: "Rows", itemLabel: "Row", titleField: "service", maxItems: 30, controls: "Each table row",
        fields: [
          { kind: "text", name: "service", label: "Service", max: 80 },
          { kind: "text", name: "device", label: "Device type", max: 60 },
          { kind: "text", name: "price", label: "Starting price", max: 30 },
          { kind: "text", name: "time", label: "Typical time", max: 40 },
          { kind: "boolean", name: "popular", label: "Mark as Popular" },
        ],
      },
      { kind: "textarea", name: "note", label: "Note under the table", rows: 2, max: 400 },
    ],
  },
  steps: {
    type: "steps",
    label: "Process steps",
    description: "Numbered steps. Each step can have bullet points.",
    fields: [
      eyebrow("Label above the heading"),
      heading("Section title"),
      intro,
      {
        kind: "list", name: "items", label: "Steps", itemLabel: "Step", titleField: "title", maxItems: 8, controls: "Numbered in order",
        fields: [
          { kind: "text", name: "title", label: "Step title", max: 80 },
          { kind: "select", name: "icon", label: "Icon", options: iconOptions },
          { kind: "textarea", name: "text", label: "Description", rows: 3, max: 500 },
          { kind: "strings", name: "bullets", label: "Bullet points (optional)", itemLabel: "Bullet", max: 160, maxItems: 8 },
        ],
      },
    ],
  },
  feature_cards: {
    type: "feature_cards",
    label: "Feature cards",
    description: "A grid of reasons, benefits or tips.",
    fields: [
      eyebrow("Label above the heading"),
      heading("Section title"),
      intro,
      {
        kind: "list", name: "items", label: "Cards", itemLabel: "Card", titleField: "title", maxItems: 12, controls: "One card each",
        fields: [
          { kind: "text", name: "title", label: "Title", max: 80 },
          { kind: "select", name: "icon", label: "Icon", options: iconOptions },
          { kind: "textarea", name: "text", label: "Description", rows: 3, max: 400 },
        ],
      },
    ],
  },
  service_modes: {
    type: "service_modes",
    label: "Service options",
    description: "Walk-in, pick-up and on-site options.",
    fields: [
      eyebrow("Label above the heading"),
      heading("Section title"),
      intro,
      {
        kind: "list", name: "items", label: "Options", itemLabel: "Option", titleField: "title", maxItems: 4, controls: "One card each",
        fields: [
          { kind: "text", name: "title", label: "Title", max: 60 },
          { kind: "select", name: "icon", label: "Icon", options: iconOptions },
          { kind: "text", name: "badge", label: "Badge (optional)", max: 24, help: "Example: Most Popular" },
          { kind: "textarea", name: "text", label: "Description", rows: 3, max: 400 },
          { kind: "strings", name: "bullets", label: "Bullet points (optional)", itemLabel: "Bullet", max: 120, maxItems: 8 },
          { kind: "link", name: "cta", label: "Button (optional)", help: "Leave the label empty to hide." },
        ],
      },
    ],
  },
  brands: {
    type: "brands",
    label: "Brands",
    description: "Scrolling list of brand names.",
    fields: [
      eyebrow("Label above the heading"),
      heading("Section title"),
      { kind: "strings", name: "items", label: "Brand names", itemLabel: "Brand", max: 40, maxItems: 40, controls: "Scrolling strip" },
    ],
  },
  testimonials: {
    type: "testimonials",
    label: "Testimonials",
    description: "Customer reviews.",
    fields: [
      eyebrow("Label above the heading"),
      heading("Section title"),
      intro,
      {
        kind: "list", name: "items", label: "Reviews", itemLabel: "Review", titleField: "name", maxItems: 12, controls: "One card each",
        fields: [
          { kind: "textarea", name: "text", label: "Review text", rows: 4, max: 600 },
          { kind: "text", name: "name", label: "Customer name", max: 60 },
          { kind: "text", name: "location", label: "Area", max: 60 },
          { kind: "number", name: "rating", label: "Stars (1 to 5)", min: 1, max: 5 },
        ],
      },
    ],
  },
  faq: {
    type: "faq",
    label: "FAQ",
    description: "Questions and answers. Also added to Google as FAQ structured data.",
    fields: [
      eyebrow("Label above the heading"),
      heading("Section title"),
      intro,
      { kind: "link", name: "cta", label: "Button beside the heading (optional)", help: "Leave the label empty to hide." },
      {
        kind: "list", name: "items", label: "Questions", itemLabel: "Question", titleField: "q", maxItems: 30, controls: "Accordion rows",
        fields: [
          { kind: "text", name: "q", label: "Question", max: 200 },
          { kind: "textarea", name: "a", label: "Answer", rows: 4, max: 1200, help: "Write a complete answer in plain sentences. Search engines quote it." },
        ],
      },
    ],
  },
  cta_banner: {
    type: "cta_banner",
    label: "Call-to-action banner",
    description: "Closing banner with buttons.",
    fields: [
      eyebrow("Label above the heading"),
      heading("Banner heading"),
      { kind: "textarea", name: "text", label: "Text", rows: 3, max: 400 },
      { kind: "link", name: "primaryCta", label: "Main button" },
      { kind: "link", name: "secondaryCta", label: "Second button", help: "Leave the label empty to hide." },
    ],
  },
  contact_form: {
    type: "contact_form",
    label: "Booking form",
    description: "The repair booking form. Submissions appear in Enquiries. Phone, email and address come from Settings.",
    fields: [
      eyebrow("Label above the heading"),
      heading("Section title"),
      intro,
      { kind: "text", name: "formTitle", label: "Form title", max: 100 },
      { kind: "strings", name: "deviceOptions", label: "Device choices", itemLabel: "Device", max: 60, maxItems: 30, controls: "Device dropdown" },
      { kind: "strings", name: "modeOptions", label: "Service mode choices", itemLabel: "Mode", max: 80, maxItems: 6, controls: "Service dropdown" },
      { kind: "text", name: "submitLabel", label: "Submit button text", max: 40 },
      { kind: "text", name: "successMessage", label: "Message after sending", max: 200 },
      { kind: "boolean", name: "showDetails", label: "Show contact details next to the form" },
      { kind: "text", name: "detailsHeading", label: "Contact details heading", max: 60 },
    ],
  },
  quick_contact: {
    type: "quick_contact",
    label: "Quick contact cards",
    description: "Call, WhatsApp and map cards. Values come from Settings.",
    fields: [eyebrow("Label above the heading"), heading("Section title")],
  },
  blog_feed: {
    type: "blog_feed",
    label: "Blog articles",
    description: "Latest published articles with search, category filter and pagination.",
    fields: [
      eyebrow("Label above the heading"),
      heading("Section title"),
      intro,
      { kind: "number", name: "perPage", label: "Articles per page", min: 3, max: 24, controls: "Pagination" },
    ],
  },
};

export const SECTION_LIST = Object.values(SECTIONS);

export function isSectionType(t: string): t is SectionType {
  return t in SECTIONS;
}
export function validateSection(type: SectionType, content: unknown) {
  return buildSchema(SECTIONS[type].fields).safeParse(content);
}
export function defaultContent(type: SectionType) {
  return emptyContent(SECTIONS[type].fields);
}

/** Typed shapes consumed by the public components. */
export type CardLink = Link;
export type { Img };
