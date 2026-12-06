# Sample 2 — design QA

final result: passed

## Scope and evidence

Create a separate, reference-inspired sample at `/sample-2`, preserving the existing
bride/groom routes. This is an adaptation using the project's placeholder wedding
configuration, without RSVP, reserved seats, or guest tracking.

- Source visual truth: https://events.qutum.store/280285
- Source captures: `design-evidence/reference-envelope.jpg`, `design-evidence/reference-hero.jpg`.
- Implementation: http://127.0.0.1:3188/sample-2
- Implementation captures: `design-evidence/sample-2-envelope.jpg`, `design-evidence/sample-2-hero.jpg`, `design-evidence/sample-2-desktop.jpg`.
- Mobile hero comparison used 404 × 828 CSS viewports. Source reported DPR 2;
  local reported DPR 1. Browser screenshot delivery normalizes these images to
  approximately 389 × 797 pixels; compare delivered images at equal width rather
  than treating the source DPR as a 2× visual size difference.
- Also inspected local 390 × 844 and 1440 × 1000 CSS viewports. The saved desktop
  evidence is 483 × 990 pixels, a narrower delivered capture than the live desktop
  viewport; the full desktop composition was inspected live. The invitation is
  intentionally capped at 430px.
- State: envelope closed; envelope opening; opened, looping hero; scrolled letter,
  countdown, schedule, location, families and closing; music muted; video paused;
  replay to sealed state.

## Comparison and findings

Source and implementation hero captures were emitted together in the same browser
comparison call, at matching mobile CSS viewport dimensions. Moving footage is at
different frames; names and dates are intentionally different. Envelope captures
and live views were also inspected. The hero comparison is detailed enough to
read script typography, date placement, calligraphy, flower crops and controls;
separate focused crops were not necessary for this simple invitation.

No remaining P0/P1/P2 findings within this adaptation's scope.

- Typography: Great Vibes display script and Cormorant Garamond body/date preserve
  the reference's calligraphic hierarchy. Longer project schedule labels wrap
  intentionally. Text remains editable HTML.
- Layout: portrait, full-height opening scene, floral overlap, burgundy letter and
  schedule, torn-paper countdown and location, floral closing. The wider desktop
  canvas keeps the invitation centered. No horizontal document overflow observed.
- Colors: deep burgundy #530c20, warm paper #f7f3ee, cream text; matching visual
  direction. Source footage brightness varies with frame and browser rendering.
- Imagery: original reference video and floral/envelope artwork stored locally;
  no broken images. The video reached readyState 4 and played inline after opening.
  Torn edges reuse source geometry, rather than approximate drawn artwork.
- Content: existing project placeholder couple/date/parents/location retained.
  No source guest details or third-party contact links are part of the sample.
  RSVP was intentionally omitted; map and save-date remain functional links.

## Comparison history

1. P2: Next.js development badge covered the music control. Disabled development
   indicators. Post-fix browser actions changed the music button from Mute to Play.
2. P2: Desktop floral images extended outside the narrow invitation canvas.
   Added clipping to the invitation wrapper. Post-fix desktop capture shows flowers
   contained within the portrait canvas.
3. P2: Initial envelope stretched the top flap vertically and made long seams.
   Restored the top flap's shallow proportions and extended the real paper texture
   above it. Post-fix closed-envelope capture shows the seal at the central fold.
4. A production build invalidated assets in the simultaneously running development
   preview. Restarted the development server and opened a fresh browser tab.
   Final fresh-tab console check returned no errors; styles and media loaded.

## Functional verification

- Envelope click reveals invitation; background is inert while sealed.
- Heading receives focus after opening; keyboard focus indicator is visible.
- Music mute changes state; animation pause stops video and decorative movement.
- Scroll cue navigates to invitation; sections reveal during scrolling.
- Countdown updates, UTC calendar URL and map destination inspected.
- Replay returns to top, stops playback and restores the envelope.
- No broken images or horizontal overflow in the final fresh-tab inspection.
- `npm run typecheck`, `npm test`, `npm run build`, and `git diff --check` passed.
- Reduced-motion behavior is implemented, but OS-level reduced-motion preference
  was not changed or interactively emulated. External map/calendar services were
  not submitted to or changed.

## Follow-up polish

- P3: The extended envelope paper texture is softer than the original's upper area.
- Real wedding details remain placeholders until supplied.
- This is a local sample; nothing has been deployed.
