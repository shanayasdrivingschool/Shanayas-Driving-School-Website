import { act, cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import ScrollToTop from "./ScrollToTop";

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => setTimeout(() => callback(0), 16));
  vi.stubGlobal("cancelAnimationFrame", clearTimeout);
  window.scrollTo = vi.fn();
});
afterEach(() => { cleanup(); document.getElementById("custom-package-builder")?.remove(); vi.useRealTimers(); vi.unstubAllGlobals(); });
it.each(["/packages#custom-package-builder", "/packages/#custom-package-builder"])("waits for a lazy builder on a fresh %s navigation and focuses its heading", async entry => {
  render(<MemoryRouter initialEntries={[entry]}><ScrollToTop /></MemoryRouter>);
  expect(window.scrollTo).not.toHaveBeenCalled();
  const target = document.createElement("section");
  target.id = "custom-package-builder";
  target.innerHTML = "<h2>Choose Courses</h2>";
  target.getBoundingClientRect = () => ({ top: 1600 } as DOMRect);
  await act(async () => { document.body.append(target); await Promise.resolve(); vi.advanceTimersByTime(40); });
  expect(window.scrollTo).toHaveBeenCalledWith({ top: 1488, behavior: "auto" });
  expect(target.querySelector("h2")).toHaveFocus();
});
it("cancels a pending hash jump when the route unmounts", async () => {
  const { unmount } = render(<MemoryRouter initialEntries={["/packages#custom-package-builder"]}><ScrollToTop /></MemoryRouter>);
  unmount();
  await act(async () => { const target = document.createElement("section"); target.id = "custom-package-builder"; document.body.append(target); await Promise.resolve(); vi.advanceTimersByTime(50); });
  expect(window.scrollTo).not.toHaveBeenCalled();
});
