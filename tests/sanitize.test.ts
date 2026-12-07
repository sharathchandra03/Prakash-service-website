import { describe, expect, it } from "vitest";
import { sanitizeArticleHtml, withHeadingIds, readingMinutes, demoteH1 } from "@/lib/html";

describe("sanitizeArticleHtml", () => {
  const bad = [
    `<script>alert(1)</script><p>x</p>`,
    `<img src=x onerror=alert(1)>`,
    `<a href="javascript:alert(1)">x</a>`,
    `<a href="  JaVaScRiPt:alert(1)">x</a>`,
    `<iframe src="https://evil.example/x"></iframe>`,
    `<iframe src="javascript:alert(1)"></iframe>`,
    `<p style="background:url(javascript:alert(1))">x</p>`,
    `<svg onload=alert(1)></svg>`,
    `<form action="/x"><input name=a></form>`,
    `<img src="data:text/html;base64,PHNjcmlwdD4=">`,
    `<div onclick="x()">y</div>`,
    `<object data="x"></object><embed src="x">`,
    `<math><mtext><table><mglyph><style><img src=x onerror=alert(1)>`,
    `<p>a<noscript><p title="</noscript><img src=x onerror=alert(1)>"></noscript>`,
  ];
  it.each(bad)("neutralises %s", (dirty) => {
    const out = sanitizeArticleHtml(dirty).toLowerCase();
    expect(out).not.toMatch(/<script|onerror|onclick|onload|javascript:|<object|<embed|<form|data:text|<svg|<style|evil\.example/);
  });
  it("keeps formatting an article needs", () => {
    const html = `<h2>Title</h2><p><strong>b</strong> <em>i</em> <u>u</u> <a href="https://example.com">link</a></p><ul><li>one</li></ul><table><tbody><tr><td colspan="2">c</td></tr></tbody></table><img src="/media/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa" alt="x">`;
    const out = sanitizeArticleHtml(html);
    for (const t of ["<h2>", "<strong>", "<em>", "<u>", "<ul>", "<li>", "<table>", 'colspan="2"', "alt=\"x\""]) expect(out).toContain(t);
    expect(out).toContain('rel="noopener noreferrer"');
  });
  it("allows YouTube embeds only from approved hosts", () => {
    expect(sanitizeArticleHtml(`<iframe src="https://www.youtube-nocookie.com/embed/abc"></iframe>`)).toContain("youtube-nocookie");
    expect(sanitizeArticleHtml(`<iframe src="https://youtube.evil.com/embed/abc"></iframe>`)).not.toContain("iframe");
  });
  it("keeps safe inline styles, drops unsafe ones", () => {
    const out = sanitizeArticleHtml(`<span style="color:#ff0000;position:fixed;background-image:url(x)">x</span>`);
    expect(out).toContain("color:#ff0000");
    expect(out).not.toMatch(/position|url\(/);
  });
});
describe("article helpers", () => {
  it("adds unique heading ids and builds a table of contents", () => {
    const { html, toc } = withHeadingIds("<h2>Battery tips</h2><p>x</p><h2>Battery tips</h2><h3>Heat &amp; cold</h3>");
    expect(toc.map((t) => t.id)).toEqual(["battery-tips", "battery-tips-1", "heat-cold"]);
    expect(html).toContain('id="battery-tips-1"');
  });
  it("demotes h1 and estimates reading time", () => {
    expect(demoteH1("<h1>x</h1>")).toBe("<h2>x</h2>");
    expect(readingMinutes("<p>" + "word ".repeat(450) + "</p>")).toBe(2);
    expect(readingMinutes("<p>hi</p>")).toBe(1);
  });
});
