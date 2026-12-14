# Mahadi & Fahmida — Wedding Invitation

An independent Next.js application containing only the royal parchment invitation (Sample Six). The wedding invitation is the homepage `/`; there is no sample gallery, dashboard, RSVP database, or dependency on the original project. All artwork, handwritten fonts and background music are included locally.

## Run locally

Use Node.js 20.9 or newer and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3001. The existing sample gallery can continue on port 3000.

```sh
npm run typecheck
npm run build
npm start
```

The wax seal opens the parchment and starts music from that interaction. The viewer can pause or resume music. Handwriting, portrait drawing, reduced-motion support and the roll-up animation are included.

## Deploy as a new Vercel project

Either copy this entire folder to a new repository (then use its repository root), or import the current repository into a **new Vercel project** and set **Root Directory** to `standalone/mahadi-fahmida`. Keep the option to include source files outside the root directory disabled. This folder contains everything the app needs.

- Framework: Next.js (also declared in `vercel.json`).
- Install command: `npm ci`.
- Build command: `npm run build`.
- Output directory: leave the Next.js default.
- Add your chosen domain in the new project's Settings > Domains.
- Set environment variable `SITE_URL` to your full final address, for example `https://your-wedding-domain.com`, with no `/sample-6` path. Set it for Production, then redeploy so metadata uses that domain.

No secrets, backend credentials, external font services or database are required. If `SITE_URL` is omitted, Vercel's production project hostname is used; locally it defaults to http://localhost:3001. Setting `SITE_URL` explicitly is recommended for a custom domain. The title, canonical URL, Open Graph URL, and share image URL are rendered in the HTML for link-preview crawlers. The site remains excluded from search indexing, like the original invitation; this does not block social preview metadata.

## Share preview

Title: **Mahadi & Fahmida — Wedding Invitation**.

The 1200 × 630 share image is `public/invitation/share-preview.png`. Open Graph and Twitter large-image metadata point to this file on the configured domain. Messaging platforms control the final presentation and may cache an old preview; after deploying a replacement, use their refresh tools or share the URL with a fresh query string.

To regenerate the artwork from the included images and fonts:

```sh
npm run preview:image
```

## Edit the invitation

- `src/components/RoyalScrollInvitation.tsx`: names, family details, date, venue, map, phone and programme.
- `src/components/RoyalScrollInvitation.module.css`: parchment, typography and animations.
- `src/app/layout.tsx`: share title and description.
- `src/lib/site-url.ts`: canonical domain resolution.
- `public/invitation/`: artwork and fonts; source notes included.
- `public/music/thousand-years.mp3`: the supplied background music.

Changing the event details also requires updating the share description and regenerating the share image, whose text lives in `scripts/generate-share-preview.cjs`.
