import { createElement } from "react";
import { cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { deferMarketingScript, markMarketingPageReady } from "./marketingTiming";
import { pushLeadConversion } from "./analytics";

const html = readFileSync("index.html", "utf8");
const bootstrap = html.match(/<script data-marketing-loader>([\s\S]*?)<\/script>/)![1];
const start = () => new Function("window", "document", bootstrap)(window, document);
const scripts = () => [...document.querySelectorAll<HTMLScriptElement>("script[src]")];
let frames: FrameRequestCallback[];
let idle: (() => void) | undefined;

beforeEach(() => {
  vi.useFakeTimers();
  frames = []; idle = undefined;
  window.history.replaceState({}, "", "/?utm_source=test&gclid=test-id");
  delete window.sdsMarketing; delete window.dataLayer; delete window.sdsConfirmedLeadEvents; window.sessionStorage.clear();
  vi.stubGlobal("requestAnimationFrame", vi.fn((fn) => { frames.push(fn); return frames.length; }));
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  vi.stubGlobal("requestIdleCallback", vi.fn((fn) => { idle = fn; return 1; }));
  vi.stubGlobal("cancelIdleCallback", vi.fn());
});
afterEach(() => {
  // Flush/remove the bootstrap listeners before restoring globals.
  window.history.replaceState({}, "", "/");
  window.dispatchEvent(new Event("pagehide"));
  cleanup();
  scripts().forEach(e => e.remove());
  vi.unstubAllEnvs(); delete window.gtag; delete window.fbq; delete window._fbq;
  vi.clearAllTimers(); vi.useRealTimers(); vi.unstubAllGlobals();
  delete window.sdsMarketing; delete window.dataLayer; delete window.sdsConfirmedLeadEvents; window.sessionStorage.clear();
});

describe("marketing loading timing", () => {
  it("queues real conversion events unchanged before loading, then loads once after paint/idle", () => {
    start();
    pushLeadConversion({ intent: "lesson_booking", sourcePage: "/", emailProvided: true, leadId: "00000000-0000-4000-8000-000000000001", leadType: "contact", formLocation: "embedded" });
    const queued = JSON.stringify(window.dataLayer);
    expect(scripts()).toHaveLength(0);
    expect(window.dataLayer?.map(e => (e as {event: string}).event)).toEqual(["gtm.js", "lead_submit"]);
    markMarketingPageReady();
    frames.shift()!(0); expect(scripts()).toHaveLength(0);
    frames.shift()!(16); expect(scripts()).toHaveLength(0);
    idle!();
    expect(scripts()).toHaveLength(1);
    expect(scripts()[0].src).toContain("gtm.js?id=GTM-WBHTLPVS");
    expect(JSON.stringify(window.dataLayer)).toBe(queued);
    window.dispatchEvent(new Event("pointerdown")); vi.runAllTimers(); markMarketingPageReady();
    expect(scripts()).toHaveLength(1);
  });
  it.each(["pointerdown", "keydown", "touchstart", "pagehide"])("starts on early %s and preserves queued loaders", event => {
    start(); const load = vi.fn(); deferMarketingScript(load);
    window.dispatchEvent(new Event(event));
    expect(load).toHaveBeenCalledTimes(1); expect(scripts()).toHaveLength(1);
    const late = vi.fn(); deferMarketingScript(late); expect(late).toHaveBeenCalledTimes(1);
    vi.runAllTimers(); expect(load).toHaveBeenCalledTimes(1);
  });
  it("loads after the bounded timeout even if React never mounts", () => {
    start(); vi.advanceTimersByTime(2999); expect(scripts()).toHaveLength(0);
    vi.advanceTimersByTime(1); expect(scripts()).toHaveLength(1);
  });
  it("waits for actual content paint when an entrance animation delays visibility", () => {
    let notifyPaint: (list: { getEntries: () => { name: string }[] }) => void;
    const disconnect = vi.fn();
    vi.stubGlobal("performance", { now: () => 0, getEntriesByName: () => [] });
    vi.stubGlobal("PerformanceObserver", class {
      static supportedEntryTypes = ["paint"];
      constructor(callback: typeof notifyPaint) { notifyPaint = callback; }
      observe() { /* paint has not occurred yet */ }
      disconnect = disconnect;
    });
    start(); markMarketingPageReady(); frames.shift()!(0); frames.shift()!(16);
    expect(idle).toBeUndefined(); expect(scripts()).toHaveLength(0);
    notifyPaint!({ getEntries: () => [{ name: "first-paint" }] });
    expect(idle).toBeUndefined();
    notifyPaint!({ getEntries: () => [{ name: "first-contentful-paint" }] });
    idle!(); expect(scripts()).toHaveLength(1); expect(disconnect).toHaveBeenCalled();
  });
  it("supports browsers without requestIdleCallback", () => {
    vi.stubGlobal("requestIdleCallback", undefined); start(); markMarketingPageReady();
    frames.shift()!(0); frames.shift()!(16); vi.advanceTimersByTime(0);
    expect(scripts()).toHaveLength(1);
  });
  it.each(["/admin", "/admin/login", "/seo/login", "/giftcard", "/giftcard/#GIFT-PRIVATE", "/?seo_capture=1"])("keeps %s excluded", path => {
    window.history.replaceState({}, "", path); start(); vi.runAllTimers();
    expect(scripts()).toHaveLength(0); expect(window.dataLayer).toBeUndefined();
  });
  it("does not load if navigation enters a private route while waiting", () => {
    start(); window.history.replaceState({}, "", "/admin/login"); vi.runAllTimers();
    expect(scripts()).toHaveLength(0);
    window.history.replaceState({}, "", "/courses/"); markMarketingPageReady();
    frames.shift()!(0); frames.shift()!(16); idle!(); expect(scripts()).toHaveLength(1);
  });
  it("keeps the helper usable on a page without the bootstrap", () => {
    const load = vi.fn(); deferMarketingScript(load); markMarketingPageReady();
    expect(load).toHaveBeenCalledTimes(1);
  });
  it("initialises optional GA/Meta queues before deferring their network scripts", async () => {
    vi.stubEnv("VITE_GA_MEASUREMENT_ID", "G-LOCALTEST");
    vi.stubEnv("VITE_META_PIXEL_ID", "123456789");
    vi.resetModules();
    const { default: MarketingScripts } = await import("@/components/MarketingScripts");
    start();
    render(createElement(MemoryRouter, {}, createElement(MarketingScripts)));
    expect(scripts()).toHaveLength(0);
    expect(window.gtag).toBeTypeOf("function");
    expect(window.fbq?.queue).toEqual([["init", "123456789"], ["track", "PageView"]]);
    window.fbq?.("track", "Lead", {}, { eventID: "stable-lead-id" });
    const queued = JSON.stringify(window.fbq?.queue);
    window.dispatchEvent(new Event("pointerdown"));
    expect(scripts().map(e => e.id)).toEqual(["google-tag-manager", "google-analytics-gtag", "meta-pixel"]);
    expect(JSON.stringify(window.fbq?.queue)).toBe(queued);
    expect(window.location.search).toBe("?utm_source=test&gclid=test-id");
    vi.runAllTimers(); expect(scripts()).toHaveLength(3);
  });

});
