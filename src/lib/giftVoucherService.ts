import { supabase, supabaseUrl, supabaseAnonKey } from "@/lib/supabaseClient";
import { ensureSupabaseClient, requireAdminUser } from "@/lib/adminAccess";
export { giftAsCoupon, giftMatchesItems, giftContributionCents, isGiftCode } from "../../supabase/functions/_shared/giftVouchers";
export type { GiftVoucher } from "../../supabase/functions/_shared/giftVouchers";
import type { GiftVoucher } from "../../supabase/functions/_shared/giftVouchers";

export const giftMoney = (cents: number) => new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(cents / 100);
export const giftLink = (code: string) => `${window.location.origin}/giftcard#${encodeURIComponent(code)}`;

const giftErrorMessage = (action: string, reason: string) => reason === "gift_not_found"
  ? "We couldn’t find that gift code. Check the code and try again."
  : reason === "rate_limited" ? "Too many attempts. Please wait a minute and try again."
  : action === "cancel" ? "This checkout could not be cancelled. Contact the school if payment is already processing."
  : "We couldn’t check your gift voucher. Please try again.";

type GiftResponse = { gift: GiftVoucher; reservations: Array<{ order_id: string; amount_cents: number; created_at: string }> };

export async function giftRequest(action: "lookup" | "confirm" | "cancel", code: string, orderId?: string): Promise<GiftResponse> {
  if (!supabase || !supabaseUrl || !supabaseAnonKey) throw new Error("Gift vouchers are temporarily unavailable.");
  if (action === "lookup") {
    // This public bearer-code endpoint must not wait for an unrelated login refresh or auth lock.
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      // Keep the database-heavy lookup beside this project’s ca-central-1 database.
      const response = await fetch(`${supabaseUrl}/functions/v1/gift-voucher?forceFunctionRegion=ca-central-1`, {
        method: "POST", cache: "no-store", credentials: "omit", signal: controller.signal,
        headers: { "Content-Type": "application/json", apikey: supabaseAnonKey, Authorization: `Bearer ${supabaseAnonKey}` },
        body: JSON.stringify({ action, code }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.gift || !Array.isArray(data.reservations)) throw new Error(giftErrorMessage(action, data?.error || ""));
      return data as GiftResponse;
    } catch (error) {
      if (controller.signal.aborted) throw new Error("Checking your voucher timed out. Please try again.");
      if (error instanceof TypeError) throw new Error(giftErrorMessage(action, ""));
      throw error;
    } finally { clearTimeout(timeout); }
  }
  const { data, error } = await supabase.functions.invoke("gift-voucher", { body: { action, code, order_id: orderId } });
  if (error) {
    let reason = "";
    try { reason = (await error.context?.json())?.error || ""; } catch { /* Use the fallback. */ }
    throw new Error(giftErrorMessage(action, reason));
  }
  return data as GiftResponse;
}

export async function getAdminGiftVouchers() {
  const client = ensureSupabaseClient();
  await requireAdminUser();
  const { data, error } = await client.from("gift_vouchers").select("*").order("created_at", { ascending: false }).limit(500);
  if (error) throw error;
  return data as GiftVoucher[];
}

export async function issueGiftVoucher(gift: Record<string, unknown>) {
  const client = ensureSupabaseClient();
  await requireAdminUser();
  const { data, error } = await client.rpc("issue_gift_voucher", { p_gift: gift });
  if (error) throw error;
  return data as GiftVoucher;
}

export async function setGiftActive(id: string, active: boolean) {
  const client = ensureSupabaseClient();
  await requireAdminUser();
  const { error } = await client.rpc("set_gift_voucher_active", { p_id: id, p_active: active });
  if (error) throw error;
}
