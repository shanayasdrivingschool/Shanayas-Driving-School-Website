export type GiftVoucher = {
  id: string;
  code: string;
  kind: "credit" | "package";
  original_cents: number;
  balance_cents: number;
  available_cents: number;
  reserved_cents: number;
  package_id: string | null;
  package_title: string | null;
  location_id: string | null;
  duration_minutes: number | null;
  lesson_count?: number | null;
  details: string;
  recipient_name: string;
  sender_name: string;
  message: string;
  is_active: boolean;
  created_at: string;
};

export const giftCode = (value: string) => value.trim().toUpperCase();
export const isGiftCode = (value: string) => giftCode(value).startsWith("GIFT-");

export function giftMatchesItems(gift: GiftVoucher, items: Array<{
  itemType: string; productId: string; locationId: string; quantity: number;
  lessonDurationMinutes?: number;
  addOnLessonCount?: number;
}>) {
  if (gift.kind === "credit") return true;
  const item = items[0];
  if (gift.package_id === "custom-lessons") {
    return items.length === 1 && item.itemType === "course" && item.productId === "make-your-own-class" &&
      item.locationId === gift.location_id && item.quantity === gift.lesson_count &&
      item.lessonDurationMinutes === gift.duration_minutes && !item.addOnLessonCount;
  }
  return items.length === 1 && item.itemType === "package" && item.productId === gift.package_id &&
    item.locationId === gift.location_id && item.quantity === 1 && item.lessonDurationMinutes === gift.duration_minutes;
}

export function giftContributionCents(gift: GiftVoucher, total: number) {
  const cents = Math.max(0, Math.round(total * 100));
  if (!gift.is_active || gift.available_cents <= 0) return 0;
  if (gift.kind === "package") return cents;
  const applied = Math.min(cents, gift.available_cents);
  const remainder = cents - applied;
  // Keep a non-zero card remainder at the CAD minimum; unused gift credit stays available.
  return remainder > 0 && remainder < 50 ? Math.max(0, cents - 50) : applied;
}

export function giftAsCoupon(gift: GiftVoucher) {
  return { id: gift.id, code: gift.code, label: gift.kind === "package" ? gift.package_title || "Gift package" : "Gift credit",
    couponType: "periodic" as const, description: null, discountPercent: 0, giftVoucher: gift };
}
