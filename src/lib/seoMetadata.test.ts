import { describe, expect, it } from "vitest";
import { isValidCanonicalOverride } from "./seoMetadata";
import { buildSitemap, SITE_ORIGIN } from "../../supabase/functions/_shared/siteSitemap.js";

describe("SEO metadata and sitemap", () => {
  it("accepts safe overrides and rejects malformed or unsafe URLs", () => {
    for (const value of ["", "/blog/example/", "https://example.com/article/"]) expect(isValidCanonicalOverride(value)).toBe(true);
    for (const value of ["javascript:alert(1)", "//example.com", "https://", "https://user:pass@example.com/", "https://example.com/#x", "https://example.com/ bad"]) expect(isValidCanonicalOverride(value)).toBe(false);
  });
  it("merges published pages, honours noindex/canonicals, and omits future publications", () => {
    const xml = buildSitemap([
      { path: "/" }, { path: "/contact/" }, { path: "/private/", robots: "noindex, follow" },
      { path: "/alias/", canonicalPath: "/contact/" }, { path: "/blog/hidden/" },
      { path: "/blog/canonical/" }, { path: "/blog/existing/" },
    ], [
      { slug: "hidden", published_at: "2026-01-01", snapshot: { robots: "noindex, follow" } },
      { slug: "canonical", published_at: "2026-01-01", snapshot: { canonicalPath: "https://example.com/" } },
      { slug: "new", published_at: "2026-01-01", updated_at: "2026-02-01", snapshot: {} },
      { slug: "existing", published_at: "2026-01-01", snapshot: { canonicalPath: `${SITE_ORIGIN}/blog/existing/` } },
      { slug: "future", published_at: "2099-01-01", snapshot: {} },
      { slug: "malformed", published_at: "2026-01-01", snapshot: { canonicalPath: "https://" } },
    ], Date.parse("2026-12-30"));
    const document = new DOMParser().parseFromString(xml, "text/xml");
    expect(document.querySelector("parsererror")).toBeNull();
    expect([...document.querySelectorAll("loc")].map(n => n.textContent)).toEqual([
      `${SITE_ORIGIN}/`, `${SITE_ORIGIN}/blog/existing/`, `${SITE_ORIGIN}/blog/new/`, `${SITE_ORIGIN}/contact/`,
    ]);
    expect(xml.match(/<lastmod>/g)).toHaveLength(1);
  });
  it("honours published service-page metadata without inventing undeployed routes", () => {
    const xml = buildSitemap([{ path: "/" }, { path: "/contact/" }], [], Date.now(), [
      { path: "/contact/", metadata: { robots: "noindex, follow" } },
      { path: "/not-deployed/", metadata: { robots: "index, follow" } },
    ]);
    expect(xml).toContain(`<loc>${SITE_ORIGIN}/</loc>`);
    expect(xml).not.toContain("/contact/");
    expect(xml).not.toContain("/not-deployed/");
  });
});
