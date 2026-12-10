# Homepage offers bento — December 10, 2026

## Image optimization published — December 11, 2026

Delivered AVIF with compressed WebP fallbacks and 320/480/640/800px responsive candidates for all six offer images. Measured image downloads are 52–73% smaller across tested devices; existing transparency, subjects, card layout, wording and interactions retained. Full evidence and exact visual/codec limits: `docs/OFFER-IMAGE-OPTIMIZATION-20261211.md`. Publication **live confirmed**, deployment `7eb549eb`; all 59 checked files match the build and five live viewport/DPR profiles match the measured local output.

## Description wording follow-up — December 11, 2026

Owner requested “and more” after payment options and “Find the right fit for you.” Final description: “Explore driving lesson offers, road-test preparation, flexible payment options and more. Find the right fit for you.” This is a focused wording edit covering the existing offers, including the Heroes card; no new service or price claim. Targeted ESLint, whitespace checks, production build and 104-route static generation passed. After hosting propagation, all 23 checked live files match the build, and the exact sentence was verified on the live site at 390 and 1440px without overflow. Limited edit ready; **live confirmed**, December 11, 2026. Source `3798b040`, build `54d1e3ef`, deployment `e089f29c`. Evidence: `tmp/offers-copy-release-20261211/`.

## Live release — December 11, 2026

Published the latest six-offer carousel, three-part heading, natural imagery, red/blue borders and Book now actions, along with the larger hero buttons, clarified assessment pages and previously committed performance improvements. Source `0e827814`, build commit `8a9f8b72`, deployment `fbdacf8e`. The isolated release excluded unrelated pending blog, password-form and health-policy changes.

Release validation: all **150 tests in 22 files passed**, production build succeeded and **104 routes / 30 blog posts** were generated. Production carousel checks passed at 320, 390, 768 and 1440px, including exact visible-card counts, navigation, focus reveal and overflow. Mirrored 476 files with only stale hashed-bundle removals; no content pages or images removed. All **23 checked live files** match the build byte for byte, including homepage, both assessment pages, free trial, rental policy, payment options, sitemap, main/homepage JS/CSS and all 12 offer images. Evidence: `tmp/offers-release-20261211/`.

Live browser checks also passed at 390 and 1440px: one/four visible cards, previous/next controls, keyboard navigation, focus reveal, exact updated headings, no runtime errors and no horizontal overflow. No production forms or payments were submitted. Desktop live screenshot visually inspected.

Publication: **live confirmed**, December 11, 2026, at https://www.shanayasdrivingschool.com/#offers . This supersedes the local-only status of the revisions below. Heroes still links to Contact until the owner supplies its detailed offer page; no discount amount is invented. Deployment verification does not imply instructor/legal review or search indexing.

## Three-part promo heading — December 11, 2026

Updated the owner-specified label to **Promo Offers** and heading to **Don't miss them**, followed by: “Explore driving lesson offers, road-test preparation and flexible payment options. Find the right fit for your next step.” Uses the existing Why Us section's centred label/title/description styling. Description summarises the existing cards and payment-options destination; introduces no new price, eligibility or service promise. Checked exact headings, description presence and no page overflow at 320 and 1440px; ESLint and whitespace checks passed. Limited edit ready; implemented locally, not deployed. Screenshots: `tmp/offers-carousel-20261211/heading-{320,1440}.png`.

## Four-card offers carousel — December 11, 2026

Converted the six-card grid into a native horizontal scroll-snap carousel: four cards visible on desktop, two on tablet and one on phones. Added previous/next controls with disabled end states and a visible range indicator. Supports native touch/trackpad scrolling, keyboard arrows/Home/End on the labelled carousel, focus-driven reveal of linked cards and reduced-motion preferences. No autoplay or added carousel dependency. Existing copy, images and destinations are unchanged.

Browser checks passed at 320, 390, 768 and 1440px for exact visible-card counts, forward/end/start navigation, disabled controls, keyboard focus revealing the final card, no runtime errors and no document overflow. Native touch swipe, resize to desktop and normal smooth navigation also passed. Desktop first/last positions visually inspected. ESLint and whitespace checks passed. Evidence: `tmp/offers-carousel-20261211/`. Implemented locally, not deployed.

## Matching section heading — December 11, 2026

Added the owner-requested **Promotional Offers** label above the existing **Offers you don't want to miss** heading. Reused the same pale-grey label and blue title classes as “Why Us / Why Choose Us”; both remain centred. No offer claims changed. Verified exact heading text and no overflow at 320, 390, 768 and 1440px; desktop screenshot inspected. Limited edit ready and implemented locally, not deployed. Evidence: `tmp/offers-heading-20261211/`.

## Instalment and Heroes cards — December 11, 2026

Brief: homepage visitors comparing school offers need a route to payment options and fire/police discounts. Added two cards to the existing section rather than creating overlapping pages. Six equal cards now form three columns/two rows on desktop, two columns on tablet and one on phones. New cards use natural promotional cutouts, matching white backgrounds and red/blue shadows. Owner requested **Book now** on both and deferred dedicated pages; Heroes currently links to Contact, and instalments link to the existing payment-options page. Responsible organization: Shanaya's Driving School. Next step: confirm Heroes terms when its page is created; maintain when offer terms or destinations change.

Evidence checked December 11: `src/lib/financing.ts`, `src/pages/PaymentPlanOptions.tsx`, the December 1 owner confirmation recorded in `docs/stripe-bnpl-checkout-workflow.md`, and company knowledge. Card says **Instalment options / Pay over time**; no zero-interest, universal approval or fixed repayment promise. Existing destination explains eligibility/provider terms. The current owner instruction establishes the **Heroes discount / Fire & police** card. Discount amount, additional occupations and detailed eligibility remain unconfirmed, so no percentage, amount or additional roles are advertised. Raw business records preserved. No financial advice, official endorsement or subject review claimed.

Prompts and final asset paths: `docs/assets/offer-extra-prompts-20261211.json`. Built-in image generation; fictional models, no agency affiliation implied. Four WebP assets verified for alpha. Browser checks passed at 320, 390, 768 and 1440px: six cards, six actions, matching dimensions, loaded images and no horizontal overflow. New card destinations clicked and verified; desktop screenshot inspected. ESLint and whitespace checks passed. Evidence: `tmp/offers-extra-20261211/`. Limited card quality and intent satisfaction: **Ready** for the requested enquiry-level presentation; detailed Heroes offer page awaits terms and later scope. Publication: **implemented locally**, not deployed.

## Natural clothing and cars — December 11, 2026

Owner requested natural-looking cars and clothing. Edited all four promotional images with the built-in image tool: restrained everyday clothing colours, softer photographic lighting, silver-grey cars and a rental composition with the person standing beside a realistically scaled car. This supersedes earlier requests for brand-coloured clothing. White cards, red/blue accents, prices, booking links and closer image framing remain. These are generated promotional models and vehicles, not actual students or school vehicle photographs.

Prompts, inputs and final saved paths: `docs/assets/offer-natural-prompts-20261211.json`. All eight responsive WebP assets in `public/offers/*-natural-cutout-{480,800}.webp` have verified transparency. Browser checks passed at 320, 390, 768 and 1440px: new images loaded, equal cards, booking actions intact and no horizontal overflow. Desktop screenshot visually inspected; ESLint and whitespace checks passed. Evidence: `tmp/offers-natural-20261211/`. Visual update ready; implemented locally, not deployed.

## Simplified cards and Book now actions — December 11, 2026

Owner explicitly requested removal of currency/tax labels and the description under each price, replacing that space with a booking action. Removed those lines from all four homepage cards and placed a filled red/blue **Book now** action beneath each price. This is a design choice for a clear next step, not a measured conversion-lift claim. Preserved each existing offer destination and its complete pricing, conditions and service distinctions; the card remains one accessible link with no nested button/link. Prices and services are unchanged. This supersedes prior card-level display instructions only.

Verified four actions, absence of removed copy, unchanged free-trial destination, loaded images, equal card sizes, targets at least 44px tall and no horizontal overflow at 320, 390, 768 and 1440px. Desktop screenshot inspected; ESLint and whitespace checks passed. Screenshots/script: `tmp/offers-book-now-20261211/`. Limited requested-edit quality and intent satisfaction: **Ready**. Publication: **implemented locally**, December 11, 2026; not deployed. No full-page factual or legal review claimed.

## Free-trial price alignment — December 11, 2026

Owner requested a numeric zero price on the free-trial card. Added **$0.00 CAD** using the shared price layout and removed its oversized heading override so all four cards align. Evidence: current owner instruction, company knowledge's December 2 free-trial record and `SEO Blogs Data/FREE_TRIAL_PAGE_NOTES_20261202.md`; checked December 11. No new restrictions or appointment guarantees introduced. Existing `/free-trial/` destination retained. Browser checks passed at 320, 390, 768 and 1440px for price, link, equal card dimensions and no horizontal overflow; desktop screenshot inspected. Limited-edit quality and intent satisfaction: **Ready**. Publication: **implemented locally**, not deployed.

## Red/blue trial clothing and closer framing — December 11, 2026

Owner requested red and blue clothing in the free-trial group and closer pictures. Edited the existing transparent trial image using the built-in image tool: red outerwear on the two women and a blue checked overshirt on the man, retaining the group and poses. Prompt and saved paths: `docs/assets/offer-trial-red-blue-20261211.json`. All offer image frames now use a closer 6:5 crop without side padding; the white cards and coloured shadows remain. Checked 320, 390, 768 and 1440px layouts for loaded images, equal card dimensions and no horizontal overflow; visually inspected the desktop result. ESLint and diff whitespace checks passed. Local screenshots: `tmp/offers-closeup-20261211/`. Implemented locally, not deployed.

## White cards and cheerful cutouts — December 11, 2026

At the owner's request, replaced the mock-test, assessment and rental images with new cheerful promotional cutouts. Retained the free-trial image unchanged. All cards now have white backgrounds, alternating red/blue shadows and subtle borders, with matching price/action accents and dark readable body text. Offer copy, prices and destinations are unchanged.

Generated using the built-in image tool with transparent backgrounds; these are fictional promotional models and vehicles, not actual student outcomes or school vehicles. Full prompts and saved asset paths: `docs/assets/offer-happy-prompts-20261211.json`. Responsive WebP files are in `public/offers/*-happy-cutout-{480,800}.webp`; alpha verified in all six files. Checked rendered cards at 320, 390, 768 and 1440px: equal card dimensions, white backgrounds, coloured shadows, images loaded, retained trial image and no horizontal overflow. Desktop screenshot visually inspected; ESLint and `git diff --check` passed. Screenshots and local verification script: `tmp/offers-happy-20261211/`. Visual implementation ready; implemented locally, not deployed.

## Distinguishing the two assessment offers — December 11, 2026

Owner clarified the services directly: the **$49.99 Mock Test** only checks road-test readiness; the **$99 Road-Test Assessment** checks readiness, identifies issues and explains improvements. Both offers are retained because this distinction can be expressed clearly. Homepage copy is now “Readiness check only.” and “Readiness check, driving issues + improvement advice.” The $99 title is “Road-test assessment”, replacing “Mock assessment”.

Evidence and conflict resolution: inspected the December 8 owner-supplied $49.99 record, December 2 $99 confirmation, existing page data and company knowledge. The December 11 owner clarification supersedes the older $49.99 promises of performance feedback and training recommendations for the current description. Updated the linked $49.99 policy's service summary, inclusions, exclusions and readiness-result sections accordingly; the original supplied Markdown remains untouched. Renamed its visible title/metadata to “$49.99 Mock Test”, retaining its existing URL. The $99 page now describes readiness, issues and improvement advice explicitly and has a comparison FAQ. Existing school-car/report inclusions on the $99 page remain. Recorded the clarification in `COMPANY_KNOWLEDGE.md`.

No price, tax, duration, meeting-location, booking, eligibility, cancellation/refund, safety or existing-reservation terms changed. Compared unaffected policy sections structurally against the pre-edit source. The private-service and no-pass-guarantee qualifications remain. No new legal interpretation, practical driving instruction, subject review or official endorsement is asserted.

Verification: targeted ESLint/whitespace checks, the existing $99 callback/conversion test and Vite compilation passed. Static generation produced 104 routes; checked the $49.99 title, both fallback bodies and new $99 comparison FAQ schema. Browser checks at 320, 390 and 1440px passed for the four retained cards, distinct titles/descriptions, equal dimensions, linked page copy and metadata, working comparison FAQ, no horizontal overflow or runtime errors. No live lead or payment submitted. Evidence: `tmp/offer-distinction-20261211/`.

Limited business-copy quality: **Ready**, based on the owner's explicit distinction; not a full legal or operational review of the policies. Intent satisfaction: **Ready** — both offers have distinct purposes throughout the click-through. Publication: **implemented locally**, December 11, 2026; not deployed.

## Transparent cutout integration — December 11, 2026

Owner requested background-free images for better integration with the coloured blocks. Edited the four previously generated images with the built-in image tool using true transparent output. Retained the jumping group, seated driver/car, feedback discussion and rental/key subjects. Replaced rectangular photo panels with contained cutouts over each card's own colour, with a subtle silhouette shadow. Existing copy, equal-sized vertical grid, responsive layout, actions and destinations are retained.

Generated PNG originals remain in `tmp/offers-cutouts-20261210/originals/`. Final responsive assets are `public/offers/{trial,mock-test,assessment,rental}-cutout-{480,800}.webp`; source prompts, edit inputs, output paths and encoding method are recorded in `docs/assets/offer-cutout-prompts-20261211.json`. PNG resizing and WebP format conversion preserved alpha; all eight final assets were checked for transparent pixels. The four 480px assets total approximately 185 KB. These remain fictional promotional scenes, without testimonial or actual-school-person/vehicle claims.

Verification: targeted ESLint, whitespace check and Vite production compilation passed. Browser checks at 320, 390, 640, 768, 1024, 1100 and 1440px confirmed four equal-sized vertical cards, loaded cutout assets, contained image rendering, correct copy and original links, no horizontal overflow or runtime errors. Keyboard focus, reduced motion, enlarged text and all four destination headings passed. Desktop rendering inspected to confirm the card colours show through the removed backgrounds. Evidence: `tmp/offers-cutouts-20261210/alpha-checks.json`, `results.json`, `check.log`, `build.log` and screenshots.

Limited-edit quality and intent satisfaction: **Ready**. Publication: **implemented locally**, December 11, 2026; not deployed. Local preview reflects this revision.

## Equal vertical photo cards — December 10, 2026

Owner requested four vertical cards matching the free-trial format, equal height and width, vibrant colours and realistic imagery. Replaced the asymmetric bento, Ruley, clipboard and vector key with four matching photo cards: yellow free trial with jumping friends, cobalt mock test with a seated driver, coral assessment with a feedback discussion, and violet rental with a driver holding car keys. Desktop uses four columns, tablets two, phones one; all cards share dimensions within each viewport, with aligned photo areas and actions.

Retained the latest owner-approved headline, “Mock test” display label, shortened copy, prices, tax labels, mandatory rental lesson charge and four detail links. Durations, the minimum-total line and the removed disclaimer remain absent. No service, eligibility, policy or checkout changes. The earlier focused claim checks apply to the retained copy.

Images were created with the built-in image-generation tool and inspected. They are fictional promotional scenes, not actual school students, instructors, vehicles, customer outcomes or testimonials. No identity, endorsement or pass claim is attached to them. Generated originals are retained in `tmp/offers-vertical-20261210/originals/`; production JPEGs at 480px and 800px are saved in `public/offers/`. Exact prompts, generation method, source paths and final asset paths are recorded in `docs/assets/offer-photo-prompts-20261210.json`. The component uses decorative empty alt text, explicit dimensions, responsive sources and lazy loading.

Verification: targeted ESLint, whitespace check and Vite production compilation passed. The existing large-bundle warning remains. Browser checks passed at 320, 390, 640, 768, 1024, 1100 and 1440px: four equal-sized vertical cards, four loaded images, correct copy/links, no horizontal overflow or runtime errors. Enlarged text, keyboard focus and reduced-motion behaviour passed. All four destination pages rendered their headings. Desktop and mobile screenshots inspected. Evidence: `tmp/offers-vertical-20261210/results.json`, `check.log`, `build.log` and screenshots. No lead or payment submitted.

Limited-component quality: **Ready**. Intent satisfaction: **Ready** — consistent vertical offers with vibrant colours and the requested photographic subjects. Publication: **implemented locally**, December 10, 2026; not deployed. Existing preview is available at `http://127.0.0.1:4212/#offers`.

## Heading update — December 10, 2026

Replaced the “Offers” eyebrow and “Your next move.” heading with the owner's exact requested heading, “Offers you don't want to miss”, in `src/components/HomeOffers.tsx`. No new factual claim or offer condition. Targeted ESLint and whitespace checks passed; browser checks at 320px and 1440px confirmed the exact heading, removal of the eyebrow and no horizontal overflow. Limited-edit quality and intent satisfaction: **Ready**. Publication: **implemented locally**, not deployed; the existing local preview reflects the change.

## Further card-copy reduction — December 10, 2026

Owner explicitly requested removal of all durations from the offer boxes, the free-trial sentence “Duration confirmed with you.” and the rental minimum-total line. The $49.99 card display title is now “Mock test”. Applied in `src/components/HomeOffers.tsx`; the rental still states “Lesson required: $133.50 per rental.” Prices, tax labels and the four existing destinations remain.

Focused evidence check on December 10, 2026: inspected `COMPANY_KNOWLEDGE.md`, the claim log below, and both December 8 owner-supplied policy records. The latest owner instruction establishes the new card label and requested presentation. The older assessment terms still describe the readiness assessment and exclude a **full** mock road test; no expanded service, new product or rewritten policy terms were supplied or inferred. Rental lesson requirements and full duration/total details remain in the linked terms. This edit concerns homepage cards only.

Verification: targeted ESLint and whitespace checks passed. Local browser checks passed at 320, 390, 768 and 1440px: removed strings and durations absent, “Mock test” present, all four original links retained, no horizontal overflow or JavaScript errors. All four destination pages rendered their headings. Inspected mobile and desktop card screenshots. Evidence: `tmp/offer-copy-check.log`, `tmp/offer-copy-390.png`, `tmp/offer-copy-1440.png`.

Limited-edit quality: **Ready** for the requested card presentation; this is not a review of the complete offer policies. Intent satisfaction: **Ready** — shorter cards with the requested label and working detail links. Publication state: **implemented locally**, December 10, 2026; not deployed. Earlier live records below refer to preceding revisions.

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
