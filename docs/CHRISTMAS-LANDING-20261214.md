# Christmas campaign page — December 14, 2026

## Brief and scope

- Reader: Victoria/Langford learners arriving from Christmas ads, including beginners and learners looking for focused practice.
- Question/outcome: What gets 30% off, what does the complete booking cost, and how do I book?
- URL: https://www.shanayasdrivingschool.com/christmas/
- Scope: seasonal ad destination with two eligible options, a visual price comparison, real booking links and offer conditions. Existing course pages remain the booking destinations. This is not another general lesson-cost article.
- Inventory inspected: App routes, current course catalogue, paid landing offers, lesson-cost coverage and September 5 article audit (historical only). No existing Christmas route. December 13/14 creative drafts inspected; the later no-minimum ad draft conflicts with checkout and is not used as offer evidence.
- Responsible organisation: Shanaya’s Driving School. No external author, instructor review, ratings, testimonial or pass claim is invented. No practical driving instruction or regulatory interpretation requiring subject review is included.
- Owner instruction, December 14: create a Christmas-themed 30% offer page with good imagery; explicitly retain Beginner’s Course / 5+ custom lesson eligibility; no fixed end date.
- Next step for reader: choose a course, select location/quantity/duration, confirm final price; call the school for availability.
- Maintenance: recheck before campaign changes and on January 1, 2027 for seasonal relevance. No scheduled reminder has been created. No expiry or countdown is fabricated.

## Claim log

All local sources inspected December 14, 2026. These checks do not invent new effective dates.

| Claim | Source and evidence | Effective date / limits |
| --- | --- | --- |
| Christmas 30% offer and covered bookings | Owner request and explicit follow-up confirming current eligibility and no fixed end date; `src/data/courseCatalog.ts`, `src/lib/cart.ts`, `supabase/functions/_shared/checkoutPricing.ts`; existing cart tests | Christmas campaign owner direction Dec 14, 2026. No expiry announced. |
| Beginner’s Course: 10 × 90 min, $1,335 → $934.50 | Course catalogue, `src/data/coursePricing.ts`, `src/lib/cart.test.ts`; public course URL inspected | Standard-area price, CAD before GST. Island pricing differs. |
| Five 60-minute custom lessons: $445 → $311.50; five 90-minute: $667.50 → $467.25 | Standard rates $89 / $133.50 in pricing and service policy; 30% threshold in cart, server checkout calculation | Five or more lessons; Salt Spring Island custom lessons excluded. Arithmetic, not a claim about typical readiness. |
| Self-funded only, no stacking or retroactive discounts | Current public https://www.shanayasdrivingschool.com/policies/promotions-and-discounts/ read Dec 14; source policy inspected | Policy effective April 1, 2026; published funding exclusions retained. |
| Victoria/Langford branches, automatic dual controls, pickup confirmed | Dated owner confirmation November 23 in `COMPANY_KNOWLEDGE.md`; branch records and live custom-course footer | Pickup specifics and charges confirmed when booking; no unconditional free pickup. |
| Course contents | Catalogue and public https://www.shanayasdrivingschool.com/courses/beginner-driving-course/ and https://www.shanayasdrivingschool.com/courses/make-your-own-class/ | Broad course topics only, no instructional or test-outcome claim. |

## Implementation

`public/christmas/index.html` is a self-contained static landing page served at the real `/christmas/` directory. Apache serves existing directories before its SPA fallback; Vite copies the directory during future builds. This deliberately requires no modification of the application or pricing. All links into the app are normal full-page anchors. The page includes canonical/social metadata, semantic HTML, keyboard focus/skip link, native FAQ disclosures, reduced-motion support, responsive images and mobile booking CTA.

Uses the existing GTM loader from `index.html`; landing-view/CTA events match the existing data-layer conventions. Captures UTM / fbclid / gclid in the existing attribution storage key and forwards incoming campaign parameters to booking/contact links. A CTA click is not reported as a completed lead or purchase. Existing course checkout handles payment and eligibility; no production purchase or lead submitted.

Public asset paths:
- `public/christmas/christmas-drive-1280.webp` (128,612 bytes)
- `public/christmas/christmas-drive-640.webp` (44,314 bytes)
- Existing genuine school photograph: `public/vehicles/school-car-parked-960-16053d4845.webp` and 480px variant.

Generated artwork uses the built-in imagegen tool, not the fallback CLI. It depicts a decorative miniature, never an actual school vehicle or student. Original output is retained in the imagegen output directory. WebP variants are compressed and resized for web delivery.

Final image prompt:
> Use case: ads-marketing. Create a premium Christmas campaign photograph for a driving school's website, landscape 3:2. A beautifully crafted miniature deep red compact hatchback with a small natural fir Christmas tree tied securely on its roof with a cream ribbon, inside a clear glass snow globe on a warm ivory tabletop. Snow globe sits at centre, entire globe visible with generous breathing room. A few neatly wrapped gifts in forest green and burgundy paper beside the globe, natural evergreen branches at bottom corners, a subtle scattering of snow inside the globe. Background rich dark forest green with soft distant warm white Christmas lights. Tactile luxury editorial still life, photoreal glass reflections, believable miniature car with correct four wheels, warm studio side light, soft shadows, crisp focal object. This is a festive decorative miniature, not a real school vehicle. No people, no text, no letters, no numbers, no logos, no watermarks, no garish glitter. Colour palette dark pine green, holly red, champagne and warm ivory. High quality elegant Christmas mood. Save output to a local file and return the file path if supported.

## Verification and readiness

- Existing checkout tests: `npx vitest run src/lib/cart.test.ts`, 4/4 passed.
- Headless browser: 1440, 768, 390 and 320px widths; no horizontal overflow, broken images or JavaScript errors; offer anchors and FAQ expansion work; campaign attribution retained and forwarded.
- Desktop and phone screenshots inspected. Corrected school photograph height after first inspection.
- Final recheck passed at all four widths after the photo adjustment. All 12 inspected live page/font/favicon destinations returned HTTP 200 with expected page titles. Evidence: `tmp/christmas-20261214/results.json` and `live-link-results.json`.
- No full application rebuild is required for this static page addition. Existing unrelated working changes are preserved.
- Page quality: **Ready**: evidence, final layout and public destination checks passed.
- Intent satisfaction: **Ready**, clear eligible offers and route to booking, no undisclosed lesson minimum or invented deadline.
- Publication: **live confirmed**, December 14, 2026, at https://www.shanayasdrivingschool.com/christmas/. HTML and both responsive images return HTTP 200 and match the local files byte for byte. Source commit `58a6812e`; deployment commit `19762bf3`. Evidence: `tmp/christmas-20261214/live-verification.json`. This does not establish indexing, ad approval or a completed production purchase.


## Performance and motion follow-up — December 14, 2026

Owner requested faster loading, snowfall and a little animation. Offer copy, prices, checkout and public metadata are unchanged.

### Findings and fixes

- The live cold-cache baseline requested about 778 KB on a 390px / DPR 3 phone profile and 876 KB at 1440px. Roughly 570 KB was GTM, Google tag scripts and Clarity; starting them after first paint competed with image loading. Defer the existing loader until eager assets complete and the next idle frame, with first-interaction/pagehide triggers retained and a bounded 5-second fallback. No tracking destination or lead/purchase event semantics changed.
- Hero AVIF variants: 13,914 / 28,538 / 63,108 bytes at 480 / 768 / 1280px, versus the original 128,612-byte image selected by both baseline device profiles. WebP fallbacks are retained. Corrected `sizes` so the desktop browser selects 768px for the 735px rendered hero rather than overshooting it. Matching AVIF preload prevents double downloads.
- Responsive school-car AVIFs with lazy loading, low fetch priority and asynchronous decoding. Compact lossless 400px WebP logo. Added page-scoped AVIF MIME type and long-lived immutable caching, using new versioned filenames. Existing social images stay available.
- Snow is seasonal decorative motion: CSS transform/opacity only, 20 small flakes on desktop and 12 on phones, no animation library, canvas, per-frame JS, or broad `will-change`. 11–17 second linear cycles. A persistent-in-tab toggle can stop it; hidden tabs and offscreen hero pause it. Reduced-motion disables decorative motion; save-data defaults snow off.
- Subtle 500–650ms eyebrow/discount entrance and 120–200ms button/card feedback. Strong ease-out `cubic-bezier(0.23,1,0.32,1)`; hover motion only on fine pointers. Headline, offer information and CTAs do not wait for an entrance animation to become readable.

### Checks actually performed

- Four-width browser checks (1440, 768, 390, 320): no overflow, script errors or broken loaded images; FAQs and offer anchors work.
- Motion check at 4× CPU slowdown: snow visibly moves; toggle pauses it, preference survives reload, offscreen pause/resume works, reduced-motion changes stop all active animation; no-JS content remains available.
- During a 2.1-second steady-snow window: zero layouts on both profiles; approximately 4.3ms phone-profile / 9.5ms desktop-profile main-thread task time. This is desktop Chromium CPU throttling, not a recording from physical phone hardware; no universal FPS claim.
- Tracking timing test held back the hero response: content stayed visible; GTM did not start until the asset completed; exactly one instance then loaded; campaign attribution and landing/CTA events were preserved.
- Local preview under 150ms network latency, 200KB/s download and 4× CPU slowdown: LCP 1.05s mobile / 0.72s desktop. Do not compare these directly to live baseline timings: local TTFB and third-party conditions differ. Live after measurements are recorded below when deployment is verified.
- Screenshots inspected on desktop and phone; all public offer and policy text retained. Original page-quality/intent statuses apply; this follow-up is a technical/visual change, not a new subject-matter review.

Evidence: `tmp/christmas-speed-20261214/before.json`, `preview.json`, `motion-results.json`, `tracking-check.mjs` and screenshots. Live follow-up publication **confirmed December 14, 2026**. All 13 public files return HTTP 200 and match local bytes; AVIF responses have correct MIME type and immutable cache headers. Source `67e209df`, deployment `b2184f79`. Evidence: `tmp/christmas-speed-20261214/live-verification.json`.

Live cold-cache before/after, same 150ms latency / 200KB/s download / 4× CPU settings:

| Profile | LCP before → after | Measured transfer before → after | CLS before / after |
| --- | --- | --- | --- |
| 390px, DPR 3 | 2.152s → 1.496s (30.5% lower) | 777,745 → 701,730 bytes | 0.0031 / 0.0031 |
| 1440px, DPR 1 | 2.204s → 1.540s (30.1% lower) | 876,183 → 688,795 bytes | 0.0014 / 0.0014 |

One live run per profile per version, not field data or a guaranteed loading time. Server timing and third-party requests vary. Tracking still contributes long tasks after the visible content loads; its configuration is preserved. No claim of eliminated analytics overhead or real-device GPU verification. The static snow cost is measured separately above. Visible page and metadata text were compared before/after using a standard-library HTML parser and are unchanged except for the snow toggle.


## Lead-capture landing page correction — December 14, 2026

Owner clarified that the landing page should present a Christmas-themed lead form and a call button, replacing the “Find my Christmas offer” shopping flow. Focused change: the reader's next step is now an enquiry or phone call. Offer scope, pricing, eligibility, expiry treatment and policy links remain unchanged. The booking FAQ now explains the enquiry step and clearly states it is not a confirmed booking.

- Desktop hero: cream/gold enquiry card with a red Christmas ribbon and gift icon; name, phone, email and lesson-interest fields; red request button and prominent phone button. Festive imagery and snowfall retained.
- Mobile: form before the artwork, persistent enquiry/call actions, and action bar hidden while editing so it does not cover input fields. Offer-card and closing CTAs return to the same form and preselect course interest.
- `src/standalone/christmasLeadForm.ts` reuses the existing CAPTCHA, `submitFreeTrialLead`, Meta attribution and stored-lead conversion helpers. Existing CRM type `student_assessment`, request type `lesson_plan_request`, source `/christmas`, goal and note identifying the Christmas offer/selected interest. `marketing_consent: false`; timestamp records the callback consent expressed by submitting. No new database schema, endpoint or backend deployment.
- Initial module is 4,928 bytes uncompressed. CRM/CAPTCHA code is dynamically loaded only on a valid submission, never while the visitor initially views the page. Mobile illustration preload is deferred. Generated versioned chunks live in `public/christmas/form-assets/`.
- `scripts/build-christmas-form.mjs` and the `prebuild` npm hook rebuild this standalone module from the same public Vite configuration as the application. It refuses to build without public Supabase configuration; private environment variables are not embedded.
- Custom validation with visible labels, field errors, focus management, disabled sending state, duplicate-submit prevention, stable client lead ID through retry, retained inputs on errors, and success/lead conversion only after the existing submission helper resolves. No-JavaScript/module-failure path leaves the form disabled and the phone link available; the form uses POST so contact details cannot enter a query string.

Verification:
- Final browser scenarios at 1440, 768, 390 and 320px: no overflow or JavaScript errors, correct call link and course preselection, invalid form blocked, CRM code absent before submit, one pending request under repeated submit, failed response retains inputs and emits no conversion, retry succeeds and emits one conversion, no additional request after success. UTM/fbclid/source/interest/client ID checked in intercepted payloads. Mobile editing hides the sticky bar. No-JS call fallback checked. Screenshots inspected.
- All submission responses intercepted locally; **zero test leads or notification emails sent to production**. This validates frontend integration and response handling, not production notification delivery.
- Read-only OPTIONS check of the configured live `submit-lead` endpoint returned HTTP 200 and allowed `https://www.shanayasdrivingschool.com`, POST and OPTIONS.
- Existing attribution/Meta tests: 16 passed. ESLint passed for the new form module. Standalone production build passed.
- Whole-project TypeScript check reports eight errors in unrelated existing partnership tests, blog HTML, Index, policy/referral and SEO blog files; no errors were reported for this new module. No full-app typecheck pass is claimed.
- Page quality and intent satisfaction for this focused edit: **Ready**; the requested enquiry/call actions work in the inspected rendered version. Publication: **live confirmed**, December 14, 2026, https://www.shanayasdrivingschool.com/christmas/. Source `00e058d1`, deployment `ae24f422`. All 16 public page/assets match local bytes and return HTTP 200. Live browser checks at 1440 and 390px confirm enabled form, course preselection, call link, no horizontal overflow/broken images/errors, and no CRM bundle on initial load. No production form was submitted. Evidence: `tmp/christmas-form-20261214/live-verification.json` and `live-browser.json`.

Evidence: `tmp/christmas-form-20261214/results.json`, screenshots and the intercepted-request browser test. The maintained implementation is the HTML/source module; no separate Markdown copy of the public page is maintained.

Final live performance spot check with the form (same 150ms latency / 200KB/s / 4× CPU profile): LCP 1.052s mobile, 1.380s desktop; CLS 0.006 / 0.012. One run per profile, not field data. No CRM submission chunks requested on the initial page view. Evidence: `tmp/christmas-speed-20261214/with-lead-form.json`.


## Santa animation follow-up — December 14, 2026

Owner requested more Christmas animation, including Santa flying through. Focused visual/technical change; public offer terms and form handling remain unchanged.

- Santa and two reindeer cross a dedicated lane above the heading/form. A 24-second CSS cycle includes a roughly 10-second crossing and a rest between passes; a subtle 3-second vertical float and small trailing stars add motion. Gold stars twinkle beside the discount, and the form's gift icon gives a brief 9-second-cycle greeting.
- Transform/opacity animations only; no animation library or per-frame JavaScript. The existing switch now reads “Animations on/off” and controls snow plus the new effects. They pause offscreen, in hidden tabs and while a form field is focused. Reduced-motion disables them; save-data defaults them off. Decorative layers ignore pointer input and are hidden from assistive technology.
- New transparent illustration made with built-in imagegen; original generated PNG: `/Users/muhammadabubakar/.codex/generated_images/01a273ef-d7b3-7192-a551-8098fd24b434/exec-040b41c2-582e-4afc-8a31-4ed7832f1de1.png`. Resized/compressed final assets: `public/christmas/santa-sleigh-v1-320.webp` (16,416 bytes) and `public/christmas/santa-sleigh-v1-640.webp` (49,682 bytes). Phones use the smaller image with low fetch priority.

Final image prompt:
> Use case: illustration-story. Asset: small animated decorative sprite for an elegant Christmas driving-school landing page. Create a single isolated side-profile illustration of Santa Claus flying in a rich red sleigh pulled by TWO reindeer, all travelling toward the RIGHT. Santa and sleigh at left, two reindeer flying at right, clear slim reins connect them. Friendly classic Santa with red velvet hat, white beard, one raised waving mitten, small sack and two wrapped gifts in sleigh. The reindeer have elegant clearly readable antlers, natural brown fur, legs in a mid-flight pose. Premium hand-painted storybook illustration, warm cream, cranberry red and antique gold details, subtle dimensional shading, crisp clean silhouette readable at a small size. Panoramic 3:1 composition, the complete group must fit entirely within the frame, generous transparent space around antlers, feet and sleigh runners. True transparent background. No ground, sky, clouds, shadow on ground, snow, lettering, logo, border or watermark. Output one continuous sprite, not separate panels.

Verification actually performed:
- Chromium at 1440, 768, 390 and 320px with 4× CPU slowdown: moving sprite stays above headline/form; no horizontal overflow, broken loaded images or page errors. Pause on form focus, resume, toggle persistence, offscreen pause and reduced-motion checks passed. Desktop/mobile screenshots inspected.
- Steady effects over 2.1 seconds: zero layout events in all four profiles; 2.8–7.3ms main-thread task time. Desktop emulation only, not real-phone GPU/FPS evidence.
- Full existing form regression scenarios repeated at all four widths: validation, course preselection, deferred CRM, duplicate prevention, failed-response input retention, retry confirmation, attribution and single conversion all passed. All submissions intercepted; zero production leads sent.
- Evidence: `tmp/christmas-santa-20261214/results.json`, screenshots, and `tmp/christmas-form-20261214/results.json`.
- Page quality and intent satisfaction for this focused change: **Ready**. Publication state: **live confirmed**, December 14, 2026, at https://www.shanayasdrivingschool.com/christmas/. Source `b7de9e2f`, deployment `f7626cea`. All 18 public page/assets returned HTTP 200 and matched local bytes; new images served as WebP. Live 1440/390px browser checks passed for Santa motion, clear flight lane, focus pause/resume, switch persistence, offscreen pause, reduced-motion and enabled form. No production submission. Evidence: `tmp/christmas-santa-20261214/live-verification.json` and `live-results.json`. This is not a new factual or subject-matter review.

Live performance spot check after Santa (150ms latency, 200KB/s, 4× CPU): LCP 1.172s mobile / 1.264s desktop; CLS 0.004 / 0.016. Both profiles loaded the 16,416-byte sprite. One run per profile, subject to network/server/third-party variation; not field data or a universal FPS/loading guarantee. Evidence: `tmp/christmas-speed-20261214/with-santa.json`.
