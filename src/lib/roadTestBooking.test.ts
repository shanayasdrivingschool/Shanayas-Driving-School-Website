import { describe, expect, it } from "vitest";
import { calculateCheckoutTotals } from "../../supabase/functions/_shared/checkoutPricing";
import { buildCartItems, getCartPricingSummary, sanitizeCartEntries } from "./cart";
import { roadTestQuote, roadTestServices } from "./roadTestBooking";
import { roadTestLocationOptions } from "@/data/serviceLocations";

describe("road-test prices, duration and location integrity", () => {
  it.each(["victoria", "langford", "colwood", "sidney", "sooke", "metchosin"])("keeps server, course, cart and GST totals aligned in %s", locationId => {
    for (const [productId, duration, subtotal, total] of [
      ["mock-test-evaluation", 60, 120, 126], ["mock-test-evaluation", 90, 99, 103.95],
      ["road-test-prep-course", 90, 133.5, 140.18], ["lesson-road-test-prep-course", undefined, 250, 262.5],
    ] as const) {
      const quote = roadTestQuote(productId, locationId, duration)!;
      expect(quote.subtotal).toBe(subtotal); expect(quote.total).toBe(total);
      const items = buildCartItems([{ itemType: "course", productId, locationId, quantity: 1, customization: { lessonDurationMinutes: duration } }]);
      expect(getCartPricingSummary(items)).toMatchObject({ subtotal, total });
      expect(items[0].locationId).toBe(locationId);
      if (duration) {
        expect(items[0].sessionDetail).toBe(`1 x ${duration} min class`);
        expect(items[0].editHref).toContain(`duration=${duration}`);
      }
      expect(items[0].editHref).toContain(`location=${locationId}`);
    }
  });
  it.each(["saanich", "Sanich", "", "unknown", "__proto__"])("never substitutes Langford or standard pricing for %s", locationId => {
    for (const { id: productId } of roadTestServices) {
      expect(roadTestQuote(productId, locationId, 90)).toBeNull();
      const item = { itemType: "course" as const, productId, locationId, quantity: 1 };
      expect(buildCartItems([item])).toEqual([]);
      expect(sanitizeCartEntries([item])).toEqual([]);
      expect(() => calculateCheckoutTotals([item])).toThrow(locationId ? "location_quote_required" : "invalid_string");
    }
  });
  it("rejects a saved road-test cart entry with no location", () => {
    expect(sanitizeCartEntries([{ itemType: "course", productId: "mock-test-evaluation", quantity: 1 }])).toEqual([]);
  });
  it("keeps one correctly spelled Saanich option without a made-up rate", () => {
    expect(roadTestLocationOptions.filter(l => l.id === "saanich")).toEqual([{ id: "saanich", name: "Saanich" }]);
    expect(new Set(roadTestLocationOptions.map(l => l.id)).size).toBe(roadTestLocationOptions.length);
  });
  it("does not bill the included hour again, and preserves explicit additional lessons", () => {
    expect(roadTestQuote("lesson-road-test-prep-course", "victoria", undefined, 0)?.subtotal).toBe(250);
    expect(roadTestQuote("lesson-road-test-prep-course", "victoria", undefined, 1)?.subtotal).toBe(339);
    expect(roadTestQuote("road-test-prep-course", "salt-spring-island", 90)?.subtotal).toBe(163.5);
    expect(roadTestQuote("mock-test-evaluation", "salt-spring-island", 90)?.subtotal).toBe(99);
  });
});
