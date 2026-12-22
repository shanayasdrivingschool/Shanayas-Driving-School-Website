import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import GiftCard from "./GiftCard";
import { giftRequest } from "@/lib/giftVoucherService";

vi.mock("@/components/SiteHeader", () => ({ default: () => null }));
vi.mock("@/components/SiteFooter", () => ({ default: () => null }));
vi.mock("@/lib/giftVoucherService", async (original) => ({ ...await original<typeof import("@/lib/giftVoucherService")>(), giftRequest: vi.fn() }));
const gift = {
  id: "test", code: "GIFT-0123456789ABCDEF0123456789ABCDEF", kind: "credit" as const,
  original_cents: 25000, balance_cents: 17500, available_cents: 12500, reserved_cents: 5000,
  package_id: null, package_title: null, location_id: null, duration_minutes: null,
  details: "Selected driving lessons", recipient_name: "Test Recipient", sender_name: "Test Sender",
  message: "Enjoy your lessons!", is_active: true, created_at: "2026-12-23T00:00:00Z",
};
beforeEach(() => { vi.clearAllMocks(); window.history.replaceState(null, "", "/giftcard"); window.sessionStorage.clear(); });
const openGift = async () => {
  render(<MemoryRouter><GiftCard /></MemoryRouter>);
  fireEvent.change(screen.getByLabelText("Gift voucher code"), { target: { value: gift.code } });
  fireEvent.click(screen.getByRole("button", { name: "Check status" }));
  await screen.findByText("A gift for Test Recipient");
};
describe("gift voucher page", () => {
  it("opens the voucher directly from a scanned gift link", async () => {
    vi.mocked(giftRequest).mockResolvedValue({ gift, reservations: [] });
    window.history.replaceState(null, "", `/giftcard#${gift.code}`);
    render(<MemoryRouter><GiftCard /></MemoryRouter>);
    expect(await screen.findByText("A gift for Test Recipient")).toBeInTheDocument();
    expect(giftRequest).toHaveBeenCalledWith("lookup", gift.code);
    expect(window.location.hash).toBe("");
  });
  it("shows original value, spendable credit, remaining balance and personal message", async () => {
    vi.mocked(giftRequest).mockResolvedValue({ gift, reservations: [] });
    await openGift();
    expect(screen.getByText("$250.00")).toBeInTheDocument();
    expect(screen.getByText("$125.00 CAD")).toBeInTheDocument();
    expect(screen.getByText("$175.00 CAD")).toBeInTheDocument();
    expect(screen.getByText("Enjoy your lessons!")).toBeInTheDocument();
    expect(giftRequest).toHaveBeenCalledWith("lookup", gift.code);
    expect(giftRequest).not.toHaveBeenCalledWith("confirm", expect.anything(), expect.anything());
  });
  it("shows errors without claiming a voucher exists", async () => {
    vi.mocked(giftRequest).mockRejectedValue(new Error("Gift not found"));
    render(<MemoryRouter><GiftCard /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText("Gift voucher code"), { target: { value: "bad-code" } });
    fireEvent.click(screen.getByRole("button", { name: "Check status" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Gift not found");
    expect(screen.queryByText("Ready to use")).not.toBeInTheDocument();
  });
  it("disables spending when the balance is fully reserved", async () => {
    vi.mocked(giftRequest).mockResolvedValue({ gift: { ...gift, available_cents: 0 }, reservations: [{ order_id: "order", amount_cents: 17500, created_at: gift.created_at }] });
    await openGift();
    expect(screen.getByRole("button", { name: "Choose lessons" })).toBeDisabled();
    expect(screen.getByText("Reserved for checkout")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel unfinished checkout" })).toBeEnabled();
  });
  it("passes the gift to checkout without putting its code in the query string", async () => {
    vi.mocked(giftRequest).mockResolvedValue({ gift: { ...gift, kind: "package", package_id: "fresh-start", package_title: "Fresh Start", location_id: "langford", duration_minutes: 90 }, reservations: [] });
    await openGift();
    expect(screen.getByText("Fresh Start")).toBeInTheDocument();
    expect(screen.getByText("Langford")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Book this package" }));
    expect(window.sessionStorage.getItem("checkout-gift-code")).toBe(gift.code);
  });
});

function CheckoutLocation() { const l = useLocation(); return <output aria-label="Destination">{l.pathname}{l.search}</output>; }
it("shows a custom lesson bundle and opens its exact checkout selection", async () => {
  vi.mocked(giftRequest).mockResolvedValue({ gift: { ...gift, kind: "package", package_id: "custom-lessons", package_title: "Birthday bundle", lesson_count: 3, duration_minutes: 60, location_id: "langford" }, reservations: [] });
  window.sessionStorage.setItem("gift-view-code", gift.code);
  render(<MemoryRouter><GiftCard /><CheckoutLocation /></MemoryRouter>);
  expect(await screen.findByText("Birthday bundle")).toBeInTheDocument();
  expect(screen.getByText("3 lessons")).toBeInTheDocument();
  expect(screen.getByText("60-minute lessons")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Book this package" }));
  const destination = screen.getByLabelText("Destination").textContent || "";
  const url = new URL(destination, "https://example.com");
  expect(url.pathname).toBe("/checkout");
  expect(Object.fromEntries(url.searchParams)).toEqual({ course: "make-your-own-class", location: "langford", quantity: "3", duration: "60" });
  expect(destination).not.toContain(gift.code);
});

it("starts with the code bar and reveals a details letter only after a successful check", async () => {
  vi.mocked(giftRequest).mockResolvedValue({ gift, reservations: [] });
  render(<MemoryRouter><GiftCard /></MemoryRouter>);
  expect(screen.getByRole("button", { name: "Check status" })).toBeInTheDocument();
  expect(screen.queryByRole("article")).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Gift voucher code"), { target: { value: gift.code } });
  fireEvent.click(screen.getByRole("button", { name: "Check status" }));
  expect(await screen.findByRole("article", { name: "$250.00" })).toBeInTheDocument();
  expect(screen.getByText("$125.00 CAD")).toBeInTheDocument();
  vi.mocked(giftRequest).mockRejectedValue(new Error("Gift not found"));
  fireEvent.change(screen.getByLabelText("Gift voucher code"), { target: { value: "bad-code" } });
  fireEvent.click(screen.getByRole("button", { name: "Check status" }));
  await screen.findByRole("alert");
  expect(screen.queryByRole("article")).not.toBeInTheDocument();
});

it("refreshes released credit without replacing the open letter", async () => {
  const reserved = { order_id: "order", amount_cents: 5000, created_at: gift.created_at };
  vi.mocked(giftRequest).mockResolvedValueOnce({ gift, reservations: [reserved] })
    .mockResolvedValueOnce({ gift, reservations: [] })
    .mockResolvedValueOnce({ gift: { ...gift, available_cents: 17500, reserved_cents: 0 }, reservations: [] });
  await openGift();
  const letter = screen.getByRole("article");
  fireEvent.click(screen.getByRole("button", { name: "Cancel unfinished checkout" }));
  await vi.waitFor(() => expect(screen.queryByRole("button", { name: "Cancel unfinished checkout" })).not.toBeInTheDocument());
  expect(screen.getByRole("article")).toBe(letter);
  expect(giftRequest).toHaveBeenCalledWith("cancel", gift.code, "order");
});
