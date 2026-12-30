# First pain-point content improvements

Superseded messaging: the owner subsequently replaced the instructor-fit angle with free trials and requested seasonal/Heroes offers, guided improvement and readiness information. See [latest revision and checks](SEO-AEO-GEO-MESSAGING-REVISION-20261230.md). Earlier changes and checks below are historical.

Inspected and implemented locally December 30, 2026. Scope: focused updates to two existing pages, following the user's request to improve SEO/AEO/GEO through customer pain points. Responsible organization: Shanaya's Driving School.

## Changes

- `src/data/localLessonPages.ts`, nervous-driver page only: added instructor-fit and progress-discussion sections, questions about instructor changes and package terms, and a cancellation-policy link. The existing first-lesson, pacing and location content is retained. New FAQs use the existing shared visible/schema source.
- `src/data/drivingLessonCostsPost.tsx`: moved the established standard rate to the opening, explained the school-specific scope, added a six-row purchasing checklist and links to the applicable policies/nervous-driver page. Updated the description and actual modification date. Kept the existing canonical URL, publication date, historical verification note and offer terms.
- No new pages, guarantees, policies, prices, paid tracking, outreach, or deployment.

The earlier plan and answer pack were draft-only planning outputs. These two TypeScript modules now hold the implemented copy; the answer pack remains a set of working options rather than a duplicate maintained page transcription.

## Focused claim checks

| Claim | Evidence inspected December 30 | Scope and unresolved points |
| --- | --- | --- |
| Instructor change requests | `src/data/studentSafetyPolicy.ts`, clause 14.2 | Retains reasonable availability and arrangements; no instant, free or guaranteed replacement claim. |
| Refunds are a separate question | `src/data/policies.ts`, withdrawal/refund section 16 | No new entitlement, denial of statutory rights or legal interpretation added. Full policy legal review is not established. |
| $89 CAD standard 60-minute rate before GST | `SEO Blogs Data/DRIVING_LESSON_COSTS_2026_NOTES.md`, recorded September 6 owner instruction; `src/data/coursePricing.ts`; existing article | Repositions the established claim. Current catalogue agrees. No new owner reconfirmation or tax/legal review claimed. |
| Lesson-time/test-day distinction | Existing article and offer records in `COMPANY_KNOWLEDGE.md` | Test-day use remains separate unless the selected package includes it. |
| Progress and purchasing questions | Original decision checklist, aligned with existing page scope | Questions for the learner; not a promise of reports, particular driving minutes, results or free changes. |
| Promotion | Historical owner instruction in cost notes | Existing 30% offer and historical review excerpts were not changed or reverified. Confirm current promotion eligibility/dates before release. |

No student feedback was used to create the additions or rewritten. No legal, licensing, medical or manoeuvre instructions were added. The full existing pages retain their previous evidence/review limitations.

## Verification

- Targeted ESLint and scoped whitespace checks passed.
- Vite production bundle built into isolated `tmp/pain-point-seo-20261230/build`; existing generated publication directory was not overwritten. Existing bundle-size, dynamic-import and stale Browserslist warnings remain.
- Static generation passed: 146 routes, including 40 blog posts, with no published SEO overrides reported. Generated HTML contains the new sections and checklist; canonical URLs, description, modification date and FAQ entries were checked.
- Browser checked both updated routes at 390px and 1440px; new instructor-change FAQ opened, price-first opening and checklist verified, no page overflow or JavaScript runtime errors.
- Five linked destinations rendered locally: pricing, safety policy, service/pickup policy, cancellation policy and contact. No forms submitted and no test analytics sent; external requests were blocked in the browser checks.
- Mobile screenshots were inspected. The new two-column checklist was adjusted to wrap within the mobile viewport. After that adjustment, the final bundle/static build, lint, scoped whitespace check and all four browser page/viewport checks plus five linked destinations passed. The final mobile checklist screenshot was visually inspected.
- Initial sandbox restrictions blocked local ports and the CMS read; the permitted rerun completed. No CMS publication was performed.

QA files: `tmp/pain-point-seo-20261230/`. These are local checks, not deployment, search indexing, ranking or AI-citation measurements. The CMS merge supports newer published content overriding a code article; confirm the production-selected version during any release.

## Readiness and publication

- Focused intent satisfaction: **Ready** for answering instructor-fit, buying-comparison and initial-price questions in the locally checked version.
- Full-page quality: **Draft awaiting evidence/review**. Existing operational/instructor review gaps on the nervous-driver page remain; current promotion terms and full commercial consistency must be reconfirmed before releasing the cost guide. No completed reviewer is invented.
- Publication: **implemented locally**, December 30, 2026; not deployed or checked live.
- Next step: complete current commercial/operations checks, finish the existing conduct/progress content and release an isolated set of approved factual changes. AI citation baseline remains uncollected; paid monitoring is off.
