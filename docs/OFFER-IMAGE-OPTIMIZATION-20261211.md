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
