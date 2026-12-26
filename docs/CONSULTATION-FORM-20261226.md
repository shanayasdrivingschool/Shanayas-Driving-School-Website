# Shared consultation form — December 26, 2026

Limited interface edit, implemented locally in `src/components/ContactForm.tsx`. The owner confirmed the shared enquiry form (homepage/footer/Contact page), rather than the separate advertising callback dialog.

Step 1 requires full name, email address and phone number, followed by Next. Step 2 asks “Which course do you want to enrol in?” and offers Road Test Package, Fresh Start, The beginner package, Skill Builder or Final Lap Package, Single Lesson or Refresher, and Just researching for now. The final button reads “Book My Free Consultation”. The optional message field is removed. Back preserves contact details and course selection.

Submissions retain the existing contact pipeline, originating pathname, CAPTCHA, conversion handling and retry identity. The existing message payload records the free consultation request and exact course interest. No schema or backend change is needed. No lead is sent on Next. Receipt copy says the team will arrange the consultation and does not confirm a lesson booking.

## Evidence and scope

Inspected `SEO Blogs Data/CONTENT_RULES.md`, `COMPANY_KNOWLEDGE.md`, the shared form, its lead service and prior implementation notes in `docs/CONTACT-FORMS-20261210.md`. This focused edit adds no licensing, driving instruction, price, credential or outcome claims. No article or maintained public Markdown draft changed; no full-page editorial or subject review is claimed.

| Item | Inspected source | Checked / applicable | Limits |
| --- | --- | --- | --- |
| Free consultation wording and course choices | Owner instructions in this conversation | December 26, 2026 / this update | No consultation duration, response deadline or appointment guarantee supplied or added. |
| Shared form scope | Owner clarification in this conversation | December 26, 2026 | Specialized forms unchanged. |
| Contact submission and course interest | `src/lib/leadService.ts`, updated form and mocked integration tests | December 26, 2026 | No live lead delivery tested. |
| Privacy destination | Local rendered `/policies/privacy-policy` | December 26, 2026 | Link/rendering check, no legal-policy review. |

## Checks performed

- 41 tests passed: shared form (7), paid landing pages and callback variants (34). Callback tests now scope name/phone queries to their dialog because the shared form uses the same labels.
- Tests cover contact validation, required course selection, no submission on Next, preserved values, course data in the payload, CAPTCHA, retries, submission locking and source-page reset.
- Targeted ESLint and whitespace checks passed.
- Vite production build passed in `tmp/consultation-form-20261226/build`. Existing large-chunk and outdated Browserslist warnings remain. This was the application build, not a deployment or static SEO generation run.
- Browser checks passed on `/`, `/contact` and `/lp/driving-lessons-victoria` at 320, 390, 768 and 1440 pixels: one shared form, correct fields/choices, working Next/Back, retained values and selection, no horizontal overflow or JavaScript page errors. Privacy link target and local destination checked. Mobile and desktop step-two screenshots visually inspected.
- Browser checks blocked external requests; no real enquiry, email or booking was submitted.
- An additional run of the unchanged `src/pages/FreeTrial.test.tsx` failed because its jsdom environment lacks `IntersectionObserver` for the gallery. Its shared footer is mocked, and the free-trial files were not changed. This unrelated suite is not counted among the 41 passing tests.

Limited-edit intent satisfaction: **Ready** — requested two-step flow verified. Limited-edit quality: **Ready** — validation, data handling and responsive rendering checked. Whole-page quality was not re-audited.

Publication state: **implemented locally**, December 26, 2026. No live publication is claimed. Recheck when course choices, consultation terms or lead handling change.
