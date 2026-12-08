# ERA course page update — December 8, 2026

## Brief

Reader: a referred driver or family member in Langford, Westshore or Victoria. Question: what preparation does Shanaya’s offer, and how do I start? Outcome: distinguish school preparation from the official ERA and request a trial or call the school. Update the existing `/courses/seniors-driving-course/`, retaining its URL and purchasing controls; add the supplied content before related courses. The two existing ERA blogs remain supporting guides, not replacement service pages. Inventory and `SEO Blogs Data/ERA_BLOGS_NOTES.md` inspected; historical article audit is not current publication evidence.

Responsible publisher: Shanaya’s Driving School. Owner source: `docs/ERA-Page-Improvement-Week1 (1).md`, received December 8, 2026; preserve verbatim. This confirms service inclusions previously unspecified in older notes: free pickup/drop-off in Victoria, Langford and Sooke, a full mock ERA in a preparation plan, end-of-lesson feedback and written reports when needed. It does not set a new price or fixed lesson count. Confirm plan allocation and schedule before booking. No named instructor review, student story or medical clearance invented.

## Evidence and editorial decisions

| Claim | Inspected source | Checked / effective date | Conditions |
| --- | --- | --- | --- |
| School locations, pickup, mock ERA, feedback, report availability, trial and hours | Owner document above; COMPANY_KNOWLEDGE.md branch and free-trial owner records | December 8, 2026; source received today | Supersedes older service-inclusion gaps for this page. Trial remains request/confirmation, 30–60 minutes, not an automatically booked appointment. |
| ERA administered by ICBC for RoadSafetyBC; Class 5/7; not age based; appointment stages; licensing decision and booking deadline | https://www.icbc.com/driver-licensing/re-exam/Enhanced-Road-Assessments | December 8, 2026, current page | Refer to personal letter and current licence conditions. School booking does not replace ICBC appointment. |
| Vehicle control, three-step directions, retracing route, parked feedback; highway not required at all locations | https://www2.gov.bc.ca/assets/gov/driving-and-transportation/driving/roadsafetybc/publications/enhanced_road_assessment_policy378kb.pdf#page=7 | December 8, 2026; policy dated December 15, 2021 | PDF inspected through web tool after direct fetch failed. Bounded task summary corroborated by current ICBC appointment overview. Do not promise identical route or every task in every lesson. |
| General provincial background | https://news.gov.bc.ca/factsheets/facts-about-bcs-enhanced-road-assessment | December 8, 2026; June 26, 2019 factsheet | Historical context only. Provincial current overview could not be retrieved; do not claim to have inspected it. |

Replace absolute “every skill”, “exact skills”, “no surprises” and outcome-assuring copy with preparation scope. Omit unsupported population claim that many students have decades of safe driving. Do not assert absence from driving alone triggers an ERA or simplify all road tests as only for new drivers. Omit unverified exact Class 5 scoring equivalence. Keep full mock ERA as school practice of the main stages, not an official assessment or identical appointment. Skill cards describe training topics, not instructions for performing manoeuvres; no instructor/clinical review claimed or required for new manoeuvre instructions, since none are added.

Visual plan: existing school vehicle photography (responsive WebP sizes, descriptive alt text) and existing residential-street image, without claiming it is an official test route. Both visually inspected; no synthetic student or instructor images. Add readable skill cards, process steps, expandable FAQs and free-trial/call CTAs in the established site colours. Share content between React, static HTML and FAQ schema. No rich-result promise.

Maintenance: check on changes to owner services, trial duration, pickup policy, ICBC guidance or ERA policy; next editorial check January 8, 2027 (not a scheduled task). Preserve raw supplied document; implemented copy is maintained in `src/data/eraCourseContent.ts` and `src/components/EraCourseContent.tsx`.

## Verification and publication

- Page quality: **Ready** for this service-description scope. Owner service inclusions recorded, official process claims sourced, overpromises corrected, no practical manoeuvre instructions or medical/insurance interpretation added. No independent instructor or clinical review claimed.
- Intent satisfaction: **Ready**: preparation scope, audience, process, mock assessment, local pickup and contact/trial next steps are visible above related courses.
- Targeted ESLint and whitespace checks passed. All 124 tests in 19 files passed. Vite production build passed; after correcting an isolated-release script that accidentally referenced pending blog-image work, static generation passed for 103 routes / 30 blogs. Final release excludes that pending work.
- Chromium passed at 320, 390, 768 and 1440px: one H1, correct title, eight skill cards, four steps, seven keyboard-operable FAQs with exact schema/text agreement, no text overflow or JS errors, both content images loaded. Location change and Add to cart verified locally with network requests outside localhost blocked; no payment was made. Refresher course checked for no ERA-content leakage and one H1. Shared template’s repeated page title is now H2 beneath its existing hero H1.
- Intro desktop, hero mobile and skill-card mobile screenshots visually inspected. Existing optimized images reused: 960px car WebP 98,148 bytes with responsive variants; 1600px street WebP 97,306 bytes. Both have dimensions, alt text and lazy loading. No new image-generation work required.
- Free trial, supporting blog, pickup policy and branch destinations exist in the release. FAQ structured data does not imply rich-result eligibility. Static output contains the complete new section and seven FAQ entries. 414 release files, no content removed; only hashed asset rotation.
- Publication state: **implemented locally** on December 8, 2026; live verification pending. Evidence: `tmp/era-page-20261208/`.
