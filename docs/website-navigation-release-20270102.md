# Navigation release — January 2, 2027

Publication state: **live confirmed**.

The owner authorized testing, fixes and production deployment in this conversation. Release scope is the navigation implementation, requested testimonial tagline, and fixes to the reported test/type-check failures. The release was merged onto current production source `da73a8b1` in an isolated checkout; unrelated workspace edits are excluded.

## Checks performed

- Initial full suite: 388 passed, 3 failed, 8 skipped. The failures were outdated test inputs: author attribution checked `blogPosts` instead of the complete `activeBlogPosts`; CMS revision tests supplied dates older than the current source revision.
- Corrected those fixtures without changing author credits or CMS merge behaviour. All 26 tests in the four affected suites passed on rerun. Combined coverage: **391 passing tests, 8 existing worker integration tests skipped**, no unresolved test failure. Initial full-suite and final rerun logs are retained separately.
- TypeScript check now passes. Removed a duplicate type import, corrected test query/event types and the browser timer type, and used equivalent ES2020-compatible string replacement in four existing modules.
- Scoped navigation ESLint passes. Production and standalone parking builds pass. 149 static routes and 40 blog articles generated with read-only CMS access; published SEO endpoint returned zero overrides, matching current deployment.
- 1,823 built module/preload references verified. Metadata unchanged across 151 comparable HTML pages; no duplicate breadcrumb scripts.
- Browser checks passed at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920px: menus, search, keyboard/Escape/focus, viewport bounds and touch targets. No unexpected JavaScript exceptions.
- Booking journeys passed at 390/1440px: location inference/manual precedence, cart replacement, checkout return, rental promotion details/anchor, breadcrumbs and unpriced-area enquiries. Fixture carts only; no live lead or payment submission.
- Verified the exact requested tagline appears in the production PaidLandingPage bundle.

## Rollout and rollback

Previous production deployment: `602a255cce1e9b132dcf028c144ece3d34fc49c8`.

Publish the isolated source commit to `main` and the verified built overlay to `public_html`. The overlay adds 186 fingerprinted assets and updates 149 HTML pages plus the SEO inventory. No production file is deleted; previous hashed assets remain available to visitors with an older page open. Redirect rules, robots, sitemap, published SEO metadata, Christmas form and standalone parking assets remain unchanged.

If live verification fails, revert this release's deployment commit in the isolated publish worktree and push the revert normally: `git revert <deployment-commit>` followed by `git push origin HEAD:public_html`. Check that the homepage and booking routes serve the previous deployment's entry script. Do not reset or force-push either branch.

Live deployment identifiers and verification will be recorded in `website-navigation-release-20270102.json`.

## Live verification

Source: `1ca85d18ce42432b747791e9b31b4a871024ad23`. Production deployment: `1248200ae947b2c175a7a2f527961151cb5818ac`. Both branches were published together with an atomic push.

Live checks completed January 2, 2027 (Asia/Karachi; exact UTC timestamps in the JSON record): all nine viewport checks and 390/1440px booking journeys pass, without unexpected runtime errors. All 335 checked assets/pages match the release. Two transient asset mismatches during the first HTTP sweep passed exact-hash rechecks; `/driving-lessons-langford/` follows the documented 301 to `/locations/langford/`, whose HTML matches the build. No enquiry, payment or customer email was submitted.

The requested testimonial wording is included: “Real lessons. Patient instructors. Your licence, sooner.” This release does not claim a full editorial review of existing content.

Evidence: [live HTTP checks](navigation-release-20270102/live-http.json), [live viewport checks](navigation-release-20270102/live-responsive.json), [live booking journeys](navigation-release-20270102/live-journeys.json), [desktop screenshot](navigation-release-20270102/live-desktop-menu.png), [mobile screenshot](navigation-release-20270102/live-mobile-menu.png).

Rollback: in a clean checkout of the current production branch, run `git revert 1248200ae947b2c175a7a2f527961151cb5818ac` and `git push origin HEAD:public_html`, then verify the previous entry script and booking routes. No force push is needed.
