import { plainText, wordCount } from "./html";

export type Level = "good" | "warn" | "bad";
export interface Check { id: string; level: Level; title: string; detail: string }
export interface SeoInput { title: string; seoTitle: string; description: string; slug: string; keyword: string; html: string; hasFeaturedImage: boolean; featuredAlt: string }

const STOP = new Set(["a", "an", "the", "and", "or", "of", "to", "in", "on", "for", "with", "is", "are", "your", "you", "how", "what"]);
const fold = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();

function syllables(w: string) {
  const m = w.toLowerCase().replace(/e$/, "").match(/[aeiouy]+/g);
  return Math.max(1, m?.length ?? 1);
}
/** Flesch reading ease (English). Higher is easier. */
export function fleschScore(text: string): number {
  const sentences = Math.max(1, (text.match(/[.!?]+(\s|$)/g) ?? []).length);
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return 0;
  const syl = words.reduce((n, w) => n + syllables(w), 0);
  return Math.round(206.835 - 1.015 * (words.length / sentences) - 84.6 * (syl / words.length));
}

export function seoChecks(i: SeoInput): Check[] {
  const out: Check[] = [];
  const add = (id: string, level: Level, title: string, detail: string) => out.push({ id, level, title, detail });
  const title = (i.seoTitle || i.title).trim();
  const text = plainText(i.html);
  const words = wordCount(i.html);

  if (!title) add("title", "bad", "SEO title missing", "Add a title so searchers know what the article is about.");
  else if (title.length < 30) add("title", "warn", `SEO title is short (${title.length})`, "Titles of 30–60 characters usually display fully and give enough context.");
  else if (title.length > 60) add("title", "warn", `SEO title is long (${title.length})`, "Google may cut it off after about 60 characters.");
  else add("title", "good", `SEO title length is good (${title.length})`, "");

  const d = i.description.trim();
  if (!d) add("desc", "bad", "Meta description missing", "Without one, Google picks text from the page. Write 70–160 characters that make people want to click.");
  else if (d.length < 70) add("desc", "warn", `Meta description is short (${d.length})`, "Aim for 70–160 characters.");
  else if (d.length > 160) add("desc", "warn", `Meta description is long (${d.length})`, "It will probably be truncated in results.");
  else add("desc", "good", `Meta description length is good (${d.length})`, "");

  // Heading structure
  const heads = [...i.html.matchAll(/<h([1-6])[\s>][\s\S]*?<\/h\1>/gi)].map((m) => Number(m[1]));
  if (heads.includes(1)) add("h1", "warn", "H1 inside the article", "The article title is already the page’s H1. Use H2 and below in the body; any H1 is shown as H2.");
  let skipped = false, prev = 1;
  for (const h of heads) { if (h > prev + 1) skipped = true; prev = Math.max(prev, h) === h ? h : h; }
  if (heads.length === 0 && words > 300) add("headings", "warn", "No subheadings", "Break longer articles up with H2 and H3 headings.");
  else if (skipped) add("headings", "warn", "Heading levels are skipped", "Go H2 → H3 → H4 without jumping levels (e.g. H2 straight to H4).");
  else if (heads.length) add("headings", "good", "Heading hierarchy looks right", "");

  // Images
  const imgs = [...i.html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  const noAlt = imgs.filter((t) => !/\balt="[^"]+"/i.test(t)).length;
  if (noAlt) add("alt", "bad", `${noAlt} image${noAlt > 1 ? "s" : ""} without alternative text`, "Describe each image in a few words. It helps accessibility and image search.");
  else if (imgs.length) add("alt", "good", "All images have alternative text", "");
  if (i.hasFeaturedImage && !i.featuredAlt.trim()) add("falt", "bad", "Featured image has no alternative text", "Add it in the Featured image box.");

  // Links
  const links = [...i.html.matchAll(/<a\b[^>]*href="([^"]*)"/gi)].map((m) => m[1]);
  const internal = links.filter((h) => h.startsWith("/") || h.startsWith("#")).length;
  if (words > 200 && internal === 0) add("internal", "warn", "No internal links", "Link to a service or another article (e.g. /services) to help readers and search engines.");
  else if (internal) add("internal", "good", `${internal} internal link${internal > 1 ? "s" : ""}`, "");

  // Slug
  const slug = i.slug;
  const slugWords = slug.split("-").filter(Boolean);
  if (!slug) add("slug", "bad", "URL slug missing", "");
  else if (slug.length > 75 || slugWords.length > 10) add("slug", "warn", "URL slug is long", "Shorter, readable slugs (3–6 words) are easier to share.");
  else if (/\d{5,}/.test(slug) || slugWords.every((w) => STOP.has(w))) add("slug", "warn", "URL slug is not descriptive", "Use the main words of the topic.");
  else add("slug", "good", "URL slug is readable", "");

  // Focus keyword
  const kw = fold(i.keyword);
  if (!kw) add("kw", "warn", "No focus keyword set", "Choose the main phrase people would search for, e.g. “iphone battery replacement bangalore”.");
  else {
    const body = fold(text), first = fold(text.slice(0, 600));
    const hits = body.split(kw).length - 1;
    const density = words ? (hits * kw.split(" ").length * 100) / words : 0;
    add("kw-title", fold(title).includes(kw) ? "good" : "warn", fold(title).includes(kw) ? "Keyword is in the title" : "Keyword is not in the title", fold(title).includes(kw) ? "" : "Try to use it near the start of the SEO title.");
    add("kw-desc", fold(d).includes(kw) ? "good" : "warn", fold(d).includes(kw) ? "Keyword is in the description" : "Keyword is not in the description", "");
    add("kw-slug", slug.replace(/-/g, " ").includes(kw) || kw.split(" ").every((w) => slug.includes(w)) ? "good" : "warn", "Keyword in the URL slug", "");
    add("kw-intro", first.includes(kw) ? "good" : "warn", first.includes(kw) ? "Keyword is in the introduction" : "Keyword is not in the first paragraph", "");
    if (words >= 100) add("kw-density", density > 3 ? "warn" : hits === 0 ? "warn" : "good", `Keyword appears ${hits} time${hits === 1 ? "" : "s"} (${density.toFixed(1)}%)`, density > 3 ? "That may read as keyword stuffing. Use natural wording." : hits === 0 ? "Use the phrase naturally in the body." : "");
  }

  // Readability
  if (words < 300) add("length", "warn", `Short article (${words} words)`, "Thin pages rarely satisfy a search. Cover the topic fully; 600+ words is typical for guides.");
  else add("length", "good", `${words} words`, "");
  if (words >= 50) {
    const score = fleschScore(text);
    add("read", score >= 50 ? "good" : score >= 30 ? "warn" : "bad", `Readability score ${score}`, score >= 50 ? "" : "Use shorter sentences and simpler words.");
    const longParas = [...i.html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].filter((m) => wordCount(m[1]) > 120).length;
    if (longParas) add("paras", "warn", `${longParas} very long paragraph${longParas > 1 ? "s" : ""}`, "Split paragraphs over about 120 words.");
  }
  return out;
}
