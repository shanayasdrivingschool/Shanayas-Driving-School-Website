import { act, cleanup, renderHook } from "@testing-library/react";
import { MemoryRouter, useLocation, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, expect, it } from "vitest";
import type { ReactNode } from "react";
import { useProductSelection } from "./useProductSelection";

beforeEach(() => sessionStorage.clear());
afterEach(cleanup);
const wrapper = (entry: string) => ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={[entry]}>{children}</MemoryRouter>;
it("restores explicit checkout choices, then keeps edits across away/back and refresh", () => {
  const { result, unmount } = renderHook(() => ({ selection: useProductSelection("package:fresh-start", 90), navigate: useNavigate(), location: useLocation() }), { wrapper: wrapper("/packages/fresh-start?location=victoria&duration=60&quantity=2&utm_campaign=example") });
  expect(result.current.selection).toMatchObject({ location: "victoria", duration: 60, quantity: 2 });
  act(() => result.current.selection.setLocation("colwood"));
  expect(result.current.location.search).toContain("utm_campaign=example");
  expect(result.current.location.search).toContain("duration=60");
  act(() => result.current.navigate("/courses"));
  act(() => result.current.navigate(-1));
  expect(result.current.selection).toMatchObject({ location: "colwood", duration: 60, quantity: 2 });
  unmount();
  const restored = renderHook(() => useProductSelection("package:fresh-start", 90), { wrapper: wrapper("/packages/fresh-start") });
  expect(restored.result.current).toMatchObject({ location: "colwood", duration: 60, quantity: 2 });
});
it("explicit URL choices override saved choices and different products stay independent", () => {
  sessionStorage.setItem("shanayas-product-selection-v1:course:parking-course", JSON.stringify({ location: "victoria", duration: 90, quantity: 3 }));
  const { result } = renderHook(() => useProductSelection("course:parking-course"), { wrapper: wrapper("/courses/parking-course?location=colwood&duration=60&quantity=1") });
  expect(result.current).toMatchObject({ location: "colwood", duration: 60, quantity: 1 });
  const other = renderHook(() => useProductSelection("package:final-lap", 90), { wrapper: wrapper("/packages/final-lap") });
  expect(other.result.current).toMatchObject({ location: "langford", duration: 90, quantity: 1 });
});
