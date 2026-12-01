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

Pending build, existing tests, rendering and live checks. Limited-edit quality and intent satisfaction: awaiting verification. Publication: implemented locally.
