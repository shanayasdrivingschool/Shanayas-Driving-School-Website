import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { activeNavigationCategory, flattenNavigation, footerGroups, navigationItems } from "@/data/navigation";
import { courseCatalogById } from "@/data/courseCatalog";
import { packageCatalogById } from "@/data/packageCatalog";
import { sitePolicies } from "@/data/policies";
import { activeBlogPosts } from "@/data/blogPosts";
import { areaFromPath, navigationHref, readNavigationChoice, rememberNavigationArea } from "./navigationState";
import { searchSite } from "@/data/siteSearch";
import { cartEditHref, replaceCartEntry } from "./cartEditing";
import { buildCartItems, type CartEntry } from "./cart";
import { trackNavigation } from "./navigationAnalytics";
import { navigationBreadcrumbs } from "./navigationBreadcrumbs.js";

beforeEach(() => { sessionStorage.clear(); window.dataLayer = []; });
describe("public navigation inventory", () => {
  it("assigns each destination to its owning menu despite shared utility links", () => {
    expect(activeNavigationCategory("/courses/lesson-road-test-prep-course")).toBe("Road Test");
    expect(activeNavigationCategory("/blog/pass-road-test/")).toBe("Resources");
    expect(activeNavigationCategory("/courses/parking-course")).toBe("Driving Lessons");
    expect(activeNavigationCategory("/", "#service-areas")).toBe("Locations");
  });
  it("resolves every header/footer destination to an existing public route and product", () => {
    const routes = readFileSync("src/App.tsx", "utf8");
    const paths = [...routes.matchAll(/path="([^"]+)"/g)].map(match => match[1]);
    for (const item of flattenNavigation([...navigationItems, ...footerGroups])) {
      const path = new URL(item.href!, "https://test.invalid").pathname.replace(/\/$/, "") || "/";
      expect(path, item.label).not.toMatch(/^\/(admin|seo|careers\/dashboard|affiliate\/dashboard)/);
      if (path.startsWith("/courses/")) expect(courseCatalogById[path.split("/")[2]], item.label).toBeDefined();
      else if (path.startsWith("/packages/")) expect(packageCatalogById[path.split("/")[2]], item.label).toBeDefined();
      else if (path.startsWith("/policies/")) expect(sitePolicies.some(policy => policy.href === path), item.label).toBe(true);
      else if (path.startsWith("/blog/")) expect(activeBlogPosts.some(post => post.slug === path.split("/")[2]), item.label).toBe(true);
      else expect(paths.includes(path), item.label).toBe(true);
    }
  });
  it("keeps a manually chosen area when another area landing page is visited", () => {
    rememberNavigationArea("victoria", false);
    expect(navigationHref("/courses/parking-course#product-location")).toBe("/courses/parking-course?location=victoria#product-location");
    rememberNavigationArea("colwood"); rememberNavigationArea("langford", false);
    expect(readNavigationChoice().location).toBe("colwood");
    expect(areaFromPath("/driving-lessons-salt-spring/")).toBe("salt-spring-island");
    expect(navigationHref("/courses/parking-course?location=victoria&duration=60")).toContain("location=victoria&duration=60");
  });
  it("routes unpriced areas into enquiries without losing the selected service", () => {
    rememberNavigationArea("oak-bay");
    const href = navigationHref("/packages/fresh-start");
    expect(href).toContain("/contact?"); expect(href).toContain("location=oak-bay"); expect(href).toContain("package=fresh-start");
    expect(navigationHref("https://example.test")).toBe("https://example.test");
  });
  it("searches languages, policies and live published articles and excludes private records", () => {
    expect(searchSite("Punjabi").some(x => x.type === "Language")).toBe(true);
    expect(searchSite("cancellation").some(x => x.type === "Policy")).toBe(true);
    const post = { ...activeBlogPosts[0], slug: "navigation-published-fixture", title: "Unicorn driving guidance", excerpt: "Unicorn guide", content: [] };
    expect(searchSite("Unicorn", 8, [post]).some(x => x.href.includes(post.slug))).toBe(true);
    for (const q of ["invoice", "admin", "checkout", "book driving lessons", "how to park"]) expect(searchSite(q, 100).every(x => !/^\/(admin|seo|checkout|affiliate\/dashboard)/.test(x.href))).toBe(true);
  });
  it("emits interaction analytics with no query, search text, or conversion event", () => {
    trackNavigation("search_submit", "header", "/search?q=private@example.test&gclid=secret");
    expect(window.dataLayer).toEqual([{ event: "navigation_interaction", navigation_action: "search_submit", navigation_placement: "header", destination_path: "/search" }]);
  });
  it("uses canonical paths and respects existing editorial breadcrumb choices", () => {
    const trail = navigationBreadcrumbs("/packages/skill-builder", "Skill Builder | Shanaya’s", undefined);
    expect(trail.map(x => x.path)).toEqual(["/", "/packages/", "/packages/skill-builder"]);
    expect(navigationBreadcrumbs("/blog/private", "Title", [])).toEqual([]);
    expect(navigationBreadcrumbs("/checkout", "Checkout", undefined)).toEqual([]);
  });
});
describe("cart edit replacement", () => {
  const original: CartEntry = { itemType: "course", productId: "parking-course", locationId: "victoria", quantity: 2, customization: { lessonDurationMinutes: 60 } };
  it("restores configuration and saves one replacement while retaining other items", () => {
    const other: CartEntry = { itemType: "package", productId: "fresh-start", locationId: "langford", quantity: 1 };
    const item = buildCartItems([original])[0];
    const edit = new URL(cartEditHref(item.editHref, item.key, "checkout"), "https://test.invalid");
    expect(edit.searchParams.get("duration")).toBe("60"); expect(edit.searchParams.get("quantity")).toBe("2"); expect(edit.searchParams.get("returnTo")).toBe("checkout");
    const next = replaceCartEntry([original, other], item.key, { ...original, locationId: "colwood", quantity: 3 });
    expect(next).toHaveLength(2); expect(next![0]).toMatchObject({ locationId: "colwood", quantity: 3 }); expect(next![1]).toEqual(other);
  });
  it("rejects collisions and stale keys without deleting or duplicating a cart item", () => {
    const key = buildCartItems([original])[0].key;
    const collision = { ...original, locationId: "colwood" };
    expect(replaceCartEntry([original, collision], key, collision)).toBeNull();
    expect(replaceCartEntry([original], "missing", original)).toBeNull();
  });
});
