import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Checkout from "./Checkout";
import { giftAsCoupon, giftRequest, type GiftVoucher } from "@/lib/giftVoucherService";
import { createCheckoutPaymentIntent } from "@/lib/stripeCheckoutService";
import { submitCheckoutOrder } from "@/lib/checkoutService";
import { CHECKOUT_FORM_STORAGE_KEY, initialFormValues } from "@/lib/checkoutForm";
import { buildCartItems, getCartPricingSummary } from "@/lib/cart";

vi.mock("@/components/SiteHeader", () => ({ default: () => null }));
vi.mock("@/components/SiteFooter", () => ({ default: () => null }));
vi.mock("@/lib/stripeClient", () => ({ isStripeConfigured: false, stripePromise: null }));
vi.mock("@stripe/react-stripe-js", () => ({ Elements: ({ children }: { children: React.ReactNode }) => <>{children}</>, PaymentElement: () => null, PaymentMethodMessagingElement: () => null, useStripe: () => null, useElements: () => null }));
vi.mock("@/lib/giftVoucherService", async (original) => ({ ...await original<typeof import("@/lib/giftVoucherService")>(), giftRequest: vi.fn() }));
vi.mock("@/lib/stripeCheckoutService", () => ({ createCheckoutPaymentIntent: vi.fn() }));
vi.mock("@/lib/checkoutService", () => ({ submitCheckoutOrder: vi.fn() }));
vi.mock("@/lib/captcha", () => ({ getCaptchaVerification: vi.fn(async () => ({})) }));
vi.mock("@/hooks/useCheckoutSelection", () => ({ useCheckoutSelection: () => {
  const items = buildCartItems([{ itemType: "course", productId: "make-your-own-class", locationId: "langford", quantity: 1 }]);
  return { activeItems: items, activePrimaryItem: items[0], invoiceToken: "", isUsingDirectSelection: true,
    pricingSummary: getCartPricingSummary(items), querySuffix: "" };
} }));

const gift: GiftVoucher = { id: "gift", code: "GIFT-0123456789ABCDEF0123456789ABCDEF", kind: "credit",
  original_cents: 25000, balance_cents: 25000, available_cents: 25000, reserved_cents: 0,
  package_id: null, package_title: null, location_id: null, duration_minutes: null, details: "",
  recipient_name: "", sender_name: "", message: "", is_active: true, created_at: "2026-12-23T00:00:00Z" };
beforeEach(() => {
  vi.clearAllMocks(); window.sessionStorage.clear();
  window.sessionStorage.setItem(CHECKOUT_FORM_STORAGE_KEY, JSON.stringify({ ...initialFormValues,
    fullName: "Test Recipient", email: "test@example.test", phone: "2505550100", addressLine1: "Test address",
    city: "Victoria", province: "BC", postalCode: "V8V 1A1", consent: true }));
  vi.mocked(giftRequest).mockResolvedValue({ gift, reservations: [] });
  vi.mocked(submitCheckoutOrder).mockResolvedValue({ orderId: "test-order" } as Awaited<ReturnType<typeof submitCheckoutOrder>>);
  vi.mocked(createCheckoutPaymentIntent).mockResolvedValue({
    appliedCoupons: [giftAsCoupon(gift)], giftAppliedAmount: 140.18, amountDueToday: 0,
    bundleDiscountAmount: 0, bundleDiscountPercent: 0, clientSecret: "", couponDiscountAmount: 0,
    couponDiscountPercent: 0, discountAmount: 0, discountPercent: 0, estimatedTaxes: 6.68,
    installmentCount: null, orderId: "test-order", paymentIntentId: "", paymentMode: "full", remainingBalance: 0,
    subtotalAfterBundleDiscount: 133.5, subtotalBeforeDiscount: 133.5, subtotal: 133.5, total: 0,
  });
});
function setup() {
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter><Checkout /></MemoryRouter></QueryClientProvider>);
}
async function apply() {
  fireEvent.change(screen.getByLabelText("Promo or gift voucher code"), { target: { value: gift.code } });
  fireEvent.click(screen.getByRole("button", { name: "Apply code" }));
  await screen.findByRole("button", { name: "Continue with gift voucher" });
}
describe("gift voucher checkout", () => {
  it("requires explicit preparation and confirmation for a fully covered booking without Stripe", async () => {
    setup(); await apply();
    expect(submitCheckoutOrder).not.toHaveBeenCalled();
    expect(screen.getByText("Gift voucher credit")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continue with gift voucher" }));
    const confirm = await screen.findByRole("button", { name: "Confirm booking with gift voucher" });
    expect(createCheckoutPaymentIntent).toHaveBeenCalledOnce();
    expect(giftRequest).not.toHaveBeenCalledWith("confirm", gift.code, "test-order");
    // A lost confirmation response must still be recoverable through the idempotent gift endpoint.
    vi.mocked(createCheckoutPaymentIntent).mockRejectedValueOnce(new Error("order_already_paid"));
    fireEvent.click(confirm);
    await waitFor(() => expect(giftRequest).toHaveBeenCalledWith("confirm", gift.code, "test-order"));
  });
  it("releases reserved value before removing the gift code", async () => {
    setup(); await apply();
    fireEvent.click(screen.getByRole("button", { name: "Continue with gift voucher" }));
    await screen.findByRole("button", { name: "Confirm booking with gift voucher" });
    fireEvent.click(screen.getByRole("button", { name: "Remove code" }));
    await waitFor(() => expect(giftRequest).toHaveBeenCalledWith("cancel", gift.code, "test-order"));
    expect(await screen.findByRole("button", { name: "Apply code" })).toBeInTheDocument();
  });
  it("rejects a package gift that does not match the basket", async () => {
    vi.mocked(giftRequest).mockResolvedValue({ gift: { ...gift, kind: "package", package_id: "fresh-start", location_id: "langford", duration_minutes: 90 }, reservations: [] });
    setup();
    fireEvent.change(screen.getByLabelText("Promo or gift voucher code"), { target: { value: gift.code } });
    fireEvent.click(screen.getByRole("button", { name: "Apply code" }));
    expect(await screen.findByText(/This voucher is for a specific package/)).toBeInTheDocument();
    expect(submitCheckoutOrder).not.toHaveBeenCalled();
  });
});


it("saves optional email consent and prepares a new order when that choice changes", async () => {
  setup(); await apply();
  const checkbox = screen.getByRole("checkbox", { name: /Email me offers/ });
  expect(checkbox).not.toBeChecked(); expect(checkbox).not.toBeRequired();
  fireEvent.click(checkbox);
  fireEvent.click(screen.getByRole("button", { name: "Continue with gift voucher" }));
  await screen.findByRole("button", { name: "Confirm booking with gift voucher" });
  expect(submitCheckoutOrder).toHaveBeenLastCalledWith(expect.objectContaining({ marketingConsent: true }));
  fireEvent.click(checkbox);
  await waitFor(() => expect(giftRequest).toHaveBeenCalledWith("cancel", gift.code, "test-order"));
  fireEvent.click(await screen.findByRole("button", { name: "Continue with gift voucher" }));
  await screen.findByRole("button", { name: "Confirm booking with gift voucher" });
  expect(submitCheckoutOrder).toHaveBeenLastCalledWith(expect.objectContaining({ marketingConsent: false }));
});
