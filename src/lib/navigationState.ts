import { serviceLocationsById, roadTestLocationOptions } from "@/data/serviceLocations";

const KEY = "shanayas-navigation-choice-v1";
export const NAVIGATION_STATE_EVENT = "sds-navigation-state";
type Choice = { location: string; explicit: boolean; languagePath?: string };
const areas = new Set([...Object.keys(serviceLocationsById), ...roadTestLocationOptions.map(x => x.id), "esquimalt", "oak-bay", "view-royal"]);
export const isNavigationArea = (id: string | null | undefined): id is string => !!id && areas.has(id);
export function readNavigationChoice(): Choice {
  try {
    const value = JSON.parse(sessionStorage.getItem(KEY) || "{}");
    return { location: isNavigationArea(value?.location) ? value.location : "", explicit: value?.explicit === true, languagePath: typeof value?.languagePath === "string" && /^\/multilingual-driving-lessons\/[a-z-]+\/(?:[a-z-]+\/)?$/.test(value.languagePath) ? value.languagePath : undefined };
  } catch { return { location: "", explicit: false }; }
}
function store(value: Choice) {
  try { sessionStorage.setItem(KEY, JSON.stringify(value)); } catch { /* Explicit URL selections still work. */ }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(NAVIGATION_STATE_EVENT));
}
export function rememberNavigationArea(location: string, explicit = true) {
  if (!isNavigationArea(location)) return;
  const previous = readNavigationChoice();
  if (!explicit && previous.explicit) return;
  if (previous.location === location && previous.explicit === explicit) return;
  store({ ...previous, location, explicit });
}
export function rememberNavigationLanguage(languagePath: string) { store({ ...readNavigationChoice(), languagePath }); }
export function areaFromPath(path: string) {
  const value = path.replace(/\/+$/, "");
  if (value === "/driving-lessons" || value === "/locations/victoria-james-bay" || value === "/lp/driving-lessons-victoria") return "victoria";
  if (value === "/driving-lessons-salt-spring") return "salt-spring-island";
  if (value === "/locations/langford") return "langford";
  const candidate = value.replace(/^\/driving-lessons-/, "");
  return isNavigationArea(candidate) ? candidate : "";
}
export function navigationHref(href: string, area = readNavigationChoice().location) {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const url = new URL(href, "https://navigation.invalid");
  if (!isNavigationArea(area) || url.searchParams.has("location")) return href;
  if (!/^\/(?:courses|packages|extras|contact)(?:\/|$)/.test(url.pathname) && url.pathname.replace(/\/$/, "") !== "/road-test-vehicle") return href;
  if (!Object.prototype.hasOwnProperty.call(serviceLocationsById, area) && /^\/(courses|packages|extras)\/[^/]+\/?$/.test(url.pathname)) {
    const [kind, id] = url.pathname.split("/").filter(Boolean);
    return `/contact?${new URLSearchParams({ location: area, enquiry: "lesson-goals", [kind === "packages" ? "package" : kind === "extras" ? "extra" : "course"]: id })}#contact-enquiry`;
  }
  url.searchParams.set("location", area);
  return url.pathname + url.search + url.hash;
}
