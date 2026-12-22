import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import GiftVoucherQr from "./GiftVoucherQr";

afterEach(() => {
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("downloads a standalone SVG and releases the temporary file URL", () => {
  vi.useFakeTimers();
  const createObjectURL = vi.fn((_file: Blob) => "blob:gift-voucher-qr-test");
  const revokeObjectURL = vi.fn();
  vi.stubGlobal("URL", class extends URL {
    static createObjectURL = createObjectURL;
    static revokeObjectURL = revokeObjectURL;
  });
  let downloadName = "";
  let downloadHref = "";
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function () {
    downloadName = this.download;
    downloadHref = this.href;
  });

  render(<GiftVoucherQr code="GIFT-0123456789ABCDEF0123456789ABCDEF" />);
  expect(screen.getByRole("img", { name: "QR code for gift voucher" })).toHaveAttribute("xmlns", "http://www.w3.org/2000/svg");
  fireEvent.click(screen.getByRole("button", { name: "Download QR code (SVG)" }));

  expect(createObjectURL).toHaveBeenCalledOnce();
  const file = createObjectURL.mock.calls[0][0] as Blob;
  expect(file.type).toBe("image/svg+xml;charset=utf-8");
  expect(file.size).toBeGreaterThan(0);
  expect(downloadName).toBe("gift-voucher-89ABCDEF-qr.svg");
  expect(downloadHref).toBe("blob:gift-voucher-qr-test");
  vi.runAllTimers();
  expect(revokeObjectURL).toHaveBeenCalledWith("blob:gift-voucher-qr-test");
});
