# $99 road-test car rental policy

Prepared December 8, 2026. Responsible organization: Shanaya’s Driving School.

## Brief and scope

- Reader: new or existing students arranging an ICBC Class 5 or 7 road test in Greater Victoria. Question: what does the $99 rental include, what else must be purchased, and what happens if a booking changes? Outcome: a shareable policy with the full conditions before payment.
- Owner explicitly supplied the terms and requested that they be added to the website with a link. Source preserved in `99-road-test-car-rental-owner-supplied.md`; original attachment inspected December 8, 2026.
- New page: `/policies/99-road-test-car-rental/`. Existing policy library, footer, SEO metadata and sitemap derive from the policy registry. This is a separate offer from the $99 90-minute assessment and the $250 road-test package; those products and their prices are not changed.
- All 18 numbered sections are retained, with Markdown emphasis removed for the existing policy renderer. Added a summary showing the mandatory lesson and minimum cost, contact links, relevant ICBC links and a note distinguishing the school’s 30-minute arrival condition from ICBC check-in instructions.
- No promotion start date or expiry date was supplied. Do not backdate this offer to the older policies’ April 1 effective date. The policy renderer now omits the date line when a policy supplies none. Availability and future-booking-change provisions remain as supplied.
- Next step: contact the school to confirm availability and receive booking confirmation. Recheck whenever the owner changes prices, eligibility, locations or promotion availability, and when ICBC changes appointment requirements.

## Claim log

| Claim | Inspected evidence | Check / effective date | Limit |
| --- | --- | --- | --- |
| $99 CAD rental plus taxes; separately purchased 90-minute lesson at $133.50; minimum $232.50 plus taxes per attempt; new lesson required for subsequent promotional rentals | Owner-supplied attachment, sections 1, 5 and 15 | December 8, 2026; no start/expiry date supplied | $99 + $133.50 = $232.50 verified. No additional promotion eligibility or tax rate invented. |
| Automatic vehicle, McKenzie meeting location, exclusions, reservation and refund conditions | Same source, sections 2–18 | December 8, 2026 | These are school terms, not ICBC rules. Preserved mandatory-rights qualifications and refund exceptions. No legal enforceability or operational review claimed. |
| ID, payment, safe insured vehicle, examiner-only passenger arrangements and possible vehicle rejection | https://www.icbc.com/driver-licensing/visit-dl-office/Prepare-road-test-appointment | December 8, 2026, current page | Public page supports general appointment and vehicle obligations. It does not verify the school’s particular vehicle or insurance policy. |
| Appointment eligibility and separate ICBC changes/cancellations | https://www.icbc.com/driver-licensing/visit-dl-office/Book-a-road-test | December 8, 2026, current page | School rental reservations are separate. No change to ICBC fees or rules asserted. |
| McKenzie address | Owner-supplied section 4; ICBC office locator opened at https://www.icbc.com/locators | December 8, 2026 | Locator text extraction exposes the search interface, not the individual office record. Address retained from owner instruction; no claim of newly verifying its postal code through the locator. |
| Written disclosure context | https://www.bclaws.gov.bc.ca/civix/document/id/complete/statreg/26_58_08/, section 27.06 | December 8, 2026; consolidation current to December 1, 2026 | Read for context. Publication is not proof of compliant enrolment delivery or a legal review. |

The general cancellation policy and existing bundled road-test products are separate. The supplied promotion expressly sets its rental-specific conditions and exclusions. The separate mandatory lesson is not represented as included in $99. Publication does not create a new checkout product or alter completed orders.

## Verification and publication

- Source fidelity: every line in all supplied numbered sections checked against the implemented data; all retained (18 rental sections / 16 assessment sections).
- Targeted ESLint and `git diff --check` passed. Isolated release suite: 124 tests in 19 files passed before adding the second data-only policy; final build with both policies passed, generating 103 routes including 30 blog posts.
- Chromium checks passed at 320, 390 and 1440 px: all clauses and numbered headings, canonical URLs, phone/email/contact links, policy library links, no text overflow or page errors. Existing policy effective dates retained; no invented date appears on either new offer. Mobile assessment and desktop rental screenshots visually inspected. External background requests were blocked in local checks.
- Release contains 414 files with no removed content; only routine hashed asset rotation. Unrelated pending source edits and blog images excluded from isolated release.
- Intent satisfaction: **Ready** for reading the complete supplied offer terms. Page quality: **Draft awaiting evidence/review** for legal and operational/insurance review not supplied; publication does not establish these reviews. No practical manoeuvre instruction added.
- Publication state: **live confirmed**, December 8, 2026: https://www.shanayasdrivingschool.com/policies/99-road-test-car-rental/ . Both policy HTML responses, the policy library and sitemap match the isolated release byte for byte; the referenced application bundle also matches. Source commit `52bd2180`; deployed branch commit `ca1854cc`. Existing reservations and checkout prices were not modified.
- Verbatim owner Markdown retains intentional two-space line breaks; whitespace validation passed for application changes and implementation notes, excluding those preserved raw documents.
