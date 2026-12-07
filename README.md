# Wedding invitation

An ivory and champagne floral invitation built with Next.js, React, Tailwind CSS,
and Framer Motion. The current design has an animated gatefold seal, keepsake flip
card, scratch reveal, countdown, schedule, maps, calendar export, and optional RSVP
workflow. The next visual redesign will be based on supplied references.

## Local development

```sh
npm install
cp .env.example .env.local
npm run dev
```

Open `/invite/karim-uncle` or `/invite/farhana-apu` for sample invitations.
Set a private `HOST_PASSCODE` in `.env.local` to use `/dashboard`; family-specific
passcodes enable their own portals. There are no built-in dashboard passwords.
Local samples work without a signing secret in development only.

Customize names, date, venue, schedule, attire and contacts in
`src/config/wedding.ts`. The current values are placeholders, including the Hijri
date, which must be verified for the actual event.

## Private invitation links

Set `INVITE_SIGNING_SECRET` to a random value (`openssl rand -hex 32`) before
production use. Copy complete links from the dashboard: each includes a signed
`?token=...` value. A guessed household slug alone cannot open the invitation or
change its RSVP. Shared links can still be used by anyone they are forwarded to;
this is a lightweight invitation link, not a guest identity verification system.
Changing the signing secret invalidates existing links. Invitations request no
search indexing and no referrer sharing.

The home page’s design samples at `/sample-2`, `/sample-3` and `/sample-4` are
public previews. Personalized household invitations require signed dashboard links
in production. Personal sharing previews include text but no custom OG
image. Do not put personal credentials in public repository files.

## Google Sheets (only if retaining guest management)

Create a separate spreadsheet for each family. In each one:

1. Open Extensions → Apps Script and paste `google-apps-script/Code.gs`.
2. In Project Settings → Script Properties, add `API_SECRET` with a random secret.
   Use the same secret in both projects and in the website's `GOOGLE_SCRIPT_SECRET`.
3. Run `setupWeddingSheets()` to create `Guest List` and `Respond List`.
4. Deploy a Web app executing as you, accessible to Anyone. All data requests are
   authenticated POSTs; unauthenticated requests cannot read or change guests.
5. Set `GOOGLE_SCRIPT_URL_GROOM` and `GOOGLE_SCRIPT_URL_BRIDE` to their `/exec` URLs.

After updating an existing Apps Script, publish a new deployment version too.
Previously deployed code does not update automatically. The old spreadsheet
`inviteUrl` column is no longer generated: use the website dashboard's signed
links. Existing unsigned links must be replaced. Keep slugs unique across families.
The optional legacy `GOOGLE_SCRIPT_URL` supports a single groom-side sheet only.

Production writes require Google Sheets. Without it, sample invitations can still
be viewed with valid signed links, but saves explicitly fail rather than claiming
to persist data in temporary server memory. Development uses atomic JSON writes
and serializes mutations within one process; this is not multi-server storage.

## Behavior and limits

- An open is counted after the guest opens the seal, once per page mount.
- RSVP updates are logged in Sheets and headcounts are capped to reserved seats.
- Blessing taps animate locally; there is no invented total or saved blessings wall.
- Passcode failures are throttled per process (10 attempts / 15 minutes). For a
  public multi-instance deployment, configure an IP rate limit at the hosting proxy.
- Guest management remains available pending the redesign; there is no need to
  configure Sheets if the final invitation does not collect responses.

## Checks

```sh
npm run typecheck
npm test
npm run build
```

Regression tests cover signed access, dashboard roles/throttling, calendar time,
local persistence/concurrent updates, cross-family collisions, production save
failure, and Apps Script authorization. They use temporary test data.

## Second sample — The Burgundy Garden

Open `/sample-2` for the standalone cinematic invitation inspired by
https://events.qutum.store/280285. It does not replace either personalized invitation.
The sample uses the shared placeholder wedding configuration and has no guest
tracking, reserved-seat flow, RSVP form, or database dependency.

The envelope opens into a looping courtyard video, layered floral arrangements,
burgundy sections, torn-paper countdown, schedule, venue link and family introduction.
Music is the existing synthesized ambient chime; the reference song is not included.
A single Play music / Stop music control handles audio. Reduced-motion preferences disable
autoplay and decorative movement. A replay button reopens the envelope.

Reference imagery is stored locally in `public/sample-2`; see its `SOURCES.md`.

## Third sample — The Marigold Courtyard

Open `/sample-3` for the standalone Holud invitation inspired by
https://events.qutum.store/243765. Marigold garlands, Bengali lettering, a layered
illustrated couple, floral countdown arch and alternating illustrated timeline
follow the reference's visual direction. It preserves the other samples.

Names, parents, date and location use the shared placeholder wedding configuration;
the Holud timeline is demonstration copy specific to this sample. The venue image
is reference scenery, not a verified photograph of the configured venue. There
is no RSVP form, guest tracking, reservation or database dependency. Music uses
the existing synthesized chime. A Play music / Stop music button and replay control are included.
Artwork provenance is in `public/sample-3/SOURCES.md`. The white envelope reuses
the locally stored paper flaps from Sample 2 with this reference's gold seal.

## Fourth sample — Sage Embroidered Invitation

Open `/sample-4` for the faithful recreation of https://events.qutum.store/859191.
This replaces the earlier Sage & Silk experiment on this route. Original source
artwork, portrait section geometry, EB Garamond/Cormorant/Cinzel type, embroidered
frames, villa, swans, pearl borders, sage gatefold and footer garden are retained.

Names, dates, venue, attire and ceremony times use the project's placeholders.
Personal story text and additional-gathering details remain neutral placeholders.
The reference gift frame contains Duas & Blessings copy. RSVP is an interactive
local preview: it validates and displays a sample acknowledgement, sends nothing,
and saves no guest information. The reference's social contacts and terms are
not represented as this wedding's contacts. A source credit is included.

Artwork provenance is in `public/sample-4/reference/SOURCES.md`. The cover image
was edited only to personalize the central initials to Z & A, preserving alpha.
To avoid collisions between local previews, set `WEDDING_BUILD_DIR` to an isolated
`.next-*` directory when starting an additional Next.js development server.

## Original bride and groom previews

Public previews are available at `/sample-1/groom` and `/sample-1/bride`,
and linked on the production homepage. They reuse the original invitation
with synthetic sample guest details. Opening is not tracked; RSVP changes
are local to the page and never submitted or saved. Private `/invite/[slug]`
routes continue to require signed links in production.

## Fifth sample — Mahadi & Fahmida

Open `/sample-5` for the invitation converted from the supplied
`Add a subheading.pdf`. It keeps the original sepia flower photography, taupe
paper colour, couple and family names, venue, 26 December 2026 date, programme,
dress code, parking and contact. The full Bismillah replaces the PDF’s incomplete
Arabic heading. Photos are extracted assets, not a screenshot of the PDF.

The page adds a photo-panel opening, hero zoom, gentle photo parallax, scroll
reveals, a keyboard-accessible photo viewer, map search and local ICS download
(1:30–5 PM Bangladesh time). Decorative motion follows scrolling; reduced-motion preferences
are respected. The mobile layout reflows the two programme columns for reading.
No guest tracking or RSVP is included. Earlier samples are preserved.

## Invitation opening and music controls

Opening buttons are not automatically focused on arrival and do not show a
rectangular focus/click border. Keyboard focus remains indicated by subtle
brightness. Wax seals on the original and envelope samples split into two
pieces before the doors/flaps open. Replaying restores the intact seal.

Samples with existing ambient audio use one labelled **Play music / Stop music**
button. There is no separate animation play button; decorative motion is automatic
and respects reduced-motion preferences. Stopping music cancels audible and
scheduled notes immediately. Samples without audio do not show a music control.

Sample 5’s main couple photo has a raised perspective frame. Mouse movement
gently tilts it on desktop; scrolling supplies depth motion on touch devices.
The original image and colours are retained. Reduced-motion preferences disable
the tilt and parallax.

## Phone-responsive scenes in Sample 5

All photo planes, flower backgrounds and the expanded gallery viewer respond to
a shared motion input. On touch devices, tap **Enable 3D motion**, allow motion
access if the browser asks, then gently tilt the phone. The first valid reading
centres the view on the current holding position. **Center view** recalibrates;
**Disable phone motion** removes the sensor listener and returns to scrolling.

Foreground photographs and backgrounds use different depths and opposing
movement. Desktop pointer and scroll effects work without sensor permission.
Sensor support requires HTTPS and a compatible browser/device. Permission denial
or missing sensor events display an honest scroll fallback, not a false active
state. Reduced-motion preferences disable device and decorative motion. Sensor
readings remain in memory on the device and are not stored or transmitted.

Regression tests cover calibration, portrait/landscape rotation, angle wrap,
bounded movement, denied/blocked access, and unavailable or insecure contexts.
A real phone tilt check is still required for device-specific acceptance.

## Supplied depth map for the first couple photograph

The couple-spinning photo before Reception Venue now uses the supplied
`IMG_7601-depth-grayscale-4096x2731.png` as depth data. A WebGL renderer traces
the depth image and reprojects photograph pixels according to their distance.
Its rectangular frame has no CSS rotation or whole-image tilt. The existing
phone-motion permission, calibration, pointer and scroll input drive the view.

Photo and depth textures share identical 1800×1200 dimensions and UV crop.
Movement is deliberately bounded to reduce stretching at silhouettes: the
single source photo does not contain the background hidden behind the couple.
The original photo appears if WebGL or either texture fails, during context
loss, or when reduced motion is enabled. Drawing is capped around 30 fps,
limited to visible scenes, and textures/buffers/listeners are cleaned up.
Other photographs retain their existing effects until matching maps are supplied.
