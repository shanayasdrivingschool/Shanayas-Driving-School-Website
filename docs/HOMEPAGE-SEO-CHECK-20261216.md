# Homepage checker review — December 16, 2026

Scope: the owner's pasted SEO/GEO/AEO warnings for the homepage. Skills: SEO audit and schema. Inspected live raw HTML and rendered DOM, current homepage/components, schema builders, company knowledge and project editorial rules. No marketing-context file was found in .agents/.claude. This is a focused edit, not a full factual review of historic homepage content or a promise of search/AI rankings.

## Findings and planned changes

- Confirmed description is 164 characters. Shorten it and keep HTML, React and social previews consistent. A 160-character description does not guarantee untruncated display: Google selects snippets and truncates based on available space.
- Confirmed three generic standalone links are package-card “Learn more” links. Name the destination packages. Blog-card “Read more” is inside an anchor already containing its full title; improve its visible label while preserving destination and title.
- Confirmed 86 DOM headings, eight with IDs. The safety animation repeats nine headings four times; keep one semantic heading per item and use hidden decorative copy for repeats. Add explicit stable section/card IDs and heading scroll margins; preserve existing IDs and accessible label relationships.
- Homepage already has Organization plus two LocalBusiness entities in a single JSON-LD graph, with company name, canonical URL and Facebook/Instagram sameAs links. “Only one type” does not mean the page has no organization markup. Add matching WebSite and WebPage entities with the established organization as publisher. Do not misclassify the homepage as Article or invent a person/author social profile, first-publication date, or visible FAQ/breadcrumb content.
- Five current image elements lack lazy loading: hero poster, two responsive mascot instances, and two header logo instances (some are hidden at each viewport). No below-fold image requiring lazy loading was found in this inspection. Keep initial-view images eager; do not slow the hero to satisfy a generic count.
- Readability figures are heuristic and include navigation/repeated content. Remove semantic carousel duplication and simplify selected general marketing sentences without changing lesson scope, terms, safety instructions or licensing claims. No target score or numerical ranking promise.

## Claim/source log (all inspected December 16, 2026)

| Claim | Source | Evidence and limits |
| --- | --- | --- |
| Actual warnings and existing markup | Live homepage rendered snapshot `tmp/home-seo-20261216/before.json` and raw `before.html` | 164-character description, three generic package anchors, 86 headings/eight IDs; Organization + two LocalBusiness nodes with existing social URLs. |
| Lesson description and company identity | November 23 owner-confirmed shared services in `COMPANY_KNOWLEDGE.md`; existing course records and current homepage | Retain existing Class 5/7 lesson, road-test and knowledge-test service scope. No new approval/credential/price claim. |
| Snippet length is not a fixed display guarantee | https://developers.google.com/search/docs/appearance/snippet | Google chooses snippets; display length varies. |
| Homepage organization markup | https://developers.google.com/search/docs/appearance/structured-data/organization | Organization markup belongs on homepage/about and may describe logo, URL and sameAs. |
| Article scope and dates | https://developers.google.com/search/docs/appearance/structured-data/article and https://developers.google.com/search/docs/appearance/publication-dates | Article markup describes article content; date evidence must be real and consistent with visible content. No homepage publication date inferred. |
| Lazy-loading placement | https://web.dev/articles/browser-level-image-lazy-loading | Lazy-load offscreen images; avoid delaying initial-view hero imagery. |

Current source is the maintained copy; no separate article draft. Readiness and publication results follow implementation. Recheck after changes to the homepage, carousel structure, company identities or metadata. No reminder scheduled.

## Completed local verification

- Description is now 146 characters in static HTML, React, Open Graph and Twitter metadata. Three package buttons name Fresh Start, Skill Builder and Final Lap. Four general marketing sentences were simplified without changing prices, offers or practical driving instruction.
- Homepage now has 59 headings, all with IDs; 27 animated-copy headings became decorative paragraphs with `aria-hidden`. Added stable section/card anchors and sticky-header clearance. Existing responsive process headings keep distinct IDs, and homepage hash navigation resolves an unavailable desktop/mobile version to its visible counterpart.
- Added WebSite and WebPage schema linked to the existing Organization publisher. The existing two LocalBusiness entities and confirmed company social links are retained. This makes four distinct top-level types across five entities. No Article, FAQPage, artificial breadcrumb, personal author or invented dates were added. Custom “GEO-critical” counts may still exclude appropriate types and are not a reason to mislabel content.
- No lazy-loading change was necessary: tests found zero visible below-fold images without lazy loading at 320, 390 and 1440 pixels. Hero/header imagery remains available promptly.
- Targeted ESLint passed. Isolated production build passed (112 static route records, 30 blogs), with the existing bundle-size/Browserslist-age warnings. Module/preload validation passed for 1,447 references. Unrelated pending edits were excluded using clean task-only loader/generator versions.
- Playwright passed metadata/social equality, JSON-LD parsing and entity relationships, 59/59 heading IDs, no duplicate IDs, zero generic standalone links, correct package destinations, section positioning, no horizontal overflow or runtime errors at all three widths. Client navigation removed homepage-only schema; a representative existing blog retained author/datePublished/dateModified. Admin login rendered. No enquiries, credentials or payments were submitted.
- An initial section-navigation check exposed responsive fragment handling and was fixed before the successful pass. Corrected the local QA route handler to decode URL-encoded asset paths. Visually inspected mobile/desktop package layouts after the final pass.
- Crawler HTML independently passed the description length, heading-ID and homepage schema checks. Compared all other generated HTML after expected asset hashes and the shared training-car heading ID: no unexpected content changes.
- These are programmatic/browser checks, not a claimed Google Rich Results Test, Search Console result, external schema-validator result or rerun of the user's unidentified scoring tool. No numerical reading-ease or GEO-score improvement is claimed.

Focused-edit page quality: **Ready**. Intent satisfaction: **Ready** for resolving the applicable supplied homepage warnings and documenting non-applicable findings. Existing unrelated homepage content was not given a full subject review. Publication state: **implemented locally**, inspected December 16, 2026. Live confirmation follows separately.

## Live confirmation — December 16, 2026

Source release `baaca522`; deployment release `37e3bcae`. Publication state: **live confirmed**, https://www.shanayasdrivingschool.com/. All 266 published files returned HTTP 200 and matched the tested build byte-for-byte; JavaScript MIME checks passed. Older chunks were retained, and the merged tree passed 12,655 module/preload reference checks.

Live mobile (390px) and desktop (1440px) checks passed: 146-character matching metadata/social descriptions, 59/59 heading IDs, zero duplicate IDs or generic standalone links, WebSite/WebPage/Organization/LocalBusiness relationships, zero visible below-fold non-lazy images, and working section links. Also verified a fresh homepage navigation with a section fragment from a different page, homepage-schema removal after client navigation, existing blog author/publication/update fields, and admin login rendering. No runtime errors or horizontal overflow. Records: `tmp/home-seo-20261216/live-checks.json` and `live-assets.json`. Focused quality/intent remain Ready; no ranking, indexing, grader-score or third-party rich-result validation is inferred.
