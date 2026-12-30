# Published blog inventory sync — 30 December 2026

Scope: copy the 21 already-live code-authored articles missing from the CMS into `blog_posts` and `public_blog_posts`. Preserve the 19 existing records, drafts and publication snapshots. This does not publish any of the 12 practical-driving drafts excluded from the supplied content pack.

The migration is insert-only and repeatable: a conflicting CMS slug is left untouched, and a public snapshot is inserted only for a newly inserted CMS row. Article URLs, original publication/update dates, public copy, cover metadata, images, tables, FAQs, related links and author attribution come from the deployed source inventory. No review or new publication date is invented. Imported editorial readiness remains awaiting evidence/review; migration is not a fresh editorial assessment.

Browser and build rendering now share HTML sanitization. It preserves responsive HTTPS/local images, dimensions, alt text, figures, captions, safe language/direction attributes, headings and accessible scrolling tables. Executable markup, event handlers and unsafe image URLs are removed. CMS imports with their cover already in the article are marked accordingly.

Validation before publication:
- 19 CMS records and 19 public snapshots backed up privately; 21 missing slugs identified.
- Imported public text, all 11 embedded images and 14 tables verified against source.
- Nine isolated renderer/publication tests passed; ten tests passed against the working tree.
- 42 browser checks: all 21 imported articles at 390px and 1440px; images decoded, tables usable, no page overflow or JavaScript errors, canonical URLs and language attributes preserved.
- Static build: 146 routes, 40 blog articles; 1,606 module/preload references verified.

SEO: the CMS is an editorial interface backed by the same database. Storage itself is not a ranking benefit. Preserve crawlable pre-rendered article HTML, stable canonical URLs and consistent metadata. The unified database allows one complete inventory and analysis workflow.

Production state: **live confirmed** on 30 December 2026. Production has 40 CMS rows and 40 public snapshots, with 21 imported and all 19 pre-existing CMS rows and public snapshots exactly unchanged in the post-import comparison. All imported HTML and metadata match the prepared data. Migration `20261230020000` is recorded as applied.

Live verification: all 21 imported articles passed mobile browser checks with decoded images, accessible tables, correct canonical URLs, preserved language attributes and no JavaScript errors. Deployment verification matched 309 of 310 tested files byte-for-byte; the remaining legacy `/driving-lessons-langford/` URL correctly returns its existing 301 redirect to `/locations/langford/`.

A concurrent content release was incorporated before deployment; the final release retains its lesson/offer changes. See `verification.json` for source/deployment commits and check timestamps.

Private database backups are intentionally excluded from source control. This import does not run SEO analysis or invent scores; refresh the dashboard and run analysis separately.
