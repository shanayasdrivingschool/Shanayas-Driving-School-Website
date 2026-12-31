import { beforeEach, describe, expect, it, vi } from "vitest";
import { createEmptyBlogPost } from "./blogAdmin";
import { saveSeoBlogPost } from "./seoCrudApi";
import { requireBlogEditorUser } from "./seoAccess";
vi.mock("./seoAccess", () => ({ requireBlogEditorUser: vi.fn() }));

const single = vi.fn(async () => ({ data: { id: "post-1" }, error: null }));
const select = vi.fn(() => ({ single }));
const eq = vi.fn(() => ({ select }));
const insert = vi.fn((_payload: Record<string, unknown>) => ({ select }));
const update = vi.fn((_payload: Record<string, unknown>) => ({ eq }));
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireBlogEditorUser).mockResolvedValue({ client: { from: () => ({ insert, update }) }, user: { id: "editor-1" } } as never);
});
describe("SEO field persistence", () => {
  it("saves analysis and public metadata together on insert and update", async () => {
    const post = { ...createEmptyBlogPost(), slug: "article", focusKeyword: " article ", seoTitle: "Search title", metaDescription: "Description", canonicalPath: "https://example.com/article/", robots: "noindex, follow" as const };
    await saveSeoBlogPost(post);
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ focus_keyword: "article", seo_title: "Search title", meta_description: "Description", canonical_path: post.canonicalPath, robots: "noindex, follow", created_by: "editor-1" }));
    // Generated canonical_url and no_index columns are deliberately not written.
    expect(insert.mock.calls[0][0]).not.toHaveProperty("canonical_url");
    await saveSeoBlogPost({ ...post, id: "post-1" });
    expect(update).toHaveBeenCalledWith(expect.objectContaining({ focus_keyword: "article", canonical_path: post.canonicalPath }));
    expect(eq).toHaveBeenCalledWith("id", "post-1");
  });
  it("blocks unsafe canonical values before making a database request", async () => {
    await expect(saveSeoBlogPost({ ...createEmptyBlogPost(), canonicalPath: "javascript:alert(1)" })).rejects.toThrow("canonical");
    expect(requireBlogEditorUser).not.toHaveBeenCalled();
  });
});
