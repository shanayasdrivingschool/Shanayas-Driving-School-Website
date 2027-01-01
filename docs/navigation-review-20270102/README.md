# Navigation review evidence

Local implementation reviewed January 2, 2027; not deployed. See [completion report](../website-navigation-optimization-20270102.md).

- `responsive-results.json`: nine viewport widths, menu bounds/overflow, desktop and mobile search, keyboard controls, mobile touch targets and scroll lock.
- `booking-journeys.json`: inferred/manual areas, cart and checkout edits, rental anchor and offer terms, unpriced enquiries and breadcrumb/canonical checks at 390px and 1440px.
- `static-metadata.json`: metadata comparison with the preceding routing build.
- `source-hashes.json` and `changed-files.json`: task files compared with the pre-task snapshot.
- Text files: check summaries and pre-existing diagnostic evidence. Full test logs remain in `/private/tmp/nav-tests-final.txt` and `/private/tmp/nav-baseline-tests.txt` in this workspace.

## Repeat browser checks

Build the Vite application and static pages into a local directory, then run `NAVIGATION_BUILD_DIR=/absolute/build/path node docs/navigation-review-20270102/check-responsive.mjs` and the same command with `check-journeys.mjs`. These scripts use macOS Google Chrome in isolated temporary profiles, localhost ports 8097/8098 and debugging ports 9337/9338. They block external HTTPS requests and never submit a live form or payment. They are Chromium viewport checks, not physical iPhone/Safari validation.
