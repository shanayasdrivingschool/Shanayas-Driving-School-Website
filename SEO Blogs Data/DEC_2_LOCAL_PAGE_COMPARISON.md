# Local service page comparison — December 2, 2026

## Scope and inputs

Owner requested comparison of the four Word documents in `SEO Blogs Data/Dec 2, 26/` with current pages, followed by content updates. Responsible organization: Shanaya’s Driving School. This updates existing service pages, not blog inventory or new location URLs. The four reader briefs and overlap analysis in `LOCAL_SERVICE_PAGES_IMPLEMENTATION_NOTES.md` remain applicable: local learners choosing instruction in Colwood, Langford or View Royal, and nervous beginners/returning drivers in Victoria. The next step is a course selection or a booking enquiry with confirmed arrangements.

Read all four documents using macOS `textutil` text extraction; no DOCX was edited or delivered. Extracted text is identical to the corresponding earlier document in `SEO Blogs Data/` for all four files (exact text comparison). Inspected existing `localLessonPages.ts`, branch data, React templates, static renderer, company knowledge and prior implementation notes. Fetched live HTML for all four destinations into `tmp/local-pages-20261202/before-*.html`; confirmed the old Langford URL returns HTTP 301 to `/locations/langford/`.

| Document | Current destination | Existing coverage and update |
| --- | --- | --- |
| Driving lessons in Colwood, BC (1).docx | /driving-lessons-colwood/ | Existing beginner/returning learner page already adapted the draft. Added the draft’s stronger commuter-road, Royal Bay, hill-start and Colwood-interchange goals, automatic dual-control vehicle detail, booking terms and pickup policy. |
| Driving lessons in Langford, BC (2) (1).docx | /locations/langford/ | Old lesson URL redirects here. The branch page lacked the earlier lesson guide. Reused and expanded its introduction, local topics and four-step lesson outline on the canonical branch page, with relevant FAQs, financing/course/policy links. Kept the redirect and correct branch address. |
| Driving Lessons in View Royal, BC (1).docx | /driving-lessons-view-royal/ | Expanded named connecting-road goals, hospital/trail context, Helmcken highway-preparation enquiry, automatic dual-control vehicles and confirmed service areas. Named places remain goals, not guaranteed routes or quiet practice spaces. |
| Nervous Driver Lessons Victoria (1).docx | /nervous-driver-lessons-victoria/ | Kept pacing and first-contact guidance, added automatic dual-control vehicles, both actual branch options, verified wider service areas and everyday journey goals. No anxiety treatment or speed-of-progress promise. |

## Evidence and editorial decisions

All inspection dates below are December 2, 2026. This is a limited comparison/content update, not a new legal, licensing, vehicle-insurance or instructor review.

| Claim or draft conflict | Inspected evidence | Treatment / conditions |
| --- | --- | --- |
| Langford unit 104 in the DOCX | Owner-confirmed branch record dated November 23 in COMPANY_KNOWLEDGE.md; current branch data | Keep Unit 124, 2770 Leigh Rd. No unit 104 published. |
| Automatic dual-control vehicles and expanded pickup coverage | November 23 owner-confirmed services and branch service-area record; current user-supplied service descriptions | Publish automatic dual-control vehicle detail; coverage includes Esquimalt, Saanich and Oak Bay where applicable. Address-specific availability and fees still require confirmation. No vehicle-insurance or universal credential assertion added. |
| Pickup flexibility | Owner-approved December 2 rule in Student Service & Road Test Policy | Two addresses total shared between pickup/drop-off; advance approval for changes. No unrestricted or constantly changing pickup promise. |
| Financing | Owner December 1 confirmation in COMPANY_KNOWLEDGE.md | Klarna/Afterpay live; eligibility, provider approval and plan-specific terms retained. No fixed interest or repayment schedule promised. |
| Langford roads and roundabout | https://langford.ca/streets-traffic-permits-and-licences/infrastructure-projects/langford-transportation-planning-and-projects/ | Inspected Millstream/Bear Mountain roundabout, Goldstream/Leigh/Jacklin links and Happy Valley/Bear Mountain project references. Local context only; no construction-completion forecast or private-car-park permission implied. |
| Colwood geography | https://www.colwood.ca/community-services/neighbourhoods | Royal Bay, Triangle Mountain hillside setting, Ocean Boulevard waterfront connection supported. No blanket quiet-road or ideal-practice claim. |
| View Royal roads | https://www.viewroyal.ca/EN/main/whats-happening/public/2026-public-notices.html | Current municipal notice index retained as a route-planning link; no specific closure asserted. |
| Galloping Goose at Helmcken | https://www.viewroyal.ca/EN/main/discover/photo-galleries/parks-and-trails/galloping-goose-trail-at-helmcken-tunnel.html | Municipal source identifies the trail tunnel, avoiding the draft’s implication of a generic road-level crossing. No driving manoeuvre instructions added. |
| Choosing a school | https://www.icbc.com/driver-licensing/driver-training/Choosing-your-driving-school | Confirmed guidance to check individual instructor licence and written services/policy statement. Not evidence of endorsement or each school instructor’s credentials. |
| Testimonials attributed to Alyssa P., Daniel M. and Noah C. | Prior comparison notes plus current name search of saved reviews | No matches found; do not publish those unattributed draft quotations. No substitute testimonial added. |
| Free assessment, rapid confidence gains, guaranteed readiness, fixed local lesson sequence | Drafts versus existing catalogue and editorial requirements | Omitted unsupported promotion and outcome promises. Topics described as available goals; instructor selects practice according to skills/conditions. Mock evaluation remains a separate course option. No instructor review claimed. |

Metadata, visible FAQs and static SEO output use the same data as the rendered pages. No separate maintained public Markdown drafts exist. Source documents and research CSVs are unchanged. Original contribution is the location-specific enquiry guidance and the restoration of useful Langford lesson detail to its canonical page.

Maintenance: check when branch arrangements, financing, pickup policy or municipal road links change. The View Royal annual notice link needs review for 2027. No scheduling automation created.

## Validation and publication

Implementation and checks in progress. Publication not yet verified for this revision. Quality and intent judgments pending rendering and link checks.
