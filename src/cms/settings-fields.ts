import type { Field } from "./fields";
import { SETTINGS } from "./seed-data";

export type Settings = typeof SETTINGS;
export type SettingsKey = keyof Settings;

export interface SettingsGroup {
  key: SettingsKey;
  label: string;
  description: string;
  /** Only Super Admins may edit/see this group (it can hold integration identifiers). */
  superOnly?: boolean;
  fields: Field[];
}

export const SETTINGS_GROUPS: SettingsGroup[] = [
  {
    key: "company", label: "Company & logo", description: "Name, logo and favicon used in the header, footer and browser tab.",
    fields: [
      { kind: "text", name: "name", label: "Company name", controls: "Page titles, footer, structured data", max: 80 },
      { kind: "text", name: "logoMain", label: "Logo text, first part", controls: "Header logo (used when no logo image is set)", max: 30 },
      { kind: "text", name: "logoAccent", label: "Logo text, blue part", controls: "Header logo", max: 30, help: "Keep the leading space if you want a gap between the two parts." },
      { kind: "text", name: "tagline", label: "Tagline", max: 120 },
      { kind: "number", name: "foundedYear", label: "Year established", min: 1900, max: 2100 },
      { kind: "image", name: "logo", label: "Logo image (optional)", help: "Replaces the text logo. Wide PNG or SVG works best." },
      { kind: "image", name: "favicon", label: "Favicon", help: "Square image, at least 64×64." },
    ],
  },
  {
    key: "contact", label: "Contact & hours", description: "Used in the header, footer, booking form, floating buttons, copy tokens and Google local-business data.",
    fields: [
      { kind: "text", name: "phoneDisplay", label: "Phone number (as shown)", controls: "Everywhere the number is displayed", max: 30, help: "Example: +91 7676 400 900" },
      { kind: "text", name: "phoneTel", label: "Phone number (for tap-to-call)", max: 20, help: "Digits with country code, no spaces. Example: +917676400900" },
      { kind: "text", name: "whatsapp", label: "WhatsApp number", max: 20, help: "Digits only with country code, no + sign. Example: 917676400900" },
      { kind: "text", name: "whatsappMessage", label: "WhatsApp pre-filled message", max: 200 },
      { kind: "text", name: "email", label: "Email address", max: 120 },
      { kind: "textarea", name: "address", label: "Full address", rows: 3, max: 300, help: "One line per row. Shown on the contact page and footer." },
      { kind: "text", name: "addressShort", label: "Short address", max: 150, controls: "Footer" },
      { kind: "text", name: "locality", label: "Area / locality", max: 60 },
      { kind: "text", name: "city", label: "City", max: 60 },
      { kind: "text", name: "region", label: "State", max: 60 },
      { kind: "text", name: "postalCode", label: "PIN code", max: 12 },
      { kind: "text", name: "country", label: "Country code", max: 2, help: "Two letters, e.g. IN" },
      { kind: "text", name: "mapUrl", label: "Google Maps link", max: 400 },
      { kind: "text", name: "hoursSummary", label: "Business hours (as shown)", max: 80 },
      { kind: "text", name: "hoursNote", label: "Hours note", max: 80 },
      { kind: "text", name: "opens", label: "Opening time (24h)", max: 5, help: "Used for Google. Example: 10:00" },
      { kind: "text", name: "closes", label: "Closing time (24h)", max: 5, help: "Example: 20:00" },
    ],
  },
  {
    key: "social", label: "Social media", description: "Leave empty to hide an icon.",
    fields: [
      { kind: "text", name: "instagram", label: "Instagram URL", max: 300 },
      { kind: "text", name: "facebook", label: "Facebook URL", max: 300 },
      { kind: "text", name: "youtube", label: "YouTube URL", max: 300 },
      { kind: "text", name: "x", label: "X (Twitter) URL", max: 300 },
    ],
  },
  {
    key: "header", label: "Header button", description: "The main button in the top navigation.",
    fields: [
      { kind: "text", name: "ctaLabel", label: "Button text", max: 40 },
      { kind: "text", name: "ctaHref", label: "Button link", max: 300 },
    ],
  },
  {
    key: "footer", label: "Footer", description: "Footer text. Use {{year}} and {{company}} in the copyright line.",
    fields: [
      { kind: "textarea", name: "blurb", label: "About text", rows: 3, max: 300 },
      { kind: "text", name: "servicesHeading", label: "Services column title", max: 40 },
      { kind: "text", name: "linksHeading", label: "Links column title", max: 40 },
      { kind: "text", name: "contactHeading", label: "Contact column title", max: 40 },
      { kind: "text", name: "copyright", label: "Copyright line", max: 200 },
      { kind: "textarea", name: "disclaimer", label: "Disclaimer", rows: 2, max: 300 },
    ],
  },
  {
    key: "seo", label: "Default SEO", description: "Fallbacks used when a page or article has no SEO title/description of its own.",
    fields: [
      { kind: "text", name: "siteUrl", label: "Website address", max: 200, help: "The final public address, with https:// and no trailing slash. Used for canonical links and the sitemap." },
      { kind: "text", name: "siteName", label: "Site name", max: 80 },
      { kind: "text", name: "titleSuffix", label: "Title ending", max: 80, help: "Added to page titles. Example:  | Prakash Service Center" },
      { kind: "textarea", name: "defaultDescription", label: "Default description", rows: 3, max: 200 },
      { kind: "image", name: "ogImage", label: "Default share image", help: "1200×630 image shown when a link is shared." },
      { kind: "text", name: "locale", label: "Locale", max: 10 },
    ],
  },
  {
    key: "analytics", label: "Analytics & tracking", description: "Tracking scripts load only after a visitor accepts cookies (when consent is on).", superOnly: true,
    fields: [
      { kind: "text", name: "ga4Id", label: "Google Analytics 4 ID", max: 20, help: "Starts with G-" },
      { kind: "text", name: "gtmId", label: "Google Tag Manager ID", max: 20, help: "Starts with GTM-. If set, GA4 should be configured inside GTM to avoid double counting." },
      { kind: "text", name: "metaPixelId", label: "Meta Pixel ID", max: 20 },
      { kind: "text", name: "googleAdsId", label: "Google Ads ID", max: 20, help: "Starts with AW-" },
      { kind: "text", name: "googleAdsLabel", label: "Google Ads conversion label", max: 60 },
      { kind: "text", name: "gscVerification", label: "Search Console verification code", max: 100, help: "Only the content value of the meta tag." },
      { kind: "boolean", name: "consentRequired", label: "Ask visitors for cookie consent before tracking" },
    ],
  },
  {
    key: "forms", label: "Booking form delivery", description: "Where new enquiries are sent besides the admin Enquiries list.", superOnly: true,
    fields: [
      { kind: "text", name: "notifyEmail", label: "Notification email", max: 120, help: "Needs SMTP settings in the server environment (see setup guide)." },
      { kind: "text", name: "webhookUrl", label: "Webhook URL", max: 500, help: "Receives each enquiry as JSON (n8n, Zapier, Google Sheets script, CRM). Only https:// addresses." },
      { kind: "text", name: "successMessage", label: "Default success message", max: 200 },
    ],
  },
];
