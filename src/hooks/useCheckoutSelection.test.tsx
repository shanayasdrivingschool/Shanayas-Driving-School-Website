import { renderHook } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { useCheckoutSelection } from "./useCheckoutSelection";
vi.mock("@/components/cart/CartProvider", () => ({ useCart: () => ({ items: [], removeItem: vi.fn(), updateQuantity: vi.fn() }) }));
beforeEach(() => { window.sessionStorage.clear(); });
it("preserves the requested custom lesson count and 60-minute duration without a saved plan", () => {
  const wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={["/checkout?course=make-your-own-class&location=langford&quantity=3&duration=60"]}>{children}</MemoryRouter>;
  const { result } = renderHook(useCheckoutSelection, { wrapper });
  expect(result.current.activeItems).toHaveLength(1);
  expect(result.current.activeItems[0]).toMatchObject({ quantity: 3, customization: { lessonDurationMinutes: 60 } });
  expect(result.current.total).toBe(280.35);
});

it.each(["", "saanich", "unknown"])("blocks direct road-test checkout without an approved location: %s", location => {
  const wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={[`/checkout?course=mock-test-evaluation&location=${location}&duration=90`]}>{children}</MemoryRouter>;
  const { result } = renderHook(useCheckoutSelection, { wrapper });
  expect(result.current.activeItems).toHaveLength(0);
  expect(result.current.total).toBe(0);
});
it.each([[60, 120, 126], [90, 99, 103.95]])("keeps mock %i-minute price and tax in checkout", (duration, price, total) => {
  const wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={[`/checkout?course=mock-test-evaluation&location=victoria&duration=${duration}`]}>{children}</MemoryRouter>;
  const { result } = renderHook(useCheckoutSelection, { wrapper });
  expect(result.current.activeItems[0]).toMatchObject({price, sessionDetail:`1 x ${duration} min class`});
  expect(result.current.total).toBe(total);
});

it.each([["package", "fresh-start"], ["course", "parking-course"]])("keeps quantity and configuration when a %s is edited and returned to checkout", (type, id) => {
  const wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={[`/checkout?${type}=${id}&location=victoria&quantity=2&duration=60`]}>{children}</MemoryRouter>;
  const { result } = renderHook(useCheckoutSelection, { wrapper });
  expect(result.current.activeItems[0]).toMatchObject({ productId: id, locationId: "victoria", quantity: 2, customization: { lessonDurationMinutes: 60 } });
  expect(result.current.activeItems[0].editHref).toContain("quantity=2");
  expect(result.current.activeItems[0].editHref).toContain("duration=60");
});
