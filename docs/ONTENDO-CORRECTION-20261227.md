# Ontendo correction report — December 27, 2026

- Requested: 70 existing leads.
- Corrected: **68**, each with HTTP 201 and the original CRM ID.
- Skipped for missing original keys: **0**.
- Held for review: **2**, because HTTP 201 returned a different CRM ID.
- Pending corrections: **0**.
- All 351 additional answers across 41 records were accepted with their original CRM IDs.

The two mismatches below used the exact original saved submission UUID as their
Idempotency-Key. Every original request field was preserved; only `submitted_at`
and `answers` were added. Their original CRM IDs remain in Supabase, and automatic
retries are blocked. The different returned IDs were not retained, in keeping
with the status-only error logging design. Do not resend these records unchanged.

| Saved submission / original idempotency key | Original Ontendo lead ID |
| --- | --- |
| `0b375e53-2b3f-4cf7-b223-5175287ec98d` | `18e3e24c-e233-400f-8088-e1f6cb5fb328` |
| `fd4d563c-e9cc-4a91-a320-05ca2042d706` | `2103fe98-d0fb-4c2c-9889-2714b1d70c94` |

Ontendo needs to confirm whether those originals were deleted/merged or whether
same-key correction created duplicates. The integration cannot determine that
from the provided POST-only contract. No CRM record was deleted or merged by this
work, and no attempt was made to guess an update/delete endpoint.

A separate, newer submission remains blocked with HTTP 400, as it was before this
correction. It was outside these 70 records and was left unchanged.

The live integration now queues original saved submission times and remaining
form answers on future submissions. The server functions are ACTIVE (`submit-lead`
version 30, `ontendo-worker` version 3). All 305 published website files matched
the tested build. Server tests: 33 passed; focused frontend tests: 40 passed;
server TypeScript and rolled-back database migration rehearsal passed.
No synthetic production lead or repeated notification email was sent.

API acknowledgements and saved delivery state were verified. CRM screen display,
existing stage/owner/notes and the two mismatched remote records could not be read
through the supplied API. No ad-consent behaviour or contact-field mapping changed.

`ONTENDO_API_KEY` remains in Supabase Dashboard → Edge Functions → Secrets.
The changed-file list is in [ONTENDO-INTEGRATION.md](ONTENDO-INTEGRATION.md).
