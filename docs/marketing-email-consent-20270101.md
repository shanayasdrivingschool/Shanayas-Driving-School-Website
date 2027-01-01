# Optional promotional email consent — 1 January 2027

**Live confirmed** on 1 January 2027. Source `76ac76a1`, deployment `b4c307bd`; rollback deployment `74e4b79f`. Twenty live files matched the build byte for byte and nine affected routes returned the expected entrypoint. See `marketing-email-consent-release-20270101.json`.

Owner scope: add a small promotional-email consent choice to all customer enquiry and booking forms. The owner selected an optional, initially unchecked checkbox after reviewing the existing privacy policy and the difference between enquiry contact and promotional email.

Visible wording: “Email me offers and promotions from Shanaya’s Driving School. I can unsubscribe at any time.” The UI identifies the option as optional and supplies the confirmed mailing address, contact email and privacy-policy link. Submitting an enquiry or accepting booking policies does not check this option.

Coverage: shared contact/consultation form, branch booking, free-trial booking, free-trial and general callback dialogs, paid landing-page callbacks, road-test enquiries, language enquiries, partnership enquiries, assessment application, checkout (including gift vouchers/invoices) and the standalone seasonal enquiry form. Employee applications, authentication screens and voucher lookup are not customer enquiry/booking forms and are unchanged.

Records use existing private lead payloads and order metadata. They contain an email-specific boolean, selected email address, displayed wording/version, client timestamp, method and sender contact details, alongside existing source and server creation timestamps. The legacy `marketing_consent` flag mirrors email permission only; it must not be interpreted as SMS permission. Missing or invalid email addresses never record email consent. No existing customer records are retroactively subscribed. No campaign or mailing-list automation is enabled, and no live test lead, booking, email or payment was submitted.

Checkout records the current choice when preparing its order. A changed choice invalidates the prepared session and follows the existing cancellation/repreparation flow, so a cached order cannot silently retain the previous selection. The checkbox is not restored as checked from browser storage.

## Focused evidence

- Inspected the existing public [Privacy Policy](https://www.shanayasdrivingschool.com/policies/privacy-policy/) and `src/data/policies.ts` on 1 January 2027. Its Anti-Spam Compliance section already addresses permission and unsubscribe. The policy was not rewritten or independently certified as compliant.
- Inspected [CRTC CASL FAQ](https://crtc.gc.ca/eng/com500/faq500.htm), Consent and Record Keeping sections, on 1 January 2027. Guidance calls for active opt-in rather than a pre-checked box, evidence of consent, sender identification and an unsubscribe mechanism. This implementation is a consent-capture feature, not legal advice or a complete email compliance programme.
- Sender contact details follow the dated owner confirmation in `COMPANY_KNOWLEDGE.md`, section 2. No new business claim, discount or offer terms were introduced.
- Existing `submit-lead` and `submit-checkout` handlers preserve payload/metadata in their database submission paths. No database migration is required.

## Verification

- 114 relevant tests passed across 11 files when combining the successful runs: shared consent behaviour, enquiry submission with and without consent, free-trial/callback/branch/language/partnership/road-test flows, lead conversion ownership, checkout gift-voucher behaviour and actual service payloads. Initial runs under concurrent build load had timing failures; the affected files passed when rerun separately. Email label and checkbox queries were updated to distinguish the new optional control.
- Production app build, static generation (149 routes; 40 blog posts) and standalone parking build passed. Static generation required an authorized network-enabled retry for public Supabase data.
- Targeted ESLint passed.
- 1,830 local module/stylesheet references checked with no missing files; seasonal checkbox checked for optional and unchecked markup.
- Desktop/mobile visual verification remains unconfirmed: browser connector unavailable; native Chrome reported concurrent user activity, so interactions stopped. Component interaction tests are not a substitute for a visual browser check.
- Email platform suppression lists and unsubscribe handling must still be applied before sending campaigns. This feature does not establish permission for old contacts or bypass opt-outs.

Limited interface readiness: **Needs revision/check — visual verification remains outstanding**. Consent-capture functionality is covered by the checks above. No full privacy-policy review is claimed.
