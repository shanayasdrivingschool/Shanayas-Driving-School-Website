# Learner gap pages and FAQ hub

Current publication state: **live confirmed**, December 31, 2026. The approval checkpoint below is historical and was resolved by the owner’s explicit publication request.

Brief recorded December 30, 2026, before drafting. Responsible organization: Shanaya's Driving School. This extends the owner's four corrected pain points, not the superseded instructor-suitability angle in the sentiment report.

## Page briefs

| Reader / question | Destination and scope | Overlap and original contribution | Next step |
| --- | --- | --- | --- |
| Nervous Victoria/Langford learner: how can I start? | Existing `/nervous-driver-lessons-victoria/`; retain approved trial-led content | Already owns this concern; add links to the other three topics, no duplicate anxiety page | Request the existing 30–60 minute free trial |
| Self-funded learner: how can I reduce lesson costs? | New `/driving-lesson-discounts-victoria/`; seasonal and Heroes offers, eligibility and quotation checklist | Pricing owns rates; cost blog owns comparisons. This page owns offer selection and redemption questions | Ask for the offer and itemised total before paying |
| Learner feeling stuck: what should change in my lessons? | New `/driving-lesson-progress-victoria/`; feedback, guided practice and a progress-discussion worksheet | Lesson-count article answers total lessons; this page helps explain progress and agree the next goal | Bring a specific concern to the next lesson or request a trial |
| Test candidate: how do I know whether I am ready? | New `/road-test-readiness-victoria/`; final-lesson discussion and choice of assessment | Existing mock/prep pages sell services; this page compares the readiness questions and formats | Select the relevant existing assessment or discuss further preparation |
| Learner comparing all four concerns | Existing `/faq/`; prominent lesson-help category and links to the four owning pages | Preserve searchable hub and existing licensing answers; no second competing FAQ URL | Read a short answer, then open the relevant guide |

Location: Victoria and Langford, British Columbia. Canadian spelling. No new practical manoeuvre instructions, eligibility interpretation, pass rate, instructor credential or competitor claim. The worksheet is a discussion aid, not a promised school report or driving assessment. No subject review is claimed. Retain school offer limitations and official authority for licensing. Required review: factual/editorial checks and rendered mobile/link checks; any later practical-driving expansion requires qualified instructor review.

## Claim log

All records below inspected December 30, 2026 unless explicitly labelled historical.

| Claim | Inspected source | Evidence / effective date / gaps |
| --- | --- | --- |
| Four marketing priorities and recurring offers | Owner's messages in this conversation; `COMPANY_KNOWLEDGE.md` December 30 record | Owner confirms free trial, seasonal Christmas/New Year offers, police/firefighter discounts, guided improvement and final-lesson readiness discussion. No fixed savings, dates or extra occupations supplied. |
| Free trial | December 2 owner record in company knowledge; `src/data/freeTrialPage.ts` | 30–60 minutes subject to circumstances and availability; request then confirmation, no automatic reservation. |
| Promotion eligibility | `src/data/policies.ts`, promotions-and-discounts policy | Effective April 1, 2026: self-funded only, no stacking unless agreed in writing, no retroactive discounts. Offer-specific terms may differ. No new policy introduced. |
| Baseline prices | `src/data/policies.ts` student service policy; company pricing record | Standard 60 minutes $89 CAD / 90 minutes $133.50 before GST; additions and discounts itemised before payment. |
| Heroes | Owner December 30 message; December 11 section of `docs/HOMEPAGE-OFFERS-20261210.md` | Police/firefighter offer exists; amount, service eligibility and proof must be confirmed for booking. |
| Assessment formats | December 2 and 11 owner records; `src/data/roadTestAssessment.ts`; `src/data/roadTestAssessmentPromotionPolicy.ts`; `src/data/courseCatalog.ts` | $49.99 plus applicable taxes, 30 minutes, verbal readiness result, no detailed analysis/report/full simulation/pickup/test-car rental; $99 + GST, 90 minutes, car/report/discussion; standard Mock Test Evaluation $120 + GST, 60 minutes. No expiry supplied; confirm availability. |
| Appointment preparation | https://www.icbc.com/driver-licensing/visit-dl-office/Prepare-road-test-appointment | Current retrieved body requires identification, payment and safe insured test vehicle; recommends reviewing previous test feedback. Link for exact current requirements rather than reproduce eligibility rules. |
| ICBC Get your N | https://www.icbc.com/driver-licensing/new-drivers/Get-your-N | Opened, but retrieved body did not expose skills content; not used as evidence for new skill claims. |
| FAQ search presentation | https://developers.google.com/search/updates | FAQ documentation redirects to update log; June 15 entry says FAQ rich results removed. No rich-result or AI-citation guarantee. Existing truthful FAQPage markup retained as descriptive data. |
| Inventory | Current `siteFaqs.ts`, `seoLandingPages.ts`, `localLessonPages.ts`, `drivingLessonCountPost.tsx`, cost guide; September article audit and December pain-point plan | Existing FAQ and nervous page retained. Historical inventory is not treated as current absence evidence. |

Maintenance: recheck whenever prices, trial terms, promotions or assessment formats change; next editorial check January 30, 2027. No reminder scheduled. Original research CSVs and saved reviews unchanged; no testimonials used.

## Verification and publication

Three dedicated pages are implemented, with the existing nervous-driver page retained as the fourth concern page. The existing FAQ now has six new Lesson help answers, revised metadata, links to all four topics and an accurate scoped maintenance note. The homepage Heroes card links to the discounts guide. New pages are registered in the React router, page metadata/static generation and the sitemap.

Checks actually completed on December 30, 2026:

- Production build passed: 149 static routes and 40 published blog articles. Static output uses the published CMS inventory. Initial sandbox network failure and missing new sitemap entries were resolved before this successful build.
- 1,619 module/preload asset references passed. Targeted ESLint, static-generator syntax and scoped whitespace checks passed.
- Full suite: 247 passed; three failed in the author registry and multilingual CMS date-selection tests. These are the same failures documented and reproduced on an unchanged baseline in the earlier December 30 release; this task does not claim a new baseline reproduction or fix.
- Browser checks passed on five pages at 320, 390 and 1440px: 15 combinations, one H1 each, no horizontal overflow or JavaScript runtime errors, matching client/static descriptions and canonical URLs, correct CTAs and working accordions.
- All five pages have crawlable static answers consistent with their FAQPage JSON-LD and canonical sitemap entries. The FAQ has 45 questions, including the six new school-help answers. No Google rich-result or AI-citation promise.
- FAQ search passed for free trials, Heroes, progress and readiness. Topic filtering and the progress-answer deep link passed. Ten linked destinations rendered, and the homepage Heroes destination was checked. No forms or payments submitted; external analytics requests blocked during browser checks.
- Visually inspected the 320px progress worksheet, 390px FAQ and 1440px assessment comparison screenshots. Evidence in `tmp/learner-gap-pages-20261230/`; machine-readable results also in `docs/learner-gap-pages-20261230/local-qa.json`.

Page quality and intent satisfaction for the three new pages: **Ready** within the documented scope. These pages explain owner-confirmed services and provide questions to discuss, not practical manoeuvre instructions, a self-scoring safety assessment or new legal interpretations. No instructor review is claimed. Exact booking-specific promotional terms remain enquiries rather than invented amounts or expiry dates.

Focused FAQ and nervous-page edits: **Ready** for the edited answers/links and checked interactions. Full-page quality remains **Draft awaiting evidence/review** for older FAQ licensing material and previously recorded nervous-page review gaps; the July historical checks were not silently refreshed. Publication: **implemented locally**, live verification pending.

## Release plan

The user previously requested going live and this extends that authorized website work. Isolated source baseline: `c24263fa61cbd451714c7365435bcb300c9a05f3`. Production rollback reference: `8bc57f67e5c83d3de0bfeb01d1bc7e1a38147ed2`. Preserve unrelated workspace changes and existing production files, including old hashed assets for cached pages. Push source and production together, then verify exact live content and browser behaviour.

Rollback, if needed: create a new production commit using the previous production tree and the current production commit as its parent, then push normally to `public_html`. Do not force-push or discard concurrent changes. Verify live pages and assets after rollback. No paid visibility tracker, outreach or indexing submission is part of this release.


## Publication checkpoint

The atomic push was rejected by automatic approval review before execution. The review interpreted the latest user message as authorization to create pages but not explicit authorization to publish this new release. No source or production branch was pushed. Publication remains **implemented locally**. User approval was requested for the concrete verified release; no bypass attempted.

Prepared source/build: `bbd6e4226895d57beefb7b78b90b5717b763430c`. Prepared production: `0189310996928b66b8cd6b18d6c09fde9380a16f`. The production tree updates 641 current build files and removes no existing files. `.htaccess` and `robots.txt` are byte-identical to the production baseline. Local preview: http://127.0.0.1:4283/faq/ . Recheck current branch tips before an approved push; preserve concurrent work. Release details: `docs/learner-gap-pages-20261230/release.json`.


## Explicit publication approval — December 31, 2026

The owner requested “Make it live” after reviewing the publication checkpoint. Latest source and production branch tips were fetched and match the prepared baselines. The verified release can be pushed without overwriting concurrent work. Live checks remain pending until after the push.


## Live release verification — December 31, 2026

Source release: `9a1bb86c9c02b6b8a1655628dfcbcb7b2aacf8ed`. Production: `0189310996928b66b8cd6b18d6c09fde9380a16f`. Both branches pushed atomically after explicit owner approval. No existing production files removed. Original workspace changes preserved.

Live URLs:

- https://www.shanayasdrivingschool.com/driving-lesson-discounts-victoria/
- https://www.shanayasdrivingschool.com/driving-lesson-progress-victoria/
- https://www.shanayasdrivingschool.com/road-test-readiness-victoria/
- https://www.shanayasdrivingschool.com/nervous-driver-lessons-victoria/
- https://www.shanayasdrivingschool.com/faq/

All 21 inspected live HTML, sitemap, robots, JavaScript and CSS files match the approved build byte-for-byte using secure HTTP retrieval. Live browser checks passed on all five pages at 320, 390 and 1440px: 15 combinations, no horizontal overflow or runtime errors, expected metadata and working interactions. FAQ searches, topic filtering, the direct progress-answer link, ten linked destinations and the homepage Heroes link passed. The live 390px FAQ screenshot was visually inspected. No forms or payments were submitted; external analytics requests were blocked. The temporary preview server was stopped.

Evidence: `docs/learner-gap-pages-20261230/live-http.json`, `live-qa.json` and `release.json`. The prior test-suite failures and scoped editorial limitations remain as recorded above. Successful publication does not establish indexing, rankings or AI citations. No indexing submission or paid visibility tracker was performed.
