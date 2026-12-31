# SEO Studio — Phase 1

Implemented locally for React 18 + Vite 5 + TypeScript, Tailwind/shadcn, React Router, and Supabase/PostgreSQL. The engine is pinned to `yoastseo@3.7.0`.

## Entry points

- Site dashboard: `/admin/seo` (`/seo/dashboard` redirects here).
- Blog editor: `/seo/blogs?edit=<post UUID>`; the existing blog manager also opens it.
- Code-authored page metadata editor: `/admin/seo/pages/<page UUID>/edit`.
- Existing SEO/admin accounts and route guards are reused. No new public admin access is introduced.

## Install and activate

1. Run `npm ci` using the committed package lock.
2. Apply pending migrations in order using your normal Supabase migration process. This implementation requires the existing blog editor, portal access, imported-post identity, and publication migrations, then `20261230000000_blog_seo_analysis.sql` and `20261230010000_yoast_seo_studio.sql`. The latter wraps the existing publisher and retains its review/publication gates.
3. Set `SEO_STUDIO_ENABLED=true` in the build environment after the tables exist. Keep the existing `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. No service-role key belongs in browser code.
4. Build with `npm run build`, then deploy through the existing project deployment workflow. The static generator emits `seo-inventory.json`, `public-seo-metadata.json`, and an updated sitemap.
5. In `/admin/seo`, choose **Sync page inventory**. This imports the generated code-page bodies for analysis and refreshes existing source snapshots without overwriting their draft metadata. Blog records come from the existing CMS/import migration.
6. Set a focus keyphrase for each item you want an SEO score for, then save changes. Choose **Analyse results** in either published or draft scope. Analysis runs sequentially in a worker and persists its cache. Unsupported-language and failed analyses remain unscored. Stop cancels the worker; a later run can resume by selecting/filtering the content you want analysed.

On 2026-12-30, after explicit user approval, both SEO migrations were applied to the linked production Supabase project. An isolated release excluded the unrelated pending October migrations. Remote migration history confirms both SEO versions; API checks confirm all four tables are registered, anonymous access to the three private SEO tables is denied, and the public metadata endpoint responds successfully. No content was published and the website application has not been deployed by this task.

## Morphology

`wink-porter2-stemmer@2.0.1` is installed and active by default. The worker registers `researcher.addHelper('getStemmer', () => word => stem(word.toLowerCase()))`. Yoast's own word-form research then uses the helper for focus phrases, synonyms and related phrases across the title, description, headings, introduction, body density and other applicable assessments. Original HTML is retained for readability and marks; content is never replaced with stemmed text.

The panel displays **Morphology: Open-Source Porter2 Stemmer Active** after successful analysis. The separate proprietary-data status remains **unavailable** when no compatible JSON has been supplied. Missing or incompatible custom data does not disable Porter2 analysis.

Porter2 is a stemmer, not a full lemmatizer or a replacement for all Yoast Premium language capabilities. Tests demonstrate `run/runs/running`, `website/websites`, and `borrow/borrowed`. It does not equate every irregular form, such as `ran/run`, or infer meaning. Quoted keyphrases retain Yoast's exact-match behaviour. Yoast intentionally scores a morphological title match at 6 rather than the 9 awarded to an exact phrase at the beginning; the integration preserves this scoring.

Two optional ways to supply compatible custom data:

- Open **Custom morphology JSON (optional)** in the editor and select a JSON file, up to 20 MB. The file stays in memory for that editor session and is sent to its worker; it is not uploaded to the database. Remove it to return to the configured site default. Session-specific results are excluded from the shared dashboard cache.
- Set `VITE_YOAST_MORPHOLOGY_URL` at build time to a same-origin, versioned JSON endpoint for site-wide use. The client rejects redirects and cross-origin endpoints, enforces a timeout, checks the data size and structure, and the worker exercises Yoast's rule reader before reporting custom data active. The JSON must contain compatible English noun, verb and adjective rules under `en`. Keep access and distribution appropriate to the data you supply. Reopen the editor or restart a dashboard analysis after correcting a failed endpoint. Change the versioned URL when replacing rules to invalidate cached scores.

The cache identity includes the Porter2 integration version. Old exact-only analyses become stale. Failed custom-data loads display their reason and are not saved as successful site-default cache entries. No proprietary morphology dataset is bundled, fetched automatically from Yoast, or reconstructed.

References: [Wink Porter2 implementation and MIT licence](https://github.com/winkjs/wink-porter2-stemmer), plus the installed Yoast 3.7.0 `getWordForms` and English `getStemmer` sources.

## Modules

| Purpose | Source |
| --- | --- |
| SQL fields, settings, permissions, atomic bulk saves, publication | `supabase/migrations/20261230010000_yoast_seo_studio.sql` |
| Worker, Porter2 helper, custom data selection and duplicate-keyphrase plugin | `src/lib/seo/seo.worker.js` |
| 500 ms queue, wrapper, lifecycle, timeout, cancellation | `src/lib/seo/seoWorkerClient.js` |
| Custom morphology validation and cache version | `src/lib/seo/morphology.js` |
| Sanitized feedback and preview marks | `src/lib/seo/markers.ts` |
| Common types and defaults | `src/lib/seo/types.ts` |
| Analysis input, cache identity, templates, internal link graph | `src/lib/seo/model.ts` |
| Authenticated persistence and inventory import | `src/lib/seo/api.ts` |
| Editor panel and previews | `src/components/seo/SeoPanel.tsx` |
| Dashboard, audit filters, bulk table | `src/pages/AdminSeo.tsx` |
| Site-default form | `src/components/seo/SeoSettingsForm.tsx` |
| Code-page metadata editor | `src/pages/SeoPageEditor.tsx` |
| Static output and inventory | `scripts/build-seo-studio-artifacts.mjs` |
| Public React metadata bundle | `src/lib/seo/usePublishedSeoMetadata.ts` |

## Behaviour and data model

- `blog_posts` retains existing focus keyphrase, title, description, canonical, social, robots, and article-schema columns. `seo_options` stores synonyms, related phrases and their synonyms, cornerstone, inclusive-language enablement, and page type. `published_seo_context` privately records the settings at publication time. Current audits use the latest saved private keyphrases/options, so setting a target phrase does not require republishing an article.
- `seo_pages` contains a code-page inventory and editable metadata drafts. Page bodies remain maintained in source control. Importing an inventory is not a live crawl; it reflects the generated build's public content. Code pages are not duplicated as blog posts.
- `seo_settings` contains the single site-default record. Templates and fallback social values are resolved when publishing; changing defaults does not silently change existing publications.
- `public_seo_pages` contains only explicitly published metadata. `public_blog_posts` continues to contain the reviewed public blog snapshot. Keyphrases, synonyms, assessment data and editorial records stay private.
- `seo_analysis_cache` separates draft and published results. Fingerprints include actual analysis inputs, engine version, stemming version, morphology URL, template resolution, and duplicate usage. Changed or unscored data is excluded from averages.
- Bulk updates save drafts in one transaction with an expected revision for every row. A conflict rolls back the whole batch. The existing post workflow publishes blog changes. The page editor's **Save & publish metadata** publishes only metadata to the API.
- Rebuild and deploy after publishing code-page metadata to update both static HTML and the runtime bundle. The dashboard does not invoke deployment. Keep the existing sitemap edge function in sync if your hosting configuration uses it; its published-page support requires the new migration.
- The editor updates parent state live, keeps a recoverable per-tab SEO draft after 400 ms, and persists all fields through the existing Save action. Recovery is keyed by document ID and revision. Highlighted HTML never enters saved content.
- The panel shows genuine Yoast standard/cornerstone SEO and readability assessments, related-keyphrase assessments, and optional English inclusive-language assessments. The duplicate check uses Yoast's bundled `PreviouslyUsedKeyword` plugin because `Paper.keywordUsage` alone does not implement that check in 3.7.0.
- The main-thread client imports no engine assessors. Full analysis runs in the worker, with a worker-only HTML parser. Browser failures preserve editing/saving and expose Retry; the fallback does not block typing by running the engine synchronously.
- Article types apply to post Article JSON-LD. Page types describe the surrounding page. Choosing a type does not create missing FAQ answers or establish eligibility for a search feature.
- Counts include only the imported/CMS inventory. Orphan analysis counts distinct referring published pages, resolves relative links and ignores external/self links. It is a content-link audit, not a claim that search engines have crawled every page.
- SEO and readability scores are editorial guidance, not publication readiness, factual accuracy, or a ranking prediction.

## Verification

Run focused tests:

```sh
npx vite build --outDir /tmp/seo-studio-build
SEO_WORKER_TEST_BUILD=/tmp/seo-studio-build npx vitest run src/lib/seo src/pages/AdminSeo.test.tsx src/components/seo/SeoPanel.test.tsx src/lib/seoAnalyzer.test.ts src/lib/seoMetadata.test.ts src/lib/seoCrudApi.test.ts src/lib/blogAdmin.test.ts src/lib/publicBlog.test.ts src/lib/blogHtml.test.ts
node scripts/test-seo-worker.mjs /tmp/seo-studio-build
```

Run `supabase/tests/blog_seo.sql` and `supabase/tests/seo_studio.sql` only against a disposable database after the migrations, with test editor identity configured. They use transactions and roll back test records. Application tests cover debounce/cancellation/error recovery, dashboard filtering and save payloads, marker sanitization, link graph rules, cache invalidation and static/runtime metadata parity. The compiled-worker test covers the real engine and wrapper protocol, duplicates, related keyphrases, cornerstone, inclusive analysis, marks, repeated inputs, and unsupported-language handling.

Visual/mobile browser verification remains outstanding because the browser access host was unavailable. This is a local implementation, not a verified live deployment.

### Checks performed on 2026-12-30

- 48 focused tests passed across 12 files, including eight tests against the compiled worker. These cover regular forms and case handling, title/heading/intro/description/density matching, synonyms, related phrases, exact phrases, non-matches, real highlight wrappers, failed morphology loading, dashboard audits, stale-cache averages and bulk-save conflicts. The standalone compiled-worker smoke test also passed.
- Vite production build passed. The panel also rendered through Vite SSR without `window` or `DOMParser`.
- Targeted ESLint passed with no errors or warnings.
- Earlier Phase 1 validation: the migrations, publication/privacy assertions, conflict/rollback checks, and non-editor RLS checks passed against a disposable local PostgreSQL 16 instance.
- Repository-wide TypeScript checking still reports pre-existing errors in unrelated form tests, timer typing, and ES2020 `replaceAll` usage; the new SEO Studio modules produced no TypeScript diagnostics.
- Browser/mobile visual inspection was attempted but blocked by the unavailable browser access host. The two SEO database migrations are now applied; website deployment and browser/mobile verification remain outstanding.

The dependency install reports 40 audit findings in the existing dependency tree (including critical findings). No blanket dependency upgrade was applied. Production readiness still requires resolving applicable dependency findings and the live/browser checks above; a successful build is not a security-audit result.

### Local dashboard inventory

The local Vite preview now serves `public/seo-inventory.json` with 106 generated code-page entries (2026-12-30). This generated file is git-ignored. It has not automatically imported rows or published metadata. After refreshing the dashboard, choose **Sync page inventory**, then **Analyse results**. To refresh this development-only copy after a future full build, copy `public_html/seo-inventory.json` to `public/seo-inventory.json`. Production builds generate their own inventory in the build output.

### Missing SEO scores after a completed analysis

On 2026-12-30, a read-only production check confirmed 19 published posts, 19 cached readability results averaging 87, no saved focus keyphrases, and no imported code pages. An analysis can complete with a readability score while `seoScore` remains null because the target keyphrase is missing.

The dashboard now separates **Needs keyphrase** from **Unscored / stale**, displays the reason and a link to the affected bulk-edit rows, and reports how many items actually have SEO scores. Add keyphrases, save, then analyse. Published scope uses published body/title/description with the current saved private keyphrases and analysis options. This does not publish draft copy or require republication. Keyphrase changes invalidate affected cache entries, including duplicate-use checks. Analysis is disabled while bulk edits are unsaved. Code pages enter the audit after **Sync page inventory**.

Regression tests cover the 19-item readability-only state, published-content isolation, current private keywords/options, duplicate context, and the save-before-analysis workflow.

The [31 December guidance upgrade](../seo-guidance-2026-12-31.md) documents rendered-content capture, contextual recommendations, editor actions, link suggestions, verification and remaining limits.
