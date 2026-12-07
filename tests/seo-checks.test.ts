import { describe, expect, it } from "vitest";
import { seoChecks, fleschScore } from "@/lib/seo-checks";

const base = { title: "iPhone battery replacement in Bangalore", seoTitle: "", description: "", slug: "iphone-battery-replacement", keyword: "iphone battery replacement", html: "", hasFeaturedImage: false, featuredAlt: "" };
const get = (r: ReturnType<typeof seoChecks>, id: string) => r.find((c) => c.id === id);

describe("seoChecks", () => {
  it("flags missing description, missing alt text, skipped headings and absent internal links", () => {
    const html = "<h2>A</h2><h4>B</h4><p>" + "word ".repeat(250) + '</p><img src="/a.png">';
    const r = seoChecks({ ...base, html });
    expect(get(r, "desc")?.level).toBe("bad");
    expect(get(r, "alt")?.level).toBe("bad");
    expect(get(r, "headings")?.level).toBe("warn");
    expect(get(r, "internal")?.level).toBe("warn");
  });
  it("passes a well-formed article", () => {
    const html = `<p>iPhone battery replacement is quick. ${"We explain the steps clearly. ".repeat(40)}</p><h2>Cost</h2><p><a href="/services">See services</a></p><img src="/a.png" alt="technician">`;
    const r = seoChecks({ ...base, seoTitle: "iPhone Battery Replacement in Bangalore: Cost & Time", description: "How much an iPhone battery replacement costs in Bangalore, how long it takes and what warranty you get at our service center.", html });
    expect(get(r, "title")?.level).toBe("good");
    expect(get(r, "desc")?.level).toBe("good");
    expect(get(r, "alt")?.level).toBe("good");
    expect(get(r, "internal")?.level).toBe("good");
    expect(get(r, "kw-title")?.level).toBe("good");
    expect(get(r, "kw-intro")?.level).toBe("good");
  });
  it("warns about keyword stuffing and missing focus keyword", () => {
    const stuffed = "<p>" + "iphone battery replacement ".repeat(60) + "</p>";
    expect(get(seoChecks({ ...base, html: stuffed }), "kw-density")?.level).toBe("warn");
    expect(get(seoChecks({ ...base, keyword: "" }), "kw")?.level).toBe("warn");
  });
  it("scores readability", () => {
    expect(fleschScore("The cat sat. The dog ran. It was fun.")).toBeGreaterThan(80);
    expect(fleschScore("Notwithstanding considerable organisational reconfiguration, institutional responsibilities necessitate comprehensive reconsideration.")).toBeLessThan(10);
  });
});
