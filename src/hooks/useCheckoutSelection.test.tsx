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
