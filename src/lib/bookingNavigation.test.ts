import { describe, expect, it } from "vitest";
import { courseCatalogById } from "@/data/courseCatalog";
import { seoLandingPages } from "@/data/seoLandingPages";
import { bookingEnquiryContext } from "./bookingEnquiryContext";
import { contextualContentHref, enquiryHref, pageBookingHref, selectionHref } from "./bookingNavigation";
import { buildCartItems } from "./cart";

describe("booking destinations", () => {
  it("keeps offer enquiries on the original service page and leaves official links external", () => {
    expect(contextualContentHref("/contact", "nervous-driver-lessons-victoria")).toBe("?enquiry=offers#contact-enquiry");
    expect(contextualContentHref("https://www.icbc.com/", "nervous-driver-lessons-victoria")).toBe("https://www.icbc.com/");
  });
  it("maps service CTAs to existing products or explicit enquiry paths", () => {
    for (const page of seoLandingPages) {
      const href = pageBookingHref(page.id, page.booking?.ctaHref);
      expect(href).not.toBe("/apply");
      const match = href.match(/^\/courses\/([^?#]+)/);
      if (match) expect(courseCatalogById[match[1]], page.id).toBeDefined();
    }
    expect(pageBookingHref("road-test-prep")).toContain("/courses/road-test-prep-course");
    expect(pageBookingHref("mock-road-test-victoria")).toContain("/courses/mock-test-evaluation");
    expect(pageBookingHref("driving-lessons-colwood")).toContain("location=colwood");
    expect(pageBookingHref("driving-lessons-saanich")).toContain("enquiry=lesson-goals");
    expect(pageBookingHref("nervous-driver-lessons-victoria", "/free-trial/")).toBe("/free-trial/#trial-booking-title");
  });
  it("keeps promotion enquiries separate from differently priced catalogue products", () => {
    for (const topic of ["mock-test-promotion", "rental-promotion"]) {
      const href = enquiryHref(topic);
      expect(href).toMatch(/^\/contact\?/);
      expect(href).not.toContain("checkout");
      const context = bookingEnquiryContext("/contact", new URL(href, "https://example.test").search);
      expect(context.message).toContain(topic === "mock-test-promotion" ? "$49.99" : "$99");
      expect(context.selectedCourse).toBe(topic === "mock-test-promotion" ? "Mock Road Test" : "Road Test Package");
    }
  });
  it("only attaches recognised service and area context to enquiries", () => {
    expect(bookingEnquiryContext("/contact", "?enquiry=__proto__&course=unknown&location=attacker").message).toBe("");
    expect(bookingEnquiryContext("/courses/parking-course", "?location=victoria").message).toContain("Victoria");
    expect(bookingEnquiryContext("/courses/parking-course", "?location=victoria").message).toContain(courseCatalogById["parking-course"].title);
  });
  it("carries package and course configuration into the edit destination", () => {
    const items = buildCartItems([
      { itemType: "package", productId: "fresh-start", locationId: "victoria", quantity: 2, customization: { lessonDurationMinutes: 60 } },
      { itemType: "course", productId: "parking-course", locationId: "colwood", quantity: 3, customization: { lessonDurationMinutes: 90 } },
    ]);
    expect(items).toHaveLength(2);
    for (const item of items) {
      const url = new URL(item.editHref, "https://example.test");
      expect(url.searchParams.get("location")).toBe(item.locationId);
      expect(url.searchParams.get("quantity")).toBe(String(item.quantity));
      expect(url.searchParams.get("duration")).toBe(String(item.customization?.lessonDurationMinutes));
      expect(url.hash).toBe("#product-location");
    }
  });
  it("encodes selection values while retaining an existing checkout product", () => {
    expect(selectionHref("/checkout?course=parking-course", { location: "victoria", duration: 60, quantity: 2 })).toBe("/checkout?course=parking-course&location=victoria&duration=60&quantity=2");
  });
});
