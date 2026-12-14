# Location terminology update — December 14, 2026

Focused owner-requested edit: describe Langford (Westshore) and Victoria (James Bay) as locations, without claiming they are offices. Audience: learners choosing where to arrange lessons in Greater Victoria. Outcome: identify the correct location and request lessons. Existing location pages already meet this need; no new location pages or changed URLs.

## Evidence and scope

- Owner instruction, December 14, 2026: remove office wording for these locations and retain useful local SEO. This supersedes prior location naming and physical-office presentation, not addresses, services or formal cancellation terms.
- Company knowledge and November 23 branch notes inspected December 14 for existing owner-confirmed addresses, map links and contact information. No new independent verification of premises, staffing or business hours is claimed.
- Google Search Central LocalBusiness documentation inspected December 14: https://developers.google.com/search/docs/appearance/structured-data/local-business. Retain distinct location identities and supplied addresses; keep descriptions consistent with visible content. Structured data does not guarantee rich results or rankings.
- Location titles and H1s already describe driving lessons in Langford/Westshore and James Bay/Victoria. Keep them and the canonical URLs. Refine meta descriptions to foreground driving lessons and each named location; reuse those descriptions in location structured data.
- Update footer labels and accessible navigation, contact-page labels, local service-page headings and links, relevant FAQs and the school-identity wording in the service policy. Remove the training-hub phrase and physical-branch assertion. Keep explicit meeting-point confirmation.
- ICBC URLs remain intact. Official licensing articles, job titles and the formal cancellation-policy definition of office hours are outside this location-presentation change. No operational or licensing claims added.
- Maintained location copy/schema exports are regenerated from the edited source. Historical research and raw evidence remain unchanged.

## Validation and publication

- Isolated production build and static generation passed: 104 routes, 30 existing articles. The build excludes unrelated uncommitted source work.
- Compared all 105 generated HTML documents (including Christmas) with the current release; differences are confined to intended location wording. The comparison notes one unchanged article capitalization that an over-broad expected replacement flagged.
- All 1,400 imports/preload references in the fresh build resolve. Publish complete build files, retaining old assets for existing sessions; no manual module renaming.
- Five existing location-schema and booking-form tests passed. No production enquiries submitted.
- Browser checks passed at 390px and 1440px for both location pages, contact, Colwood, View Royal, and all three login routes. Location labels, absence of office claims, canonical URLs, descriptions matching JSON-LD, booking form fields and call links checked. No horizontal overflow or JavaScript errors. Desktop/mobile location screenshots inspected.
- Maintained location copy and schema files in `docs/branch-pages/` regenerated locally from current source.
- Page quality: **Ready** for this limited terminology/metadata change. Intent satisfaction: **Ready**; location identity and booking paths remain clear. This does not constitute a full-page factual or instructor review.
- Publication: **live confirmed**, December 14, 2026, at https://www.shanayasdrivingschool.com/locations/langford/ and https://www.shanayasdrivingschool.com/locations/victoria-james-bay/. Source `ef57bd4cb`; deployment `95123dcf7`. All 258 updated HTML/assets returned HTTP 200 and matched the tested release byte for byte, including correct JavaScript content types. Evidence: `tmp/location-copy-20261214/` build/test logs, content comparison, preview checks and screenshots.

Final live browser checks passed on all eight inspected routes at 390px and 1440px, including both location pages, contact, Colwood, View Royal and admin/affiliate/SEO login forms. No JavaScript errors or horizontal overflow; location copy, canonical URLs, metadata/schema descriptions, call links and visible form fields verified. No login or enquiry submission performed. Evidence: `tmp/location-copy-20261214/live-checks.json` and `live-assets.json`.


## Navigation labels — December 14, 2026

Owner requested place names only in the Locations menu. Shortened the five labels to Langford, Victoria, Colwood, Saanich and View Royal. Corrected the supplied spelling “Sanich” to Saanich. Existing destinations and active-page handling are unchanged. This is a focused navigation edit, with no additional place claims or new pages.

Isolated production build passed; all 1,400 fresh-build module/preload references resolve. All 105 generated HTML documents are byte-identical to the previous release after accounting for changed JavaScript asset references. Browser checks at 390px and 1440px confirm all five labels/destinations, successful View Royal navigation and the rendered admin login form, without JavaScript errors or overflow. Evidence: `tmp/nav-locations-20261214/`. Scoped page quality and intent satisfaction: **Ready**. Publication: **live confirmed**, December 14, 2026. Source `4f612ee8`; deployment `dee8e0aa`. All 254 changed HTML/assets returned HTTP 200 and matched the tested release; JavaScript responses have correct content types. Evidence: `tmp/nav-locations-20261214/live-assets.json`.

Live navbar checks passed at 390px and 1440px: all five concise labels and original destinations match, View Royal navigation works, and the admin login form renders without JavaScript errors. Mobile screenshot inspected after the menu finished expanding. Evidence: `tmp/nav-locations-20261214/live-checks.json` and screenshots.
