# Free trial booking page — December 2, 2026

## Content brief

- Reader: prospective learners in Victoria and the Westshore looking to try Shanaya’s before choosing lessons.
- Question/outcome: what the free trial includes, how long it lasts, and how to request a suitable date, time and pickup point.
- Scope: dedicated `/free-trial/` landing page with contact, pickup and scheduling preferences plus on-page receipt. One primary action: request a free trial. Existing paid landing pages remain callback funnels; `/apply` remains the detailed assessment enquiry.
- Responsible organization: Shanaya’s Driving School. Original contribution: direct trial-request flow, clear duration/availability conditions and a personalised receipt showing submitted preferences.
- Evidence: owner’s current offer instruction, dated company branch/vehicle records and December 2 pickup policy. No practical manoeuvre tutorial, instructor credential assertion or clinical anxiety claim.
- Review needed: functional submission validation, mobile/desktop layout, metadata/static output and publication checks. No instructor/legal review claimed.
- Next step: send the request; team confirms availability, meeting point and exact duration. No live instructor calendar exists in the inspected booking path. Clarification offered to owner; work proceeds with team-confirmed appointments, not automatic reservations.
- Maintenance: recheck when offer, service area, pickup arrangements or scheduling process changes. No expiry invented.

## Evidence and decisions

| Claim | Inspected evidence | Conditions / date |
| --- | --- | --- |
| Free trial lasts 30–60 minutes | Owner instruction in this conversation, December 2, 2026 | Depends on instructor, circumstances and availability; no guaranteed full hour |
| Trial request needs name, address, preferred time, phone and email | Same owner instruction | Added preferred date and city to make the time/address actionable; notes optional |
| Team confirmation, not immediate reserved slot | Existing `leadService.ts` and `supabase/functions/submit-lead/index.ts` inspected December 2 | Saves a student-assessment lead and invokes existing staff notification; no availability/calendar reservation API. On-page success only after save succeeds. No claim of customer email delivery. |
| No payment details needed | New form collects no payment information and uses lead service only | A request is free; no paid order created |
| Victoria/Westshore and branches | COMPANY_KNOWLEDGE.md owner confirmation November 23 | Address-specific availability confirmed by staff; no guaranteed pickup address |
| Two approved pickup/drop-off addresses for a course/package | Owner-approved December 2 policy | Stated in FAQ and linked policy; not misrepresented as two pickups in one trial |
| Vehicle image | Existing `public/vehicles/school-car-parked-*` assets, visually inspected | Descriptive alt, responsive WebP; no stock instructor testimonial or invented outcome |

## Implementation

Custom responsive page, brand-blue/cream layout, school-car photograph, mobile form shortcut, three-step explanation and five relevant FAQs. Shared offer data drives React metadata, FAQ schema and generated static content. Added sitemap route and footer link. Source offer terms recorded in company knowledge.

Requests use existing free-assessment lead intent, identifiable source `/free-trial/`, structured pickup/date/time fields and a readable note for staff notifications. Times are labelled Victoria, BC and stored as `America/Vancouver`; date minimum uses that timezone. CAPTCHA uses the existing configured provider. Marketing consent remains false; contact consent is required. Duplicate clicks are locked, retry keeps entered details and the client lead ID. No PII is included in analytics events; conversion fires only after successful save.

## Verification and publication

- Targeted ESLint and whitespace checks passed. Production build generated 100 routes (30 existing blog posts).
- All 119 tests across 18 files passed, including five new trial-form tests covering payload fields, successful receipt, retry retention, duplicate-click lock, invalid contacts/past dates and consent. The first full run hit a five-second timeout in an existing paid landing page test; an unchanged full rerun passed. No checks were skipped.
- Browser checks at 320, 390 and 1440 pixels: no horizontal overflow; all required fields have accessible labels; canonical URL and five FAQs checked. Visually inspected desktop/mobile hero, mobile form and personalised receipt.
- Simulated browser transport test intercepted the actual lead endpoint: failed response preserved input and generated no conversion; successful retry sent structured pickup address/date/time/timezone with the same client ID, then displayed the receipt and one conversion without PII. CAPTCHA was simulated if configured. No actual lead was sent.
- Live verification December 2, 2026: `/free-trial/`, sitemap, entry JS/CSS, trial JS/CSS and lead-service bundle matched the tested build byte for byte. Evidence in `tmp/free-trial-20261202/`: `results.json`, `submission-results.json`, `live-results.json`, screenshots and build/test logs.
- Source commit `b3664f04`; build `c2585ee2`; deployed branch `51b6f210`.

Page quality: **Ready** — owner-supplied offer and conditions accurately disclosed, no invented credentials/testimonials, functional and responsive checks passed. Intent satisfaction: **Ready** — visitors can request a trial with actionable preferences and see an accurate request receipt.

Publication: **live confirmed**, December 2, 2026, https://www.shanayasdrivingschool.com/free-trial/.

Operational limits: no live instructor calendar or automatic appointment reservation was added. Existing staff notification path is reused; no real notification delivery, customer email or production booking was tested. No payment made. No indexing/ranking claim.

## Existing-theme landing page revision — December 2, 2026

Owner requested a full, detailed landing page in the existing website theme. Replaced the initial standalone cream layout with the shared site header, photo hero and curved divider, blue/red/yellow palette, existing heading styles, FAQ accordion, mascot call-to-action and full footer. Added an introduction, four trial expectations, new/nervous/returning learner guidance, three-step process, preparation checklist, branch locations and pickup-policy link. Existing form and request-confirmation behaviour are retained.

Expanded copy uses the same owner-confirmed offer and branch records above. Automatic dual-control vehicles are supported by the November 23 owner record referenced in COMPANY_KNOWLEDGE.md, inspected December 2. New content describes discussion and arrangements; it does not add driving technique instruction, guarantees, testimonials, eligibility promises or unverified credentials. Shared static HTML includes the expanded service copy.

Revision checks: targeted ESLint and whitespace checks passed; production build generated 100 routes/30 blogs; all five trial form tests passed. Browser checks at 320, 390 and 1440 pixels confirmed no horizontal overflow, accessible form labels, canonical, five working FAQ controls and all three booking anchors reaching the form after scrolling settles. Desktop/mobile hero and mobile form visually inspected. Simulated endpoint failure and successful retry passed without sending a real lead. Evidence: tmp/free-trial-theme-20261202/.

Page quality: **Ready** for this scoped revision. Intent satisfaction: **Ready** — detailed trial information and actionable booking preferences in the existing site theme. Publication: **live confirmed**, December 2, 2026, https://www.shanayasdrivingschool.com/free-trial/. All 119 tests across 18 files passed in the deployment run. Production build and all 408 mirrored files verified. Live HTML, sitemap, entry JS/CSS, trial JS/CSS, lead service, shared hero and CTA bundles matched the tested build byte for byte. Source e7b9b136, build 900a6829, deployment 5e1a4c68. A transient Git temporary-file error interrupted deployment after mirroring; retrying the staging operation succeeded, then the verified build was committed and both branches pushed. No test or build checks skipped.

## Unslop polish — December 2, 2026

Scope: owner explicitly requested unslop with the same colours and vibe. Apply polish mode to `/free-trial/`; preserve the existing features, substantive content, section order, photos, school logo, navigation, footer and booking behaviour. No new service claim or instructional content. Existing dated owner evidence above still applies. Heading punctuation and label case adjusted only; shared content data keeps static HTML consistent.

Method: [unslop](https://heydamir.design/unslop) by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0. Skill: `/Users/muhammadabubakar/.codex/skills/unslop/SKILL.md`. Owner's direction fixes the palette and character; existing shared brand components are deliberately retained.

Audit of original rendered page:
- Giant low-contrast grey labels compete with the actual section headings in trial details, booking and FAQs.
- Heavy 800/900 headings and uppercase tracked labels throughout make most text equally prominent.
- Quick facts, expectations, process and locations repeat the same rounded-card treatment.
- Decorative badges/icons in facts and locations add emphasis without helping the reader.
- Booking controls mix 15/18/23/25px spacing and small 11–13px labels; the date/time control pair is uneven.
- Large corner radii are applied to most surfaces, including subordinate cards.
- Yellow final-CTA heading on white has weak contrast; redundant background shape competes with the mascot.
- Heading punctuation, process numbering and receipt labels use inconsistent treatments.
- Booking anchor offset is smaller than the desktop fixed header.

Direction:
- Product: free-trial lesson request for Victoria and Westshore learners.
- Character: friendly, reassuring, practical.
- World: the school's actual training cars and local driving lessons.
- Moments: existing car-photo hero and the booking form.
- Signature: school curved divider, consistent blue headings and red/yellow actions.

Nine passes:
1. Spacing: regular 4px increments for form spacing/padding; 48px mobile/80px desktop section spacing; aligned labels and control pairs.
2. Colour: retain brand blue/red/yellow and white/grey sections; use quieter facts/dividers, clearer text roles and blue final heading for contrast. Yellow remains in the hero, process and CTA buttons.
3. Icons: remove fact/location decoration, align retained Lucide controls/checklist icons at 18px/1.5 stroke. Success indicator remains larger for its distinct status role.
4. Copy: sentence-case form/status labels, no trailing full stops on hero/caption headings; no changes to offer conditions or service claims.
5. Type: retain the site's font; 400–600 page-body weights, restrained 28–40px section hierarchy, 14–16px form text and tabular duration/step figures. Shared brand navigation/footer remain unchanged.
6. Layout: retain all sections, their order and existing column structure; replace repeated enclosing cards with simple rows/dividers; maintain a distinct booking panel.
7. Details: 16px panels, 8px controls, visible focus outlines; keep branded pill CTAs. Increase booking scroll offset to clear the fixed header.
8. Visuals: retain the actual school-car photos and mascot; hide the redundant separate CTA background shape. No generated image or prompt needed for this polish.
9. Motion: local colour/border transitions only; disable local FAQ layout animation and honour reduced motion. No new decorative or looping motion. Shared navigation behaviour preserved.

Scoped checks: ESLint, whitespace and production build passed (100 routes, 30 blogs). Before/after full-page screenshots inspected; mobile hero and anchored booking panel inspected. Browser checks passed at 320/390/1440px: no horizontal overflow, one H1/canonical, required field labels, five FAQ controls, all booking anchors and visible keyboard focus. Intercepted submission failure/retry passed without sending a real lead. Page quality: **Ready** for this scoped visual edit. Intent satisfaction: **Ready** — the same detailed trial information with clearer hierarchy and form readability. Publication: **live confirmed**, December 2, 2026, https://www.shanayasdrivingschool.com/free-trial/. Full deployment suite passed all 119 tests in 18 files. Live HTML, sitemap, entry JS/CSS, page JS/CSS, lead service, shared hero and CTA bundles matched the tested build byte for byte. Source `87e79e09`, build `e1bdbdc4`, deployment `c204154c`. Evidence: `tmp/free-trial-unslop-20261202/`. No real lead or notification delivery was tested; confirmation remains a request receipt pending staff scheduling.

## Bold typography restoration — December 2, 2026

Owner approved the polished layout and requested the previous bold typography. Restored 900-weight hero/section/card/FAQ headings and key figures, with previous 700/800-weight labels and actions. Font family, sizes, colours, spacing, surfaces, section order, copy and booking logic remain as in the approved polish. This explicit owner preference supersedes the unslop weight recommendation. CSS/JSX change is limited to font-weight values/classes; no content claims changed. ESLint, whitespace check and local production build passed. Responsive checks passed at 390/1440px, and at 320px after the deployment rebuild finished (the first narrow-screen navigation overlapped the build replacing output files and returned a transient local 404). Verified the hero computes to weight 900, no horizontal overflow, booking anchors, FAQ controls, accessible labels and focus. All 119 tests passed. Publication: **live confirmed**, December 2, 2026: live page and relevant JS/CSS matched the tested build. Source `e5125329`, deployment `28dd4b63`. Page quality and intent satisfaction: **Ready** for this typography-only edit. Evidence: `tmp/free-trial-bold-20261202/`.

## Inline form validation — December 2, 2026

Owner requested red errors under incorrect fields. Replaced grouped validation messages/native browser popups with field-specific messages for name, phone, email, pickup address, city, preferred date/time and consent. Validation runs on blur and submit, then updates while correcting a touched field. Invalid controls have red borders, aria-invalid and linked error descriptions; invalid submissions focus the first affected field and do not call CAPTCHA or submit a lead. Submission/network errors remain a form-level message and preserve entered details. Phone validation permits common formatting/international prefixes and 10–15 digits, rejecting letters. This is input validation, not verification that a phone/email/address belongs to a real person or that a pickup is available.

Seven trial tests pass, including per-field error placement, accessible descriptions, correction behaviour and the existing save/retry/duplicate guard. ESLint, whitespace check and production build passed. Browser tests at 320/390/1440px verified red messages beneath controls, no overflow, first-invalid focus, correction clearing and no invalid requests sent. Intercepted failure/retry still saves the structured trial fields and counts conversion only after success. No real lead sent. Page quality and intent satisfaction: **Ready** for this form change. Publication: **live confirmed**, December 2, 2026, https://www.shanayasdrivingschool.com/free-trial/. All 121 tests across 18 files passed; live HTML, sitemap and relevant JS/CSS matched the tested build. Source `999b3fc5`, build `7fdc4697`, deployment `dcab070b`. Evidence: `tmp/free-trial-validation-20261202/`.

## Compact opening booking flow and review panel — December 2, 2026

Brief: prospective Victoria/Westshore learners should be able to begin immediately, complete a short form step within a common laptop viewport, and avoid a long mobile form. Owner requested a shorter form and positive five-star content. This extends the existing free-trial page, not a new service or article. Responsible organization: Shanaya’s Driving School. Retain the dated offer, staff-confirmed scheduling, contact consent, pickup conditions, privacy link and working lead destination. Maintenance trigger: change to offer/booking process or a correction/removal of a displayed review.

Implementation: moved the live form into the opening photo section. Three steps show contact details, pickup/date/time, then an editable review and consent. Optional instructor notes expand on demand. Earlier steps only validate and advance; no lead/CAPTCHA/conversion call until the final valid submission. Back/Edit preserves state. Existing request ID, retry, duplicate guard, success receipt and red inline validation retained. Page-specific native sizing removes the site's extra 10% zoom; inputs remain 16px. The school colours, bold typography, real car photo, curved divider and detailed lower sections remain. The previous lower booking section now provides preparation information.

Review evidence inspected December 2: raw `Leads-and-conversion/google-reviews-2026-11-23.json` (saved capture November 23), `src/data/googleReviews.ts`, and `SEO Blogs Data/reviews.md`. Exact selected excerpts and five-star values verified against the raw customer text; owner replies excluded. Raw files preserved. Full per-review Google URLs are retained in `freeTrialPage.reviews` and linked in the public panel and generated static HTML. No aggregate/current rating or total-review-count claim and no review schema added. Historical capture, not a new live Google review fetch. Individual experiences are labelled, with “results vary.” No typical pass/readiness or universal comfort guarantee inferred.

| Reviewer | Exact displayed excerpt | Evidence |
| --- | --- | --- |
| Carls Jr | Great free trial lesson! The instructor explained the basics clearly, gave helpful feedback, and was very kind and patient. | Raw snapshot September 9, 2026 entry, 5 stars; entire customer text |
| Yogita Bang | I took a trial lesson and had a great experience. The instructor was patient, knowledgeable, and made me feel comfortable even though I was nervous. | Raw snapshot July 27, 2026 entry, 5 stars; first two sentences, also in saved reviews.md |
| Alden Caldo | It was a great way to experience the lessons before committing. | Raw snapshot August 6, 2026 entry, 5 stars; final complete sentence, also in saved reviews.md |

The review panel uses explicit Previous/Next controls and a polite announcement; no auto-rotation. It is a selected positive-review panel, not a representation of all feedback. The raw record includes mixed and lower ratings and remains unchanged.

Checks: seven updated trial tests passed before the final cosmetic adjustment; ESLint and whitespace checks passed. Actual browser layout measurements at 1280×720, 1366×768 and 1440×900 confirm every default step fits completely in the laptop viewport (largest form 507px tall, bottom below 647px). At 360×740 and 390×844 the initial contact step fits on load; subsequent steps fit after automatic positioning when needed. Checked 320×640 for no horizontal overflow; this smallest viewport, long entries, expanded optional notes, validation messages and an open keyboard may need normal vertical scrolling. No clipping or internal scroll box. Back/Edit, review arrows and intercepted failure/retry passed; no request before final send, complete saved payload and stable retry ID, one conversion after success, no real lead sent. A mobile five-star review shortcut is added in the eyebrow row without adding a new row. Page quality: **Ready** for this scoped change. Intent satisfaction: **Ready** — immediate booking, shorter steps and attributed interactive reviews. Publication: **live confirmed**, December 2, 2026, https://www.shanayasdrivingschool.com/free-trial/. Full deployment suite passed all 121 tests in 18 files. The final mobile review shortcut was checked at 360px and 320px with no horizontal overflow; the 360×740 opening still fits the initial step. Live HTML, sitemap, entry assets, page JS/CSS, lead service and shared CTA assets matched the tested build byte for byte. Source `18eab43a`, build `b3be3938`, deployment `e5029c27`. Evidence: `tmp/free-trial-steps-20261202/`.

### Owner-requested hero restoration — December 2, 2026

Restored the previous centred school-car hero with the owner’s requested **Request a Callback** button. The CTA opens a short, accessible name/phone/email callback dialog; it submits `lesson_plan_request` with `/free-trial/` attribution and a clear callback note. It does not promise or create a reserved lesson. Kept the compact three-step trial form below the introductory sections, with saved details, field-level errors, and its existing separate trial lead flow. Selected review carousel remains below the booking section; quotations and archived-review qualifications are unchanged. No new ratings, licensing, price or outcome claims.

Focused verification: existing seven trial tests plus new callback validation, reopen/persistence and failed-submit/retry test passed. Browser walkthroughs at 1280×720, 1366×768, 390×844, 360×740 and 320×640 checked hero CTA, modal, errors, keyboard return focus, all booking steps, review navigation and horizontal overflow. No real lead submitted. Default booking cards remain 430–506px high on laptop, 485–591px at 360px mobile; smallest 320px screens can need vertical scrolling. Desktop and mobile screenshots inspected. A small mobile hero spacing adjustment is undergoing final verification.

Limited-edit page quality / intent satisfaction: Ready after final layout and deployment verification; existing factual review remains scoped to earlier dated notes. Publication: implemented locally, live verification pending.

Final verification for hero restoration: final spacing pass and all five browser viewport walkthroughs passed; focused ESLint and diff checks passed. Deployment ran all **122 tests across 18 files**, production build and static generation successfully. Callback failure/retry and trial submissions were mocked; no real lead was created. Scope-limited page quality and intent satisfaction: **Ready**. Publication: **live confirmed**, December 2, 2026, https://www.shanayasdrivingschool.com/free-trial/. Live HTML, sitemap, entry JS/CSS, FreeTrial JS/CSS, lead service and shared hero/CTA assets matched the deployed build byte-for-byte. Source commit `15c19c18`; deployment branch `1ca9a79b`. Evidence: `tmp/free-trial-callback-20261202/` (layout screenshots, browser checks, build/lint/deploy logs and live-results.json). Existing testimonial source dates remain unchanged; no fresh aggregate rating check is claimed.


### Additional trial-page reviews — December 2, 2026

Owner requested more reviews in the existing carousel. Expanded from three to eight selected five-star reviews; retained the layout and original three records. Checked saved reviews.md and full customer records in Leads-and-conversion/google-reviews-2026-11-23.json (saved November 23; scrapedAt November 22 UTC). This is a saved-source check, not a fresh Google rating verification. Owner replies, review counts and interface labels excluded; raw records preserved. No aggregate rating or typical-result claim added.

- **Aulakh** — five stars in saved record; original date 2026-07-30T06:55:42.951Z. Exact published quotation: “I had an excellent trial lesson with Shanaya's driving School. My instructor, Azhar, was very knowledgeable and professional. …” [Original review](https://www.google.com/maps/reviews/data=!4m8!14m7!1m6!2m5!1sCi9DQUlRQUNvZENodHljRjlvT205TmRURklhMjVCUVY5eE9VbFlTSFV0T0VOWmRYYxAB!2m1!1s0x0:0xf890ce589bc36216!3m1!1s2@1:CAIQACodChtycF9oOm9NdTFIa25BQV9xOUlYSHUtOENZdXc%7C%7C?hl=en-US). Opening two sentences, trailing omission marked; omitted text adds praise and no material criticism. Aulakh’s personal comparison with prior lessons is not used as an efficiency claim.
- **Harriet** — five stars in saved record; original date 2026-08-04T05:13:30.442Z. Exact published quotation: “Azi was very professional, knowledgeable, and made me feel comfortable throughout my trial class / driving assessment. He took the time to identify the areas I need to improve and put together a clear plan to help me sharpen my driving skills.” [Original review](https://www.google.com/maps/reviews/data=!4m8!14m7!1m6!2m5!1sCi9DQUlRQUNvZENodHljRjlvT2xWek1XRlhWRVF3YkdSMU1UQnFWRWRrWTFjM1FuYxAB!2m1!1s0x0:0xf890ce589bc36216!3m1!1s2@1:CAIQACodChtycF9oOlVzMWFXVEQwbGR1MTBqVEdkY1c3Qnc%7C%7C?hl=en-US). Full customer text; HTML line break decoded for Mya, wording unchanged.
- **Mya Chumber** — five stars in saved record; original date 2026-08-14T22:52:02.187Z. Exact published quotation: “Great first impression with trial
Lesson and very kind and thoughtful!” [Original review](https://www.google.com/maps/reviews/data=!4m8!14m7!1m6!2m5!1sCi9DQUlRQUNvZENodHljRjlvT2tzdGVqWnpZV2RmTUVkSGJGOU5VREk1VkRGUWJsRRAB!2m1!1s0x0:0xf890ce589bc36216!3m1!1s2@1:CAIQACodChtycF9oOkstejZzYWdfMEdHbF9NUDI5VDFQblE%7C%7C?hl=en-US). Full customer text; HTML line break decoded for Mya, wording unchanged.
- **Alfred Taban** — five stars in saved record; original date 2026-08-04T20:14:51.161Z. Exact published quotation: “I had a great driving experience today. The instructor was really helpful in all ways. Besides, he is knowledgeable, and skilful. I enjoyed my first lesson today.” [Original review](https://www.google.com/maps/reviews/data=!4m8!14m7!1m6!2m5!1sCi9DQUlRQUNvZENodHljRjlvT2t0U2VUZFhRVk5sZDBzMmEyVkVhbWxZZW1wMk5XYxAB!2m1!1s0x0:0xf890ce589bc36216!3m1!1s2@1:CAIQACodChtycF9oOktSeTdXQVNld0s2a2VEamlYemp2NWc%7C%7C?hl=en-US). Full customer text; HTML line break decoded for Mya, wording unchanged.
- **Amita** — five stars in saved record; original date 2026-08-08T04:34:33.397Z. Exact published quotation: “I had my driving lesson today, and Azy was my instructor. He taught very well and explained everything clearly and in great detail, which made the lesson easy to understand. …” [Original review](https://www.google.com/maps/reviews/data=!4m8!14m7!1m6!2m5!1sCi9DQUlRQUNvZENodHljRjlvT25aQ1REbHNXVk5xYTA5dmVFMUlNemhGYTNkM2RXYxAB!2m1!1s0x0:0xf890ce589bc36216!3m1!1s2@1:CAIQACodChtycF9oOnZCTDlsWVNqa09veE1IMzhFa3d3dWc%7C%7C?hl=en-US). Opening two sentences, trailing omission marked; remaining text recommends the instructor and describes comfort, without material qualifications.

Publication: implemented locally, live verification pending. Limited edit only; existing offer and other factual claims unchanged.

Review expansion verification complete, December 2, 2026: all eight slides, attribution links, forward/backward wrap and horizontal overflow checked at 1280px and 360px; mobile screenshot inspected. ESLint, production build, static generation and all 122 existing tests passed. The static page and client carousel use the same eight records. Limited-edit page quality: **Ready**, faithfully attributed saved customer experiences with individual-outcome qualification. Intent satisfaction: **Ready**, more relevant feedback without increasing initial carousel size. Publication: **live confirmed** at https://www.shanayasdrivingschool.com/free-trial/; live HTML and page/entry/shared assets matched the build byte-for-byte. Source `d0bca3eb`, deployment `29f7f1d3`. Evidence saved in `tmp/free-trial-reviews-20261202/`. No new current rating claim or full-page factual review.
