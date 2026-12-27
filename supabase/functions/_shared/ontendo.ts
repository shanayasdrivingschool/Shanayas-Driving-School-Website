import { buildOntendoAnswers } from "./ontendoAnswers.ts";

type Lead = {
  full_name: string | null;
  email: string | null;
  phone: string | null;
  lead_type: string;
  source_page?: string;
  payload: Record<string, unknown>;
};

const text = (value: unknown, limit: number): string =>
  typeof value === "string" ? value.trim().slice(0, limit) : "";

/** Existing CRM fields plus the saved replies to visitor-facing questions. */
export const buildOntendoLead = (lead: Lead): Record<string, unknown> => {
  const payload = lead.payload;
  const body: Record<string, unknown> = { full_name: text(lead.full_name, 120) };
  const email = text(lead.email, 200);
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) body.email = email;
  const rawPhone = text(lead.phone, 80);
  const digits = rawPhone.replace(/\D/g, "");
  // The school's local numbers are Canadian. Omit unparseable optional numbers,
  // retaining the original in leads, rather than rejecting the whole CRM lead.
  if (/^\+?[\d\s().-]+$/.test(rawPhone)) {
    const phone = rawPhone.startsWith("+") ? `+${digits}`
      : digits.length === 10 ? `+1${digits}`
      : digits.length === 11 && digits.startsWith("1") ? `+${digits}` : "";
    if (/^\+[1-9]\d{7,14}$/.test(phone)) body.phone = phone;
  }
  const company = text(payload.organisation, 160);
  const brief = text(payload.message || payload.note || payload.training_goals || payload.cover_letter, 5000);
  const service = text(payload.position_title || payload.goal || payload.request_type || lead.lead_type, 80);
  if (company) body.company = company;
  if (brief) body.brief = brief;
  if (service) body.service = service;
  body.answers = buildOntendoAnswers(lead, body);
  // No ad-measurement banner exists in this project. Contact/marketing consent
  // is not ad consent: omit consent and all click IDs, including Meta cookies.
  // CAD is not accepted by Ontendo, so do not map the school's price to value.
  return body;
};

export type OntendoResult = {
  status: "sent" | "pending" | "blocked";
  last_status: string;
  next_attempt_at?: string;
  ontendo_id?: string;
};

export const sendOntendoLead = async (
  id: string,
  body: Record<string, unknown>,
  apiKey: string,
  attempts: number,
  fetcher: typeof fetch = fetch,
  now: () => number = Date.now,
): Promise<OntendoResult> => {
  const retry = (status: string, seconds?: number): OntendoResult => ({
    status: "pending", last_status: status,
    next_attempt_at: new Date(now() + Math.max(1, seconds ?? Math.min(3600, 60 * 2 ** Math.min(attempts - 1, 6))) * 1000).toISOString(),
  });
  if (!id || id.length > 200 || typeof body.full_name !== "string" || !body.full_name.trim()
    || new TextEncoder().encode(JSON.stringify(body)).length > 65536) {
    return { status: "blocked", last_status: "invalid_local_payload" };
  }
  try {
    const response = await fetcher("https://ontendo.com/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Api-Key": apiKey, "Idempotency-Key": id },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
      redirect: "error",
    });
    if (response.status === 201) {
      const result = await response.json();
      if (typeof result?.id === "string" && result.id.length > 0) {
        return { status: "sent", last_status: "http_201", ontendo_id: result.id };
      }
      return retry("invalid_success_response");
    }
    const status = `http_${response.status}`;
    if (response.status === 429) {
      const value = response.headers.get("Retry-After") ?? "";
      const seconds = /^\d+$/.test(value) ? Number(value) : (Date.parse(value) - now()) / 1000;
      // Retry-After starts when the response arrives, not when the request began.
      return retry(status, Number.isFinite(seconds) && seconds >= 0 && now() + seconds * 1000 < 8.64e15 ? seconds : undefined);
    }
    if (response.status >= 500 || response.status === 408) return retry(status);
    return { status: "blocked", last_status: status };
  } catch {
    // Never log exception text, response bodies, credentials, or contact data.
    return retry("network_or_timeout");
  }
};
