# Callback scheduler — January 2, 2027

Publication: backend deployed; frontend release prepared, live verification pending.

Customers can use `/book-callback/` to select a calendar date and available phone-call time, enter contact details, and receive an on-screen confirmation with an ICS calendar download. The option appears in shared contact, free-trial popup, paid landing popup, and road-test enquiry forms. A callback reserves a phone call, not a lesson. Optional marketing consent stays separate and unchecked.

Administrators have `/admin/callbacks` and an upcoming-callbacks section on `/admin/dashboard`. The agenda includes dates, lead contacts, source, topic and internal notes; date/status filters; and scheduled, completed, cancelled and no-show states. Admins can reschedule, edit notes, manage weekdays/hours/duration/notice/window, close dates or pause new bookings. Changes do not silently cancel existing reservations. Admins must contact customers about changes: this release does not add customer confirmation emails, reminders, Google Calendar synchronization or self-service cancellation links.

## Schedule and time zone

An optional schedule question was presented. With no reply received during implementation, the stated editable initial defaults are 15-minute calls daily 09:00–21:00, two hours' notice, 30 days ahead, one concurrent call. School operating hours are owner-confirmed in COMPANY_KNOWLEDGE.md; these callback defaults are implementation assumptions, not a separate staffing confirmation. Pause or change them in admin at any time. The migration defaults to closed; the initial production schedule was enabled separately.

Victoria adopted permanent UTC−7 in March 2026. Verified January 2, 2027 against [BC Government](https://news.gov.bc.ca/releases/2026AG0013-000209) and the [PCT abbreviation announcement](https://news.gov.bc.ca/releases/2026CITZ0009-001073). New appointments use the explicit offset to prevent outdated browser/server timezone data introducing a winter rollback. The public timezone identity remains America/Vancouver. UTC instants are used for storage and calendar exports.

## Integrity and permissions

Migration: `supabase/migrations/20270102010000_callback_scheduler.sql`, applied and recorded in migration history. Three additive tables; existing customer records preserved. Booking is an atomic transaction around the existing lead/CRM queue function. A settings-row lock and range exclusion constraint prevent overlap; failed reservations roll back the lead and queue entry. Existing client request IDs make retries idempotent. Admin edits require an active admin role and the loaded revision; stale edits fail rather than overwrite.

Public availability exposes only free start/end instants and schedule metadata. Anonymous users cannot read booking/contact records or call the reservation function directly. Authenticated non-admins are denied by RLS. `submit-lead` retains its existing rate limits and CAPTCHA checks; the only backend changes select the reservation RPC, surface controlled errors and return confirmed reservation details.

Automatic approval review initially rejected deployment because it lacked proof of the pre-existing JWT gateway setting. A read-only production function listing confirmed submit-lead version 31 already had `verify_jwt=false`; deployment was then approved preserving that setting. No auth protection was weakened. The existing repository's old local-emulator config was incompatible with CLI 3.8, so deployment used a minimal temporary configuration containing the same verified function setting. Rollback source downloaded to `/private/tmp/callback-backend-before`.

## Checks actually performed

- Full application suite: 398 passed, 8 existing worker tests skipped. Three additional admin interaction tests passed subsequently; final focused rerun passed all 10 scheduler tests. Combined covered total: 401 passing tests.
- TypeScript and scoped ESLint passed. Production build passed, including static callback page metadata and standalone parking build.
- Disposable PostgreSQL tests: closed/open availability, private table/function access, ordinary-user RLS, idempotent retries, occupied/off-grid/past slots, rollback of leads and CRM queue, admin authorization, revision conflicts, rescheduling, cancellation and closed dates. Two simultaneous bookings for one slot yielded exactly one reservation and one controlled conflict. Historical DST and permanent-UTC−7 formatting/calendar-export tests passed.
- Live backend: public availability works; private callback tables and direct reservation RPC reject anonymous requests; invalid callback rejected without a lead or outgoing notification.
- Native Safari desktop preview: correct page title; calendar dates and real available times; selected date/time summary; contact fields; consent starts unchecked. No real lead or booking submitted. A dedicated mobile viewport inspection was not completed; existing responsive styles are used and component interaction tests passed.
- Built modules/preloads resolved; existing comparable HTML metadata and critical routing/robots files remained unchanged. Old hashed assets retained for cached pages.

This is a focused application feature verification, not a full editorial or driving-instruction review. Public copy only explains the implemented callback flow. Source/deployment commits and final live checks will be recorded after rollout.

## Rollback

Pause new bookings in admin first. Revert the frontend deployment commit normally on `public_html`, without force push. If needed redeploy the saved prior submit-lead source, preserving its existing JWT setting. Keep callback tables and booked appointments for staff follow-up; do not drop customer data. The new database functions are additive and do not change the ordinary lead RPC.
