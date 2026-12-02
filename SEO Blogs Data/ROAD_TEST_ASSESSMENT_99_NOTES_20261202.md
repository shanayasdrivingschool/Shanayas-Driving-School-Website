# $99 road-test assessment landing page — December 2, 2026

## Brief
- Reader: Victoria and Langford drivers considering an assessment before a road test, including those returning after an unsuccessful attempt.
- Central question / outcome: what is the $99 offer and how can I enquire? One primary callback action, enquiry saved in existing Admin leads with dedicated offer/source attribution.
- Scope: dedicated campaign page `/lp/road-test-assessment/`, noindex/follow; no new blog, service-area duplicates or changes to course checkout prices.
- Overlap inspected: existing `/lp/icbc-road-test-preparation/`, `/mock-road-test-victoria/`, mock-test course catalogue/modules and COMPANY_KNOWLEDGE.md. The catalogue lists $120/60 minutes or $150/90 minutes, so do not silently change it or send visitors to a mismatched checkout.
- Contribution: focused offer explanation, private versus official test distinction, simple callback flow, relevant attributed feedback.
- Responsible organization: Shanaya’s Driving School. No named expert review claimed. No practical driving instructions drafted; formal driving/eligibility advice is linked to ICBC.
- Next step: request a callback or telephone the school. No payment or reserved appointment promised.
- Maintenance: review when owner confirms duration, tax and inclusions; review again whenever offer changes or ends. No expiry or scarcity invented.

## Evidence and gaps
| Claim | Inspected source | Evidence / conditions | Check date | Gap |
| --- | --- | --- | --- | --- |
| Road-test assessment for $99 | Owner request in this conversation | Owner authorizes the offer price | Dec 2, 2026 | Duration, GST included/extra, car and feedback inclusions asked asynchronously; awaiting answer |
| Existing mock-test price differs | src/data/courseCatalog.ts; COMPANY_KNOWLEDGE.md | $120/60m or $150/90m; existing price left untouched | Dec 2, 2026 | Treat new offer separately until owner clarifies |
| School preparation is separate from official road test | ICBC https://www.icbc.com/driver-licensing/visit-dl-office/Prepare-road-test-appointment | ICBC describes official appointment, examiner, fee and test-ready vehicle | Dec 2, 2026 | No official approval, licence issuance or pass guarantee claimed |
| Location details | COMPANY_KNOWLEDGE.md; branchLocations.ts | Owner-confirmed branches Nov 23, 2026 | Dec 2, 2026 | No blanket pickup or free travel promise |
| Customer feedback | Saved reviews.md; google-reviews-2026-11-23.json; freeTrialPage.ts | Full five-star customer text from Harriet and Alfred Taban; source links retained; labelled general instruction feedback, not purchasers of new $99 offer | Dec 2, 2026 | Archived source, no fresh aggregate rating check. Raw preserved |

## Publication gate
Draft awaiting evidence: duration, GST, included vehicle and feedback must be confirmed before advertising this paid offer live. This is missing commercial information, not a permission request. Finish code and rendering checks independently. No unconfirmed details or internal verification notes should appear on the public page. Current state: implemented locally, not deployed.

## Owner confirmation received — December 2, 2026
Owner confirmed: **90 minutes, $99 excluding GST, one school dual-control car, one report on how the lesson went, instructor feedback and discussion**. This is the current mock-test discount. Updated the landing hero, offer panel, FAQ, metadata/static content and callback note. Updated the 90-minute mock-test rate from $150 to $99 in frontend catalogue and server-authoritative checkout pricing; the existing 60-minute $120 option and package counts remain unchanged. No expiry, geographic surcharge exemption, report delivery method or test-day rental inclusion invented. The car inclusion is explicitly for the assessment session. Previous missing-information gate is resolved by this owner response; publication now awaits implementation/deployment checks.

Confirmed-offer validation: targeted callback/regression/checkout tests passed (13 tests). Browser checks at 1366×768, 390×844 and 320×740 passed for one H1, $99 metadata, noindex/follow campaign setting, canonical, inline errors, callback copy, FAQ and no horizontal overflow. Desktop and mobile hero screenshots inspected. Production build generated 101 routes/30 blog posts. Cart/server parity test confirms $99 subtotal, $4.95 GST and $103.95 total for 90 minutes, while the existing 60-minute price stays $120. Callback payload uses dedicated road-test-assessment attribution and lists the confirmed inclusions. No real lead or payment submitted. Publication verification pending.
