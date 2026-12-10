# Homepage offers bento — December 10, 2026

## Compact visual revision — December 10, 2026

Owner requested substantially less text, smaller cards, Ruley and dimensional graphics. Replaced the original long summaries with a compact grid: a Ruley free-trial card, two short assessment cards and a wide rental card. Removed the standalone availability/ICBC disclaimer as explicitly requested. Full-card links still lead to the existing detail pages. Reused the existing Ruley WebP and added a small vector car key and CSS clipboard; no animation library or 3D runtime added.

Focused claim check: reinspected the owner-supplied assessment/rental records and the December 2 assessment/free-trial notes listed below. Price, currency, tax treatment and durations retained; rental still displays the required $133.50 90-minute lesson per rental and $232.50 minimum plus taxes. No new availability, endorsement, expiry or outcome claims. The free-trial card states that duration is confirmed with the learner. Detailed inclusions and exclusions remain at the linked destinations.

Verification: targeted ESLint, whitespace check and isolated Vite build passed (existing large-bundle warning remains). Browser checks passed at 320, 375, 768, 844 landscape and 1440 pixels: four correct offer links, loaded Ruley asset, no horizontal overflow, visible keyboard focus and retained minimum rental total. All four local destinations rendered headings; no runtime errors observed. Reduced-motion mode and enlarged text at 375px checked. Desktop, tablet and mobile screenshots inspected. Evidence: `tmp/offers-compact-20261210/`. No live form or payment submitted.

Limited-revision quality: **Ready** — compact readable cards, retained material price conditions and accessible links. Intent satisfaction: **Ready** — four offers can be scanned and opened for details. This is a limited component check, not a full homepage factual review.

Current revision publication: **live confirmed**, December 10, 2026, at https://www.shanayasdrivingschool.com/. Source release `8730ed97`; deployment `3a80444d`. Isolated release passed all 136 tests in 21 files, production build and 104-route static generation. Mirrored 418 files with no content-page removals. Unrelated pending blog, authentication and health-policy edits were excluded.

Hostinger reported the release completed after propagation. Live homepage, two offer-policy pages, free-trial HTML, sitemap, entry assets and homepage JS/CSS matched the verified build byte-for-byte. Live browser checks passed at 320, 375, 768, 844 landscape and 1440 pixels, including all four offer destinations, loaded Ruley, removed disclaimer, visible minimum rental total, keyboard focus and no horizontal overflow. No live lead or payment was submitted. Evidence: `tmp/offers-compact-20261210/live.json` and `live-files.json`. The deployment record below describes the earlier version.

## Brief before drafting

- Reader: prospective and returning Greater Victoria learners comparing school offers.
- Question/outcome: what can I book, what does it cost and which page has the details?
- Scope: one clickable bento section immediately after the homepage hero; move the existing Plan section below it. No new offer or landing page, checkout changes, claimed expiry or scarcity.
- Existing overlap: inspected homepage, current routes, company knowledge and the December 2 free-trial/assessment notes. Four cards summarize existing offers and link to their dedicated page or full terms.
- Contribution: a visual comparison with duration, inclusions, tax treatment and the rental's mandatory additional purchase disclosed before clicking.
- Responsible organization: Shanaya’s Driving School. No practical instruction or licensing advice is drafted; no instructor review claimed. Next step: inspect offer details and use that page’s existing enquiry route.
- Maintenance: recheck whenever the owner changes or withdraws an offer; no specific expiry was supplied.

## Claim log

All sources below inspected locally December 10, 2026. Existing owner records establish the commercial terms; historical live checks in earlier notes are not new live verification.

| Offer | Inspected record | Supported summary / conditions |
| --- | --- | --- |
| $49.99 readiness assessment | `docs/policies/49-99-road-test-readiness-assessment-owner-supplied.md`, owner attachment December 8 | CAD plus applicable taxes; 30 minutes including verbal feedback; automatic school vehicle; McKenzie ICBC meeting location; no additional purchase, pickup, written report, full mock or test-car rental. Independent school assessment, no guaranteed result. |
| Free trial | `SEO Blogs Data/FREE_TRIAL_PAGE_NOTES_20261202.md`, owner instruction December 2; `COMPANY_KNOWLEDGE.md` section 6 | 30–60 minutes depending on instructor, circumstances and availability; team confirms duration and arrangements; request does not automatically book an appointment. |
| $99 assessment | `SEO Blogs Data/ROAD_TEST_ASSESSMENT_99_NOTES_20261202.md`, owner confirmation subsection December 2; `src/data/roadTestAssessment.ts` | CAD plus GST; 90-minute mock assessment including school dual-control car for the session, one report, feedback and discussion; separate from test-day rental. |
| $99 car rental | `docs/policies/99-road-test-car-rental-owner-supplied.md`, owner attachment December 8 | CAD plus applicable taxes per attempt; one separately purchased 90-minute lesson at $133.50 required for each rental; minimum total $232.50 plus applicable taxes; McKenzie ICBC; no pickup or warm-up. Other locations need confirmation and may cost more. |

No offer start/end date invented. Cards link to existing detailed pages, which retain booking, cancellation and other conditions. No new legal interpretation, ICBC endorsement or outcome guarantee.

## Verification and handoff

- Added `src/components/HomeOffers.tsx` immediately after the homepage hero. The existing Plan section follows it unchanged.
- Four full-card React Router links point to the two policy pages, free-trial page and 90-minute assessment page. No nested controls or fabricated checkout route.
- Targeted ESLint and whitespace check passed. Vite production build passed in `tmp/home-offers/build`; existing chunk-size and Browserslist warnings remain.
- Browser checks at 375px, 768px and 1440px passed: four links, Plan following Offers, no horizontal overflow, loaded school-car image, visible minimum rental total, all four destinations resolving with page headings and no runtime page errors. External requests blocked; no lead or payment submitted.
- Inspected desktop and mobile screenshots of the new section. Mobile cards stack; desktop uses alternating 7/5 and 5/7 column spans. Focus styles are provided and decorative arrow motion respects reduced-motion preferences.
- No maintained public Markdown draft duplicates this homepage component. Existing metadata was unchanged; the section introduces no conflicting metadata claim.

Limited-section quality: **Ready** — supported commercial summaries, readable responsive cards and confirmed local links. Intent satisfaction: **Ready** — visitors can compare the four existing offers and open their full details. This is not a full homepage factual or instructor review.

Publication state: **implemented locally**, inspected December 10, 2026. Not deployed; no new live verification claimed.


## Deployment — December 10, 2026

Publication state: **live confirmed** at https://www.shanayasdrivingschool.com/ . Release source `361f9101`, deployment `ddf2f5a7`. The isolated release includes the homepage offers, compact lead intake, hero buttons and location navigation. Pre-existing blog, login/password and health-policy edits were excluded and remain in the working tree.

All 136 tests in 21 files passed in the isolated release. Production build generated 104 routes with 30 blog posts. All 417 built files were mirrored and checked; only old fingerprinted bundles were retired. No content pages or images were removed. Desktop/mobile checks on the exact release passed before publishing.

Live homepage, Contact, Blog, offer-policy HTML, sitemap, entry JavaScript/CSS and homepage bundle match the verified release byte for byte. Evidence: `tmp/site-refresh-20261210/live-files.json`. No live lead, email, payment or booking was submitted. Rendering verification does not establish live lead-delivery success or indexing/rankings.

Live browser verification also passed at 375px and 1440px across the homepage, Blog, a blog post, Courses, Colwood, Free Trial and the Victoria advertising page: one compact form per page, no old mascot CTA or horizontal overflow, correct hero styles/destinations, all five location menu links, four offer links and no JavaScript page errors. External third-party requests were blocked. Evidence: `tmp/site-refresh-20261210/live-browser-results.json`.
