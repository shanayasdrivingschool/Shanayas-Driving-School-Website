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

## Release verification and publication

Publication state: **live confirmed**, December 27, 2026. Source commit `30487132c6ed4de7e6babb50b3443254d8f1d713`; deployment commit `ec0b602c1db523a745ebc2647316b2e640458b50`. The isolated release retains previously published changes and excludes unfinished workspace edits.

- All 50 relevant tests passed against the exact release, including no submission/CAPTCHA on Next, course validation, selected course in the payload, context and attribution, retries, duplicate prevention, and Back/reopen persistence.
- Targeted lint and whitespace checks passed. The full build generated 140 static routes with 34 blog posts; 1,584 built module/preload references passed. Existing chunk-size and Browserslist warnings remain.
- All 303 published files returned HTTP 200 and matched the release bytes. Existing pages changed only in their application-asset references; historical assets were retained.
- Local and live browser checks passed on all 11 affected base URLs at 320px and 1440px. Checks explicitly entered the popup, completed the three fields, clicked Next, verified all five course options and no Notes field, exercised validation and Back, closed/reopened the popup, and checked retained details/selection, button bounds, overflow and runtime errors. Normal-motion close/reopen passed as well.
- Mobile screenshots of both popup implementations and a live desktop Step 2 screenshot were visually inspected. No real enquiry was submitted. Mocked payload checks do not establish live CRM/email delivery.

Limited-edit quality: **Ready**. Intent satisfaction: **Ready** — the callback popups now implement the requested flow. No full-page editorial review or new subject review is claimed. Evidence: `tmp/callback-flow-20261227/release.json`, `live-assets.json`, `live-browser.log`.
