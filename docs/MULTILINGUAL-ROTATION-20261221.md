# Rotating language text — December 21, 2026

Owner explicitly confirmed replacing the four language cards, rather than changing the main headline. Replace the card grid with “Lessons in” and a turning line cycling English, हिन्दी (Hindi), اردو (Urdu), ਪੰਜਾਬੀ (Punjabi). The four languages and instructor-availability conditions are unchanged from the December 14 owner confirmation recorded in `docs/MULTILINGUAL-PAGE-20261214.md`; no new service claim, metadata or headline change. Inter remains the page font, with native-script glyph fallback.

CSS drives a 12-second cycle (three seconds per language) through transform/opacity only, avoiding per-frame React state updates or new dependencies. Provide a pause/resume control. Stop playback while offscreen or the document is hidden, with observer/listener cleanup on unmount. Reduced-motion and no-JavaScript views show all four languages as static text. Reserve the display height to avoid moving the form/photo during transitions. Screen readers receive a stable language list instead of repeated announcements.

Remove the now-unused card selection wiring; users still choose/type their language in the existing form. Rotation never changes form input. The existing form submission/CAPTCHA/storage logic is untouched.

Focused rendering and functional verification passed. Publication state: implemented locally. No new editorial claims requiring subject review.


Validation: scoped ESLint passed; isolated build produced 112 routes and 30 blogs, with 1,463 module/preload references verified. Browser checks passed at 320, 390, 768, 1024 and 1440 pixels, including each language phase, a naturally timed full cycle at mobile width, pause/resume, offscreen pause and a simulated document-visibility change. Rotation preserved the entered language and did not move the car-note block or cause horizontal overflow. Reduced-motion and no-JavaScript checks show four static language labels with no rotation controls/animations. Main headline and Inter styling retained; screenshots inspected. No production leads submitted. Other generated page content unchanged after normalizing asset references; 265 new/changed build files selected. CSS/code and browser behaviour were checked; no real-device GPU/frame-rate measurement is claimed.
