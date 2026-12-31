# Yoast integration — December 30, 2026

Implemented locally for this repository's React 18 + TypeScript + Vite application, Supabase PostgreSQL storage, and Apache/static hosting. The existing article editor is `/seo/blogs`; `/seo/blogs-preview` provides a local preview without publishing. The concurrent SEO studio work is preserved and shares the worker and metadata infrastructure.

| Responsibility | File |
| --- | --- |
| Pinned `yoastseo`, `jed`, `wink-porter2-stemmer`, and browser shims | `package.json`, `package-lock.json` |
| Vite aliases for `url`, `events`, and `buffer` | `vite.config.ts` |
| Six-field analyzer API, Jed summary, browser guard | `src/lib/seoAnalyzer.js`, `src/lib/seoAnalyzer.d.ts` |
| Worker lifecycle, debouncing, cancellation, timeout and Yoast response mapping | `src/lib/seo/seoWorkerClient.js` |
| English researcher, Porter2 fallback, custom morphology loader and Yoast analysis engine in a dedicated worker | `src/lib/seo/seo.worker.js` |
| Shared editor panel, snippet previews, counters and assessment feedback | `src/components/seo/SeoPanel.tsx` |
| Blog editor integration and publication workflow | `src/pages/SeoBlogs.tsx` |
| Shared studio and code-page editor | `src/pages/AdminSeo.tsx`, `src/pages/SeoPageEditor.tsx` |
| Service-page metadata build and browser overlays | `scripts/build-seo-studio-artifacts.mjs`, `src/lib/seo/usePublishedSeoMetadata.ts` |
| Record types, validation, database reads and saves | `src/lib/blogAdmin.ts`, `src/lib/seoApi.ts`, `src/lib/seoCrudApi.ts` |
| Core metadata migration | `supabase/migrations/20261230000000_blog_seo_analysis.sql` |
| Concurrent studio extension; runs after the core migration | `supabase/migrations/20261230010000_yoast_seo_studio.sql` |
| Public snapshot conversion | `src/lib/publicBlog.ts`, `scripts/load-published-blogs.mjs` |
| Browser head output | `src/components/SeoManager.tsx` |
| Crawler-visible HTML and generated sitemap inventory | `scripts/generate-static-seo-pages.mjs` |
| Shared sitemap selection and XML encoding | `supabase/functions/_shared/siteSitemap.js` |
| Runtime sitemap | `supabase/functions/blog-sitemap/index.ts` |
| Sitemap URL routing and discovery | `public/.htaccess`, `public/robots.txt` |

The analyzer accepts the originally requested API:

```js
import { analyzeSeo } from '@/lib/seoAnalyzer.js';

const result = await analyzeSeo({
  htmlContent: '<h1>Article title</h1><p>Your article body.</p>',
  keyword: 'article',
  title: 'Article title',
  description: 'An accurate summary of the article.',
  slug: 'article',
  locale: 'en_CA',
});
// result: seoScore, readabilityScore, seoResults, readabilityResults, summary
// Each feedback entry contains id, score, rating and text.
```

Scores use Yoast's overall scale, up to 100. Missing content/keyphrases return `null` where an overall assessment is unavailable. `rating` uses Yoast's score interpreter. Error results map to red and informational results to amber in the simple API; `kind` preserves the original category. Negative penalty scores remain problems rather than being mislabelled as engine errors. The simple API strips feedback markup to text; the richer panel sanitizes feedback and highlighting with its shared sanitizer.

The public pages never import or instantiate the analysis engine. The shared editor waits 500 ms after input, keeps heavy analysis inside a worker, ignores superseded results, and disposes workers on unmount. The six-field API also accepts an optional second argument `{ signal }` for cancellation. Its optional advanced inputs include `baseUrl`, `permalink`, and `titleWidth`. English is the installed language researcher; other locales produce an explicit unavailable result rather than an English score for translated content. Jed formats the integration summary; Yoast 3.7 translates its own messages with `@wordpress/i18n`. Older examples that pass Jed into an assessor constructor do not match this version.

Phase 1 now includes the shared editor's focus/synonym/related keyphrases, duplicate warnings, cornerstone mode, inclusive-language analysis, mobile/desktop search previews, pixel and character counters, title variables, categorized feedback, eye-button highlights, social previews and advanced schema/robots/canonical controls. `/admin/seo` provides scoped score averages and health breakdowns, missing/duplicate/orphan/cornerstone filters, transactional bulk draft editing and global defaults/knowledge graph settings. See the [Phase 1 guide](seo-integration/README.md) for routes, storage, module locations and operating instructions.

The worker uses `wink-porter2-stemmer@2.0.1` by default through the English researcher's `getStemmer` helper. The panel shows **Morphology: Open-Source Porter2 Stemmer Active**, while separately reporting proprietary data unavailable. Regular forms are recognized without paid data. Porter2 does not equate every irregular form; `ran/run`, for example, remain distinct. Quoted phrases retain exact matching, and Yoast's title assessment still distinguishes a word-form match from an exact prefix. Optional compatible JSON can be loaded for one editor session, or configured site-wide with a versioned `VITE_YOAST_MORPHOLOGY_URL`. Failed loads keep Porter2 active. The [morphology setup instructions](seo-integration/README.md#morphology) describe validation, caching and limits.

Database fields reuse the existing model rather than introducing conflicting values:

| Requested field | Stored representation |
| --- | --- |
| `focus_keyword` | Private editable text on `blog_posts`; excluded from the public snapshot |
| `seo_title`, `meta_description`, `slug` | Existing editable columns |
| `canonical_url` | Generated stored column derived from `canonical_path`; null means no override |
| `no_index` | Generated stored boolean derived from `robots` |

The UI writes `canonical_path` and `robots`; do not write generated columns directly. Local `/blog/` overrides are expanded to the canonical site origin in `canonical_url`. Empty overrides follow the current slug. Published slugs retain the existing database lock. Draft edits do not change `public_blog_posts` until Publish passes the existing review gates. Publishing records `publication_unverified`, because a database operation cannot verify deployed crawler HTML. Social overrides now reach browser and generated Open Graph/Twitter tags. Blank social titles use the SEO title. JSON-LD serialization escapes `<`, including closing-script sequences; template replacements preserve literal `$&` in metadata.

The static build generates `sitemap.xml` and `seo-sitemap.json` automatically from registered public routes. It excludes noindex and noncanonical URLs, retains actual article modification dates, and does not manufacture last-modified dates for undated pages. The runtime Edge Function merges that deployed inventory with paginated `public_blog_posts` and `public_seo_pages` records. It applies publication dates, noindex and canonical controls, XML escaping, GET/HEAD handling, a 15-second deadline, and five-minute caching. On upstream failure it returns 503 rather than a misleading successful empty sitemap. At more than 50,000 URLs, add sitemap-index partitioning before expanding further.

Apache's `/sitemap.xml` rule returns a 302 to the public Supabase function. Production verification on 31 December 2026 confirmed well-formed XML matching all 132 eligible published URLs; the Supabase gateway labels the response `text/plain` despite the function's `application/xml` header. Validate the XML payload as well as HTTP status; changing this gateway MIME behaviour requires a different serving origin or same-origin proxy. This uses the existing hosting stack without assuming proxy modules or adding a PHP/Node server. `robots.txt` points at the site's `/sitemap.xml`. On a host that ignores `.htaccess`, the generated static XML still exists, but runtime routing must be configured there separately.

Apply and release in this order:

1. Install from the lockfile with `npm ci`.
2. Apply the core metadata migration, then the studio migration, after the existing blog migrations. Both were tested locally in that order and, with explicit user approval on 2026-12-30, applied to the linked production database. Remote migration history and API table/access checks passed. Unrelated pending migrations were excluded.
3. After applying the studio migration, set `SEO_STUDIO_ENABLED=true` in the build environment so published service-page overrides are included. Build the application and generate static SEO pages with `npm run build`. Supply the existing `VITE_SUPABASE_URL` and public anonymous key. No service-role key belongs in frontend variables.
4. Upload the generated `seo-sitemap.json` before switching the live sitemap handler. Deploy `blog-sitemap` with the repository's `verify_jwt = false` configuration; it reads only public data with the anonymous key. Check its XML response, then deploy the remaining site output including `.htaccess` and `robots.txt`.
5. Verify the live editor saves/reloads, published browser tags and raw HTML, sitemap redirect/XML, noindex exclusion, social previews, and mobile layout. A later CMS publication updates JavaScript-driven pages and the runtime sitemap, but this static hosting architecture still requires a build/deployment to refresh raw crawler HTML and social previews.

Validation performed on December 30, 2026: real Yoast engine execution; production worker artifact and client protocol tests; component debounce, stale-result, unmount, error and noindex tests; save-payload tests; canonical/sitemap filtering tests; temporary PostgreSQL migration/publication tests with stubbed auth functions; production Vite build; generation of 140 existing routes; fixture generation proving head/social/schema encoding, service-page overrides, noindex exclusion and re-indexing a previously noindex page. The latest Phase 1 run passed 48 focused tests across 12 files, including eight tests against the production worker artifact and a separate worker smoke test. It verifies regular word forms across assessments, unchanged preview text, sanitized real Yoast marks, custom-data failures and dashboard audit/bulk-save behaviour. The latest Vite build and targeted ESLint checks passed, and a Node import verified the SSR guard. The SQL checks use an isolated PostgreSQL instance, not the live Supabase project. The browser-access host was unavailable, so no desktop/mobile visual or live publication check is claimed. The full test run passed 258 tests and failed three existing article-inventory/multilingual-publication assertions (`authors.test.ts` and `multilingualPublication.test.ts`). A repository-wide TypeScript check also reports existing errors outside this integration, including test query typings and the ES2020 library configuration versus existing `replaceAll` usage. Dependency audit findings remain in the installed dependency tree, including Yoast/htmlparser2; this is not a clean security-audit claim.

Reproduce targeted checks:

```sh
npx vitest run src/lib/seoAnalyzer.test.ts src/components/seo/SeoPanel.test.tsx src/lib/seoMetadata.test.ts src/lib/seoCrudApi.test.ts src/lib/blogAdmin.test.ts src/lib/publicBlog.test.ts src/lib/blogHtml.test.ts
npx vite build --outDir /private/tmp/yoast-check
node scripts/test-seo-worker.mjs /private/tmp/yoast-check
SEO_WORKER_TEST_BUILD=/private/tmp/yoast-check npx vitest run src/lib/seo/seoWorkerClient.integration.test.ts
# In a disposable database with the blog migrations and a test editor identity:
psql -v ON_ERROR_STOP=1 -f supabase/tests/blog_seo.sql
psql -v ON_ERROR_STOP=1 -f supabase/tests/seo_studio.sql
```

Scope of editorial verification: infrastructure and metadata transport only. The content rules, company knowledge and dated article inventory were inspected; no licensing, pricing, teaching, authorship or review claims were newly verified or authored. Existing article page quality and intent satisfaction were not reassessed. Publication state: **implemented locally**; live deployment remains unverified. The two SEO migrations are applied and API access checks passed. Visual checks and website deployment verification remain before calling this release ready.

Technical reference inspected: [Yoast's package documentation](https://www.npmjs.com/package/yoastseo), plus the installed 3.7.0 source for `Paper`, assessors, interpreters and the worker request/response protocol. Yoast's package declares GPL-3.0 licensing; preserve applicable distribution notices.

## Dashboard setup follow-up — December 30, 2026

See [the dashboard setup record](seo-dashboard-setup-2026-12-30.md) and [per-page audit CSV](seo-audit-2026-12-30.csv). The connected database now includes 106 code pages, 40 posts, 120 initial content-based keyphrases and four cornerstone guides. The canonical correction migration `20261230030000_seo_internal_canonicals.sql` is applied. Expanded feedback, manual suggestions, timestamps, automatic save-triggered reanalysis and explicit language/noindex states are implemented locally. Google connection was deferred by the owner. The browser extension host remains unavailable, but native Chrome access worked for local dashboard verification. This supersedes the earlier statement that no browser inspection was possible; it does not establish a public deployment.
