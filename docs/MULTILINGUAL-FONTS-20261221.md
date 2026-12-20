# Multilingual page font correction — December 21, 2026

Owner requested the existing site font family. `tailwind.config.ts` and `src/site-fonts.css` confirm Space Grotesk headings and Inter body text. Removed the redesigned page’s Georgia/serif overrides and italic styling. Heading accents now inherit the site heading face and weight; the English language label and car-note heading use Space Grotesk. Native-script labels keep the existing script-capable fallback. No text, form behaviour, pricing, availability or metadata changes.

This supersedes the Georgia accent in the December 20 design notes. Focused typography/layout verification passed; publication pending. No new font assets or dependencies.


Checks completed: production build passed (112 routes, 30 pre-rendered blogs); 1,463 module/preload references verified. Browser checks at 320, 390, 768, 1024 and 1440 pixels confirmed loaded Space Grotesk/Inter fonts, normal heading accents, no horizontal overflow, an unbroken English language label, working language selection, optional fields and form anchor. Mobile and desktop screenshots inspected. The generated-page comparison found no other-page content changes. Whitespace check passed. No new unit tests or production form submissions for this CSS-only change. 264 new/changed build files selected; historical assets retained.
