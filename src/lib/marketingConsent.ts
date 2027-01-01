export const MARKETING_EMAIL_CONSENT_VERSION = "2027-01-01";
export const MARKETING_EMAIL_CONSENT_TEXT = "Email me offers and promotions from Shanaya’s Driving School. I can unsubscribe at any time.";
export const MARKETING_EMAIL_CONTACT = "Unit 124, 2770 Leigh Rd, Langford, BC V9B 4G1, Canada";
export const MARKETING_EMAIL_ADDRESS = "book@drivingschoolbc.ca";

export const hasMarketingEmail = (email?: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email?.trim() ?? "");

/** Keep email permission separate from service-contact and policy acceptance. */
export function marketingEmailConsentRecord(checked: boolean | undefined, email?: string) {
  const accepted = checked === true && hasMarketingEmail(email);
  return {
    marketing_consent: accepted,
    marketing_email_consent: accepted,
    marketing_email_consent_at: accepted ? new Date().toISOString() : null,
    marketing_email_consent_version: MARKETING_EMAIL_CONSENT_VERSION,
    marketing_email_consent_text: MARKETING_EMAIL_CONSENT_TEXT,
    marketing_email_consent_method: "optional_unchecked_checkbox",
    marketing_email_consent_address: accepted ? email!.trim().toLowerCase() : null,
    marketing_email_consent_contact: `${MARKETING_EMAIL_CONTACT}; ${MARKETING_EMAIL_ADDRESS}`,
  };
}
