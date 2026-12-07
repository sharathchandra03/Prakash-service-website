import { demoteH1, withHeadingIds } from "@/lib/html";

/** Renders sanitised article HTML (sanitised when saved). Typography lives in .prose-article (globals.css). */
export function ArticleBody({ html }: { html: string }) {
  const { html: withIds } = withHeadingIds(demoteH1(html));
  return <div className="prose-article" dangerouslySetInnerHTML={{ __html: withIds }} />;
}
