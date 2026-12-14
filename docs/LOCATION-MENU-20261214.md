# Location menu and service-area pages — December 14, 2026

## Brief recorded before drafting
Responsible organisation: Shanaya’s Driving School. Reader: a learner looking for lessons near home. Question: can I request lessons in my community, what arrangements should I discuss, and how do I enquire? Outcome: choose a relevant service-area page and send a useful booking enquiry. Next step: enquiry/application or call the shared school number; appointments, pickup and charges are confirmed individually.

Inventory inspected: `seoLandingPages.ts`, `localLessonPages.ts`, `branchLocations.ts`, current route registry and blog inventory; historical `ARTICLE_STATUS_AUDIT.md` and local-service notes are not current publication evidence. Reuse Colwood, Victoria (`/driving-lessons`) and James Bay (`/locations/victoria-james-bay/`). Keep Langford, Saanich and View Royal. Create seven missing pages only.

| New page / working title | Distinct scope and original contribution |
| --- | --- |
| Driving lessons in Sidney | Peninsula trips versus downtown goals; separate lesson meeting arrangements from airport/ferry travel |
| Driving lessons in Metchosin | Exact address and local-road goals versus Highway 14 goals; practical enquiry checklist |
| Driving lessons in Sooke | Local trips versus the Sooke–Westshore commute; discuss goals without promising highway practice on every lesson |
| Driving lessons in Duncan | Downtown parking goals and precise meeting arrangements; distinguish Duncan request from a Victoria appointment |
| Driving lessons on Salt Spring Island | Confirm island meeting point, travel/ferry arrangements and total charges before coordinating travel |
| Driving lessons in Esquimalt | Everyday urban trips and changing transport projects; share specific learning concerns rather than assuming fixed routes |
| Driving lessons in Oak Bay | Local errands versus Victoria connections; plan how to reach the confirmed meeting point |

These are bounded service/booking pages, not practical driving instructions or licence-eligibility advice. No instructor review is represented. Avoid invented offices, addresses, availability guarantees, prices, test routes, credentials, testimonials or review dates. Existing shared contact blocks retain the two owner-confirmed addresses and required address–hours–phone–email order. No separate maintained public Markdown draft; TypeScript is the copy source.

## Claim log
All sources below inspected December 14, 2026; no separate effective date unless noted. Future check: March 14, 2027, or sooner when coverage, contact details, transport links or booking arrangements change. No automatic reminder created.

| Claim | Source inspected | Evidence / conditions / gap |
| --- | --- | --- |
| Requested communities and service-page scope | Owner instruction December 14, 2026; `COMPANY_KNOWLEDGE.md` section 3; `serviceLocations.ts`; November 23 branch confirmation referenced in `branchLocations.ts` | Owner requests these locations. Existing catalogue includes Sidney, Metchosin, Sooke, Duncan, Salt Spring; branch record includes Esquimalt and Oak Bay. Individual appointment and travel arrangements remain subject to confirmation. No new staffed-location claim. |
| Shared contacts | November 23 owner confirmation in company knowledge; `branchContactInfo.ts` | 250-542-3673; book@drivingschoolbc.ca; two existing addresses and shared hours. No additional address supplied or invented. |
| Sidney downtown and regional transport | https://www.sidney.ca/services/travel-and-transportation/ | Beacon Avenue pedestrian-friendly downtown; airport and Swartz Bay nearby. No travel-time promise used. |
| Metchosin local roads and Highway 14 | https://www.metchosin.ca/municipal-hall/roads-bridges | Lists Metchosin, Happy Valley and Rocky Point roads; distinguishes provincial Highway 14. No maintenance or safety instructions reproduced. |
| Sooke connection | https://www.sooke.ca/our-community/highway-14/ | Highway 14 links Sooke with Langford and Victoria. No live traffic or journey-time claim. |
| Duncan parking resource | https://duncan.ca/parking/ | City describes downtown curbside and parking-lot options. No price/limit copied. BIA page led to City source. |
| Salt Spring ferry connection | https://www.bcferries.com/travel-boarding/terminal-directions-parking-food/salt-spring-island-vesuvius-bay/VES | Vesuvius–Crofton connection. No schedule, fare, guaranteed instructor crossing or terminal pickup claimed. |
| Esquimalt transport planning resource | https://www.esquimalt.ca/municipal-services/transportation-and-roads/active-transportation-planning | Walking/cycling projects include Esquimalt Road; page links project details. Do not infer current completion from historic timelines. PDF source failed to open and was not relied on. |
| Oak Bay transit resource | https://www.oakbay.ca/community-culture/getting-around/ | Victoria Regional Transit serves Oak Bay; resource links routes/fares. No bus frequency claim. |

## Review and publication
Initial status: Draft awaiting evidence/review (rendering and link checks pending). Publication: draft only. Final results to be recorded after implementation.

## Completed local review — December 14, 2026

- Implemented all 13 unique menu labels. Victoria uses its existing citywide lesson page; James Bay uses the existing Victoria/James Bay location page. Seven new service-area pages use the existing lesson template, shared contact blocks and enquiry form.
- Added canonical static pages, sitemap entries, search data and matching social metadata. The static generator now registers missing data-driven landing routes; the loader passes the existing hero image through to metadata.
- Browser QA discovered the old `/landing/driving-lessons.webp` reference points to a missing file. Replaced it on the new pages and existing Victoria page with the inspected existing `driving-instructor-victoria.webp`. This is illustrative school-site imagery, not evidence of a named instructor or a photographed service location.
- Language-support link text follows the owner's December 14 confirmation of English, Hindi, Urdu and Punjabi and conditional other-language requests; the existing multilingual page was inspected as a link destination, not independent evidence of availability.
- Production build passed: 112 static route records, including 30 existing blog posts. Targeted ESLint and modified generator/loader syntax checks passed. Build retains existing bundle-size and Browserslist-age warnings.
- Module/preload validation passed (1,410 references in the fresh isolated build). Existing-session assets will be retained when publishing.
- Playwright passed all seven pages at 320, 390, 768 and 1440 pixels (28 page/viewport checks): one matching H1, canonical/title, FAQ interaction, call/contact links, loaded images, no horizontal overflow or runtime errors. Checked 13 menu labels/URLs, scrolling to every item, navigation to the last item, and 17 unique destination pages. Admin login rendered at all four widths. No form submissions or purchases; external/analytics requests blocked.
- Visually inspected mobile Sidney page and mobile/desktop expanded menus. Screenshot FAQ was captured during its opening transition; browser assertion separately confirmed the answer is rendered. Existing shared sticky-header behaviour is unchanged.
- Compared every existing generated HTML page after normalising new asset names, seven added navigation links and the intended Victoria image fix: no unexpected content changes. Unrelated working-tree edits were excluded using an isolated HEAD build and clean staged versions of the two already-modified generator files.

For each of Sidney, Metchosin, Sooke, Duncan, Salt Spring Island, Esquimalt and Oak Bay: **page quality: Ready** (bounded sourced local descriptions, explicit appointment conditions, responsive checks passed); **intent satisfaction: Ready** (answers how to request lessons locally and what to confirm). No practical driving instruction, licensing interpretation, unsupported price or mandatory subject-review claim was introduced. The final checklist was applied to these new pages, not to all historical content linked from them. Publication state: **implemented locally**, `src/data/serviceAreaPages.ts`, inspected December 14, 2026. Live confirmation follows publication separately.

## Publication confirmation — December 14, 2026

Source release `6f0847a1`; deployment release `c09d7844`. All 266 published files returned HTTP 200 and matched the tested build byte-for-byte; JavaScript files had JavaScript MIME types. The merged deployment retained previous chunks and passed 9,789 module/preload reference checks. The repository's existing CRLF line endings were preserved and validated with `core.whitespace=cr-at-eol`.

Publication state: **live confirmed** for the seven new pages:

- https://www.shanayasdrivingschool.com/driving-lessons-sidney/
- https://www.shanayasdrivingschool.com/driving-lessons-metchosin/
- https://www.shanayasdrivingschool.com/driving-lessons-sooke/
- https://www.shanayasdrivingschool.com/driving-lessons-duncan/
- https://www.shanayasdrivingschool.com/driving-lessons-salt-spring/
- https://www.shanayasdrivingschool.com/driving-lessons-esquimalt/
- https://www.shanayasdrivingschool.com/driving-lessons-oak-bay/

Live availability does not establish indexing or ranking. Evidence: `tmp/location-menu-20261214/live-assets.json`, build log, comparison output and browser-check records. New public copy remains maintained in `src/data/serviceAreaPages.ts`.

Live browser verification passed at 390 and 1440 pixels: 14 new-page/viewport checks, all 13 menu labels and links, 17 unique destination pages, and admin login. No runtime errors, horizontal overflow, broken loaded images or failed FAQ interactions. Visually inspected the live mobile menu. No enquiries or payments were submitted. The Ready judgments above remain unchanged after live checks.
