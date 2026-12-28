import { createServer, type Server } from "node:http";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { webcrypto } from "node:crypto";
import ts from "typescript";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { buildOntendoLead, sendOntendoLead } from "../functions/_shared/ontendo";
import * as meta from "../functions/_shared/metaConversions";
import * as cors from "../functions/_shared/cors";

type Handler = (request: Request) => Promise<Response>;
let server: Server;
let endpoint: string;
let responseStatus = 201;
let received: { key: string; body: Record<string, unknown>; apiKey: string }[] = [];
let saved: Map<string, string>;
let stall = false;
let responseSentAt = 0;
const localFetch: typeof fetch = (_url, options) => fetch(endpoint, options);
beforeAll(async () => {
  server = createServer(async (request, response) => {
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk);
    const key = String(request.headers["idempotency-key"]);
    received.push({ key, body: JSON.parse(Buffer.concat(chunks).toString()), apiKey: String(request.headers["x-api-key"]) });
    if (stall) return;
    if (responseStatus === 429) await new Promise((resolve) => setTimeout(resolve, 25));
    responseSentAt = Date.now();
    response.setHeader("Content-Type", "application/json");
    response.statusCode = responseStatus;
    if (responseStatus === 429) response.setHeader("Retry-After", "120");
    if (responseStatus === 201) {
      if (!saved.has(key)) saved.set(key, `crm-${saved.size + 1}`);
      response.end(JSON.stringify({ id: saved.get(key) }));
    } else response.end(JSON.stringify({ error: "sensitive-person-or-key-must-not-be-logged" }));
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("No stand-in address");
  endpoint = `http://127.0.0.1:${address.port}/api/leads`;
});
afterAll(async () => {
  if (!server?.listening) return;
  server.closeAllConnections();
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});
beforeEach(() => { received = []; saved = new Map(); responseStatus = 201; stall = false; });

const body = { full_name: "Test Learner", email: "learner@example.test" };
const row = { lead_id: "00000000-0000-4000-8000-000000000001", body, attempts: 1, claim_token: "lease" };
const env = { SUPABASE_URL: "https://database.test", SUPABASE_SERVICE_ROLE_KEY: "test-service-key", ONTENDO_API_KEY: "test-ontendo-key", ONTENDO_WORKER_SECRET: "test-worker-secret", ALLOWED_ORIGINS: "https://school.test", RESEND_API_KEY: "test-resend", LEAD_NOTIFY_TO: "office@example.test" };

// Execute the actual Deno entry points. Only the environment and external boundaries
// are replaced; Ontendo requests go to a real localhost HTTP stand-in.
const load = (name: string, db: unknown, overrides = {}, fetcher = vi.fn(async (_url: RequestInfo | URL, _options?: RequestInit) => Response.json({ id: "email" }))) => {
  let handler: Handler | undefined;
  const log = { error: vi.fn(), log: vi.fn() };
  const source = readFileSync(`supabase/functions/${name}/index.ts`, "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const settings: Record<string, string> = { ...env, ...overrides };
  runInNewContext(compiled, {
    exports: {},
    require: (id: string) => {
      if (id.startsWith("https://esm.sh/")) return { createClient: () => db };
      if (id.endsWith("ontendo.ts")) return { buildOntendoLead, sendOntendoLead: (id: string, data: Record<string, unknown>, key: string, attempts: number) => sendOntendoLead(id, data, key, attempts, localFetch) };
      if (id.endsWith("metaConversions.ts")) return meta;
      if (id.endsWith("cors.ts")) return { ...cors, readAllowedOrigins: () => cors.readAllowedOrigins(settings.ALLOWED_ORIGINS) };
      throw new Error(`Unexpected import ${id}`);
    },
    Deno: { env: { get: (key: string) => settings[key] }, serve: (fn: Handler) => { handler = fn; } },
    fetch: fetcher, Request, Response, URL, URLSearchParams, TextEncoder, Uint8Array,
    crypto: webcrypto, AbortSignal, setTimeout, console: log,
  });
  if (!handler) throw new Error("Handler not registered");
  return { handler, log, fetcher };
};

const workerRequest = (secret = env.ONTENDO_WORKER_SECRET) => new Request("https://database.test/worker", { method: "POST", headers: { "x-ontendo-worker-secret": secret } });
const workerDb = () => {
  const updates: Record<string, unknown>[] = [];
  const filters: unknown[][] = [];
  return {
    updates, filters,
    rpc: vi.fn(async () => ({ data: [row], error: null })),
    from: () => ({ update: (fields: Record<string, unknown>) => {
      updates.push(fields);
      const chain = { eq: (...args: unknown[]) => { filters.push(args); return chain; }, then: (resolve: (value: unknown) => unknown) => Promise.resolve({ error: null }).then(resolve) };
      return chain;
    } }),
  };
};

describe("Ontendo delivery against an HTTP stand-in", () => {
  it("sends a normal lead and reuses the saved submission ID on duplicate delivery", async () => {
    const first = await sendOntendoLead(row.lead_id, body, env.ONTENDO_API_KEY, 1, localFetch);
    const second = await sendOntendoLead(row.lead_id, body, env.ONTENDO_API_KEY, 2, localFetch);
    expect(first).toEqual({ status: "sent", last_status: "http_201", ontendo_id: "crm-1" });
    expect(second).toEqual(first);
    expect(saved.size).toBe(1);
    expect(received.map((value) => value.key)).toEqual([row.lead_id, row.lead_id]);
    expect(received[0]).toEqual({ key: row.lead_id, body, apiKey: env.ONTENDO_API_KEY });
  });

  it.each([400, 401, 405, 429, 503])("records HTTP %s without exposing response text or credentials", async (status) => {
    responseStatus = status;
    const db = workerDb();
    const { handler, log } = load("ontendo-worker", db);
    const started = Date.now();
    expect((await handler(workerRequest())).status).toBe(200);
    const fields = db.updates[0];
    expect(fields.status).toBe(status === 429 || status === 503 ? "pending" : "blocked");
    expect(fields.last_status).toBe(`http_${status}`);
    if (status === 429) expect(Date.parse(String(fields.next_attempt_at))).toBeGreaterThanOrEqual(responseSentAt + 120_000);
    if (status === 503) expect(Date.parse(String(fields.next_attempt_at))).toBeGreaterThanOrEqual(started + 60_000);
    if (status === 400) expect(fields.next_attempt_at).toBeUndefined();
    expect(db.filters).toContainEqual(["claim_token", "lease"]);
    expect(log.error).toHaveBeenCalledWith("ontendo delivery", { status: `http_${status}` });
    expect(JSON.stringify(log.error.mock.calls)).not.toMatch(/learner|test-ontendo-key|sensitive-person/);
  });

  it("persists successful worker delivery", async () => {
    const db = workerDb();
    await load("ontendo-worker", db).handler(workerRequest());
    expect(db.updates[0]).toMatchObject({ status: "sent", ontendo_id: "crm-1", claim_token: null, locked_until: null });
  });

  it("corrects an existing lead with the same key, timestamp, original fields and CRM ID", async () => {
    await sendOntendoLead(row.lead_id, body, env.ONTENDO_API_KEY, 1, localFetch);
    const corrected = { ...body, submitted_at: "2026-03-30T04:55:04.162402Z", answers: [{ question: "Preferred start", answer: "Within 7 days" }] };
    const first = await sendOntendoLead(row.lead_id, corrected, env.ONTENDO_API_KEY, 2, localFetch);
    const retry = await sendOntendoLead(row.lead_id, corrected, env.ONTENDO_API_KEY, 3, localFetch);
    expect(first.ontendo_id).toBe("crm-1");
    expect(retry).toEqual(first);
    expect(saved.size).toBe(1);
    expect(received[1].key).toBe(received[0].key);
    expect(received[1].body).toEqual(corrected);
    expect(received[2].body).toEqual(corrected);
  });

  it("stops the batch after 429 and shares the cooldown with other invocations", async () => {
    responseStatus = 429;
    const db = workerDb();
    db.rpc.mockResolvedValueOnce({ data: [row, { ...row, lead_id: "second" }], error: null });
    await load("ontendo-worker", db).handler(workerRequest());
    expect(received).toHaveLength(1);
    expect(db.updates[1]).toMatchObject({ status: "pending", last_status: "rate_limit_deferred", next_attempt_at: db.updates[0].next_attempt_at });
    expect(db.rpc).toHaveBeenLastCalledWith("finish_ontendo_batch", { p_claim_token: "lease", p_retry_at: db.updates[0].next_attempt_at });
  });

  it("blocks a correction if Ontendo returns a different ID", async () => {
    const db = workerDb();
    db.rpc.mockResolvedValueOnce({ data: [{ ...row, ontendo_id: "original-crm-id" }], error: null });
    await load("ontendo-worker", db).handler(workerRequest());
    expect(db.updates[0]).toMatchObject({ status: "blocked", last_status: "crm_id_mismatch" });
    expect(db.updates[0]).not.toHaveProperty("ontendo_id");
  });

  it("times out at ten seconds and retains the lead for retry", async () => {
    stall = true;
    const timeout = vi.spyOn(AbortSignal, "timeout");
    const result = await sendOntendoLead(row.lead_id, body, env.ONTENDO_API_KEY, 1, localFetch);
    expect(timeout).toHaveBeenCalledWith(10_000);
    timeout.mockRestore();
    expect(result).toMatchObject({ status: "pending", last_status: "network_or_timeout" });
  }, 15_000);

  it("retains network failures and rejects missing worker authentication/configuration before sending", async () => {
    const result = await sendOntendoLead(row.lead_id, body, env.ONTENDO_API_KEY, 1, async () => { throw new Error("sensitive error"); });
    expect(result).toMatchObject({ status: "pending", last_status: "network_or_timeout" });
    const db = workerDb();
    expect((await load("ontendo-worker", db).handler(workerRequest("wrong"))).status).toBe(401);
    expect((await load("ontendo-worker", db, { ONTENDO_API_KEY: "" }).handler(workerRequest())).status).toBe(503);
    expect(db.rpc).not.toHaveBeenCalled();
    expect(received).toHaveLength(0);
  });
});

describe("mapping", () => {
  it("bounds optional fields, normalizes phone, and omits ad data without a banner", () => {
    const mapped = buildOntendoLead({ full_name: " Test ", email: " test@example.test ", phone: "(250) 555-0123", lead_type: "contact", payload: { organisation: "School", message: "x".repeat(6000), marketing_consent: false, consent: true, attribution: { gclid: "click" }, meta_tracking: { fbc: "cookie" }, price: 500 } });
    expect(mapped).toEqual({ full_name: "Test", email: "test@example.test", phone: "+12505550123", company: "School", brief: "x".repeat(5000), service: "contact", answers: [] });
  });
  it("keeps unparseable optional contact fields out of the API request", () => {
    expect(buildOntendoLead({ full_name: "Test", email: "bad", phone: "call me", lead_type: "employee_application", payload: { position_title: "Instructor", cover_letter: "Application", license_number: "private", date_of_birth: "private" } })).toEqual({ full_name: "Test", service: "Instructor", brief: "Application", answers: [{ question: "Date of Birth", answer: "private" }, { question: "Position", answer: "Instructor" }] });
  });
});

const leadRequest = (extra = {}) => new Request("https://database.test/submit-lead", { method: "POST", headers: { origin: "https://school.test", "content-type": "application/json", "x-forwarded-for": "192.0.2.1" }, body: JSON.stringify({ lead_type: "contact", full_name: "Test Learner", email: "learner@example.test", source_page: "/contact", payload: { client_lead_id: "stable-form-id", message: "Hello" }, ...extra }) });
describe("submission handler", () => {
  it("acknowledges a filled hidden field without saves, email, or Ontendo delivery", async () => {
    const db = { rpc: vi.fn() };
    const { handler, fetcher } = load("submit-lead", db);
    const response = await handler(leadRequest({ website: "bot-filled" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(db.rpc).not.toHaveBeenCalled(); expect(fetcher).not.toHaveBeenCalled(); expect(received).toHaveLength(0);
  });
  it("saves and queues after existing checks, preserves email, and skips duplicate email", async () => {
    const db = { rpc: vi.fn().mockResolvedValueOnce({ data: [{ allowed: true }], error: null }).mockResolvedValueOnce({ data: { id: row.lead_id, duplicate: false }, error: null }).mockResolvedValueOnce({ data: [{ allowed: true }], error: null }).mockResolvedValueOnce({ data: { id: row.lead_id, duplicate: true }, error: null }) };
    const { handler, fetcher } = load("submit-lead", db);
    const first = await handler(leadRequest());
    expect(first.status).toBe(200);
    expect(await first.json()).toEqual({ ok: true, lead_id: row.lead_id, duplicate: false });
    const duplicate = await handler(leadRequest());
    expect(duplicate.status).toBe(200);
    expect(await duplicate.json()).toEqual({ ok: true, lead_id: row.lead_id, duplicate: true });
    expect(db.rpc.mock.calls[1]).toEqual(["submit_lead_with_ontendo", expect.objectContaining({ p_ontendo_body: { ...body, brief: "Hello", service: "contact", answers: [] } })]);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher.mock.calls[0][0]).toBe("https://api.resend.com/emails");
  });
  it("never queues when rate limits, CAPTCHA, validation, or the database reject a submission", async () => {
    for (const failure of ["rate", "captcha", "validation", "database"]) {
      const db = { rpc: vi.fn(async (name: string) => name === "check_submit_lead_rate_limit" ? { data: [{ allowed: failure !== "rate" }], error: null } : { data: null, error: { code: "test", message: "database unavailable" } }) };
      const { handler, fetcher } = load("submit-lead", db, failure === "captcha" ? { CAPTCHA_REQUIRED: "true", CAPTCHA_PROVIDER: "turnstile" } : {});
      const response = await handler(leadRequest(failure === "validation" ? { source_page: "invalid" } : {}));
      expect(response.status).toBe(failure === "rate" ? 429 : failure === "database" ? 500 : 400);
      expect(fetcher).not.toHaveBeenCalled();
      if (failure !== "database") expect(db.rpc.mock.calls.some(([name]) => name === "submit_lead_with_ontendo")).toBe(false);
    }
  });
});
