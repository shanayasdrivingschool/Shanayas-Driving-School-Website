# Shared consultation form — December 26, 2026

Limited interface edit, implemented locally in `src/components/ContactForm.tsx`. The owner confirmed the shared enquiry form (homepage/footer/Contact page), rather than the separate advertising callback dialog.

Step 1 requires full name, email address and phone number, followed by Next. Step 2 asks “Which course do you want to enrol in?” and offers Road Test Package, Fresh Start, The beginner package, Skill Builder or Final Lap Package, Single Lesson or Refresher, and Just researching for now. The final button reads “Book My Free Consultation”. The optional message field is removed. Back preserves contact details and course selection.

Submissions retain the existing contact pipeline, originating pathname, CAPTCHA, conversion handling and retry identity. The existing message payload records the free consultation request and exact course interest. No schema or backend change is needed. No lead is sent on Next. Receipt copy says the team will arrange the consultation and does not confirm a lesson booking.

## Evidence and scope

Inspected `SEO Blogs Data/CONTENT_RULES.md`, `COMPANY_KNOWLEDGE.md`, the shared form, its lead service and prior implementation notes in `docs/CONTACT-FORMS-20261210.md`. This focused edit adds no licensing, driving instruction, price, credential or outcome claims. No article or maintained public Markdown draft changed; no full-page editorial or subject review is claimed.

| Item | Inspected source | Checked / applicable | Limits |
| --- | --- | --- | --- |
| Free consultation wording and course choices | Owner instructions in this conversation | December 26, 2026 / this update | No consultation duration, response deadline or appointment guarantee supplied or added. |
| Shared form scope | Owner clarification in this conversation | December 26, 2026 | Specialized forms unchanged. |
| Contact submission and course interest | `src/lib/leadService.ts`, updated form and mocked integration tests | December 26, 2026 | No live lead delivery tested. |
| Privacy destination | Local rendered `/policies/privacy-policy` | December 26, 2026 | Link/rendering check, no legal-policy review. |

## Checks performed

- 41 tests passed: shared form (7), paid landing pages and callback variants (34). Callback tests now scope name/phone queries to their dialog because the shared form uses the same labels.
- Tests cover contact validation, required course selection, no submission on Next, preserved values, course data in the payload, CAPTCHA, retries, submission locking and source-page reset.
- Targeted ESLint and whitespace checks passed.
- Vite production build passed in `tmp/consultation-form-20261226/build`. Existing large-chunk and outdated Browserslist warnings remain. This was the application build, not a deployment or static SEO generation run.
- Browser checks passed on `/`, `/contact` and `/lp/driving-lessons-victoria` at 320, 390, 768 and 1440 pixels: one shared form, correct fields/choices, working Next/Back, retained values and selection, no horizontal overflow or JavaScript page errors. Privacy link target and local destination checked. Mobile and desktop step-two screenshots visually inspected.
- Browser checks blocked external requests; no real enquiry, email or booking was submitted.
- An additional run of the unchanged `src/pages/FreeTrial.test.tsx` failed because its jsdom environment lacks `IntersectionObserver` for the gallery. Its shared footer is mocked, and the free-trial files were not changed. This unrelated suite is not counted among the 41 passing tests.

Limited-edit intent satisfaction: **Ready** — requested two-step flow verified. Limited-edit quality: **Ready** — validation, data handling and responsive rendering checked. Whole-page quality was not re-audited.

Publication state: **implemented locally**, December 26, 2026. No live publication is claimed. Recheck when course choices, consultation terms or lead handling change.

## Publication — December 26, 2026

Publication state: **live confirmed** at https://www.shanayasdrivingschool.com/ . Source commit `4f64b257c44088a7532840f64d57e81837540dcf`; deployment commit `05b93b8315fd4b1e80638441cd187db87d7c98ba`.

An isolated release used the committed source plus this form, its tests, the callback test query adjustments and these notes. Other unfinished workspace edits were excluded. The exact release passed 41 tests, a full production build (140 static routes, 34 pre-rendered posts), and 1,583 built module/preload reference checks. Generated HTML differed from the prior deployment only in app asset references. Historical assets were retained; no files were removed.

All 302 changed deployment files returned HTTP 200 and matched the release byte for byte; JavaScript MIME checks passed. Live browser checks passed on the homepage, Contact and Victoria advertising landing page at 390px and 1440px: both steps, three required contact fields, six course choices, the final button, preserved values through Back/Next, privacy links and no horizontal overflow or JavaScript page errors. No real lead, email or booking was submitted. Live backend delivery and search indexing were not tested.

Evidence: `tmp/consultation-publish-20261226/release.json`, `live-assets.json`, `live-browser.log`. These checks supersede the earlier local-only publication state above.


## Course choice correction — December 26, 2026

The owner replaced the six choices with five: Mock Road Test, Road Test Package, Beginners Driving Package, Single Lesson or Refresher, and Just Searching Now. This supersedes the original list above. Checked against the owner's instructions in this conversation on December 26, 2026. No prices, inclusions or guarantees added. The contact fields, two-step flow and final button remain the same. Publication of this correction: implemented locally pending the release checks below.

Correction publication: **live confirmed**, December 26, 2026. Source commit `8608f43979e6edbb8fa7a95f7eb3c2ffc550acc8`; deployment commit `278b5c69982338940db468231ac43c3591250dbb`. The isolated correction passed 41 tests, targeted lint, the full 140-route production build and built-asset verification. All 302 changed release files match live HTTP responses. Initial checks saw the preceding release during propagation; subsequent checks passed. Live desktop/mobile checks on the homepage, Contact and Victoria advertising page confirmed the exact five choices in order, Next/Back, retained selection, final button, privacy destination and no overflow or runtime errors. Mobile screenshot visually inspected. No real enquiry was sent. Evidence: `tmp/consultation-options-20261226/release.json`, `live-assets.json`, `live-browser.log`. Limited-edit quality and intent satisfaction: **Ready**; whole pages were not re-audited.


## Callback button wording — December 26, 2026

Owner requested also changing the callback button to match the consultation wording. Callback CTA buttons now read “Book My Free Consultation” in paid landing headers, heroes, mobile bars, package cards and callback dialogs, plus Free Trial and Road-Test Assessment callback entry points. Dialog titles and option-specific accessible labels match. The static fallback instruction uses the new button name. This is a button/copy edit; callback form fields and submission routing are unchanged. The existing shared two-step form remains unchanged. Evidence: owner instructions in this conversation, checked December 26, 2026. Publication: implemented locally pending release verification.


Callback wording publication: **live confirmed**, December 26, 2026. Source `cfec8631e312960e2e8215e132a8583b8500e12c`; deployment `c528bde1517a40e1c46712888309876208dd0a39`. All 50 relevant tests passed, including shared enquiry, paid callback, free-trial and assessment flows. Existing page tests needed layout observer stubs and a success-status query scoped away from the gallery; no production gallery changes were made. Targeted lint, whitespace and full build checks passed (140 static routes). The isolated release retained the already-published Ontendo integration and excluded unfinished workspace changes. Generated HTML changed only in app asset references and the callback-button instruction.

All 302 published files match live responses. Local checks passed on ten landing/free-trial/assessment pages at 320, 390, 768 and 1440 pixels; live checks passed on the same ten pages at 320 and 1440 pixels. Dialogs open and close, submit labels and mobile CTA labels match, buttons fit the viewport, and no horizontal overflow or runtime errors were observed. The 320px dialog screenshot was inspected. No live enquiry was submitted. Limited-edit quality and intent satisfaction: **Ready**; full-page factual review was not performed. Evidence: `tmp/callback-button-20261226/release.json`, `live-assets.json`, `live-browser.log`.
