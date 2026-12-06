# Sample 4 — Embroidered reference copy

final result: passed

## Scope

Faithful visual recreation of https://events.qutum.store/859191 at `/sample-4`.
Existing bride/groom invitations and Samples 2 and 3 are preserved.
Uses locally stored source artwork with provenance in
`public/sample-4/reference/SOURCES.md`. Wedding configuration supplies names,
date, venue and dress code. Cover initials changed to Z & A. Story, blessing
copy and unconfirmed recovery gathering remain clearly sample content.
RSVP is a local demonstration without network submission or persistence.

## Reference comparison

Reference and local hero inspected at the same native 404 × 828 viewport.
Curtains, villa, fountain, roses, panel geometry, green serif typography,
name stack and date positioning match the reference. Personal text differs.
The reference and implementation both retain a 390px portrait canvas on desktop.
Checked the local desktop at 1280 × 800 and restored the viewport afterward.
Reviewed cover, welcome, countdown, ceremony, dress code, attire, story,
timeline, recovery panel, blessing frame, RSVP and garden footer by scrolling.
No broken images or horizontal overflow were found in the portrait check.

Evidence: `design-evidence/sample-4-copy/reference-cover.jpg`,
`reference-hero.jpg`, `source-layout.json`, `local-cover.jpg`, `local-hero.jpg`,
`local-ceremony.jpg`, `local-timeline.jpg`, `local-desktop.jpg`.
These panels fit the inspected portrait width; separate detail crops were
unnecessary. Compare hero captures at equal displayed widths, allowing for
intentional differences in names and date.

## Findings and fixes

Fixed the opening overlay to become transparent as the doors move, revealing
the invitation behind it. Constrained the local RSVP success message so it
stays readable beside the decorative topiary. No remaining blocking visual
findings in the inspected sample.

## Interaction checks

Verified opening, replay and opening again. Selected attending and submitted
the local RSVP, observed the explicit not-sent confirmation, then restored the
form. Countdown updates. Calendar URLs use UTC dates and map links use the
project configuration. Source wedding RSVP was never submitted.

## Automated checks

TypeScript check, regression suite and production build passed. Production
build uses its own output folder to avoid interfering with the live preview.
