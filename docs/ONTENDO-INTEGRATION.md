# Ontendo lead delivery

Implemented locally on 2026-12-26. No production migration, deployment, secret
configuration, scheduled job, or real Ontendo test lead was performed.

## Existing flow and scope

The Vite/React frontend is built as static files (`public_html`; Netlify config and
the repository's deployment script). Form processing runs separately in the
Supabase Deno Edge Function `submit-lead`.

All enquiry/application calls through `src/lib/leadService.ts` are covered: contact,
branch booking, language, partnerships, free-trial/callback and paid offers,
standalone Christmas offers, student assessments, employee applications, and the
custom-package submission helper. Checkout payments, account registration, manual
CRM records, Meta lead-ad imports, and historical leads are not backfilled.

Existing validation, CAPTCHA, server rate limits, lead storage, coupon validation,
Meta conversion tracking, and Resend notifications remain. There was already spam
protection (database rate limiter, optional configured CAPTCHA), so its configured
limits were retained rather than replaced with the conditional 5-per-10-minute
fallback. The server additionally ignores a filled `website` honeypot property and
returns the usual success response. The existing forms do not render a honeypot;
the test exercises the server's defensive handling of that submitted field.

The legacy custom-package direct browser insert fallback has been removed because
it bypassed the server's spam checks and could bypass the CRM queue. The server's
old missing-RPC insert fallback is also removed: deploy the new migration before
the updated function. A failed database transaction shows the existing form error,
leaving the visitor's details available to resubmit.

## Durability and idempotency

`submit_lead_with_ontendo` calls the existing `submit_lead_record` function and
inserts `ontendo_lead_queue` in the same transaction. Success is returned only
after both records commit. Email remains a separate best-effort notification.
Ontendo downtime therefore never loses an accepted submission.

The saved `leads.id` is the `Idempotency-Key` on every delivery attempt. Existing
form `client_lead_id` values also deduplicate concurrent/repeated submissions
before redeeming coupons or sending another notification. Student and employee
application forms now retain a UUID for their mounted lifetime, including retries;
the employee's displayed application ID is also retained. A newly opened form is
a new submission. The same saved record is always used for worker retries.

`ontendo-worker` claims up to five records per minute using database locks,
two-minute leases, and claim tokens. Requests run in parallel with individual
10-second timeouts. No request redirects are followed. Delivery outcomes:

- 201 with an ID: record success and the CRM ID.
- 400, 401, 405 and other non-retryable responses: retain as `blocked`; no unchanged
  automatic retry. Correct the data/configuration before manually requeuing.
- 429: retain as `pending`, respecting `Retry-After` seconds (also accepts dates).
- 5xx, timeout, network failure or malformed success: retain as `pending`, with
  exponential backoff starting at one minute and capped at one hour.
- Worker interruption or failed result write: lease expires and the same saved ID
  is delivered again. A stale worker cannot overwrite a newer claim's result.

The queue and its RPCs are private to the service role. Logs contain fixed status
codes, not API response bodies, exception text, contact data, or credentials.
There is no automatic historical backfill or automatic deletion of failed leads.

## Field mapping and consent

Only CRM contact fields are copied: name, optional email/phone, organisation,
message/note/training goals/cover letter, and service/request/position. Existing
first/last-name joining remains in `leadService`. Text is bounded to Ontendo's
limits; original full submissions remain in `leads`. Canadian ten-digit phone
numbers receive `+1`; unparseable optional numbers and invalid optional emails are
omitted from the CRM request. No application documents, licence numbers, birth
dates, or other structured application details are copied. A missing name is held
for correction. No value/currency is sent because Ontendo's supplied contract does
not accept CAD; prices are not converted or relabelled.

No ad-measurement cookie/consent banner was found in the project source. Therefore
Ontendo receives neither `consent` nor click IDs/cookies. In particular, existing
`marketing_consent: false` and contact permission do not mean ad consent. Existing
site attribution/Meta behaviour is preserved. No new advertising storage is
created. If a banner is later added (including one injected through a tag manager),
connect its actual consent state before enabling Ontendo attribution, and implement
the requested maximum 90-day consent-gated click retention and revocation handling.
Live tag-manager settings were not inspected.

## Activation

1. Apply `supabase/migrations/20261226010000_ontendo_leads.sql` to the project's
   Supabase database after the existing lead/coupon schema. Use the SQL editor for
   this exact migration, or the team's normal reviewed migration process. Do not
   replay the entire schema or blindly apply unrelated pending migrations.
2. In **Supabase Dashboard → Edge Functions → Secrets**, set `ONTENDO_API_KEY`
   yourself. Also set `ONTENDO_WORKER_SECRET` to a long random secret. These are
   server-only secrets. Do not use `VITE_`/`NEXT_PUBLIC_`, put the key in source,
   commit it, or paste it into chat. Supabase supplies `SUPABASE_URL` and
   `SUPABASE_SERVICE_ROLE_KEY`; retain current CAPTCHA and Resend secrets.
3. Deploy both functions from the linked project:

   ```sh
   supabase functions deploy submit-lead
   supabase functions deploy ontendo-worker
   ```

4. In **Supabase Vault**, create `ontendo_worker_url` with
   `https://<project-ref>.supabase.co/functions/v1/ontendo-worker` and
   `ontendo_worker_secret` with the same value as `ONTENDO_WORKER_SECRET`.
   The API key belongs only in Edge Function secrets, not Vault or the frontend.
5. Run `supabase/setup/ontendo-schedule.sql` in the SQL editor. It requires the Vault
   secrets, enables `pg_cron`/`pg_net`, and schedules the worker every minute.
   Enabling this schedule starts sending already queued real submissions.
6. Publish the frontend changes through the project's usual deployment process.
   Pausing delivery is possible with
   `select cron.unschedule('ontendo-worker');`; pending submissions remain saved.

The migration alone never contacts Ontendo. Do not send a synthetic production
test lead without the owner's explicit approval: it will appear in the CRM.

## Operations

Inspect counts without exposing contact data:

```sql
select status, last_status, count(*)
from public.ontendo_lead_queue group by status, last_status;
```

`body` is the delivery snapshot; editing only `leads` does not change it. For a
blocked record, inspect/correct that snapshot privately, or fix the API key, then
set `status='pending', next_attempt_at=now(), locked_until=null, claim_token=null`
for that specific `lead_id`. Keep the same `lead_id`. Do not reset sent records or
bulk retry unchanged 400s. Queue rows cascade-delete with their parent lead.

## Verification

The automated HTTP stand-in tests never use the production address. Run:

```sh
npx vitest run --config supabase/tests/vitest.config.ts
```

`supabase/tests/ontendo.sql` runs in a disposable database containing the existing
lead/coupon schema plus the new migration. It tests deduplication, atomicity, lease
recovery, claim fencing, delayed retries, blocked/sent exclusion, coupon reuse,
and private table/function permissions. Its fixtures roll back.

Checks completed locally: 25 server tests (including 14 Ontendo tests), 46 focused
form/Meta tests, the SQL assertions on PostgreSQL 16, and a Vite production bundle
written to a temporary directory. The full frontend suite had 193 passing and 12
failing tests: missing `IntersectionObserver` in carousel tests, multilingual CMS
revision expectations, and an author-registry expectation. These failures are
outside the Ontendo integration. The frontend TypeScript
check reports existing errors in unrelated tests, `blogHtml`, `Index`, and several
content pages; it does not pass project-wide. Production API acceptance, live
Supabase secrets/schema, scheduler execution, and actual email delivery require
deployment/configuration and were not tested.

## Changed files

- `src/lib/leadService.ts`
- `src/pages/Apply.tsx`
- `src/pages/EmployeeApply.tsx`
- `supabase/config.toml`
- `supabase/functions/submit-lead/index.ts`
- `supabase/functions/submit-lead/README.md`
- `supabase/functions/_shared/ontendo.ts`
- `supabase/functions/ontendo-worker/index.ts`
- `supabase/migrations/20261226010000_ontendo_leads.sql`
- `supabase/setup/ontendo-schedule.sql`
- `supabase/tests/ontendo.test.ts`
- `supabase/tests/ontendo.sql`
- `docs/ONTENDO-INTEGRATION.md`
