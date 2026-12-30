import { describe, expect, it } from "vitest";
import { renderBlogBlocksToHtml, sanitizeBlogHtml } from "@/lib/blogHtml";
import { createBlogContentBlock } from "@/lib/blogAdmin";

describe("sanitizeBlogHtml", () => {
  it("preserves article formatting and safe links", () => {
    const html = sanitizeBlogHtml('<h1>Page heading</h1><h2>Heading</h2><p><strong>Text</strong> <a href="/blog/test">link</a></p>');
    expect(html).toContain("<h1>Page heading</h1>");
    expect(html).toContain("<h2>Heading</h2>");
    expect(html).toContain('<a href="/blog/test">link</a>');
  });

  it("keeps external new-tab links safe", () => {
    const html = sanitizeBlogHtml('<p><a href="https://www.icbc.com/" target="_blank">ICBC</a></p>');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it("removes executable markup and unsafe attributes", () => {
    const html = sanitizeBlogHtml('<p onclick="alert(1)">Safe</p><script>alert(1)</script><a href="javascript:alert(1)">Bad</a>');
    expect(html).not.toContain("onclick");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("javascript:");
    expect(html).toContain("Safe");
  });

  it("renders structured public blocks with escaped text and safe links", () => {
    const paragraph = { ...createBlogContentBlock("paragraph"), text: "Safe <script>text</script>" };
    const link = {
      ...createBlogContentBlock("link"),
      text: "ICBC",
      linkKind: "external" as const,
      url: "https://www.icbc.com/",
      openInNewTab: true,
    };

    const html = renderBlogBlocksToHtml([paragraph, link]);
    expect(html).toContain("Safe &lt;script&gt;text&lt;/script&gt;");
    expect(html).toContain('href="https://www.icbc.com/"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it("preserves safe inline formatting and links saved in paragraph blocks", () => {
    const paragraph = {
      ...createBlogContentBlock("paragraph"),
      text: "Read the official ICBC guide.",
      html: '<p>Read the <strong>official</strong> <a href="https://www.icbc.com/" target="_blank">ICBC guide</a>.</p>',
    };

    const html = renderBlogBlocksToHtml([paragraph]);
    expect(html).toContain("<strong>official</strong>");
    expect(html).toContain('href="https://www.icbc.com/"');
    expect(html).toContain('rel="noopener noreferrer"');
  });
});

describe("CMS imported article formatting", () => {
  it("preserves responsive images, captions, language and accessible table scrolling", () => {
    const html = sanitizeBlogHtml('<figure class="my-7"><img src="/blog/cover.webp" srcset="/blog/small.webp 480w, /blog/cover.webp 1440w" sizes="100vw" alt="School car" width="1440" height="960"><figcaption>School car photograph</figcaption></figure><h2 id="words">Words</h2><table><thead><tr><th scope="col">Translation</th></tr></thead><tbody><tr><td lang="ur" dir="rtl">اردو</td></tr></tbody></table>');
    expect(html).toContain('srcset="/blog/small.webp 480w, /blog/cover.webp 1440w"');
    expect(html).toContain('width="1440" height="960"');
    expect(html).toContain('<figcaption>School car photograph</figcaption>');
    expect(html).toContain('overflow-x-auto');
    expect(html).toContain('role="region" tabindex="0"');
    expect(html).toContain('scope="col"');
    expect(html).toContain('lang="ur" dir="rtl"');
    expect(html).toContain('id="words"');
    expect(sanitizeBlogHtml(html)).toBe(html);
  });

  it("rejects unsafe images and executable attributes without dropping safe text", () => {
    const html = sanitizeBlogHtml('<img src="javascript:alert(1)"><img src="//evil.example/a"><img src="/\\evil.example/a"><img src="data:image/svg+xml,bad"><img src="/good.webp" srcset="javascript:alert(1) 2x" onerror="alert(1)" style="display:none"><iframe src="/evil">hidden</iframe><p>Keep me</p>');
    expect((html.match(/<img/g) || []).length).toBe(1);
    expect(html).toContain('src="/good.webp"');
    for (const unsafe of ['javascript:', 'onerror', 'srcset', 'style=', '<iframe', 'hidden']) expect(html).not.toContain(unsafe);
    expect(html).toContain('Keep me');
  });
});
