import { beforeEach, describe, expect, it, vi } from "vitest";
import { submitFreeTrialLead, submitPartnershipLead } from "./leadService";
import { submitCheckoutOrder } from "./checkoutService";
import { initialFormValues } from "./checkoutForm";
import { buildCartItems } from "./cart";
const mocks = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock("@/lib/supabaseClient", () => ({ supabase: { functions: { invoke: mocks.invoke } } }));
vi.mock("@/lib/metaLeadTracking", () => ({ prepareMetaLeadPayload: (payload: unknown) => payload, trackStoredMetaLead: vi.fn() }));
vi.mock("@/lib/analytics", () => ({ pushLeadConversion: vi.fn() }));
beforeEach(() => { vi.clearAllMocks(); mocks.invoke.mockResolvedValue({ data: { ok: true, lead_id: "test-lead", order_id: "test-order" }, error: null }); });
describe("email permission persistence", () => {
  it.each([false, true])("keeps optional email consent on lesson and partnership requests: %s", async accepted => {
    await submitFreeTrialLead({ fullName: "Test", email: "test@example.com", phone: "2505550100", intent: "lesson_booking", sourcePage: "/free-trial/", marketingConsent: accepted });
    expect(mocks.invoke.mock.calls[0][1].body.payload).toMatchObject({ marketing_consent: accepted, marketing_email_consent: accepted });
    await submitPartnershipLead({ fullName: "Test", email: "test@example.com", organisation: "Example", organisationType: "Other", interest: "Lessons", consentTimestamp: new Date().toISOString(), leadId: "example", marketingConsent: accepted });
    expect(mocks.invoke.mock.calls[1][1].body.payload).toMatchObject({ contact_consent: true, marketing_email_consent: accepted });
  });
  it.each([false, true])("preserves email permission in checkout metadata: %s", async accepted => {
    await submitCheckoutOrder({ fullName: "Test", email: "test@example.com", phone: "2505550100", sourcePage: "/checkout", marketingConsent: accepted,
      billingAddress: { addressLine1: "Test", city: "Victoria", country: "CA", postalCode: "V8V 1A1", province: "BC" },
      items: buildCartItems([{ itemType: "course", productId: "make-your-own-class", locationId: "langford", quantity: 1 }]),
      subtotal: 133.5, estimatedTaxes: 6.68, total: 140.18,
      assessment: { ...initialFormValues, consentAcceptedAt: new Date().toISOString(), acceptedPolicyVersion: "test", acceptedPolicyPaths: ["/policies/terms-and-conditions"] },
    });
    expect(mocks.invoke).toHaveBeenCalledWith("submit-checkout", expect.objectContaining({ body: expect.objectContaining({ metadata: expect.objectContaining({
      marketing_email_consent: accepted, marketing_email_consent_address: accepted ? "test@example.com" : null,
      marketing_email_consent_at: accepted ? expect.any(String) : null,
    }) }) }));
  });
});
