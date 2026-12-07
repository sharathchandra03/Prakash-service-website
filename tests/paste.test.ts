// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { cleanPastedHtml } from "@/lib/paste-clean";

describe("cleanPastedHtml", () => {
  it("cleans Microsoft Word markup", () => {
    const word = `<html xmlns:o="urn:schemas-microsoft-com:office:office"><body><!--StartFragment--><p class=MsoNormal style='mso-margin-top-alt:auto;font-family:"Calibri"'><span style='font-size:12.0pt;font-weight:bold;mso-bidi-font-weight:normal'>Heading text<o:p></o:p></span></p><p class=MsoListParagraph style='text-indent:-18.0pt;mso-list:l0 level1 lfo1'><span style='mso-list:Ignore'>·<span>&nbsp;&nbsp;</span></span>First item</p><p class=MsoListParagraph>·&nbsp; Second item</p><!--EndFragment--></body></html>`;
    const out = cleanPastedHtml(word);
    expect(out).not.toMatch(/mso|class=|style=|<o:p|Calibri/i);
    expect(out).toContain("<strong>Heading text</strong>");
    expect(out).toMatch(/<ul><li>First item<\/li><li>Second item<\/li><\/ul>/);
  });
  it("cleans Google Docs markup and keeps links", () => {
    const g = `<meta charset='utf-8'><b style="font-weight:normal;" id="docs-internal-guid-1234"><h2 dir="ltr" style="line-height:1.38"><span style="font-size:16pt;font-weight:700;">Why repair</span></h2><p dir="ltr"><span style="font-weight:400;">Visit </span><a href="https://example.com/x" style="text-decoration:none"><span style="color:#1155cc;text-decoration:underline">our site</span></a><span style="font-style:italic"> today</span></p></b>`;
    const out = cleanPastedHtml(g);
    expect(out).not.toMatch(/docs-internal|style=|dir=|<span|<meta/);
    expect(out).toContain("<h2>Why repair</h2>");
    expect(out).toContain('<a href="https://example.com/x">our site</a>');
    expect(out).toContain("<em> today</em>");
  });
  it("keeps tables and ChatGPT-style markdown HTML", () => {
    const out = cleanPastedHtml(`<h3 class="x">Steps</h3><ol start="1"><li><p>Turn it off</p></li></ol><table><thead><tr><th>A</th></tr></thead><tbody><tr><td><p>1</p></td></tr></tbody></table>`);
    expect(out).toContain("<h3>Steps</h3>");
    expect(out).toContain("<table>");
    expect(out).toContain("<td>1</td>");
  });
  it("drops unsafe links, local images and scripts", () => {
    const out = cleanPastedHtml(`<p><a href="javascript:alert(1)">x</a><img src="file:///C:/a.png"><img src="https://ex.com/a.png" alt="ok"><script>1</script></p>`);
    expect(out).not.toMatch(/javascript|file:|<script/);
    expect(out).toContain('src="https://ex.com/a.png"');
  });
});
