/** Shared by the browser and the static renderer. Existing editorial trails win. */
export function navigationBreadcrumbs(path, title, existing) {
  if (existing !== undefined) return existing;
  const clean = path.replace(/\/+$/, "") || "/";
  if (title.includes("Page Not Found") || clean === "/" || /^\/(admin|seo|affiliate|checkout|cart|apply|lp|giftcard|parking-simulator|free-trial|partnerships|400|401|403|500|bad-request|unauthorized|forbidden|server-error)(\/|$)/.test(clean)) return [];
  const crumbs = [{ name: "Home", path: "/" }];
  let parent;
  if (/^\/courses\//.test(clean)) parent = { name: "Driving Lessons", path: "/courses/" };
  else if (/^\/packages\//.test(clean)) parent = { name: "Packages & Pricing", path: "/packages/" };
  else if (/^\/policies\//.test(clean)) parent = { name: "Policies", path: "/policies/" };
  else if (/^\/blog\//.test(clean)) parent = { name: "Blog", path: "/blog/" };
  else if (/^\/(locations\/|driving-lessons(?:-|$))/.test(clean)) parent = { name: "Locations", path: "/#service-areas" };
  else if (clean === "/road-test-vehicle") parent = { name: "Road Test", path: "/road-test-prep/" };
  if (parent) crumbs.push(parent);
  const label = ({ "/blog": "Blog", "/multilingual-driving-lessons": "Multilingual lessons" })[clean] || title.split(" | ")[0];
  crumbs.push({ name: label, path });
  return crumbs;
}

export function breadcrumbPath(path) {
  const url = new URL(path, "https://www.shanayasdrivingschool.com");
  return url.pathname.replace(/\/?$/, "/") + url.hash;
}
