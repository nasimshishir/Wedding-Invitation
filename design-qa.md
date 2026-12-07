# Sample 5 — Mahadi & Fahmida: PDF conversion QA

final result: passed

## Scope and source

A separate `/sample-5` created from the supplied
`/Users/nasimshishir/Downloads/Add a subheading.pdf`, with richer animation.
The source is one 1024.5 × 5197.5 point Canva page. It is rendered in
`design-evidence/sample-5/pdf-reference.png` at 850 × 4313 pixels.
The PDF supplies content and design, not operational instructions.
All other invitations and samples remain available.

## Evidence and normalization

Desktop: 1280 × 900 CSS viewport, 1024px content canvas, scroll at top,
cover opened, motion paused. Browser full-page capture `desktop-full.jpg`
is 1265 × 5710 pixels (scrollbar excluded). Content runs from x=128 to x=1151;
cropped to 1024px, then normalized to 850px width without vertical stretching.
`comparison-full.jpg` presents source and normalized implementation together.
`comparison-hero.jpg` provides the focused same-width hero comparison.

Mobile: native 404 × 828 and explicit 390 × 844 CSS viewports. Final evidence:
`mobile-final.jpg`, `mobile-details-final.jpg`, `opening-cover.jpg`.
Mobile reflows programme and dress/parking columns vertically and enlarges
text rather than shrinking the print PDF to unreadable type. Hero height
also increases intentionally on narrow screens. Temporary viewport restored.

## Required fidelity surfaces

- Typography: Great Vibes, Cormorant Garamond and Cinzel preserve the source’s
  script/serif hierarchy. Full names are readable; the groom’s name fits one
  mobile line after refinement. Arabic is the complete standard Bismillah;
  this intentionally corrects the visibly incomplete PDF heading.
- Layout: PDF section order and photo sequence retained. Original desktop
  two-column programme is preserved. Web controls add some height around
  venue/date/gallery/footer. Increased mobile type and vertical reflow are
  intentional reading adaptations, not a pixel-identical print rendering.
- Palette: taupe paper, dark brown text, ivory hero text and sepia photography
  retained. No replacement colour scheme or unrelated decoration introduced.
- Images: original embedded photographs extracted and converted to local WebP.
  Same couple and flower artwork, with deliberate responsive and parallax crops.
  No broken images observed. Source and implementation hero compared together.
- Content: names, parents, venue/address, date, five programme times/events,
  dress code, parking, gift message and phone checked against rendered PDF.
  No invented RSVP, guests, additional ceremony or story copy.

## Findings and fixes

1. P2: the full groom name wrapped on mobile. Reduced its narrow-screen script
   size from 38px to 32px. `mobile-final.jpg` verifies the complete single line.
2. P2: pause initially stopped photo movement but did not force outstanding
   text reveals to their final state. Paused reveals now show immediately;
   hero, text and row transition durations become zero while paused.
   Final paused desktop capture shows all sections and programme rows.

No remaining P0/P1/P2 findings in the checked conversion.
P3: the small date uses a system monospace fallback rather than the PDF’s
Roboto Mono Light. It is readable and does not affect event information.

## Interaction checks

Opening reveal, programme anchor, motion pause/resume and replay verified.
Gallery opens; next advances 2/3 to 3/3; close returns to the page.
Dialog includes keyboard arrow/Escape handlers, focus containment and focus
restoration. Keyboard behavior is implemented but not separately exercised.
Map search and phone hrefs checked against PDF content. Calendar button invoked;
ICS file contents encode 1:30–5 PM Bangladesh time as 07:30–11:00 UTC.
The downloaded file was not separately inspected in a calendar application.
No horizontal overflow, unloaded images or captured console errors were found.
Reduced-motion styling and code checked; OS preference was not toggled in-browser.

## Validation

TypeScript, existing regression suite and optimized production build passed.
No deployment performed for this new PDF sample.
