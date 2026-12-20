# Multilingual landing page redesign — December 20, 2026

## Brief and design direction

Reader: a learner in Victoria or Langford who wants driving lessons in a familiar language. Question: which languages can I learn in and how do I enquire? Outcome: choose a language and send an enquiry or call. This is a visual and enquiry-flow revision of the existing service page, not a new article. Existing multilingual implementation notes and article inventory/newcomer coverage were inspected; the newcomer guide remains a separate licensing topic. Responsible organisation: Shanaya’s Driving School. No new licensing, driving-safety, pricing, credential or testimonial claims are introduced.

The owner approved the proposed stronger opening, real school photos, prominent native-script language choices, earlier form, less repetition and subtle animation. Use that explicit direction and the established brand rather than repeat discovery questions. Adapt the landing-page-design skill to this existing brand: retain the self-hosted brand fonts and phone/navigation conventions. No new external font or animation dependency.

Vibe: **Welcome Aboard**. Reference: a personal welcome beside the school's real training car. Emotion: welcomed. Influences: clear roadside wayfinding and a handwritten invitation. Avoid translation-software imagery, flags as language labels, stock people portrayed as school staff, and continuous distracting motion.

Palette: midnight blue #102e49, warm ivory #fffaf1, pale golden #f2cc91 and the existing brand red #c3232b. Typography: existing Space Grotesk headings/Inter body, with a small system Georgia italic accent. Balanced asymmetric opening with language choices on the left and a compact enquiry card on the right. The native language scripts are the distinctive detail. Short one-time transform/opacity entrances and hover feedback; reduced-motion disables movement.

Objections: can I learn in my language? → four confirmed languages plus other requests. Must I book/pay first? → enquiry, confirmation before booking, no payment to enquire. What happens next? → concise three-step process. Main headline explicitly says driving lessons; CTA continues that intent with an enquiry about lessons in the reader's language. No fabricated social proof or urgency.

## Evidence log

| Claim / change | Inspected source | Evidence / conditions | Checked / effective | Gaps |
| --- | --- | --- | --- | --- |
| English, Hindi, Urdu and Punjabi lessons | Owner reply in conversation; `docs/MULTILINGUAL-PAGE-20261214.md`; company knowledge language section | Owner confirmed these four and invited other language requests confirmed before booking; instructor availability still applies | Checked December 20, 2026; owner instruction December 14, 2026 | No guarantee for other languages |
| Victoria / Langford and contact details | Owner-confirmed branch records in `COMPANY_KNOWLEDGE.md`, current `branchContactInfo.ts` | Existing areas, telephone and enquiry destination retained | Checked December 20, 2026 | No new location or pickup promise |
| School vehicle photography | `src/data/vehiclePhotos.ts`, `docs/VEHICLE-PHOTOS-20261214.json` and owner-supplied photos | Real owner-selected images; reuse existing responsive WebP assets | Checked December 20, 2026 | No people/credentials implied |
| Enquiry does not reserve a lesson / no payment to enquire | Existing form implementation and owner-approved page notes | Form stores a request; no checkout or reservation | Checked December 20, 2026 | Production delivery not tested by sending a lead |

Keep the existing March 14, 2027 content-review target, or review earlier if language staffing changes. No new reminder is scheduled. No subject reviewer is claimed; no practical driving instructions added.

## Validation and publication

Focused review on December 20, 2026: **Page quality: Ready. Intent satisfaction: Ready.** The page leads with the language-specific lesson offer, retains the confirmed language conditions, offers direct calls and a compact enquiry near the opening, and works across the tested widths. This is a review of the redesigned page and enquiry flow, not a new audit of every shared site claim or an observed conversion improvement.

Publication state: **live confirmed** on December 20, 2026 at https://www.shanayasdrivingschool.com/multilingual-driving-lessons/, including the final anchor-spacing adjustment. Initial source release `8461de29`, deployment `b95c999f`; all 267 published files returned HTTP 200, matched the tested bytes and had correct JavaScript MIME types.

Completed checks:
- Scoped ESLint and whitespace checks passed.
- 35 tests across language enquiries, attribution and Meta tracking passed. Two added cases cover changing a selected language without losing other details and revealing/focusing invalid optional email after the disclosure is closed. Existing CAPTCHA, pending-submit lock, retry identity, Unicode input and conversion-after-storage checks still pass. No production leads were sent.
- Isolated production build passed: 112 static route records, 30 pre-rendered blogs and 1,463 module/preload references. The first build encountered an upstream content-service HTTP 522; subsequent builds retrieved the content successfully. Existing Browserslist-age and large-chunk advisories remain.
- The build comparison found no unexpected content changes in other generated pages after normalizing asset filenames. 267 new/changed files are selected for publication. Historical assets will be retained for existing browser sessions.
- Rendered checks passed at 320, 390, 768, 1024 and 1440 pixels: language buttons fill/focus the form, manual language changes update selection, contact details survive language changes, invalid optional email opens/focuses correctly, carousel arrows/dots/keyboard controls work, FAQs expand, and the closing link returns to the enquiry.
- No page overflow, duplicate IDs, broken loaded visible images or runtime errors were detected. Call destinations, canonical, description length, car social image and FAQ schema were checked. Mobile and desktop screenshots inspected.
- No-JavaScript rendering retains the design and usable call/email fallback. Reduced-motion disables the page's entrance/hover/disclosure movement and smooth document scrolling; normal entrance animation finishes once. No new animation or font dependencies.
- Corrected the existing site zoom's effect on this page, keeping form controls at a 16px input font size and native-language labels unbroken. Shared header/navigation typography is preserved. The school car gallery still contains all three owner-selected photographs.

Visual polish and browser validation do not establish higher dwell time, more enquiries or rankings. No consumer research, real-device performance measurement or production notification-delivery test is claimed.

Final polish: offset the enquiry anchor by 144px so returning from the closing CTA leaves the form heading below the fixed navigation. No business copy, form storage or other-page content changes.

The final anchor adjustment passed the five-width browser suite, including an explicit check that the form heading stays below the fixed header. Initial live mobile/desktop, no-JavaScript and animation checks also passed. The spacing release selects 264 new/changed build files; other page content remains unchanged.


Final release: source `b96edab9`, deployment `2d9f7420`. All 264 final-release files returned HTTP 200, matched the tested bytes, and had correct JavaScript MIME types. The merged deployment verifies 15,562 module/preload references while retaining historical chunks. Live 390px and 1440px checks passed for the selected-language form flow, optional-email errors, gallery controls, FAQs, anchor clearance, metadata, images and runtime errors. Live no-JavaScript fallback and one-time/reduced-motion checks passed. No production form submissions were made.

Artifacts: `tmp/multilingual-redesign-20261220/preview-checks.json`, `live-checks.json`, `live-assets.json`, `tests.log`, `build.log`, `publish-final.log` and viewport screenshots. The original release verification is preserved in the `first-*` files. These are implementation checks, not a new third-party SEO score or conversion measurement.
