import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "npm:stripe@21.0.0";
import { buildCorsHeaders, readAllowedOrigins } from "../_shared/cors.ts";
import { giftCode } from "../_shared/giftVouchers.ts";

Deno.serve(async (request) => {
  const cors = buildCorsHeaders({ origin: request.headers.get("origin"), configuredOrigins: readAllowedOrigins(),
    allowedHeaders: "authorization, x-client-info, apikey, content-type", allowedMethods: "POST, OPTIONS" });
  if (!cors) return new Response("Forbidden", { status: 403 });
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), {
    status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
  if (request.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (request.method !== "POST") return reply(405, { error: "method_not_allowed" });
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const { data: rate, error: rateError } = await admin.rpc("check_submit_lead_rate_limit", {
      p_key: `gift-voucher:${ip}`, p_endpoint: "/functions/v1/gift-voucher", p_window_seconds: 60, p_max_requests: 15,
    });
    if (rateError) return reply(503, { error: "gift_service_unavailable" });
    if (!rate?.[0]?.allowed) return reply(429, { error: "rate_limited" });
    const body = await request.json();
    const code = typeof body.code === "string" ? giftCode(body.code) : "";
    if (!/^GIFT-[A-F0-9]{32}$/.test(code)) return reply(404, { error: "gift_not_found" });
    const { data: gift, error } = await admin.from("gift_vouchers")
      .select("id, code, kind, original_cents, balance_cents, package_id, package_title, location_id, duration_minutes, lesson_count, details, recipient_name, sender_name, message, is_active, created_at")
      .eq("code", code).maybeSingle();
    if (error) return reply(503, { error: "gift_service_unavailable" });
    if (!gift) return reply(404, { error: "gift_not_found" });
    if (body.action === "confirm" || body.action === "cancel") {
      const { data: reservation } = await admin.from("gift_voucher_reservations").select("order_id, status")
        .eq("voucher_id", gift.id).eq("order_id", body.order_id).maybeSingle();
      if (!reservation) return reply(404, { error: "gift_order_unavailable" });
      if (body.action === "confirm") {
        const { error: confirmError } = await admin.rpc("confirm_gift_voucher_order", { p_order_id: body.order_id, p_code: code });
        if (confirmError) return reply(409, { error: "gift_order_unavailable" });
      } else if (reservation.status !== "released") {
        if (reservation.status !== "held") return reply(409, { error: "gift_already_redeemed" });
        const { data: order, error: orderError } = await admin.from("orders").select("external_order_id, payment_status")
          .eq("id", body.order_id).single();
        if (orderError || !order || order.payment_status === "paid") return reply(409, { error: "gift_order_unavailable" });
        if (order.external_order_id) {
          const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!);
          // Only release after Stripe confirms the intent cannot be paid.
          const intent = await stripe.paymentIntents.retrieve(order.external_order_id);
          if (intent.status !== "canceled") await stripe.paymentIntents.cancel(intent.id);
        }
        const { error: cancelError } = await admin.from("orders").update({ payment_status: "cancelled" })
          .eq("id", body.order_id).neq("payment_status", "paid");
        if (cancelError) return reply(409, { error: "gift_cancel_failed" });
      }
      return reply(200, { ok: true, order_id: body.order_id });
    }
    if (body.action !== "lookup") return reply(400, { error: "invalid_action" });
    const { data: held, error: heldError } = await admin.from("gift_voucher_reservations")
      .select("order_id, amount_cents, created_at").eq("voucher_id", gift.id).eq("status", "held");
    if (heldError) return reply(503, { error: "gift_service_unavailable" });
    const reserved = (held ?? []).reduce((sum, row) => sum + Number(row.amount_cents), 0);
    return reply(200, { gift: { ...gift, reserved_cents: reserved,
      available_cents: gift.kind === "package" && reserved > 0 ? 0 : Math.max(0, Number(gift.balance_cents) - reserved) }, reservations: held });
  } catch {
    return reply(409, { error: "gift_request_failed" });
  }
});
