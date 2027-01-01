# Website navigation optimization — January 2, 2027

Publication state: **live confirmed**. Deployment was authorized after this original implementation report. The isolated release, corrected test/type checks and live verification are documented in [the release report](website-navigation-release-20270102.md). The earlier routing-only release remains documented separately in `website-routing-release-20270102.json`.

## Implemented scope

| Task sections | Implementation |
| --- | --- |
| 1–4 | Six header categories; grouped lesson, road-test and package menus; sticky header; search, cart count, free trial, booking and telephone actions. Smaller desktop/tablet widths use the compact menu when the full header would not fit. |
| 5 | Geographic location groups; inferred service area survives navigation; explicit selections take precedence over later landing-page inference. Products requiring an unpriced area quote open the existing contact enquiry with service context. |
| 6–7 | Resources and About menus reuse existing pages and section anchors. The comprehensive BC graduated-licensing guide and the separate newcomer guide are clearly distinguished. Business links moved to the footer. |
| 8–9 | Generic booking goes to the course directory; contextual product purchases stay on that product. Promotional forms retain the selected offer; existing terms remain secondary links. Payment-plan and eligibility labels match their destinations. |
| 10 | Vehicle availability enquiry on the existing rental page; test centre/date/time, licence class, vehicle and warm-up preferences; an unbooked test is allowed. Existing lead storage, CAPTCHA, consent, retry identity and confirmation behaviour are reused. |
| 11–12 | Desktop dialog, mobile menu and full search page use the same searchable public catalogue, including published blog content. Grouped results, matching text, keyboard navigation, empty-state links and private-route exclusion. Mobile accordions lock background scrolling, trap focus and close after selection. |
| 13 | Mobile Call, Message, Free Trial and Book Now bar; verified telephone/WhatsApp destinations; safe-area spacing and dialog suppression. Excluded from cart, checkout, assessment/admin/affiliate flows, the standalone simulator and landing pages with their own conversion controls. The package builder retains its own mobile action bar. |
| 14 | Five-column footer: Driving School, Services, Resources, Business, Legal. Business contacts, branch information and social links retained. Public navigation excludes private dashboards. |
| 15–16 | Breadcrumbs on shared internal-page layouts; existing article/language/policy trails aligned with their structured data. Contextual course/package/location/article/tool/language navigation. No new public routes. |
| 17 | Location, duration, quantity, extras and builder state retained through existing storage and URL mechanisms. Cart edits replace the original line and return to cart; checkout edits return to checkout. Collisions and stale edit identities are rejected rather than silently adding another item. |
| 18–19 | Hover/click/keyboard dropdowns, Escape/outside-click closing, current-category ownership, focus indicators, touch targets and reduced-motion rules. Navigation analytics use `navigation_interaction`, not lead or purchase events, and exclude query strings/form values. |
| 20–21 | Automated route/state/form/cart checks, browser checks, production bundle/static-page build, metadata comparison and this delivery record. See evidence and limitations below. |

“Training Till You Pass” was not added as a catalogue package because it is not present in the existing package catalogue. Existing advertising programmes remain available through their current routes. Careers/Now Hiring and rewards/signup share existing destinations instead of creating duplicate links or pages.

## Destination changes

| Action | Previous local destination/behaviour | Updated destination/behaviour |
| --- | --- | --- |
| Generic Book Now / Book Lessons | Custom-class configurator | `/courses/`, retaining the selected area |
| Context-specific product booking | Selected product checkout | Retained; cart edit mode saves the original item instead |
| Request Driving Assessment | `/apply` | Retained separately |
| Free Trial | `/free-trial/` | Retained |
| Find My Course | `/course-quiz` | Retained and surfaced in both menus |
| Build Your Own Package | `/packages#custom-package-builder` | Retained; anchor offset now accounts for the actual sticky-header height |
| Talk to Sales | Contact/mail action | “Get a Free Consultation”; existing contact enquiry |
| $49.99 mock promotion | Existing contact enquiry | Same enquiry plus visible offer summary, details, eligibility and secondary terms link |
| $99 rental promotion | Generic contact enquiry | `/road-test-vehicle?enquiry=rental-promotion#car-availability` |
| Standard rental primary action | Generic lesson/product action | `/road-test-vehicle#car-availability` |
| $99 assessment promotion | `/lp/road-test-assessment/` | Retained |
| Instalment offer | “Book now” | “View Payment Plans” → `/payment-plan-options/` |
| Heroes offer | “Book now” | “Check Eligibility” → existing discounts page |
| Cart product link | Product page without edit identity | Original configuration with `editItem` and `returnTo=cart` |
| Checkout cart-item edit | Limited/general edit path | Per-item edit identity with `returnTo=checkout` |

All header/footer destinations are defined centrally in `src/data/navigation.ts` and checked against application routes and the product, policy and article inventories. The language-directory anchor points to the actual directory, review links point to the existing trial-review section, and Salt Spring’s landing-page slug maps to the supported `salt-spring-island` booking identifier.

## Verification and evidence

- Full existing suite, run serially to avoid the initial parallel run’s resource-related timeouts: **388 passed, 3 failed, 8 skipped** across 61 files. The same three failures were reproduced in the pre-change snapshot: one author-registry expectation and two dated multilingual-publication expectations. They are not navigation regressions.
- Focused regression run: **23 passed**, covering road-test flow, rental fields/retry, location restoration, cart replacement, navigation inventory and lazy anchor positioning. A subsequent inventory/booking run passes **15 tests**, including the added category-ownership check.
- Type checking was run. Its diagnostics match the pre-change snapshot, apart from shifted line numbers. Existing errors include test typing, duplicate blog type imports, ES2021 `replaceAll` with an ES2020 target, and a pre-existing timer type. No new navigation type diagnostic was found.
- Scoped navigation lint passes without errors or warnings.
- Production Vite bundle builds. The existing large-chunk/Browserslist notices remain. Static generation produces **149 routes and 40 prerendered blog posts**; the standalone parking application is built separately.
- Responsive checks cover **320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920px**. The full desktop header fits at 1440/1920; smaller tested widths use the compact menu. Checks cover menu bounds, horizontal overflow, desktop/mobile search, Escape/focus, outside clicks, mobile scroll locking and actual minimum 44px mobile-menu touch targets.
- Cart/checkout journey checks use a local fixture cart. They cover restored area/duration/quantity, replacement without duplication, correct return destination, inferred/manual location precedence, unpriced-area enquiries and rental anchor positioning.
- Static comparison against the prior routing build checks titles, descriptions, canonical URLs, robots, Open Graph/X metadata and hreflang. Across **150 comparable HTML pages**, those metadata fields remain unchanged and no duplicate breadcrumb script was found. New/updated breadcrumb output uses the existing single script identifier.
- Browser checks block external network requests. No live lead, payment, customer email or database write was performed. Mocked form tests verify submission, failure/retry and confirmation semantics; this is not a claim of an end-to-end production CRM or payment test.

Screenshots: [desktop navigation](navigation-review-20270102/desktop-menu.png) · [mobile navigation](navigation-review-20270102/mobile-menu.png). Machine-readable evidence is kept in [navigation-review-20270102](navigation-review-20270102/). The test scripts are included there for repeatable local review. The final browser/static results should be read alongside this report rather than interpreted as a deployment check.

## Content and release boundaries

This is a focused navigation implementation, not a full editorial or legal review of existing pages. Promotional details reuse the maintained owner-supplied policies in `roadTestAssessmentPromotionPolicy.ts` and `roadTestRentalPromotionPolicy.ts`, inspected January 2, 2027. The rental’s mandatory 90-minute lesson and minimum $232.50 CAD plus applicable taxes are taken from that record; the mock test’s duration and eligibility are taken from its separate record. No new prices, discounts, pass claims or review credentials were invented. Existing policy expiry/availability conditions still apply.

The implementation changes no database schema, catalogue price, payment provider rule, coupon rule or publication URL. New navigation URLs may carry booking context, while canonical metadata remains clean. Existing attribution/referral storage and successful-submission conversion paths are preserved.

The owner subsequently authorized deployment. These task-specific changes were isolated from unrelated workspace edits and checked again against the release build; production publication and live browser checks are complete. See the release report for final results and rollback instructions.

## Modified files

The accompanying `changed-files.json` lists new and modified application/test/build files relative to the pre-task snapshot. `docs/website-flow-diagrams.md` also reflects the new directory, availability and edit-return journeys.

### File inventory

- `scripts/generate-static-seo-pages.mjs`
- `src/App.tsx`
- `src/components/HomeOffers.tsx`
- `src/components/LanguageEnquiryForm.tsx`
- `src/components/LanguageLessonContent.tsx`
- `src/components/MultilingualContent.tsx`
- `src/components/NativeLanguageContent.tsx`
- `src/components/PageNameSection.tsx`
- `src/components/ProductDetailTemplate.tsx`
- `src/components/RoadTestEnquiry.tsx`
- `src/components/ScrollToTop.tsx`
- `src/components/SeoManager.tsx`
- `src/components/SiteFooter.tsx`
- `src/components/SiteHeader.tsx`
- `src/components/cart/CartProvider.tsx`
- `src/components/navigation/AvailabilityGuard.tsx`
- `src/components/navigation/Breadcrumbs.tsx`
- `src/components/navigation/ContextualNavigation.tsx`
- `src/components/navigation/MobileActions.tsx`
- `src/components/navigation/MobileSearch.tsx`
- `src/components/navigation/NavigationLink.tsx`
- `src/components/navigation/NavigationState.tsx`
- `src/components/navigation/PromotionDetails.tsx`
- `src/components/navigation/RentalEnquiry.test.tsx`
- `src/components/navigation/SearchResults.tsx`
- `src/components/navigation/SiteSearchDialog.tsx`
- `src/components/navigation/navigation.css`
- `src/data/navigation.ts`
- `src/data/siteSearch.ts`
- `src/hooks/useCartEdit.ts`
- `src/hooks/useProductSelection.ts`
- `src/lib/bookingEnquiryContext.ts`
- `src/lib/bookingNavigation.ts`
- `src/lib/breadcrumbStore.ts`
- `src/lib/cartEditing.ts`
- `src/lib/navigation.test.ts`
- `src/lib/navigationAnalytics.ts`
- `src/lib/navigationBreadcrumbs.js`
- `src/lib/navigationState.ts`
- `src/lib/roadTestBooking.ts`
- `src/pages/BlogPost.tsx`
- `src/pages/BranchLandingPage.tsx`
- `src/pages/Cart.tsx`
- `src/pages/Checkout.tsx`
- `src/pages/Contact.tsx`
- `src/pages/CourseProductPage.tsx`
- `src/pages/Courses.tsx`
- `src/pages/ExtraProductPage.tsx`
- `src/pages/Faq.tsx`
- `src/pages/Index.tsx`
- `src/pages/KnowledgeTestPractice.tsx`
- `src/pages/PackageProductPage.tsx`
- `src/pages/Packages.tsx`
- `src/pages/Policies.tsx`
- `src/pages/PolicyDetail.tsx`
- `src/pages/RoadTestFlow.test.tsx`
- `src/pages/Search.tsx`
- `src/pages/SeoLandingPage.tsx`
