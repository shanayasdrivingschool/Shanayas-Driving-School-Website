import { type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AdminGiftVouchers from "./AdminGiftVouchers";
import { getAdminGiftVouchers, issueGiftVoucher, giftLink, type GiftVoucher } from "@/lib/giftVoucherService";

vi.mock("@/components/admin/AdminPortalShell", () => ({ default: ({ children }: { children: ReactNode }) => <main>{children}</main> }));
vi.mock("@/lib/giftVoucherService", async (original) => ({
  ...await original<typeof import("@/lib/giftVoucherService")>(),
  getAdminGiftVouchers: vi.fn(), issueGiftVoucher: vi.fn(),
}));

const gift: GiftVoucher = {
  id: "gift-test", code: "GIFT-0123456789ABCDEF0123456789ABCDEF", kind: "credit",
  original_cents: 10000, balance_cents: 10000, available_cents: 10000, reserved_cents: 0,
  package_id: null, package_title: null, location_id: null, duration_minutes: null,
  recipient_name: "", sender_name: "", message: "", details: "", is_active: true, created_at: "2026-12-23T00:00:00Z",
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getAdminGiftVouchers).mockResolvedValue([]);
  vi.mocked(issueGiftVoucher).mockResolvedValue(gift);
});

function setup() {
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <AdminGiftVouchers />
  </QueryClientProvider>);
}

describe("admin gift voucher QR codes", () => {
  it("automatically shows the QR code and matching details link after issuance", async () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: "Issue gift voucher" }));
    expect(await screen.findByRole("img", { name: "QR code for gift voucher" })).toBeInTheDocument();
    expect(issueGiftVoucher).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "View gift" })).toHaveAttribute("href", giftLink(gift.code));
    expect(screen.getByRole("button", { name: "Download QR code (SVG)" })).toBeEnabled();
  });

  it("can reopen a QR code for a previously issued voucher", async () => {
    vi.mocked(getAdminGiftVouchers).mockResolvedValue([gift]);
    setup();
    fireEvent.click(await screen.findByRole("button", { name: `View QR code for ${gift.code}` }));
    const dialog = screen.getByRole("dialog", { name: "Gift voucher QR code" });
    expect(within(dialog).getByRole("img", { name: "QR code for gift voucher" })).toBeInTheDocument();
    expect(within(dialog).getByText(gift.code)).toBeInTheDocument();
    expect(issueGiftVoucher).not.toHaveBeenCalled();
  });

  it("does not generate a voucher QR code when issuance fails", async () => {
    vi.mocked(issueGiftVoucher).mockRejectedValue(new Error("Issuance failed"));
    setup();
    fireEvent.click(screen.getByRole("button", { name: "Issue gift voucher" }));
    await screen.findByRole("button", { name: "Issue gift voucher" });
    expect(screen.queryByRole("img", { name: "QR code for gift voucher" })).not.toBeInTheDocument();
  });
});

it("issues a named custom package with the exact lesson count and duration", async () => {
  setup();
  fireEvent.change(screen.getByLabelText("Gift type"), { target: { value: "package" } });
  fireEvent.change(screen.getByLabelText("Package"), { target: { value: "custom-lessons" } });
  fireEvent.change(screen.getByLabelText("Custom package name"), { target: { value: "Birthday bundle" } });
  fireEvent.change(screen.getByLabelText("Lesson count"), { target: { value: "3" } });
  fireEvent.change(screen.getByLabelText("Lesson duration"), { target: { value: "60" } });
  fireEvent.change(screen.getByLabelText("Included services and arrangements"), { target: { value: "Three lessons, scheduling by arrangement." } });
  fireEvent.click(screen.getByRole("button", { name: "Issue gift voucher" }));
  await screen.findByRole("img", { name: "QR code for gift voucher" });
  expect(issueGiftVoucher).toHaveBeenCalledWith(expect.objectContaining({ kind: "package", package_id: "custom-lessons", package_title: "Birthday bundle", lesson_count: 3, duration_minutes: 60, amount_cents: 28035 }));
});
