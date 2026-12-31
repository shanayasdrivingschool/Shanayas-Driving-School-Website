# SEO dashboard setup — 30 December 2026

> Deployment update — 31 December 2026: **live confirmed** at https://www.shanayasdrivingschool.com/admin/seo. The authenticated production dashboard loaded its saved analyses and the Non-English health filter returned 11 matching pages. See `seo-live-release-20261231.json` for release verification. Earlier local-only statements below describe the pre-deployment work. Google Search Console remains deferred.

## Completed

- Imported 106 code pages from the locally generated build inventory into the existing Supabase SEO registry. Together with 40 published blog snapshots, the dashboard now has 146 items.
- Assigned content-based focus keyphrases to 40 posts and 80 indexable English pages. Preserved nonempty existing keywords and guarded post updates with their original revision timestamps. No paid keyword-volume research or Search Console performance claim is attached to these phrases.
- Selected four foundational guides for the stricter cornerstone checks: `/knowledge-test-guide/`, `/bc-graduated-licensing-program/`, `/blog/pass-road-test/`, and `/blog/newcomers-guide-bc/`. This flag expresses editorial priority; it does not certify accuracy, freshness, review, or ranking.
- Ran the actual built Yoast worker for 135 English items. Eleven non-English pages are explicitly excluded from the English engine. Fifteen noindex pages have readability analysis but no target-keyphrase SEO score.
- Added reviewable keyphrase suggestions, categorized expandable assessment feedback, preview-only eye-icon highlights, last-analysis timestamps, SEO/readability filters, and automatic reanalysis of saved rows and pages affected by duplicate-keyphrase changes.
- Added an honest Search performance panel linking to OpenSEO. The owner deferred Google connection. Clicks, impressions, CTR and position are not imported into this dashboard.
- Applied migration `20261230030000_seo_internal_canonicals.sql`. It fixes valid service-page canonicals blocking private post saves and expands relative canonical values into absolute URLs. Unsafe URL cases remain rejected. Migration number `20261230020000` belongs to the concurrent blog-inventory migration and was preserved.

## Audit results

135 analyses, zero engine failures; 120 SEO scores average **75/100**. Breakdown: **44 good, 74 OK, 2 need work**. Readability averages **83/100** across 135 English items. The CSV contains per-item scores and actual feedback: [seo-audit-2026-12-30.csv](seo-audit-2026-12-30.csv).

The two lowest SEO scores are short author profiles. Their names occur frequently in a small amount of text, triggering density and length penalties. Do not pad biographies, invent credentials, or remove useful attribution just to satisfy those checks.

Prioritize the cornerstone guides (scores 65–74), then service pages whose headings and introductions do not clearly match their assigned topic. Common feedback includes topic alignment in subheadings and introductions, phrase usage, SEO title alignment, descriptions, and image checks. Inspect each page's purpose and real rendered content before acting. Not every warning is appropriate for every page; keyword stuffing, arbitrary length targets and unnecessary external links are not remediation goals.

The no-inbound-link audit covers links in the imported content, not a crawl of the entire live site's navigation. Treat those items as link-review candidates, not proof they are unreachable. Dated news posts and licensing/safety guidance require a separate current-evidence review before substantive copy changes. The initial topic assignments do not reverify their claims.

## Verification and publication state

- Read project content rules, company knowledge, existing article inventory, current database titles/snapshots and generated page headings. Research CSVs were planning inputs only and were not edited.
- 57 focused tests passed across 12 files, including eight tests against the production worker artifact. Subsequent dashboard/model tests and targeted ESLint passed after the filter additions.
- Vite production build passed. Existing repository-wide TypeScript errors outside these dashboard files remain, including unrelated test typings, duplicate type imports and ES2020 `replaceAll` usage.
- Canonical migration allow/reject regression checks passed in a transaction that was rolled back before release. The isolated migration dry run contained only this correction; the production migration then applied successfully.
- Native Chrome access opened the signed-in local dashboard and ran 27 analyses. The remaining batch used the same built worker with browser-equivalent HTML sanitization and native Arial title measurement. All 27 browser records matched both input fingerprints and overall SEO/readability scores. Cache writes are guarded by the content revision and do not replace newer analyses.
- Database registry, private keyphrases, cornerstone flags and cached results are saved in the connected production database. Public article bodies, titles and descriptions were not republished by this setup.
- Application changes are **implemented locally** at `http://127.0.0.1:8080/admin/seo`. Public website deployment is **publication unverified**. The shared working tree contains unrelated concurrent website changes; this task did not publish that whole tree.
- Code-page audits use the generated build inventory, not a freshly crawled live-page snapshot. Sync the inventory after a verified website deployment.

Limited-edit readiness: dashboard setup and analysis verified; public page quality and intent satisfaction have not been re-reviewed. No instructor or subject-matter review is claimed. Remaining editorial work is **Needs revision** where the actual feedback applies, or **Draft awaiting evidence/review** for factual or driving-instruction changes that require it.

## Files

- `src/pages/AdminSeo.tsx`: dashboard workflows, filters, refresh and Search Console connection state.
- `src/components/seo/SeoAuditDetails.tsx` and `SeoAssessmentList.tsx`: shared sanitized feedback and highlighting.
- `src/lib/seo/suggestions.ts` and `keyphrasePlan.json`: reviewable content-topic suggestions and initial topic plan.
- `src/lib/seo/api.ts`: shared document mapping for browser and batch use.
- `src/lib/seo/model.ts`: cache identity ignores derived title-width rounding while invalidating changed content, settings, engine and duplicate context.
- `supabase/tests/seo_internal_canonicals.sql`: PostgreSQL 17 transactional regression checks.

Migration syntax reference: [PostgreSQL 17 ALTER TABLE](https://www.postgresql.org/docs/17/sql-altertable.html), inspected 30 December 2026. `SET EXPRESSION AS` updates the stored canonical expression without dropping the column.

Final native Chrome verification: the local dashboard displayed **146 items**, **135 current analyses**, **120 of 120 eligible items scored**, **zero unscored/stale SEO items**, average SEO **75**, and readability **83**. SEO health displayed 44 good / 74 OK / 2 needs work; readability displayed 109 good / 21 OK / 5 needs work. The 15 noindex and 11 non-English items were separately identified. Desktop bulk-table layout, saved keyphrases and analysis timestamps were visible. Automated tests cover expanded feedback/highlighting; the final native feedback interaction was interrupted by a stale accessibility element during concurrent browser work, so a complete visual feedback/mobile interaction check is not claimed.
