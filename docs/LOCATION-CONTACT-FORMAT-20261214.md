# Location contact format — December 14, 2026

Owner requested the same format wherever location contact details are displayed: location heading, address, timings, phone, email. Headings are exactly “Langford Location:” and “Victoria Location:”. Repeated school names, neighbourhood subtitles and separate directions rows are removed from these blocks; the address itself links to the confirmed map destination.

Evidence: current owner instruction defines presentation. Addresses, shared 9:00 AM–9:00 PM Monday–Sunday hours, phone and email use the November 23 owner-confirmed business records in COMPANY_KNOWLEDGE.md. No operational, pricing, service-area, legal-policy or licence claim is changed. Historical directory citations and prose address mentions remain statements in their original context; the new layout applies to displayed location contact blocks. Navbar place-name links remain concise.

A shared LocationContact component and small branchContactInfo data module supply React displays. The existing branch records and schema derive contact fields from that same data. Static fallback HTML has a matching renderer. Updated surfaces include global footer, contact page, both branch pages, free trial, assessment landing page, paid landing page location sections/footer, ERA location details, policy contact sections and the existing llms.txt business contact section. The three policy contact blocks use a flag rendered from shared location data; policy terms and effective dates are unchanged.

Scope isolated from pending ERA blog drafts/pricing work, blog imagery and login input changes. Build runs in an archive of the current committed source plus only this task's files. No form submissions or external messages are part of verification.

Verification: production build passed with 105 generated route records / 30 blogs. All 1,410 current-build module/preload references exist. Targeted ESLint passed. Static HTML checks verified the heading/address/hours/phone/email order in 207 blocks across 98 pages. A comparison found no unexpected existing-page content changes after accounting for shared footer, branch, ERA and policy contact edits and new asset hashes.

Browser checks cover 11 routes at 320, 390 and 1440 pixels: the two locations, homepage, contact, free trial, assessment and paid landing pages, ERA course and three policy contact sections. Each block is checked for exact heading, five-row order and correct map/tel/mail links, without submitting a form. Admin login is checked at each viewport. Initial 33 page checks passed with no horizontal overflow or render errors. Mobile footer and desktop footer screenshots were inspected; a stretched desktop nav was corrected with self-start alignment, and all 33 final checks passed against that build. The final desktop footer screenshot was inspected.

Limited-edit readiness: **Ready** for verified business-contact presentation, with exact-build and live checks passed. This does not imply a full review of surrounding pages. Publication: **live confirmed** on December 14, 2026, at https://www.shanayasdrivingschool.com/ and the 11 checked routes. No indexing or ranking claim.


## Live release

Source release `1a613a60`, deployment `a5f08d09`, December 14, 2026. The initial file check overlapped hosting propagation; a subsequent complete check verified all 259 published files byte-for-byte with HTTP 200 and correct JavaScript content types. All 8,387 retained/current module references passed in both release worktrees. Live mobile footer screenshot inspected and matches the requested format. All 22 live page/viewport checks passed (11 routes at 390 and 1440 pixels), with correct block order, working link destinations, no horizontal overflow and no render errors. Admin login rendered at both widths. Zero production form submissions. Evidence: `tmp/location-format-20261214/live-checks.json` and `live-assets.json`.
