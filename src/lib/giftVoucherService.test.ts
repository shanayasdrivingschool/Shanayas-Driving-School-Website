import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { giftRequest } from "./giftVoucherService";
const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock("@/lib/supabaseClient", () => ({
  supabase: { functions: { invoke } }, supabaseUrl: "https://project.supabase.co", supabaseAnonKey: "public-anon-key", isSupabaseConfigured: true,
}));
beforeEach(() => { invoke.mockReset(); vi.stubGlobal("fetch", vi.fn()); });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
const payload = { gift: { code: "GIFT-0123456789ABCDEF0123456789ABCDEF", balance_cents: 10000 }, reservations: [] };
it("looks up immediately even if the shared authenticated client is blocked", async () => {
  invoke.mockImplementation(() => new Promise(() => {}));
  vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify(payload)));
  const result = await Promise.race([giftRequest("lookup", payload.gift.code), new Promise(resolve => setTimeout(() => resolve("blocked by session"), 100))]);
  expect(result).toEqual(payload);
  expect(invoke).not.toHaveBeenCalled();
  expect(fetch).toHaveBeenCalledWith("https://project.supabase.co/functions/v1/gift-voucher?forceFunctionRegion=ca-central-1", expect.objectContaining({ method: "POST", cache: "no-store", credentials: "omit", body: JSON.stringify({ action: "lookup", code: payload.gift.code }) }));
});
it("keeps lookup errors understandable and never caches a balance", async () => {
  vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({ error: "gift_not_found" }), { status: 404 }))
    .mockResolvedValueOnce(new Response(JSON.stringify({ error: "rate_limited" }), { status: 429 }));
  await expect(giftRequest("lookup", "missing")).rejects.toThrow("couldn’t find");
  await expect(giftRequest("lookup", "missing")).rejects.toThrow("Too many attempts");
  expect(fetch).toHaveBeenCalledTimes(2);
});
it("leaves confirmation and cancellation on their existing request path", async () => {
  invoke.mockResolvedValue({ data: { ok: true }, error: null });
  await giftRequest("confirm", "code", "order");
  await giftRequest("cancel", "code", "order");
  expect(invoke).toHaveBeenNthCalledWith(1, "gift-voucher", { body: { action: "confirm", code: "code", order_id: "order" } });
  expect(invoke).toHaveBeenNthCalledWith(2, "gift-voucher", { body: { action: "cancel", code: "code", order_id: "order" } });
  expect(fetch).not.toHaveBeenCalled();
});
it("ends a stalled lookup with a retry message instead of spinning indefinitely", async () => {
  vi.useFakeTimers();
  vi.mocked(fetch).mockImplementation((_url, options) => new Promise((_resolve, reject) => {
    options?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
  }));
  const request = giftRequest("lookup", "code");
  const assertion = expect(request).rejects.toThrow("timed out");
  await vi.advanceTimersByTimeAsync(10000);
  await assertion;
  expect(vi.getTimerCount()).toBe(0);
});

it("shows a retry message when a gateway returns HTML instead of voucher JSON", async () => {
  vi.mocked(fetch).mockResolvedValue(new Response("<html>Bad gateway</html>", { status: 502 }));
  await expect(giftRequest("lookup", "code")).rejects.toThrow("couldn’t check your gift voucher");
});
