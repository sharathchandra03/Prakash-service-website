import { describe, expect, it } from "vitest";
import { toEmbedUrl } from "@/lib/embed";
describe("toEmbedUrl", () => {
  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"],
    ["https://youtu.be/dQw4w9WgXcQ?t=3", "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"],
    ["https://www.youtube.com/shorts/dQw4w9WgXcQ", "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"],
    ["https://vimeo.com/123456789", "https://player.vimeo.com/video/123456789"],
  ])("%s", (i, o) => expect(toEmbedUrl(i)).toBe(o));
  it.each(["http://youtube.com/watch?v=dQw4w9WgXcQ", "https://evil.com/watch?v=dQw4w9WgXcQ", "javascript:alert(1)", "not a url", "https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ"])("rejects %s", (i) => expect(toEmbedUrl(i)).toBeNull());
});
