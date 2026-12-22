import { describe, expect, it } from "vitest";
import { giftContributionCents, giftMatchesItems, giftAsCoupon, isGiftCode, type GiftVoucher } from "../../supabase/functions/_shared/giftVouchers";
import { calculateCheckoutTotals } from "../../supabase/functions/_shared/checkoutPricing";
import { applyCouponsToCheckoutPricing } from "../../supabase/functions/_shared/checkoutCoupons";

const gift: GiftVoucher = {
  id: "gift", code: "GIFT-0123456789ABCDEF0123456789ABCDEF", kind: "credit", original_cents: 20000,
  balance_cents: 15000, available_cents: 10000, reserved_cents: 5000, package_id: null, package_title: null,
  location_id: null, duration_minutes: null, details: "", recipient_name: "", sender_name: "", message: "",
  is_active: true, created_at: "2026-12-23T00:00:00Z",
};
describe("gift voucher pricing", () => {
  it("applies credit against the tax-inclusive total without reducing tax", () => {
    const base = calculateCheckoutTotals([{ itemType: "course", productId: "make-your-own-class", locationId: "langford", quantity: 1 }]);
    const pricing = applyCouponsToCheckoutPricing(base, [giftAsCoupon(gift)]);
    expect(pricing.estimatedTaxes).toBe(base.estimatedTaxes);
    expect(pricing.couponDiscountAmount).toBe(0);
    expect(giftContributionCents(gift, pricing.total)).toBe(10000);
    expect(Number((pricing.total - 100).toFixed(2))).toBe(40.18);
  });
  it("caps at the order total and retains unused credit", () => {
    expect(giftContributionCents(gift, 42.35)).toBe(4235);
    expect(gift.available_cents).toBe(10000);
  });
  it("never applies reserved, inactive or spent credit", () => {
    expect(giftContributionCents({ ...gift, available_cents: 0 }, 100)).toBe(0);
    expect(giftContributionCents({ ...gift, is_active: false }, 100)).toBe(0);
  });
  it("preserves a small amount of gift credit to meet the minimum card remainder", () => {
    expect(giftContributionCents(gift, 100.18)).toBe(9968);
    expect(giftContributionCents(gift, 100)).toBe(10000);
  });
  it("requires the precise gifted package, location, quantity and duration", () => {
    const pkg = { ...gift, kind: "package" as const, package_id: "fresh-start", location_id: "langford", duration_minutes: 90 };
    const item = { itemType: "package", productId: "fresh-start", locationId: "langford", quantity: 1, lessonDurationMinutes: 90 };
    expect(giftMatchesItems(pkg, [item])).toBe(true);
    for (const mismatch of [{ quantity: 2 }, { locationId: "victoria" }, { productId: "final-lap" }, { lessonDurationMinutes: 60 }, { itemType: "course" }]) {
      expect(giftMatchesItems(pkg, [{ ...item, ...mismatch }])).toBe(false);
    }
    expect(giftMatchesItems(pkg, [])).toBe(false);
    expect(giftMatchesItems(pkg, [item, item])).toBe(false);
    expect(giftContributionCents(pkg, 2300)).toBe(230000);
  });
  it("distinguishes gift codes from normal discount codes", () => {
    expect(isGiftCode(`  ${gift.code.toLowerCase()}  `)).toBe(true);
    expect(isGiftCode("SAVE20")).toBe(false);
  });
});

it("matches custom packages only to their exact lessons and rejects extra selections", () => {
  const pkg = { ...gift, kind: "package" as const, package_id: "custom-lessons", package_title: "Birthday bundle", lesson_count: 3, location_id: "langford", duration_minutes: 60 };
  const item = { itemType: "course", productId: "make-your-own-class", quantity: 3, locationId: "langford", lessonDurationMinutes: 60 };
  expect(giftMatchesItems(pkg, [item])).toBe(true);
  for (const change of [{ quantity: 2 }, { quantity: 4 }, { lessonDurationMinutes: 90 }, { locationId: "victoria" }, { productId: "parking-course" }, { addOnLessonCount: 1 }]) {
    expect(giftMatchesItems(pkg, [{ ...item, ...change }])).toBe(false);
  }
  expect(giftMatchesItems(pkg, [item, item])).toBe(false);
});
