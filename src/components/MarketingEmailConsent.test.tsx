import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import MarketingEmailConsent from "./MarketingEmailConsent";
import { marketingEmailConsentRecord, MARKETING_EMAIL_CONSENT_TEXT } from "@/lib/marketingConsent";

afterEach(cleanup);
describe("optional email offers", () => {
  it("starts unchecked, is optional, and can be selected and cleared", () => {
    function Example() { const [checked, setChecked] = useState(false); return <MarketingEmailConsent checked={checked} onChange={setChecked} />; }
    render(<Example />);
    const checkbox = screen.getByRole("checkbox", { name: /Email me offers/ });
    expect(checkbox).not.toBeChecked(); expect(checkbox).not.toBeRequired();
    fireEvent.click(checkbox); expect(checkbox).toBeChecked();
    fireEvent.click(checkbox); expect(checkbox).not.toBeChecked();
    expect(screen.getByRole("link", { name: "Privacy policy" })).toHaveAttribute("href", "/policies/privacy-policy/");
  });
  it("does not offer email subscription without an email on phone-only enquiries", () => {
    render(<MarketingEmailConsent checked onChange={() => {}} email="" />);
    expect(screen.getByRole("checkbox")).toBeDisabled();
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    expect(marketingEmailConsentRecord(true, "").marketing_email_consent).toBe(false);
  });
  it("records the actual wording and address only following an affirmative choice", () => {
    expect(marketingEmailConsentRecord(undefined, "person@example.com")).toMatchObject({ marketing_consent: false, marketing_email_consent_at: null });
    expect(marketingEmailConsentRecord(false, "person@example.com").marketing_email_consent).toBe(false);
    expect(marketingEmailConsentRecord(true, " Person@Example.com ")).toMatchObject({
      marketing_consent: true, marketing_email_consent: true,
      marketing_email_consent_address: "person@example.com", marketing_email_consent_text: MARKETING_EMAIL_CONSENT_TEXT,
      marketing_email_consent_at: expect.any(String), marketing_email_consent_method: "optional_unchecked_checkbox",
    });
  });
});
