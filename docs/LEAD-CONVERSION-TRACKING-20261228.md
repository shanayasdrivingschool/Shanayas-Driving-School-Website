# Lead conversion tracking repair — 28 December 2026

Implemented and deployed to www.shanayasdrivingschool.com. Live testing verified both embedded and popup submissions across desktop and mobile emulation. All eight landing-page configurations passed automated embedded/popup integration tests. This is not a claim that every form/device combination on every route was manually submitted in production.

Source commit: `03920c65d595f8677569addf14c34ccd18ddbdc9`. Deployment commit: `8079d1fdfbd34e98eca87f552d32d5157b8f44d1`. Supabase `submit-lead`: version **31**. GTM `GTM-WBHTLPVS`: published version **17**, “Confirmed lead conversions — deduplicated website forms”. All 306 deployed files were fetched from production and matched the release bytes with HTTP 200.

## Root cause

The embedded form's confirmation text did not match the GTM listener's success-message expression. Its backend success therefore produced no Google lead conversion. Popup forms had two event owners: website code and a GTM DOM observer. Both could push `lead_submit` for the same enquiry. The legacy `Lead Form` Ads tag depended on thank-you page views, while current forms complete inline.

These tracking defects were separate from the earlier database availability incident. Ontendo did not need to be removed to repair conversion tracking.

## Implemented behaviour

`src/lib/leadService.ts` now owns Google conversion dispatch for all sales enquiries using the shared service. It waits for `submit-lead` to acknowledge storage and return the actual database UUID. `src/lib/analytics.ts` validates that UUID and sends the existing `lead_submit` event with `lead_id`, `transaction_id`, `form_location`, `landing_page_id`, `lead_type`, and a backend-confirmed version marker. Individual form components no longer push duplicate Google lead conversions.

The central tracker shares an in-memory receipt set across bundles and persists UUID receipts in session storage for reload protection. A different confirmed UUID counts as a new enquiry. Backend storage and Ontendo queue creation retain the existing atomic, client-ID-based idempotency; duplicate responses return the original database ID. Stable form submission IDs and submit guards prevent double-click duplicates. Reopening success does not submit again.

Migrated consumers include paid landing-page embedded and popup forms, shared ContactForm/ContactSection, FreeTrialCallback, FreeTrialBooking, branch booking, language enquiries, partnership enquiries, student assessments, custom package enquiries and the standalone Christmas form. Employee applications are excluded from sales conversions. Existing Meta and Ontendo integrations remain in place.

GCLID, GBRAID, WBRAID and UTM values are retained in the existing backend attribution flow. Google lead-event parameters contain no raw names, email addresses or phone numbers. The source-page event field removes query strings. Existing GTM consent settings and consent behaviour were preserved; this change does not grant consent or bypass it.

## GTM configuration — already published

No additional conversion action needs to be created. The Google Ads UI verified that **Submit lead form (2)** uses `AW-18128685677/RhTmCKf4xtscEO2Ut8RD`; that ID and label are unchanged. GA4 remains `G-5XDM4T76NH`.

The following is the exact configuration to retain when editing or recreating the migration:

1. Create Data Layer Variables using version 1, named `DLV - lead_id`, `DLV - form_location`, `DLV - landing_page_id`, `DLV - lead_type`, `DLV - tracking_source`, and `DLV - tracking_version`, each reading the corresponding underscore-separated field.
2. Custom JavaScript variable `JS - confirmed lead tracking version`:

   ```javascript
   function () { return window.sdsLeadTrackingVersion || 0; }
   ```

3. Custom JavaScript variable `JS - valid lead event`:

   ```javascript
   function () {
     if (window.sdsLeadTrackingVersion !== 2) return true;
     return {{DLV - tracking_source}} === 'backend_confirmed' &&
       {{DLV - tracking_version}} === 2 &&
       /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
         .test({{DLV - lead_id}} || '');
   }
   ```

4. Keep `CE - lead_submit` matching the custom event `lead_submit`; add the condition `JS - valid lead event` equals `true`.
5. On `Google Ads Conversion Tracking - Free Trial`, retain the verified Ads ID, label and existing value/currency. Set **Transaction ID** to `{{DLV - lead_id}}`. Fire once per event on `CE - lead_submit`.
6. On `GA4 - generate_lead (form submit)`, keep event name `generate_lead` and the same trigger. Map `lead_id`, `form_location`, `landing_page_id`, and `lead_type` to their matching DLVs. Fire once per event. Do not add contact information to these parameters.
7. Create page-view trigger `Pageview - migrated lead tracking`, conditioned on `JS - confirmed lead tracking version` equals `2`. Add it as an exception to `Lead listener - callback form success`, legacy `Lead Form`, and legacy `Begin Start Form`.
8. Preserve the legacy triggers themselves for pages without the migration marker. Preserve the Conversion Linker, Google base tags and existing consent settings. The previously paused Page View Ads tag stays paused.

The new HTML sets `window.sdsLeadTrackingVersion = 2` and the old listener's existing guard `window.__shanayaLeadListener = true` before GTM loads. This coordinated bridge prevented the old DOM listener from installing while website and GTM releases were being rolled out. Legacy pages without the marker retain their previous behaviour. New code does not use text matching or MutationObserver success detection.

Transaction ID provides Google's additional conversion deduplication layer; it does not replace website event deduplication. See [Google's transaction-ID guidance](https://support.google.com/google-ads/answer/6386790?hl=en).

## Production verification

Six synthetic enquiries were created under UTM campaign `tracking_fix_1228`. Direct Supabase queries found exactly one lead row and one successful Ontendo queue entry for each, with `attempts = 1` and a returned Ontendo ID. Existing customer records were not edited or deleted. Test identifiers and results are in [verification.json](lead-conversion-tracking-20261228/verification.json).

| Production test | Supabase records | Ontendo deliveries | lead_submit | Google Ads evidence | GA4 generate_lead |
|---|---:|---:|---:|---|---:|
| Road-test preparation, embedded, desktop | 1 | 1 | 1 | Tag Assistant: tag executed once | 1 tag and 1 sent hit |
| Victoria, popup, clean mobile emulation | 1 | 1 | 1 | 1 conversion request; correct label and database transaction ID | 1 request |
| Near-me, embedded, mobile emulation | 1 | 1 | 1 | 1 conversion request; correct label and database transaction ID | 1 request |
| Prices, popup, desktop | 1 | 1 | 1 | 1 conversion request; correct label and database transaction ID | 1 request |
| Victoria, popup, earlier mobile preview test | 1 | 1 | 1 | Unverified: disconnected preview session | Unverified |
| Victoria, separate new mobile preview enquiry | 1 | 1 | 1 | Unverified: disconnected preview session | Unverified |

The clean mobile tests used Chrome's iPhone 16 Pro Max emulation at 440 × 956 with Slow 4G. They are not physical-device Safari tests. Clean sessions loaded the published container without the stale debug bootstrap. Google's tag also sends a companion DoubleClick view-through request; that is distinguished from a duplicate `lead_submit` or a second Ads tag execution.

| Scenario | Verification result |
|---|---|
| Successful submission | Production evidence above; confirmed UUID matches the database and Google request |
| Failed submission | Mobile offline test displayed an error and produced zero lead events; retry succeeded once. Automated tests also cover backend rejection, missing/invalid IDs, and captcha failure |
| Popup open / Next | No lead event in live mobile checks and automated component tests |
| Double-click Submit | Live clean mobile embedded, mobile popup and desktop popup each produced one record/event; all-eight-page component tests also assert one backend call |
| Reopen success | Desktop popup retained exactly one lead event, one Ads conversion request and one GA4 generate_lead request; all-eight-page automated tests also cover reopening |
| Refresh | Clean mobile refresh produced zero additional lead events/conversion requests; receipt persistence tested separately |
| New enquiry | Different confirmed UUID counts independently; separate production enquiries and automated tests verify this |

## All eight landing pages

“Automated pass” means both actual React form components were exercised with controlled backend responses, including double submission, distinct confirmed IDs, Next/open behaviour and reopening success. It does not mean Google servers or a physical device were exercised for that row.

| Landing page | Live deployed HTML/assets | Embedded + popup automated tests | Live browser submission coverage |
|---|---|---|---|
| `/lp/driving-lessons-victoria/` | Pass | Pass | Popup, mobile emulation |
| `/lp/driving-school-near-me/` | Pass | Pass | Embedded, mobile emulation |
| `/lp/driving-lesson-prices/` | Pass | Pass | Popup, desktop |
| `/lp/icbc-road-test-preparation/` | Pass | Pass | Embedded, desktop; Tag Assistant |
| `/lp/beginner-driving-lessons/` | Pass | Pass | No manual production submission |
| `/lp/nervous-driver-lessons/` | Pass | Pass | No manual production submission |
| `/lp/icbc-driving-lessons/` | Pass | Pass | No manual production submission |
| `/lp/road-test-confidence/` | Pass | Pass | No manual production submission |

## Other checks and remaining limits

The focused frontend suite passed 59 tests, and the backend suite passed 33. Targeted ESLint checks and the production build passed. The full isolated release suite had 219 passing tests and three failures in unrelated article inventory/multilingual-publication checks (`authors.test.ts` and `multilingualPublication.test.ts`); the entire repository suite is therefore not reported as green. Unrelated working-tree changes were excluded from deployment.

Tag Assistant verified the embedded desktop event, tag executions and sent GA4 hit. GA4's separate DebugView dashboard was not checked. Browser request evidence verifies dispatch to the correct Google destinations, not eventual attribution in Google Ads reporting. These synthetic enquiries did not originate from real paid ad clicks. Real GCLID/GBRAID/WBRAID attribution and all consent-state combinations were not tested end-to-end. No campaign settings, budgets, conversion actions or consent settings were changed.

Every route's desktop/mobile embedded/popup combination was not manually submitted in production. The four combinations were covered across the representative live routes above, with all eight configurations covered by automated component tests. Remaining physical-device and exhaustive production-route tests are explicitly unverified.

The user stopped the email-provider investigation. Email settings and secrets were left unchanged. Supabase remains the source used to verify lead arrival. This report does not claim email delivery was repaired.

## Modified files and release evidence

The complete list of **333 source and generated deployment files** is in [files-changed.txt](lead-conversion-tracking-20261228/files-changed.txt). It includes 27 authored/test/standalone files and 306 generated `public_html` files. The three handoff files are listed separately there.

The principal changes are in `src/lib/analytics.ts`, `src/lib/leadService.ts`, `src/lib/leadAttribution.ts`, `src/lib/metaLeadTracking.ts`, the migrated form components, the root/Christmas HTML, and `supabase/functions/submit-lead/index.ts`. Supabase secrets were not rotated. The backend additionally logs notification provider acceptance identifiers to distinguish API acceptance from delivery; no recipient configuration was changed.

Local audit evidence and pre-change backups are retained in `tmp/lead-tracking-20261228/`, including the previous GTM workspace, published container before/after, the migration JSON, previous backend function, release manifest and all 306 production file comparisons. If rollback becomes necessary, coordinate website and GTM versions together; reverting only one side can restore missing or duplicate conversions.
