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
