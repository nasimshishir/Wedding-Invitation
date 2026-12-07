# Invitation opening and music control fixes

final result: passed

## Scope

Remove initial/click focus rectangles on active sample opening buttons;
add a wax-seal break before opening the original and Samples 2/3 envelopes;
remove separate animation play/pause controls; use one labelled Play music /
Stop music button where background audio already exists. Samples 4 and 5
remain without background audio. Existing designs and invitation routes remain.

## Visual verification

Source issue: user-provided screenshot showing a rectangular gold focus outline
around Sample 3’s opening control. Final browser verification at the native
404 × 828 CSS viewport (no viewport override) showed the intact seal without
that rectangle. Reload kept BODY as the active element and computed opening
button outline style `none`. Checked the same arrival state in Samples 2, 4, 5.

Evidence in `design-evidence/control-fixes/`: `seal-no-border.jpg`,
`seal-breaking.jpg`, `music-button.jpg`. Observed the broken seal halves in
Samples 2/3 and the original groom sample before the doors/flaps moved.
Their reduced-motion path skips fragment movement and shortens opening.

The artwork, type and section layout were not redesigned. Focus feedback for
keyboard users uses subtle brightness on these controls, without a rectangle.

## Interactions

- Original and Samples 2/3: opening completes after seal break; no repeated clicks
  can restart opening while the button is disabled.
- Sample 3: Stop → Play → Stop updated the button labels correctly.
- Sample 2: Stop changed the button to Play music; the muted courtyard video
  stayed playing. Only one music control and replay were present.
- Sample 5: no motion/animation play button remains. Scrolling and decorative
  animation continue automatically, respecting reduced-motion preferences.
- No captured console errors/warnings in the original opening check.

## Audio regression checks

Mock Web Audio tests verify that Stop cancels audible and future scheduled
notes, removes the interval, prevents layered playback loops, cancels delayed
resume after Stop, reports blocked playback correctly, and closes on unmount.
Browser interaction checks verify the visible Play/Stop labels; audio output
was not independently recorded or measured with a microphone.

## Validation

TypeScript, existing invitation regressions, new audio regressions and optimized
production build passed. No remaining blocking findings in this correction.
