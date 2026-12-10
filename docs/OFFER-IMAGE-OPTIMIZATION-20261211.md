# Offer image optimization — December 11, 2026

## Baseline and scope

The owner requested optimization of the six live promotional images. Preserve subjects, colours, transparent cutouts, framing, card copy, order, prices, links, carousel behaviour and accessibility. This is asset compression and responsive delivery, not regenerated artwork.

Browser resource profiling: all six current 480px WebP images total 273,604 bytes at desktop DPR 1. Desktop DPR 2, mobile DPR 2/3 and tablet DPR 2 select the 800px files, totalling 657,464 bytes. Both sets occupy 931,068 bytes. Original encoding quality was 88. Source PNGs and original WebP backups are retained locally for comparison and rollback.

Controlled baseline: 4 Mbps download, 150 ms latency, cache disabled, six desktop DPR-2 images fetched and decoded concurrently; three warmups followed by ten samples. Median 1,494 ms; sample p95/p99 1,528 ms. Decoded RGBA footprint 11,520,000 bytes. These are controlled image-transfer measurements, not production page LCP. Evidence: `tmp/offers-image-optimization-20261211/baseline.json`, `baseline-files.json`, `benchmark-baseline.json` and screenshots.

| Opportunity | Impact | Confidence | Effort | Score |
| --- | --- | --- | --- | --- |
| AVIF delivery with compressed WebP fallback | 4 | 5 | 2 | 10 |
| Add smaller responsive widths for desktop card dimensions | 3 | 5 | 2 | 7.5 |

## Change 1: image encoding

Compared WebP quality 72/78 and AVIF quality 55/65 at actual card display sizes. Selected AVIF 65 with 4:4:4 colour and WebP 78, preserving source resolution. Both formats retain transparency. WebP alpha is lossless; AVIF colour and alpha compression are lossy, so image checksums are intentionally different and pixel-identical output is not claimed. Visual review covers faces, fabric, cars and edge integration on white.

Ordering preserved: yes, existing offer data order. Tie-breaking unchanged: not applicable. Floating point/RNG: not applicable to UI behaviour; codec pixel differences are expected. Golden output: existing card text, links, dimensions, borders, backgrounds, range indicator and overflow state captured per viewport/DPR for exact comparison after implementation. Rollback: revert the isolated encoding commit; original assets remain available.

Encoding verification: golden text/geometry/style hashes match exactly at all five viewport/DPR combinations. Original image SHA-256 checks remain unchanged. New 480px AVIF set is 134,132 bytes; 800px AVIF set 312,938 bytes (51.0% / 52.4% reductions). WebP fallbacks total 203,796 / 469,528 bytes. Desktop screenshot and trial/mock-test comparison images visually inspected. Controlled median transfer+decode fell from 1,494 ms to 805 ms; sample p95/p99 807 ms. Decoder footprint is unchanged in this first step. Encoder settings: AVIF quality 65, 4:4:4, speed 8; WebP quality 78, method 4, exact transparency. No content/interaction changes.

## Change 2: responsive image widths

Added 320px and 640px candidates alongside 480px/800px, using the same selected encoders. Desktop now selects 320px at DPR 1 and 640px at DPR 2; the tested phones/tablet retain 800px for density. Intrinsic aspect ratio, CSS cropping, card ordering, links, lazy loading and dimensions are unchanged. Tie-breaking/floating-point/RNG are not applicable; browser format/density selection is intentional. Three golden output files pass `shasum -a 256 -c golden_checksums.txt` with identical text, links, geometry, styles and overflow. Pixel-identical lossy images are not claimed. Rollback this responsive-size commit independently of the encoding commit.

| Six images | Before | After | Reduction |
| --- | ---: | ---: | ---: |
| Desktop, DPR 1 | 273,604 B | 73,937 B | 73.0% |
| Desktop, DPR 2 | 657,464 B | 213,129 B | 67.6% |
| Phone, DPR 2/3; tablet, DPR 2 | 657,464 B | 312,938 B | 52.4% |

Final controlled DPR-2 desktop median transfer+decode: 599 ms; sample p95/p99 603 ms. Decoded RGBA footprint falls 36%, from 11,520,000 to 7,372,800 bytes. These results cover six-image transfer/decoding under the stated controlled network, not whole-page speed. All six images were explicitly loaded for comparison. Only the browser-selected format/size is requested in normal use.

Final desktop screenshot inspected. WebP fallback decoding and focus navigation passed at 390 and 1440px. ESLint and whitespace checks passed. Asset settings, hashes and measurements: `docs/assets/offer-image-optimization-20261211.json`.

## Publication verification

**Live confirmed**, December 11, 2026, at https://www.shanayasdrivingschool.com/#offers . Encoding commit `11bdebb2`, responsive sizing commit `0a56df93`, build `5befd149`, deployment `7eb549eb`. Isolated production build and 104-route static generation passed; unrelated pending source edits were excluded. Mirrored 524 files with only stale hashed bundles removed. All 59 checked live files match the build, including every optimized AVIF/WebP asset.

Live browser profiling verified all five viewport/DPR combinations select the expected image formats and widths, with exactly six image requests and the same byte totals as the local measurements. Text, links, card geometry, styling and overflow states match the local golden outputs. No production forms or payments were submitted. Evidence: `tmp/offers-image-release-20261211/live.json`, `live-files.json`, screenshots and build log. Optimization is complete for these six images; no overall page-speed score or pixel-lossless encoding claim is made.
