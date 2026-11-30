# James Bay articles — November 30, 2026

## Brief and inventory

User explicitly requested writing and publishing the three proposed articles, plus James Bay sections/links in the existing ERA guides. Preserve the earlier instruction to omit prices and doctor-assessment services. Existing homepage preview must remain three posts plus View more.

| Article | Reader / question / outcome | Distinct scope and contribution | Next step |
| --- | --- | --- | --- |
| Driving Lessons in James Bay: Getting Started at Shanaya's | Prospective James Bay student; how to arrange the right first booking at 503 Niagara St | Branch booking guide, service-choice table, pickup/meeting checklist and example enquiry; no copy of the entire branch landing page | Existing branch booking form |
| Returning to Driving in Victoria: Refresher Lessons for Everyday Trips | Previously licensed driver returning after a break; how to describe goals and compare lesson support | Journey-based planning worksheet using hypothetical James Bay, Downtown and Fairfield destinations; session debrief questions, no manoeuvre tutorial | Refresher course and James Bay enquiry |
| Helping a Parent Arrange ERA Preparation in Victoria | Adult child or family helper; how to coordinate preparation while keeping the driver involved | Shared appointment record, conversation prompts and separation of school booking from official appointment | ERA guides, course and James Bay enquiry |

Inspected current article source, adult-learning guide, ERA guides and their November 29 notes; September article audit used only as historical context. Existing adult guide covers licensing paths broadly; the new refresher article concentrates on selecting everyday trip goals. Existing ERA guides cover the official overview and school services; the new family article concentrates on communication and logistics. No new doctor/medical assessment article. Local source is the maintained body, with no duplicate Markdown draft.

Responsible publisher: Shanaya's Driving School. Required review for this scope: editorial/source, owner-confirmed business details, metadata, links and rendering. No manoeuvre instruction, clinical interpretation, individual licence decision or instructor insight is asserted, so no unperformed subject review is claimed. Do not add such claims without the relevant review.

## Claim log

Checked November 30, 2026.

| Claim | Inspected source / record | Evidence and conditions |
| --- | --- | --- |
| James Bay branch, shared contact and hours | Owner confirmations November 23 and November 30; COMPANY_KNOWLEDGE.md; src/data/branchLocations.ts; live https://www.shanayasdrivingschool.com/locations/victoria-james-bay/ | 503 Niagara St, Victoria, BC V8V 2G4; 250-542-3673; book@drivingschoolbc.ca; 9am–9pm daily. Branch hours do not guarantee an instructor slot or walk-in lesson. |
| Courses, vehicles and pickup | Same owner records, courseCatalog and courseModules | Beginner, refresher, city/highway confidence and preparation; automatic dual controls; pickup in confirmed areas. No fixed itinerary, free pickup, unverified availability or time-to-readiness claim. |
| ERA preparation, private assessments and packages | Owner instructions November 29; src/data/eraPosts.tsx and ERA_BLOGS_NOTES.md | School preparation distinguished from official ICBC assessment. No invented report, fixed package tiers, car inclusion, price or guaranteed outcome. |
| Official ERA roles, letter deadline, any-age referral | https://www.icbc.com/driver-licensing/re-exam/Enhanced-Road-Assessments | ICBC administers for RoadSafetyBC. Use the individual letter and official booking instructions; no generic deadline. Rechecked November 30. |
| ERA results and licensing | https://www2.gov.bc.ca/gov/content/transportation/driving-and-cycling/roadsafetybc/medical-fitness/road-assess | Page updated June 11, 2026; result considered with other information, not a school pass guarantee. Rechecked November 30. |
| Choosing a school | https://www.icbc.com/driver-licensing/driver-training/Choosing-your-driving-school | Discuss course outline and request written service/policy information. Does not verify any individual instructor credential. |
| Refresher service | src/data/courseCatalog.ts, refresher-driving-course; owner-confirmed branch confidence service | Available service for licensed returning drivers. Article avoids specific duration/pricing and addresses booking goals rather than driving technique. |

Examples are labelled hypothetical; no student stories, reviews or demographics used. Previously inspected existing site images are reused with descriptive alt text, without claiming pictured people are students or instructors or that a street scene is an assessment location. No image modifications.

Publication dates for new pages: November 30, 2026. Existing ERA publication dates remain November 29; modification date moves to November 30 for substantive James Bay additions. Next editorial recheck December 30, 2026, or earlier on branch, service or official-process changes; not an automated schedule.

Initial publication state: implemented locally once source is created; page quality and intent satisfaction pending final checks. No indexing, AI citation or ranking claim.


## Local review — November 30, 2026

Page quality: **Ready** for the bounded service, planning and family-coordination scope. Intent satisfaction: **Ready** for each brief above. No practical driving tutorial, medical interpretation or individual eligibility determination was added. Publication state: **implemented locally**, `src/data/jamesBayPosts.tsx` and focused additions in `src/data/eraPosts.tsx`; live verification pending. New articles are approximately 551, 588 and 586 words.

Targeted ESLint and whitespace checks passed. Build generated 98 static routes and 29 posts. Chromium at 320, 390, 768 and 1440px checked all three articles: one H1, correct canonical and indexability, dated BlogPosting schema, no horizontal overflow or JavaScript errors, no article prices or doctor-service wording, and branch booking links. Checked links to existing course, branch and contact routes; clicked through to the branch form without submitting a lead. Confirmed both ERA updates retain November 29 publication dates and use November 30 modification dates. All new posts appear in the listing and homepage, which still displays three cards plus View more. Existing cover images load; mobile article/table and desktop homepage screenshots visually inspected. Static HTML and sitemap entries checked using the standard-library HTML parser. Evidence: `tmp/james-bay-blogs-20261130/`.


## Live verification — November 30, 2026

Publication state: **live confirmed** for all three new articles and both ERA updates. Source `a7e793b5`, build `6fbf6f86`, deployment release `1900ccaa`. The full deployment pipeline passed 114 tests in 17 files and generated 98 routes / 29 posts. Fresh requests to all five canonical article URLs, blog index, homepage, sitemap, main JavaScript/CSS and blog-data JavaScript matched the deployed build byte-for-byte. See `tmp/james-bay-blogs-20261130/live-results.json`; requests used `Cache-Control: no-cache`. This entry supersedes the earlier local publication state. No indexing, ranking, live form submission or AI recommendation was tested.
