import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { sendOntendoLead, type OntendoResult } from "../_shared/ontendo.ts";

Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const secret = Deno.env.get("ONTENDO_WORKER_SECRET");
  if (!secret || request.headers.get("x-ontendo-worker-secret") !== secret) {
    return new Response("Unauthorized", { status: 401 });
  }
  const apiKey = Deno.env.get("ONTENDO_API_KEY");
  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!apiKey || !url || !serviceKey) {
    console.error("ontendo delivery", { status: "missing_configuration" });
    return Response.json({ error: "missing_configuration" }, { status: 503 });
  }
  const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  // The database permits one leased batch across all invocations.
  const { data: rows, error } = await db.rpc("claim_ontendo_leads", { p_limit: 5 });
  if (error) {
    console.error("ontendo delivery", { status: "queue_claim_failed" });
    return Response.json({ error: "queue_claim_failed" }, { status: 503 });
  }
  const outcomes: string[] = [];
  let retryAt: string | undefined;
  for (const row of rows ?? []) {
    // Stop sending the rest of the batch after 429 and preserve the same bodies/keys.
    let result: OntendoResult = retryAt
      ? { status: "pending", last_status: "rate_limit_deferred", next_attempt_at: retryAt }
      : await sendOntendoLead(row.lead_id, row.body, apiKey, row.attempts);
    if (result.last_status === "http_429") retryAt = result.next_attempt_at;
    // Corrections must return the original CRM ID. Never silently accept a duplicate.
    if (result.status === "sent" && row.ontendo_id && result.ontendo_id !== row.ontendo_id) {
      result = { status: "blocked", last_status: "crm_id_mismatch" };
    }
    if (result.status !== "sent") console.error("ontendo delivery", { status: result.last_status });
    const { error: saveError } = await db.from("ontendo_lead_queue").update({
      ...result, locked_until: null, claim_token: null,
      ...(result.status === "sent" ? { sent_at: new Date().toISOString() } : {}),
    }).eq("lead_id", row.lead_id).eq("claim_token", row.claim_token);
    if (saveError) console.error("ontendo delivery", { status: "queue_update_failed" });
    outcomes.push(saveError ? "save_failed" : result.status);
    if (!retryAt) await new Promise(resolve => setTimeout(resolve, 250));
  }
  if (rows?.length) {
    const { error: finishError } = await db.rpc("finish_ontendo_batch", {
      p_claim_token: rows[0].claim_token, p_retry_at: retryAt ?? null,
    });
    if (finishError) console.error("ontendo delivery", { status: "batch_finish_failed" });
  }
  return Response.json({ processed: outcomes.length, sent: outcomes.filter((value) => value === "sent").length });
});
