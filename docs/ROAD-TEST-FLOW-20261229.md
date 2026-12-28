# Road-test enquiry and booking repair — 29 December 2026

**Publication state: live confirmed.** The user explicitly approved production deployment with “Make them live.” Published source commit `27282abd5b738172a0a6333a8d2700c2da39a9d8`, deployment commit `0169dd981020e941ff8ce99135bd6a553753271b`, and Supabase `create-payment-intent` version **27**, ACTIVE with `verify_jwt=false` preserved.

All **307** published files returned HTTP 200 and matched the tested build byte-for-byte. The deployed checkout function source was downloaded and matched the reviewed release. Native Safari checks confirmed the live service choices, Victoria prices, 90-minute mock summaries and $103.95 GST-inclusive total, plus Saanich's quote message with Buy/Add-to-cart absent. No production lead, order or payment was submitted. [Deployment verification](road-test-flow-20261229/deployment-verification.json).

Live URL: https://www.shanayasdrivingschool.com/lp/icbc-road-test-preparation/. Related course paths: `/courses/lesson-road-test-prep-course/`, `/courses/mock-test-evaluation/`, `/courses/road-test-prep-course/`.

## What changed and why

- Saanich was absent from the priced location list. Both cart and server code also silently substituted a default price for unknown locations. Saanich is now a distinct enquiry-only selection; missing/unconfigured locations cannot produce a road-test checkout quote. Existing approved location tiers remain unchanged. Location selection persists between landing/course pages and cart returns.
- Mock-test pricing used the selected duration while the summary used a static 60-minute database/catalogue description. Course badges, duration summaries, cart lines and checkout now use the selected duration. Both options display their corresponding price, and the selection persists in navigation/session state.
- The landing page now offers car/warm-up and mock evaluation choices before reviews, with a regular preparation lesson immediately beneath them. Buttons preselect the requested service in the enquiry; course booking links remain available. Quotes come from the existing server pricing calculation after area selection.
- Road-test landing enquiries, embedded and popup, ask for name plus phone **or** email first. The other contact is optional. The second step has optional area and, for relevant services, a booked/not-booked choice with optional test centre/date. The API, database and Ontendo mapper support absent contacts; no placeholder contact data is created. Course enquiry buttons use this same form. Other pages retain their existing forms.
- Final submit preserves the stable client submission ID, backend-confirmed conversion pipeline and consent/attribution handling. Failed requests retain entries and reuse the ID. Reopening success does not submit again. An explicit “Start another enquiry” action creates a new submission ID.
- Removed the internal related-course sentence from the shared course page. A read-only production query found **zero** matching internal-instruction phrases in stored course data. Static landing fallback content was synchronized with the new choices.

No migration, customer-record change, CRM configuration change, secret rotation, Resend change, Google Ads/GTM change, Stripe price change or payment webhook change is included. The sole backend change makes `getPricingTier` throw `location_quote_required` for unconfigured locations instead of returning `standard`; the handler already returns this as HTTP 400 before creating a payment intent.

## Verified amounts

CAD; configured GST is 5%. These are existing server amounts, not newly invented rates.

| Selection | Before GST | GST | Total |
|---|---:|---:|---:|
| Car + included one-hour warm-up | $250.00 | $12.50 | $262.50 |
| Mock, 60 minutes | $120.00 | $6.00 | $126.00 |
| Mock, 90 minutes | $99.00 | $4.95 | $103.95 |
| Regular prep, 90 minutes, standard/regional tier | $133.50 | $6.68 | $140.18 |

The included car-package hour remains in the $250 base price. Zero extra lessons is the default; an explicitly added 60-minute lesson adds the existing $89. The existing island lesson rules remain unchanged.

## Test results

Browser checks used Safari desktop and a real **390 CSS-pixel iframe viewport** in an isolated local QA page. This verifies responsive rendering, not a physical iPhone/Android device or mobile OS keyboard. Chrome's browser host/window was unavailable. Browser actions used native UI controls.

The local QA page had no production environment file, GTM bootstrap, advertising vendor connection or payment API. A restrictive CSP blocked external connections. The actual `submit-lead` entry point and Ontendo mapping/delivery functions ran with a disposable local PostgreSQL database and a localhost Ontendo HTTP stand-in. Existing SQL lead/queue functions were loaded into that database. No live lead, order, payment or ad click was created.

| Check | Result | Evidence/limit |
|---|---|---|
| Car availability, phone-only, desktop popup | PASS | One local DB record, one local CRM record, one confirmed browser `lead_submit` |
| Mock, email-only, mobile popup | PASS | Forced failure retained entries; retry with double-click produced one DB record, one CRM record, one event |
| Ordinary lesson, mobile embedded enquiry | PASS | One DB record, one CRM record, one event; irrelevant test-date questions omitted |
| Open, field entry, Next, abandonment | PASS | No submission/event before explicit final submit; component and browser checks |
| Failed storage | PASS | Zero success events; browser error retained name/email and allowed retry |
| Reopen success / duplicate submit | PASS | Stable submission ID and confirmed receipt deduplication; no additional event |
| SQL duplicate/queue behaviour | PASS | Existing `supabase/tests/ontendo.sql` passed in disposable PostgreSQL, including queue atomicity, idempotency and retry leases |
| Mock 60 → 90 → 60, back, remount/reload, cart return | PASS | Component/navigation tests; browser changed both directions and returned from cart at 90 minutes/Metchosin |
| Base car hour and optional extras | PASS | Price assertions: base $250, one extra $339; selection return retains explicit extras |
| Unknown/misspelled/missing location | PASS | Quote and cart reject it; direct road-test checkout is empty; server pricing rejects it |
| Attribution and analytics privacy | PASS | Tests preserve GCLID/GBRAID/WBRAID/UTM; existing campaign/adgroup reader extracted unchanged and reused; no raw contact data in success events |
| Stored internal instructions | PASS | Production read-only count = 0; shared sentence removed from source |
| Production Google Ads/GA4 attribution | UNVERIFIED | Advertising tools intentionally excluded from this isolated test; GTM configuration unchanged |
| Physical mobile device / VoiceOver | UNVERIFIED | Responsive viewport and accessible names/focus tested; no physical-device or screen-reader session claimed |

Three synthetic enquiries in total were saved, queued and delivered to the local stand-in. [Aggregate counts](road-test-flow-20261229/isolated-lead-counts.json) and [per-service/contact counts](road-test-flow-20261229/isolated-service-counts.json) contain no real customer data. Production Ontendo delivery with missing contacts was not exercised; its existing mapper and supplied integration contract accept optional phone/email.

| Location | Car | Mock 60 / 90 | Regular prep 90 | Selector/cart/server result |
|---|---|---|---|---|
| Victoria | $250 / $262.50 total | $120 / $126; $99 / $103.95 | $133.50 / $140.18 | PASS |
| Langford | $250 / $262.50 | $120 / $126; $99 / $103.95 | $133.50 / $140.18 | PASS |
| Colwood | $250 / $262.50 | $120 / $126; $99 / $103.95 | $133.50 / $140.18 | PASS |
| Sidney | $250 / $262.50 | $120 / $126; $99 / $103.95 | $133.50 / $140.18 | PASS |
| Sooke | $250 / $262.50 | $120 / $126; $99 / $103.95 | $133.50 / $140.18 | PASS |
| Metchosin | $250 / $262.50 | $120 / $126; $99 / $103.95 | $133.50 / $140.18 | PASS |
| Saanich | Quote only | Quote only | Quote only | PASS: selectable, no unverified checkout |

All seven locations were exercised in component tests for all three courses. All seven mock-course locations were also selected through the mobile browser UI. Mobile car and ordinary-lesson pages were inspected at Victoria. Full cross-product physical-device testing is not claimed.

| Advertising landing page | Embedded + popup regression |
|---|---|
| `/lp/driving-lessons-victoria/` | PASS |
| `/lp/driving-school-near-me/` | PASS |
| `/lp/driving-lesson-prices/` | PASS |
| `/lp/icbc-road-test-preparation/` | PASS, plus isolated browser submissions |
| `/lp/beginner-driving-lessons/` | PASS |
| `/lp/nervous-driver-lessons/` | PASS |
| `/lp/icbc-driving-lessons/` | PASS |
| `/lp/road-test-confidence/` | PASS |

Regression table refers to automated component tests, not live submissions on all eight pages. The full release suite passed 244 tests and failed the same three pre-existing editorial tests (`authors.test.ts` and two cases in `multilingualPublication.test.ts`). A subsequent focused cart/location run covers the final missing-location guard. Backend suite: **33 passed**. Targeted ESLint: passed. Production build: passed; **1,606** module/preload references verified. Repository-wide TypeScript checking still reports existing errors in unrelated files/tests; no remaining diagnostic is in the changed implementation files. These baseline failures were not silently fixed or described as a clean full-suite pass.

## Screenshots

- [Mobile service choices](road-test-flow-20261229/mobile-service-choices.png)
- [Corrected 90-minute summary](road-test-flow-20261229/mobile-mock-summary.png)
- [Both duration choices and prices](road-test-flow-20261229/mobile-mock-duration.png)
- [90-minute price and GST total](road-test-flow-20261229/mobile-mock-price.png)

## Files and release

Implementation files:

- `src/components/RoadTestChoices.tsx` — new service choices.
- `src/components/RoadTestEnquiry.tsx` — shared contact-choice enquiry.
- `src/components/ProductDetailTemplate.tsx` — quote-only state and enquiry action.
- `src/components/checkout/CheckoutOrderSummary.tsx` — visible selected duration.
- `src/data/serviceLocations.ts` — separate quote-capable location options.
- `src/hooks/useRoadTestSelection.ts` — URL/session location and duration persistence.
- `src/hooks/useCheckoutSelection.ts` — block unpriced direct selections.
- `src/lib/roadTestBooking.ts` — shared services and server-derived quotes.
- `src/lib/paidLandingAttribution.ts` — existing attribution reader extracted unchanged.
- `src/lib/leadService.ts` — optional requested service/contact method/test-centre payload.
- `src/lib/cart.ts` — selected duration, safe location handling, edit URL state.
- `src/pages/Cart.tsx` — duration visible without expanding details.
- `src/pages/CourseProductPage.tsx` — selectors, correct summaries and enquiries.
- `src/pages/PaidLandingPage.tsx` — road-test flow integration.
- `supabase/functions/_shared/checkoutPricing.ts` — unknown-location rejection only.
- `scripts/generate-static-seo-pages.mjs` — synchronized road-test fallback.

Tests: `src/pages/PaidLandingPage.test.tsx`, `src/pages/RoadTestFlow.test.tsx`, `src/lib/roadTestBooking.test.ts`, `src/hooks/useCheckoutSelection.test.tsx`. Documentation/evidence: this report and `docs/road-test-flow-20261229/`. **Database migrations: none.**

Candidate hashes and exact source paths are in [release-candidate.json](road-test-flow-20261229/release-candidate.json). Built output is in `tmp/road-test-flow-20261228/release/public_html`. The publication changed 307 generated HTML/assets; only the road-test landing HTML changes content after asset-hash normalization. Old hashed assets were retained. All unrelated working-tree edits are excluded.

The approved release published the guarded `create-payment-intent`, then committed the scoped source/build and mirrored the reviewed output to the `public_html` branch. The source build also updated the generated Christmas entry and shared lead-service/form chunks (`public/christmas/index.html`, `public/christmas/form-assets/leadService-D1ylmHK2.js`, `public/christmas/form-assets/lead-form-xThmE-ma.js`); its business flow was not changed. The previous checkout function was version 26; the current version is 27. No migration was needed.

## Remaining decisions and rollback

**Business decision:** approve Saanich's pricing tier/rate, any pickup/travel charge, and exact pickup coverage/conditions before enabling online checkout there. Until then, the implemented quote-only path is complete and makes no price assumption.

**Release approval:** completed. The initial automatic production approval block was resolved by the user's explicit “Make them live” instruction before deployment. No approval is pending.

Rollback after an approved release: restore the prior `public_html` deployment commit listed in the candidate manifest; revert only source commit `27282abd`; redeploy the backed-up checkout function in `tmp/road-test-flow-20261228/backend-before` with its original JWT setting. These are forward commits/redeployments, not destructive history resets. No database rollback or secret change is needed. Saved enquiries must be retained.

## Focused editorial record

Scope: help road-test visitors in Greater Victoria distinguish car/warm-up, mock evaluation and ordinary preparation, choose an area and enquire before paying. This updates existing pages; no new competing SEO page is created. Responsible organization: Shanaya's Driving School. Check date: 29 December 2026. Recheck when location/rate/coverage rules change; review again by 29 March 2027.

| Claim/change | Inspected evidence | Status |
|---|---|---|
| Mock 60 minutes $120; 90 minutes $99 | Owner-supplied developer prompt; existing server checkout pricing; live/course catalogue inspection on 28 December | Confirmed for this implementation; no promotion or expiry added |
| Car $250 includes one preparation hour | Owner prompt, current server pricing, existing course record | Confirmed; extra lessons remain explicit |
| Regular standard-area 90-minute prep $133.50 | Owner prompt and server pricing | Confirmed |
| Saanich rate/coverage | Frontend/server location maps, company coverage notes and course records | No approved rate found; quote/pickup confirmation required |
| Optional phone/email delivery | Existing API normalizer, SQL function and Ontendo mapper/contract; isolated tests | Supported locally; no new production enquiry sent |

Focused page quality: **Ready** for the scoped booking/enquiry changes, with the stated Saanich restriction. Intent satisfaction: **Ready** for service choice and enquiry; Saanich online purchase remains intentionally unavailable pending the business decision. Publication: **live confirmed**. This is not a full-page editorial, factual, accessibility or driving-instruction review. Existing reviews, credentials and unrelated driving advice were not newly verified or rewritten.
