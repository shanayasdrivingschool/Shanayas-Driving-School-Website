# Consultation popup flow correction — December 27, 2026

The owner identified that the callback popups still showed the old single-step form after the December 26 button-label update. This change applies the originally requested two-step flow to both popup implementations: paid landing pages (including the older beginner URL and audience variants), Free Trial and Road-Test Assessment.

Step 1 asks only for full name, email address and phone number, in that order, followed by Next. Step 2 asks “Which course do you want to enrol in?” and shows Mock Road Test, Road Test Package, Beginners Driving Package, Single Lesson or Refresher, and Just Searching Now. The final button reads “Book My Free Consultation”. Notes are removed. Back and reopening preserve contact information, course choice and current step.

The inline shared form and both popup implementations now use one course-option list. Popups share the course-choice UI. Next validates contact details but does not call CAPTCHA, store a lead or count a conversion. A course choice is required for final submission. The choice is saved as the lead goal and in its note; existing page/offer/package/variant context is retained in the note and attribution. Request type, pipeline, CAPTCHA actions, marketing consent, conversion tracking and retry identity remain intact. No backend deployment is required; the existing published Ontendo integration is retained.

## Scope and evidence

Focused functional correction for visitors requesting a consultation, following the owner's initial flow instructions and December 27 correction in this conversation. No new service, pricing, licensing, credential, timing or outcome claims are introduced. The previously read project content rules apply proportionately; full pages and existing claims were not re-audited. No subject review is claimed. No maintained public Markdown article corresponds to these popups.

| Item | Evidence inspected | Checked / applicability | Limit |
| --- | --- | --- | --- |
| Two-step flow and wording | Owner instructions in this conversation; original shared form | December 27, 2026 | Supersedes the earlier popup wording-only implementation. |
| Five course choices | Owner correction in this conversation; `src/data/consultationCourses.ts` | December 27, 2026 | No new package price or inclusion claims. |
| Selection sent with the enquiry | Popup handlers, `src/lib/leadService.ts`, mocked submission tests | December 27, 2026 | No real enquiry submitted; live downstream delivery not tested. |

Initial local verification: all 50 relevant tests pass. Publication state: implemented locally pending isolated build and live verification below. Recheck when course choices or enquiry handling change.
