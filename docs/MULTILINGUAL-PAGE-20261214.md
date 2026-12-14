# Multilingual driving lessons — December 14, 2026

## Brief and evidence

Reader: a prospective learner in Victoria, Langford or nearby Greater Victoria who would feel more comfortable discussing lessons in a preferred language. Question: can I request language support and how do I arrange it? Outcome: make a language-specific enquiry or call the school. Scope: a single service page at `/multilingual-driving-lessons/`, not separate near-duplicate pages per language or licensing guidance. Responsible organisation: Shanaya's Driving School.

Existing inventory and newcomer/course coverage inspected December 14. Homepage and beginner-course copy already mention language support; the FAQ lists English, Hindi, Urdu and Punjabi. Those public statements are context, not independent evidence of current availability. No existing page focuses on requesting language support. The new page complements the newcomer course and location pages.

Owner instruction December 14 confirms the intended multilingual service and emphasis on comfort, but the phrase “any language” does not define delivery, staffing or guaranteed availability. Asked the owner whether to list the four existing languages, stay general, or promise support for every request. Owner replied December 14: list English, Hindi, Urdu and Punjabi and invite other requests, confirmed before booking. This dated confirmation supports the four-language list. Other-language requests are expressly subject to confirmation; named instructors, interpreter provision, fluency, medical/anxiety benefits, test accommodations, prices and pass guarantees are not claimed.

Original contribution: an unrestricted preferred-language field, a clear confirmation process, a short checklist of useful learning preferences, and enquiry routing that preserves the requested language in the existing CRM record. Existing school contact details and location links come from company knowledge and owner-confirmed records; no operational facts changed. No student testimonials or invented reviewer used. Review availability wording when the owner supplies language details or staffing arrangements change; next content check March 14, 2027. No reminder scheduled.

## Design and copy direction

Adapt the landing-page-design skill to the existing site and the user's explicit comfort goal. The brand and previous design work supply the context; do not require a new brand-discovery interview for an existing website page.

Vibe: “Welcome Conversation”. Reference: a friendly community welcome desk and the first conversation before a driving lesson. Emotion: welcomed. Influences: clear local wayfinding and a handwritten conversation card. Avoid: translation-software marketing, travel flags as language proxies, classroom or staff claims unsupported by evidence.

Use the established blue/red brand for navigation and CTAs, warm paper (#f8f4ec), ink (#17354a), and muted clay (#dfb8a4) for the new page. Retain self-hosted existing type for brand consistency and loading performance. Balanced split hero, rounded photograph frame, offset speech-note detail, clear request section. Subtle CSS-only hover and disclosure motion with reduced-motion support; no continuously moving UI near the form.

Objections: “Will you understand my request?” → free-text language field; “Do I have to book before knowing?” → support/availability confirmed first; “Can I ask questions?” → invitation to share preferred pace, explanations and goals. Headline explicitly sells driving lessons; primary CTA “Request language support”; secondary call link. One audience, no pricing/urgency or fabricated proof.

Existing photo `/why-choose/multi-language-v2.webp` depicts a group conversation. Reuse as illustrative imagery, not an assertion that these people are the school's students or instructors. Actual school car photo can support the local-school context without presenting a stock person as staff.

## Verification and publication

Checked December 14, 2026. Page quality: **Ready**. Intent satisfaction: **Ready**. The page answers language availability early, uses the four owner-confirmed languages, expressly qualifies other requests, and offers a free-text enquiry and direct call. No practical driving instruction or new licensing claims require subject review. No reviewer is claimed.

Publication state: **live confirmed** on December 14, 2026 at https://www.shanayasdrivingschool.com/multilingual-driving-lessons/. Implemented in `src/pages/MultilingualDrivingLessons.tsx`. Source release `3a62b983`; deployment `ed4a8b7c`. All 259 new or changed published files returned HTTP 200 and matched the tested build byte for byte; JavaScript MIME types were correct. Mobile (390 px) and desktop (1440 px) live page checks passed without overflow, broken loaded images or page errors. Live form rendering, language copy, canonical, description and FAQ schema were verified without submitting leads.

Validation completed:
- Isolated production build succeeded, with 105 generated route records and 1,414 module/preload references verified. Existing generated pages differ only in rebuilt asset references and the new navigation links.
- 21 tests passed across the language form, attribution and Meta tracking suites. New source and form test lint passed. Whole-project TypeScript still reports eight existing errors in unrelated partnership tests, string `replaceAll` library settings and the homepage timer type; no errors name the new files.
- Browser checks at 320, 390, 768 and 1440 px passed: no overflow, broken loaded images or render errors; one H1; canonical, description and FAQ schema consistent with visible copy. Mobile hero and desktop full-page screenshots inspected.
- Intercepted form requests verified Unicode/Arabic input, required fields, pending-submit locking, retained data and stable lead ID after a failed request, successful retry, attribution and conversion only after storage succeeds. Zero production test leads submitted. Production notification delivery is not claimed to have been tested.
- The no-JavaScript page shows the main answer and call/email fallback. Local location and newcomer course destinations exist.
- CRM and CAPTCHA code are deferred until valid submission; the route chunk is 17,486 bytes uncompressed and the existing hero image is 46,482 bytes.
- Admin, affiliate and SEO login forms and the beginner course rendered without page errors or overflow at 390 and 1440 px in both the isolated build and the live release.

The form routes language requests through the existing assessment-lead service with intent `lesson_plan_request`, the language in `goal` and `note`, the page source and marketing consent false. It does not reserve a lesson. Page content is shared between client rendering and the static fallback; no separate maintained Markdown copy exists.
