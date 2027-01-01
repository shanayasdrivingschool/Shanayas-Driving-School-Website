import { beforeEach, describe, expect, it, vi } from "vitest";
import { pushLeadConversion } from "./analytics";
import { submitContactLead, submitFreeTrialLead } from "./leadService";
const mocks = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock("./supabaseClient", () => ({ supabase: { functions: { invoke: mocks.invoke } } }));
const id = "00000000-0000-4000-8000-000000000001";
const secondId = "00000000-0000-4000-8000-000000000002";
const context = { intent: "contact", sourcePage: "/contact?email=private@example.com", emailProvided: true, leadId: id, leadType: "contact", formLocation: "embedded" as const };
const lead = { fullName: "Private Name", email: "private@example.com", phone: "2505550123", message: "Private enquiry", leadId: "client-not-database-id" };
const events = () => window.dataLayer.filter((e): e is Record<string, unknown> => typeof e === "object" && e !== null && "event" in e && e.event === "lead_submit");
beforeEach(() => { vi.restoreAllMocks(); mocks.invoke.mockReset(); window.dataLayer = []; delete window.sdsConfirmedLeadEvents; sessionStorage.clear(); window.history.replaceState({}, "", "/"); });

describe("backend-confirmed conversion ownership", () => {
  it("waits for storage and uses the database ID, not client identity or contact details", async () => {
    let finish!: (value: unknown) => void;
    mocks.invoke.mockReturnValue(new Promise(resolve => { finish = resolve; }));
    const request = submitContactLead(lead);
    expect(events()).toHaveLength(0);
    finish({ error: null, data: { ok: true, lead_id: id } }); await request;
    expect(events()).toHaveLength(1);
    expect(events()[0]).toMatchObject({ lead_id: id, transaction_id: id, form_location: "embedded", tracking_source: "backend_confirmed" });
    expect(JSON.stringify(events())).not.toMatch(/Private|private@|250555|client-not/);
  });
  it.each([{ error: new Error("offline") }, { data: { ok: false } }, { data: { ok: true } }, { data: { ok: true, lead_id: "invalid" } }])("does not count rejected or unconfirmed responses: %j", async response => {
    mocks.invoke.mockResolvedValue(response);
    await submitContactLead(lead).catch(() => {});
    expect(events()).toHaveLength(0);
  });
  it("counts an acknowledged retry once and a genuinely new enquiry separately", async () => {
    mocks.invoke.mockResolvedValue({ data: { ok: true, lead_id: id, duplicate: true } });
    await submitContactLead(lead); await submitContactLead(lead);
    expect(events()).toHaveLength(1);
    mocks.invoke.mockResolvedValue({ data: { ok: true, lead_id: secondId } });
    await submitContactLead({ ...lead, leadId: "new-client-id" });
    expect(events()).toHaveLength(2);
  });
  it("preserves popup context and braid/UTM attribution without sending attribution or PII to GA4", async () => {
    window.history.replaceState({}, "", "/?gbraid=test-gbraid&wbraid=test-wbraid&gclid=test-gclid&utm_source=google&utm_campaign=test");
    mocks.invoke.mockResolvedValue({ data: { ok: true, lead_id: id } });
    await submitFreeTrialLead({ ...lead, intent: "lesson_plan_request", sourcePage: "/lp/icbc-driving-lessons", formLocation: "popup", landingVariant: "specific-skills", attribution: { landingPageId: "icbc" } });
    expect(mocks.invoke.mock.calls[0][1].body.payload.attribution).toMatchObject({ gbraid: "test-gbraid", wbraid: "test-wbraid", gclid: "test-gclid", utm_campaign: "test" });
    expect(mocks.invoke.mock.calls[0][1].body).not.toHaveProperty("form_location");
    expect(events()[0]).toMatchObject({ form_location: "popup", landing_page_id: "icbc", landing_variant: "specific-skills" });
    expect(JSON.stringify(events())).not.toMatch(/test-gbraid|test-wbraid|test-gclid|Private|private@/);
  });
});

describe("confirmed lead receipt deduplication", () => {
  it("deduplicates re-entry, separate bundles, and a refreshed success message", () => {
    expect(pushLeadConversion(context)).toBe(true);
    expect(pushLeadConversion(context)).toBe(false);
    delete window.sdsConfirmedLeadEvents;
    expect(pushLeadConversion(context)).toBe(false);
    expect(events()).toHaveLength(1);
    expect(events()[0].lead_source_page).toBe("/contact");
    expect(pushLeadConversion({ ...context, leadId: secondId })).toBe(true);
  });
  it("keeps enquiries successful when browser storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(pushLeadConversion(context)).toBe(true);
    expect(pushLeadConversion(context)).toBe(false);
  });
  it("does not throw when another analytics script fails", () => {
    window.dataLayer.push = () => { throw new Error("vendor failed"); };
    expect(() => pushLeadConversion(context)).not.toThrow();
  });
});
