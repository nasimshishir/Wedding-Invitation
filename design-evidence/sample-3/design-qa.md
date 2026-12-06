# Sample 3 — The Marigold Courtyard: design QA

final result: passed

## Scope

Standalone reference-inspired Holud sample at `/sample-3`. Existing bride/groom
invitations and Sample 2 remain intact. The home page gains one link. Names,
parents, date and venue remain shared placeholders; the Holud timeline is sample
copy. The reference venue photograph is illustrative scenery, not verified venue
photography. No RSVP, guest counts, seat reservation, tracking or data writes.

## Evidence and comparison

- Source: https://events.qutum.store/243765
- Source truth: `design-evidence/sample-3/reference-hero.jpg`.
- Final mobile implementation: `design-evidence/sample-3/sample-hero.jpg`.
- Timeline: `design-evidence/sample-3/sample-timeline.jpg`.
- Desktop: `design-evidence/sample-3/sample-desktop.jpg`.
- Matched hero comparison: 404 × 828 CSS pixels; source DPR 2 and local DPR 1.
  The browser normalizes delivered screenshots; source and sample were emitted
  together at equal delivered widths in one comparison call. No density-based
  differences were treated as layout defects.
- Also inspected local 390 × 844 and 1440 × 1000 CSS viewports.
- Compared state: envelope opened, hero visible, names/date rendered, decorative
  motion paused for inspection. Different names and month are intentional.
- Full-view comparison covered garlands, Bengali title, date, umbrellas, pots,
  couple, carpet and floral lower border. At these dimensions those individual
  regions are readable, so separate crops were unnecessary.

## Findings and fixes

No remaining P0/P1/P2 findings within this adaptation's scope.

1. Initial P2: global image max-width shrank decorative layers wider than the
   portrait canvas; the garlands and floral arch ended early. Set max-width:none
   on decorative layers. Final matched hero comparison shows full-width garlands
   and florals, and the countdown arch surrounds its content.
2. Initial P2: illustration layers used cover fitting where the source used contain.
   Updated parasols, pots, sign, Bengali lettering, arch, beads and dhol illustration
   to contain. Final source/sample comparison shows comparable proportions.
3. The browser connection stalled while creating the local preview. Restored the
   connection, opened the existing blank tab, and completed visual verification.
   This was a tooling interruption, not an application defect.

## Required fidelity surfaces

- Typography: Great Vibes for the editable names and display headings, Cormorant
  Garamond for date/body/timeline; real source title artwork remains image-based.
  Source EB Garamond countdown digits are approximated with the project's existing
  Cormorant font. This minor font variation is accepted for the separate sample.
- Spacing/layout: source-derived layered portrait hero, floral arch countdown,
  white venue section, alternating illustrated timeline and airy details. Centered
  430px maximum card on desktop; no horizontal document overflow detected.
- Colors: pale yellow, marigold gold, magenta, leaf green and soft rose retained.
- Imagery: real locally stored source assets, with separate editable HTML content.
  No broken images detected. The opening reuses the previously stored paper flaps
  and adds the gold seal from this reference. No recorded reference music copied.
- Content: shared placeholder couple details; demo Holud schedule; optional attire
  palette. Map and calendar use configured values. Reference names, contacts,
  terms, RSVP backend, gifts copy and branding were not included.

## Interaction and engineering checks

- Seal opens the envelope; background is inert while sealed; focus moves to title.
- Sound toggles from Mute music to Play music.
- Pause toggles state; computed animation-play-state reported paused on decorative
  layers. Replay restores sealed state and returns to the top.
- Scroll cue navigates to countdown; lower sections reveal on scroll.
- Map and calendar destinations inspected; no external forms submitted.
- Fresh preview console inspection returned no errors.
- Zero broken images and no horizontal overflow at the inspected sizes.
- TypeScript, regression tests and production build passed. A final CSS alignment
  correction was typechecked and visually verified in the running dev preview.
- git diff --check passed.

## Follow-up polish and limitations

- P3: existing Cormorant digits differ slightly from the reference EB Garamond.
- Reduced-motion CSS/logic is implemented; OS settings were not changed to test it.
- No publishing or deployment was performed.
- Previous Sample 2 report: `design-evidence/sample-2-qa.md`.
