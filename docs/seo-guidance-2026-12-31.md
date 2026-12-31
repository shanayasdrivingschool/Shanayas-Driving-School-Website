# SEO Studio guidance upgrade — 31 December 2026

> Deployment update — 31 December 2026: **live confirmed** at https://www.shanayasdrivingschool.com/admin/seo. The authenticated production dashboard loaded its saved analyses and the Non-English health filter returned 11 matching pages. See `seo-live-release-20261231.json` for release verification. Earlier local-only statements below describe the pre-deployment work. Google Search Console remains deferred.

Implemented locally. Public deployment is not confirmed. Google Search Console remains deferred.

## Delivered scope

The existing Yoast 3.7.0 worker remains responsible for SEO and readability scores, cornerstone assessments, related keyphrases, inclusive-language feedback and marks. New contextual recommendations do not change these scores or claim proprietary Yoast Premium equivalence.

1. **Rendered content capture.** “Refresh rendered content” processes the code-authored pages in the current dashboard filter, or the single page in its editor. It opens a temporary same-origin iframe, waits for the React content and metadata to settle, and extracts the main content. Headings, images, links and mounted FAQ answers are included; global navigation, footers, forms and decorative hidden content are excluded. During capture, collapsed Radix FAQ answers stay mounted and the site's marketing loaders are suppressed. CMS articles continue to use their structured content, cover image, FAQs and related links.
2. **Actionable recommendations.** The Guidance tab and dashboard feedback show priorities, the original reason, current text, next actions, editor links and supported passage highlighting. Description/title/keyphrase actions focus the relevant field. Content actions open the CMS writing area or the code-page preview. Code-authored body copy is still edited in source.
3. **Page-purpose context.** Automatic or saved manual selection supports articles, services, homepages, profiles and utility pages. Short profiles are not advised to pad their copy; homepage slug checks and intentional noindex pages receive context. Original Yoast results remain available in their existing tabs.
4. **Internal-link suggestions.** English Porter2 topic matching uses published content with corpus-frequency weighting. Suggestions include a destination, possible source passage, anchor text and copyable URL. The system excludes self-links, existing links, drafts, noindex destinations, foreign-language targets and alternate canonical URLs. Cornerstone status gives relevant destinations a small preference; it cannot make an unrelated page relevant.

## Use

- For code pages: filter the dashboard if needed, refresh rendered content, then run analysis. Failed captures retain their existing inventory and are listed individually. Stop capture is available.
- Open **View feedback** in the dashboard, or **Guidance** in an editor. Choose the purpose manually if automatic detection is wrong.
- Review suggestions, edit and save. A link suggestion does not automatically insert or publish a link. All public factual edits still follow the project's content rules.

## Data and accuracy

Capture only updates private analysis inventory: `seo_pages.html`, its heading/title and `source_fields._capture`. It preserves working SEO fields and the established metadata authority. Reads and writes require the editor role and the expected `updated_at` revision; concurrent changes produce an error rather than an overwrite. No new migration is required.

Provenance records the capture date, origin and content counts. A localhost capture represents the local application, **not proof of live deployment**. Build inventories are labelled `build-fallback` until rendered capture is performed. Content changes invalidate existing score fingerprints. Dashboard refresh and analysis are separate operations so incomplete or cancelled batches can be inspected first.

Capture is bounded and same-origin. Redirects, missing main content and timeouts keep existing data. Application content loaded only after arbitrary user interactions outside supported accordions may need a dedicated adapter. Link suggestions are relevance heuristics, not verified search demand, semantic entailment or guaranteed ranking improvements. Porter2 does not handle every irregular form or meaning; other-language analysis and proprietary morphology are not claimed.

## Files

- `src/lib/seo/capture.ts`: capture protocol and content extraction.
- `src/lib/seo/api.ts`: optimistic capture persistence and inventory provenance.
- `src/lib/seo/guidance.ts`: page-purpose recommendations and evidence.
- `src/lib/seo/linkSuggestions.ts`: topic-ranked link candidates.
- `src/components/seo/SeoGuidance.tsx`: recommendations and link UI.
- `src/components/seo/RenderedCaptureButton.tsx`: batch capture, cancellation and failures.
- `SeoPanel`, `SeoAuditDetails`, `AdminSeo`, `SeoPageEditor`, `SeoBlogs`: editor/dashboard integration.
- `src/components/ui/accordion.tsx`, `index.html`, `MarketingScripts`: capture-mode support.
- `scripts/build-seo-studio-artifacts.mjs`: explicit fallback provenance.

## Verification performed

- 106 tests passed across 17 files, including 8 tests against the actual production worker artifact. Coverage includes capture cleanup, collapsed FAQs, optimistic persistence, metadata preservation, editor navigation, page context, date-only link rejection, stemming, health filters, draft/public separation and markup safety.
- Production Vite build passed in `/private/tmp/seo-guidance-build`. The existing large-chunk advisory remains.
- Isolated static generation passed: 149 routes, including 40 blog posts and 109 code-page inventory entries. This did not deploy or sync that inventory to the database.
- Targeted ESLint passed. The full repository TypeScript check still reports pre-existing errors outside this change, including test typing, duplicate `BlogContentBlock` imports and ES2020 `replaceAll` compatibility.
- Opened the actual local page editor and exercised keyboard navigation into Guidance. Inspected recommendations and link placements; this exposed the date-only relevance issue that was fixed and covered by a regression test. A complete browser capture/save was not confirmed; extraction, persistence and cancellation were verified through tests.
- No public articles, SEO metadata or website deployment were published by this upgrade. Existing unsaved dashboard edits were preserved.
