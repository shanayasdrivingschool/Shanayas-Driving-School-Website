import { describe, it, expect } from "vitest";
import { mergePublicBlogPosts } from "./publicBlog";
import { multilingualBlogPosts } from "@/data/multilingualBlogPosts";

describe("multilingual article publication revisions", () => {
  const current = multilingualBlogPosts.find(post => post.slug === "newcomers-guide-bc")!;
  it("keeps a new source revision when an older CMS snapshot exists", () => {
    const old = { ...current, title: "Old imported guide", dateModified: "2026-07-21" };
    const posts = mergePublicBlogPosts([old]);
    expect(posts.filter(post => post.slug === current.slug)).toHaveLength(1);
    expect(posts.find(post => post.slug === current.slug)?.title).toBe(current.title);
    expect(posts.find(post => post.slug === current.slug)?.canonicalPath).toBe("/blog/newcomers-guide-bc/");
  });
  it.each(["2026-12-21", "2026-12-22"])("accepts CMS updates on %s", dateModified => {
    const updated = { ...current, title: "New CMS revision", dateModified };
    expect(mergePublicBlogPosts([updated]).find(post => post.slug === current.slug)?.title).toBe(updated.title);
  });
});
