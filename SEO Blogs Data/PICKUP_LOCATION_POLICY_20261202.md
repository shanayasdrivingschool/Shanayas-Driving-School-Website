# Pickup and drop-off policy — December 2, 2026

Focused operational-policy edit for students booking courses and packages. Responsible organization: Shanaya’s Driving School. No new article or driving instruction is involved.

## Evidence and scope

| Claim | Inspected source | Conditions | Checked / effective | Gaps |
| --- | --- | --- | --- | --- |
| Two school-approved addresses total, shared between pickup and drop-off | Owner’s request and approval of the proposed wording in this conversation | Course/package; consistent addresses; arrangements confirmed when booking | December 2, 2026 | None for the approved rule |
| Changes need advance approval; frequent or lesson-by-lesson changes unavailable | Same owner approval | Instructor availability, routing and service area; prior arrangements remain unless school confirms change | December 2, 2026 | No fixed notice period or new fee was authorized or added |
| Moving a lesson time invokes existing rescheduling rules | Current Cancellation & Rescheduling Policy, sections 5 and 12; approved cross-reference | Applies when a location request requires changing the lesson time | Inspected December 2, 2026 | No change to existing fee rules |

Main copy: `src/data/policies.ts`, Student Service & Road Test Policy section 8. Original April 1 effective date retained; new section explicitly effective December 2. Acceptance version advanced to `2026-12-02`; historical booking records are not modified.

Shared reminder: `src/components/PickupPolicyReminder.tsx`, used in assessment pickup field and request confirmation, branch booking request and confirmation, checkout before consent, and successful checkout confirmation. The reminder links to the full policy in a new tab to preserve form entries. This implements policy disclosure, not automatic tracking or validation of each student’s saved addresses. Email templates are not changed.

Maintenance: recheck when the owner changes pickup arrangements, service areas or booking procedures. No external legal, licensing or safety claim added; no legal or instructor review claimed.

## Verification

- Production build passed: 99 static routes, including 30 existing blog posts.
- All 114 existing tests across 17 files passed in the deployment pipeline.
- Browser checks at 390px and 1440px: policy, cancellation cross-reference, James Bay booking form, assessment confirmation, checkout and simulated successful checkout confirmation. New wording and policy link targets verified; no horizontal overflow. Mobile policy and checkout screenshots visually inspected.
- Browser QA blocked external services and writes. Expected Stripe.js load errors from that blocking were excluded; no other page exceptions occurred. No live booking, email or payment was submitted. Success-state rendering used a local URL parameter, not a completed transaction.
- Live inspection December 2, 2026: canonical policy, cancellation and James Bay pages plus entry JS/CSS and changed reminder, checkout, confirmation and assessment bundles matched the deployed build byte for byte. Evidence: `tmp/pickup-policy-20261202/live-results.json`; browser evidence: `results.json` and screenshots in the same directory.
- Source commit `1c29b048`; build commit `25365665`; deployment branch commit `3ac7fe40`.

Limited-edit page quality: **Ready** — owner-approved wording, clear total-address limit and effective date, mobile rendering and links checked. Intent satisfaction: **Ready** — explains the limit, approval conditions and which arrangements remain in effect. This is not a full legal or historical policy audit.

Publication: **live confirmed**, December 2, 2026, at https://www.shanayasdrivingschool.com/policies/student-service-and-road-test-policy/. No indexing or ranking claim.
