# Multilingual page font switching — December 21, 2026

The owner observed an initial font followed by a different one. Investigation compared actual rendered homepage and multilingual H1 fonts using Chromium’s CSS.getPlatformFontsForNode, with a controlled delay of Space Grotesk requests to expose the transition.

The homepage hero explicitly sets `fontFamily: "Inter, sans-serif"` in `src/pages/Index.tsx`; its H1 uses Inter before and after font readiness. The theme config’s generic heading face is Space Grotesk, which the previous correction mistakenly treated as the homepage reference. The multilingual heading requested Space Grotesk and rendered Helvetica Bold while waiting, then switched to Space Grotesk when that file arrived. Evidence: `tmp/multilingual-font-stability-20261221/diagnosis.json`.

Correction: set this page’s font family to Inter and have headings/accents/language label/car note inherit it. Reuse the existing preloaded self-hosted Inter file, without adding a font or changing other pages. This supersedes the earlier Space Grotesk decision for this page. Native scripts retain platform glyph fallback. Normal fallback rendering remains possible while Inter itself downloads on a slow connection; the unwanted late switch to a different family is removed.

No public wording, metadata, form logic or business claims changed. Focused rendering verification passed. Publication state: live confirmed December 21, 2026 at https://www.shanayasdrivingschool.com/multilingual-driving-lessons/.


Validation: isolated build passed (112 routes, 30 blogs; 1,463 module/preload references). Five viewport checks (320, 390, 768, 1024, 1440) confirmed Inter in computed heading/body styles and actual platform-rendered H1 glyphs. A load-time sampler recorded only Inter for the page heading, and no Space Grotesk font requests occurred. Language selection, optional form fields, return-to-form anchor and no-overflow checks passed. Mobile/desktop screenshots inspected. No other generated page content changed after normalizing rebuilt asset filenames. No form submissions or new unit tests for this CSS-only correction.

Live verification passed at 390px and 1440px: actual H1 glyphs render with Inter, sampled heading styles remain Inter, and no Space Grotesk request occurs. All 264 published files returned HTTP 200 and matched the build bytes, with correct JavaScript MIME types. Source release `8d7a6462`; deployment `951e3f72`. The retained build verifies 18,468 module/preload references. No production leads submitted.
