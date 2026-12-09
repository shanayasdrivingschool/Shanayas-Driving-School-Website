# Partnerships funnel — December 9, 2026

## Brief and scope

Reader: local business owners, employers, educational institutions and community/settlement organisations around Victoria, Langford and the Westshore. Question: can we discuss a driving-school partnership for our employees, students or clients? Outcome: submit an organisation enquiry with a useful contact and partnership interest. Single conversion: successful stored enquiry, not button clicks. New `/partnerships/` route; existing contact and Ruley Rewards pages serve different individual enquiries. Inventory, company knowledge, current policy records and existing lead infrastructure inspected. No existing partner agreements, logo permissions or institution endorsements found; none will be invented.

Responsible publisher: Shanaya’s Driving School. Primary source: owner's December 9 request to partner with local businesses/institutions and create a lead funnel. Proposed discussion areas are employee/student/client lesson arrangements, referral introductions and local collaboration. No discounts, commissions, reserved capacity, group teaching, response-time guarantee or existing named partner claims. Working assumption: mixed audience; preference question sent during work, independent implementation continues.

## Evidence log and decisions

| Claim | Source inspected | Checked / effective date | Limits |
| --- | --- | --- | --- |
| School welcoming partnerships | Owner request in this conversation | December 9, 2026 | Invitation to discuss, not evidence of signed organisations. |
| Victoria/Langford presence and contacts | COMPANY_KNOWLEDGE.md section 2; owner branch confirmation November 23 | December 9, 2026; confirmation November 23 | Use existing branch links, phone and email; no travel guarantees. |
| Sponsored enrolments and promotions | `src/data/policies.ts`, Promotions & Discounts Policy | December 9, 2026; policy April 1 | Do not promise promotional discounts for third-party-funded enrolments; link to existing policy when answering funding FAQ. |
| Enquiry persistence and anti-spam | `src/lib/leadService.ts`, `src/lib/captcha.ts`, `supabase/functions/submit-lead/index.ts` | December 9, 2026 | Existing contact lead type, source `/partnerships`, payload `request_type: partnership_enquiry`; no new DB enum/backend deploy. CAPTCHA and rate limiting remain existing pipeline. |

Original value: makes the partnership conversation concrete through three potential arrangements, audience examples, a three-step process and a short form. Business contact details only; no student personal or medical records requested. Consent covers replying about this enquiry; marketing consent is false. No legal, licensing, medical, insurance or practical driving instructions added; no additional subject review claimed. No reviews, ratings or external recommendations used.

Design: existing blue/red brand, restrained navy hero, local school-car photo, legible typography, short sections, one main action, accessible labelled form, FAQ and confirmation state. UI skill search returned a three-step funnel; brand colours retained instead of its generic green palette. Existing optimized school vehicle image reused (previously visually inspected); no partner logos or synthetic proof.

Maintenance: review when partnership terms, service scope or enquiry routing changes; next editorial check January 9, 2027 (not scheduled). Page copy maintained in `src/data/partnershipsPage.ts` and shared React content, used for static generation too.

## Verification

- Page quality: **Ready** for the organisation-enquiry scope. No named partner, endorsement, financial incentive or guaranteed outcome is asserted. Offer details remain an individual discussion. Current school policy is linked for third-party funding. No subject-review claim added.
- Intent satisfaction: **Ready**: clear audience, three possible arrangements, three next steps, one enquiry action, optional phone/notes, FAQs and contact fallback.
- All 130 tests in 20 files passed, including six new meaningful form/service tests for validation, CAPTCHA failure, server failure/retry, attribution and payload, concurrent submission blocking and conversion after successful storage response. A stable tracking ID is reused on retry; no claim of database-level idempotency is made.
- Production build passed with 104 routes and 30 blog posts. Targeted lint and whitespace checks passed. Static HTML and five FAQ schema entries verified; public policy destinations exist. Ruley Rewards terms is an existing client route handled by the site's SPA fallback, not a pre-rendered file.
- Browser checks passed at 320, 390, 768 and 1440px: one H1, correct metadata/canonical, school image loaded, no overflow or JS exceptions, keyboard FAQs match schema, CTA reaches form, invalid form focuses the first error, valid request produces confirmation and exactly one conversion. Requests outside localhost were blocked or mocked; no production test lead, email or notification was sent. Existing backend contract and SQL contact insertion path were inspected; a live write was not tested.
- Desktop/mobile hero and mobile form visually inspected; mobile hero spacing reduced so the main action appears sooner. Form labels, focus, 48px controls and consent are present. Only enquiry contact permission is requested; marketing consent remains false.
- Partnerships appears under Resources and in the footer. Admin Leads displays “Partnership enquiry” for source `/partnerships`; underlying filter category remains Contact, and complete organisation details are in the payload. Existing automatic lead attribution and notification workflow are reused, not independently reconfigured or verified by sending mail.
- Isolated release excludes prior pending blog/password/health changes. Existing untracked Finder `.DS_Store` files in deploy checkout are preserved and not committed. Only stale hashed bundles are removed; no content routes or images are removed.
- Publication: **live confirmed**, December 9, 2026: https://www.shanayasdrivingschool.com/partnerships/ . Live canonical HTML, sitemap and referenced main JavaScript/CSS match the verified release byte for byte. Source `36e8e8b8`; deploy `558fc25a`. Evidence: `tmp/partnerships-20261209/live-results.json`. No production enquiry was submitted and no indexing/ranking or live notification delivery is claimed.
