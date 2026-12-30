# Owner-directed pain-point messaging revision

Prepared December 30, 2026. Responsible organization: Shanaya's Driving School. Supersedes the earlier instructor-fit marketing direction; existing policies are unchanged.

## Implemented scope

- Nervous-driver service page: free-trial hero/introduction, direct trial-request buttons, 30–60 minute duration with team confirmation, guided skill improvement, seasonal/Heroes offers and readiness discussion. Removed the instructor-fit section and instructor-change FAQ.
- Cost guide: year-round promotions including Christmas/New Year, police/firefighter Heroes discount information, direct free-trial links, improvement/readiness explanations and consistent description/FAQs. Removed instructor-suitability wording. Existing 30% examples are conditional calculations, not an assertion that a fixed promotion is always active.
- Shared landing-page booking data now supports optional CTA destinations/labels. The nervous page uses `/free-trial/`; other pages retain their defaults. Static HTML uses the same booking fields.
- Updated company knowledge, internal draft answers and proposed tracking prompts. The earlier strategy is retained as historical research with the owner's revised priorities clearly placed first.

## Evidence and boundaries

All inspections below took place December 30, 2026.

| Public statement | Source and applicable date | Conditions / remaining gap |
| --- | --- | --- |
| Free trial for nervous learners | Current owner direction; December 2 owner terms in `COMPANY_KNOWLEDGE.md`; `src/data/freeTrialPage.ts` | 30–60 minutes depending on instructor, circumstances and availability. Request is not automatic appointment confirmation. |
| Promotions throughout year, Christmas/New Year | Owner's current message | Supports recurring seasonal offers, not a fixed discount every day for every service. No new percentages, date windows or stacking terms provided. |
| Police/firefighter discounts | Current owner direction; December 11 Heroes confirmation in `docs/HOMEPAGE-OFFERS-20261210.md` | Amount, eligible services, evidence and combinations confirmed through contact. No other occupations invented. |
| Clear analysis and guided challenge | Current owner instruction; existing safety policy | Rephrased as progressively harder practice when skills/conditions allow, with questions and breaks. No instruction to ignore safety or force a learner to continue. Qualified instructor review remains unestablished. |
| Instructor discusses readiness in final lessons | Current owner direction | Describes school feedback; no official pass decision or guarantee. |
| Mock-test options | Current owner direction; `src/data/courseCatalog.ts`, Mock Test Evaluation; `src/data/roadTestAssessmentPromotionPolicy.ts` | General test-style simulation and feedback belong to the selected service. $49.99 check is 30 minutes, verbal readiness result, may omit skills/manoeuvres, excludes full-length simulation and detailed reports. $99 assessment remains separate. |
| Claims about competitors prioritising cars | User's assertion; no substantiating inspected evidence | Not published. Positive emphasis remains on the school's teaching approach. |

The phrase “all tests which ICBC take” conflicts with the existing $49.99 exclusions and does not specify a service or manoeuvre list. The copy therefore describes test-style practice and asks learners to confirm the booked format. No offer terms were silently expanded. The ICBC Get your N / Get your full licence pages were opened, but relevant skill detail did not render in the retrieved text, so no new official manoeuvre list or legal eligibility claim is asserted from those reads.

## Verification and handoff

Scope is the revised copy and optional CTA fields, not a full website audit.

- Targeted ESLint, static-generator syntax and scoped whitespace checks passed.
- Isolated production bundle and static generation passed (146 routes; 40 blog posts). Existing bundle-size, dynamic-import and stale Browserslist warnings remain.
- Generated HTML includes seasonal offers and the direct free-trial destination. FAQ schema reflects 10 nervous-driver questions and six cost-guide questions. Instructor-suitability/reassignment marketing questions are absent from these pages.
- Browser checks passed for both pages at 320, 390 and 1440 pixels: six page/viewport combinations, no page overflow or JavaScript runtime errors. Trial buttons use `/free-trial/`; free-trial duration/confirmation FAQ and the mock-format distinction open correctly.
- Eight linked destinations rendered locally, including free trial, Mock Test Evaluation and Road-Test Assessment. No form was submitted. External browser requests were blocked to avoid test analytics.
- Six screenshots captured; the updated 320px progress section and 390px cost checklist were visually inspected. QA: `tmp/pain-point-seo-20261230/qa.json`.

- Publication state: **live confirmed**, December 30, 2026. See the live verification below.
- Page quality: **Draft awaiting evidence/review** for remaining instructor review and exact booking-specific promotional details; no reviewer or active fixed discount invented.
- Focused intent satisfaction: **Ready** for the requested free-trial, offers, improvement and readiness questions in the locally checked version. This does not override the full-page review limitations.
- No paid AI check, recurring tracker, form submission, email or outreach was performed.

## Release preparation

User explicitly requested going live. An isolated release was prepared from source `d762b6a6e95a84875459fe6d27499c47ea72efcc`, preserving unrelated workspace edits. Previous production commit: `a06e049d42f1759a303cdea5e4c4494c0d9c3c5b`. Only the four page/data files, one static-generator CTA line and task documentation were carried into this release.

The release bundle/static generation and 1,606 module/preload asset references passed. Full suite: 245 passed, three failed. The same three failures reproduce without this task's source edits: one existing author-registry test and two existing multilingual CMS date-selection tests. They are not reported as passing. Targeted lint and whitespace checks passed (existing CRLF endings accounted for). Browser release checks passed at 320/390/1440px for both pages and eight linked destinations. No forms were submitted.

Rollback: create a new production commit with the prior production tree (`git rev-parse a06e049d42f1759a303cdea5e4c4494c0d9c3c5b^{tree}`) and the then-current production commit as its parent, push it normally to `public_html`, then verify both public pages and loaded asset URLs. Do not force-push or discard unrelated later changes. Source and deployment pushes are made atomically. Old fingerprinted assets are retained for visitors with cached HTML.


## Live verification — December 30, 2026

Published the authorized release. Source/build commit: `9edc84d7517b4185a3d99cd29ec1b1464b448fad`. Production commit: `f04c09b03804c5eb8df16e300b8f61fc21db3c84`. Both branches were pushed atomically.

- https://www.shanayasdrivingschool.com/nervous-driver-lessons-victoria/
- https://www.shanayasdrivingschool.com/blog/driving-lessons-cost-victoria-bc-2026/

Secure HTTP checks confirmed eight live files byte-for-byte against the release, including both edited pages, the home page, free trial, both assessment destinations, sitemap and robots. Live browser checks passed for both edited pages at 320, 390 and 1440 pixels with no horizontal overflow or JavaScript runtime errors. Eight linked destinations rendered successfully. The live 390px guided-practice screenshot was visually inspected. External analytics requests were blocked during browser checks; no form was submitted.

Evidence: `docs/pain-point-seo-20261230/live-http.json`, `live-browser.json` and `release.json`. Existing test failures and full-page review limitations above remain separate from successful publication. Indexing, rankings and AI citations have not been established by deployment. The original working tree and unrelated pending changes were preserved.
