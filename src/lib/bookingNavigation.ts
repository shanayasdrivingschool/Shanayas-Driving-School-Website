import { serviceLocationsById, officeLocation } from "@/data/serviceLocations";

export const PACKAGE_BUILDER_HREF = "/packages#custom-package-builder";

export type BookingSelection = { location: string; duration?: number; quantity?: number; lessons?: number };

export const validPricedLocation = (id: string | null | undefined) =>
  id && Object.prototype.hasOwnProperty.call(serviceLocationsById, id) ? id : "";

export function selectionHref(path: string, selection: Partial<BookingSelection>, hash = "") {
  const [pathname, query = ""] = path.split("?");
  const params = new URLSearchParams(query);
  if (selection.location) params.set("location", selection.location);
  if (selection.duration === 60 || selection.duration === 90) params.set("duration", String(selection.duration));
  if (selection.quantity) params.set("quantity", String(selection.quantity));
  if (selection.lessons !== undefined) params.set("lessons", String(selection.lessons));
  const search = params.toString();
  return `${pathname}${search ? `?${search}` : ""}${hash}`;
}

// Fixed topics keep promotional requests distinct from differently priced catalogue products.
export const enquiryTopics: Record<string, { label: string; course: string }> = {
  "mock-test-promotion": { label: "$49.99 Mock Test promotion — confirm eligibility and availability", course: "Mock Road Test" },
  "rental-promotion": { label: "$99 road-test car rental promotion — confirm required lesson, eligibility and availability", course: "Road Test Package" },
  "gift-voucher": { label: "Gift voucher enquiry", course: "Just Searching Now" },
  "language-support": { label: "Language support enquiry", course: "Just Searching Now" },
  "offers": { label: "Current offers and eligibility", course: "Just Searching Now" },
  "lesson-goals": { label: "Lesson goals and progress", course: "Single Lesson or Refresher" },
  "readiness": { label: "Road-test readiness", course: "Mock Road Test" },
};

export const enquiryHref = (topic: string, location = "", inPlace = false) => {
  const params = new URLSearchParams({ enquiry: topic });
  if (location) params.set("location", location);
  return `${inPlace ? "" : "/contact"}?${params}#contact-enquiry`;
};

export function contextualContentHref(href: string, pageId: string) {
  if (/^\/contact\/?$/.test(href)) return enquiryHref(pageId.includes("readiness") ? "readiness" : pageId.includes("progress") ? "lesson-goals" : "offers", "", true);
  if (/^\/courses\/[^?#]+$/.test(href)) return `${href}#product-location`;
  return href;
}

export function pageBookingHref(pageId: string, configured?: string) {
  if (configured?.startsWith("/free-trial")) return "/free-trial/#trial-booking-title";
  const topic = ({ "driving-lesson-discounts-victoria": "offers", "driving-lesson-progress-victoria": "lesson-goals", "road-test-readiness-victoria": "readiness" } as Record<string, string>)[pageId];
  if (topic) return enquiryHref(topic, "", true);
  if (pageId === "road-test-vehicle") return "#car-availability";
  if (pageId === "pricing") return "/packages";
  const course = ({ "road-test-prep": "road-test-prep-course", "road-test-prep-victoria": "road-test-prep-course", "mock-road-test-victoria": "mock-test-evaluation", "road-test-vehicle": "lesson-road-test-prep-course", "intensive-driving-course": "beginner-driving-course" } as Record<string, string>)[pageId];
  const area = pageId.replace(/^driving-lessons-/, "");
  if (pageId === "driving-lessons-saanich" || pageId === "driving-lessons-view-royal" || pageId === "driving-lessons-esquimalt" || pageId === "driving-lessons-oak-bay") return enquiryHref("lesson-goals", area, true);
  if (course) return `/courses/${course}#product-location`;
  if (pageId === "driving-lessons" || validPricedLocation(area)) return selectionHref("/courses/", { location: validPricedLocation(area) || undefined }, "#product-location");
  return configured ?? enquiryHref("lesson-goals", "", true);
}

export const defaultBookingLocation = officeLocation.id;
