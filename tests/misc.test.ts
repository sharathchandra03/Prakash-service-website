import { describe, expect, it } from "vitest";
import { can, ROLE_PERMS, type Perm, type Role } from "@/lib/auth/permissions";
import { enquirySchema } from "@/lib/enquiry-schema";
import { csvCell, enquiryWhere } from "@/lib/enquiry-query";
import { isSafeHref } from "@/lib/safe-url";
import { applyTokens, tokenMap } from "@/cms/tokens";
import { SETTINGS } from "@/cms/seed-data";
import { isPublicHttpsUrl } from "@/lib/request";
import { buildSchema } from "@/cms/fields";
import { SECTIONS } from "@/cms/sections";

describe("role permissions", () => {
  const all = [...ROLE_PERMS.super_admin] as Perm[];
  it("super admin can do everything", () => all.forEach((p) => expect(can("super_admin", p)).toBe(true)));
  it("content editor cannot manage users, read logs or touch integration settings", () => {
    for (const p of ["users.manage", "logs.view", "settings.secret"] as Perm[]) expect(can("content_editor", p)).toBe(false);
    for (const p of ["pages.publish", "blog.publish", "media.manage", "enquiries.view"] as Perm[]) expect(can("content_editor", p)).toBe(true);
  });
  it("blog author can only write drafts and upload media", () => {
    const allowed = new Set<Perm>(["blog.write", "media.upload"]);
    for (const p of all) expect(can("blog_author" as Role, p), p).toBe(allowed.has(p));
  });
});

describe("enquiry validation (shared by browser and server)", () => {
  const ok = { name: "Rahul Sharma", phone: "98765 43210", device: "iPhone", message: "Screen cracked", website: "" };
  it("accepts a valid request and normalises the phone number", () => {
    const r = enquirySchema.safeParse(ok);
    expect(r.success && r.data.phone).toBe("9876543210");
  });
  it.each([
    [{ ...ok, name: "A" }, "name"], [{ ...ok, phone: "123" }, "phone"], [{ ...ok, device: "" }, "device"], [{ ...ok, message: "hi" }, "message"],
    [{ ...ok, email: "not-an-email" }, "email"], [{ ...ok, website: "http://spam.example" }, "website"], [{ ...ok, message: "x".repeat(1001) }, "message"],
  ])("rejects %j", (input, field) => {
    const r = enquirySchema.safeParse(input);
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues.map((i) => i.path[0])).toContain(field);
  });
  it("neutralises spreadsheet formula injection in CSV export", () => {
    expect(csvCell("=HYPERLINK(\"http://evil\")")).toBe("\"'=HYPERLINK(\"\"http://evil\"\")\"");
    expect(csvCell("+91 98765")).toBe("\"'+91 98765\"");
    expect(csvCell('say "hi", ok')).toBe('"say ""hi"", ok"');
  });
  it("builds parameterised enquiry filters (no user input in SQL text)", () => {
    const { w, p } = enquiryWhere({ q: "'; drop table enquiries;--", status: "new", from: "2025-01-01" });
    expect(w).not.toContain("drop");
    expect(p).toContain("'; drop table enquiries;--");
    expect(enquiryWhere({ status: "bogus" }).w).toBe("");
  });
});

describe("links and tokens", () => {
  it.each(["/contact", "#faq", "https://example.com/a?b=1", "tel:+917676400900", "mailto:a@b.co", "tel:{{phone_tel}}", "https://wa.me/{{whatsapp}}", "{{map_url}}", ""])("allows %s", (u) => expect(isSafeHref(u)).toBe(true));
  it.each(["javascript:alert(1)", " JavaScript:alert(1)", "data:text/html,x", "vbscript:x", "//evil.com", "ftp://x", "https://x.com\u0000"])("blocks %s", (u) => expect(isSafeHref(u)).toBe(false));
  it("only public https webhook targets are allowed", () => {
    expect(isPublicHttpsUrl("https://hooks.example.com/x")).toBe(true);
    for (const u of ["http://hooks.example.com", "https://localhost/x", "https://127.0.0.1/x", "https://192.168.1.5/x", "https://169.254.169.254/latest", "https://10.0.0.1", "file:///etc/passwd"]) expect(isPublicHttpsUrl(u), u).toBe(false);
  });
  it("replaces {{tokens}} everywhere from Settings so an edit updates every mention", () => {
    const s = structuredClone(SETTINGS); s.contact.phoneDisplay = "+91 99999 11111"; s.contact.phoneTel = "+919999911111";
    const out = applyTokens({ a: "Call {{phone}}", b: ["tel:{{phone_tel}}", { c: "{{company}} {{unknown}}" }] }, tokenMap(s));
    expect(out).toEqual({ a: "Call +91 99999 11111", b: ["tel:+919999911111", { c: "Prakash Service Center {{unknown}}" }] });
  });
  it("section schemas reject unsafe links from the admin form", () => {
    const schema = buildSchema(SECTIONS.cta_banner.fields);
    const base = { eyebrow: "", heading: "h", text: "t", primaryCta: { label: "Go", href: "/contact" }, secondaryCta: { label: "", href: "" } };
    expect(schema.safeParse(base).success).toBe(true);
    expect(schema.safeParse({ ...base, primaryCta: { label: "Go", href: "javascript:alert(1)" } }).success).toBe(false);
  });
});
