# Shanaya’s new pages and articles

Prepared 30 December 2026 by four writing agents, with coordinated factual review, images and an offline reading preview.

**Start with [the illustrated content library](index.html).** Open it in a browser, search by topic, and select a draft. The preview works from this folder without a web server. Public-site links and official sources still require internet access.

## What is included

- 28 complete drafts: 18 articles and 10 pages.
- A topic-specific table in every article: comparisons, decision guides, checklists or a practice record. All 18 tables are editable in Markdown and rendered as HTML tables in the preview.
- SEO titles, meta descriptions, proposed URL paths, image alt text and internal links.
- Eight original editorial illustrations and two existing photographs of the school’s car.
- Individual editable Markdown files in `articles/` and `pages/`.
- HTML reading previews in `preview/`.
- Tables with column headings, accessible labels and horizontal scrolling on narrow screens.
- `content-index.csv` and `content-index.json` for editorial planning or CMS mapping.
- Research, review and image-source notes in `editorial/`.

No live website, CMS, advertising or infrastructure was changed. The Render setup remains a separate task at its saved billing checkpoint.

## Scope and publication status

Motorcycle and Class 4 content is excluded. The collection covers the relevant missing and partial topics from the DriveWise comparison. It does not reproduce their individual employees, distant partner locations, redundant commerce archives or product-category pages.

The content is ready for editorial review, not a claim that all business facts have been newly approved for publication. Existing services are described from the school’s public pages. Instructor certification, approved GLP delivery, EV packages, free senior programmes and weekday discounts are treated as education or enquiries because no corresponding school offer was confirmed. Publish these drafts under their actual informational titles; do not relabel them as service offers without evidence.

Student experiences use three short excerpts already published by the school. The original Google reviews could not be independently retrieved. They concern the lesson experience, not pass rates or verified test outcomes. No student photograph, invented quotation or fictional success story is included. The school-story page describes verified current facts rather than inventing a founding history.

The cookies page supplements the existing Privacy Policy. It is not a technical inventory of the site’s cookies and does not replace the policy or constitute a legal compliance review.

## Editorial considerations

1. Review the copy as the school owner before publishing, especially career enquiries, team roles, service-area availability and handling of gift enquiries.
2. Recheck time-sensitive licensing, school-zone, winter-route and test-booking information if publication is delayed. Current primary sources are linked in the relevant articles.
3. Some new pages overlap with existing About, partnership, parent-practice and resource content. The drafts can be published as distinct pages or merged into existing ones. Keep one clear canonical purpose for each URL.
4. The resource hub links to the new draft URLs. Publish its linked articles first, or change the links to the final destinations.
5. Confirm the proposed slugs against the live CMS before import. No live URL redirects or sitemap updates have been made.

## Images

Original artwork was generated with the built-in image generation tool. It is identified as illustration in the previews. These are conceptual scenes, not maps, official traffic diagrams, real staff portraits or photographs of a specific street. The EV illustration does not claim that Shanaya’s owns that vehicle. The gift image does not represent a promised voucher design or denomination.

The two car photographs were downloaded unchanged from the school’s existing public website. `editorial/image-provenance.json` records every source, generated-image prompt and file path. Full-size assets are in `images/`; no third-party stock-photo purchase is needed for the supplied original illustrations.

## Rebuilding

The delivered HTML is already built. If you edit Markdown and want to regenerate the preview, install the Python package `Markdown` in your preferred environment, then run:

```sh
python3 editorial/build_preview.py
```

Run from this folder or use the script’s full path. The script regenerates previews and indexes and applies the curated image assignment. Draft content does not require this script to be imported into a CMS.

See [the coverage matrix](editorial/coverage-matrix.md) for every topic and its corresponding draft. See `editorial/validation.json` for package checks.
