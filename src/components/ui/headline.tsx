import { Fragment } from "react";

/** Turns "Your Device,\n*Fixed* Today." into lines and highlighted words. */
export function parseHeadline(text: string) {
  return text.split("\n").map((line) => {
    const parts: { t: string; hl: boolean }[] = [];
    line.split(/(\*[^*]+\*)/g).forEach((chunk) => {
      if (!chunk) return;
      if (chunk.startsWith("*") && chunk.endsWith("*")) parts.push({ t: chunk.slice(1, -1), hl: true });
      else parts.push({ t: chunk, hl: false });
    });
    return parts;
  });
}

/** Static headline (used for every section heading). */
export function Headline({ text }: { text: string }) {
  const lines = parseHeadline(text);
  return (
    <>
      {lines.map((parts, li) => (
        <Fragment key={li}>
          {li > 0 && <br className="hidden sm:block" />}
          {li > 0 && <span className="sm:hidden"> </span>}
          {parts.map((p, i) => (p.hl ? <em key={i} className="hl">{p.t}</em> : <Fragment key={i}>{p.t}</Fragment>))}
        </Fragment>
      ))}
    </>
  );
}

/** Hero headline: word-by-word CSS animation (works before hydration, no layout shift). */
export function HeroHeadline({ text }: { text: string }) {
  let n = 0;
  return (
    <>
      {parseHeadline(text).map((parts, li) => (
        <span key={li} className="block">
          {parts.flatMap((p, pi) =>
            p.t.split(/(\s+)/).map((w, wi) => {
              if (/^\s*$/.test(w)) return w ? " " : null;
              const i = n++;
              return (
                <span key={`${pi}-${wi}`} className={p.hl ? "hero-word hl" : "hero-word"} style={{ "--i": i } as React.CSSProperties}>
                  {w}
                </span>
              );
            }),
          )}
        </span>
      ))}
    </>
  );
}
