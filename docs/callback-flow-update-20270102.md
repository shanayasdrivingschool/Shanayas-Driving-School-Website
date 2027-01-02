# Callback booking flow update — January 2, 2027

Publication: **live confirmed**, January 2, 2027.

The callback page now begins with a calendar on the left and available times on the right on desktop (stacked below the medium breakpoint). Selecting a slot opens a separate contact-details step. Back navigation preserves details, date and time; keyboard focus follows the step heading. Submission is only possible from the details step. Server conflicts return the customer to time selection while retaining their contact details. The existing availability, reservation and admin pipelines are unchanged.

A red accent “Book a time to call” button appears after successful customer enquiries: shared contact forms, trial callback popup, trial lesson request, paid landing popup, road-test enquiries, location booking requests, language enquiries, partnership enquiries, assessment `/thank-you`, and the standalone Christmas enquiry. The link preserves the source page in the URL, with no customer details in the query string. A callback still requires the customer to select and confirm a slot; submitting the original enquiry alone does not reserve one. Hiring/account forms and payment flows are outside this customer-enquiry change.

Verification performed:
- 100 tests passed across eight suites: callback steps, back navigation, conflicts, retries, duplicate-submit protection, server confirmation, and existing enquiry flows. Successful contact, language and partnership tests assert the new callback link.
- TypeScript, scoped ESLint, production build and 1,860 built module/preload references passed.
- Native Safari desktop inspection confirmed calendar/time columns, real slot loading, automatic details step, correct selected-time summary and back navigation. No live enquiry or callback was submitted.
- Dedicated mobile viewport verification was unavailable in the native browser session; responsive classes were reviewed, but this is not a claim of a device test.
- Production overlay preserves old hashed assets and deletes no files. Comparable HTML titles, metadata, canonicals and structured data are unchanged. No database/backend deployment is needed.

Copy verification is limited to functional interface labels and the existing, tested callback route. No new service, pricing or driving-instruction claim is introduced. This is not a full-page editorial review.

Rollback: revert this frontend release commit on `public_html` normally, without force push. The original previous release is `e3304a2b`; this update was published as `60456f61`, followed by title correction `0e965fe7`. Source commits: `2b9463bd` and `2fa2a58a`. Callback data and settings remain intact.

The live assessment thank-you screen displayed the red callback action, and clicking it opened the calendar with `/apply/` retained as source. The check exposed an existing incorrect browser title on `/thank-you`; a dedicated Thank You title and noindex metadata were added to the client and static generator. Static HTML assertions confirm its title and noindex directive and exclusion from the sitemap. All 336 URLs from the first flow release passed byte checks (14 transient propagation misses passed on retry). No customer data or reservation was created by these checks.

Final deployment verification: all 336 final changed/added URLs matched the built release (four propagation misses passed on targeted retry). The live `/thank-you/` response has the corrected title and noindex directive. Live availability remains on the existing backend and schedule.
