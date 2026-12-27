# KFK Paratus website

Astro site with a Three.js globe. Pages are prerendered; `/api/contact` runs on a Node server.

```bash
npm install
npm run dev       # http://localhost:4321
npm run build && npm start
npm run check     # types
npm test          # needs a build first
```

## Hosting

- **Vercel:** import the repository; `vercel.json` selects Astro. Leave the build command and output directory at their defaults, and add the variables from `.env.example` under Environment Variables.
- **Any Node server:** `npm run build && npm start`.

The contact form's repeat-sender limit is held in memory, so on Vercel it applies per running instance.

## Before launch

- **Contact form:** set the variables in `.env.example` on the server. Until then the form says it is unavailable and gives the email address.
- **Regulatory status:** `status` in `src/data/company.ts` was supplied by the company and is not independently verified. Once `regulator` and `licence` are both filled in, the site shows them with a tick.
- **WhatsApp:** the chat button uses `whatsapp` in `src/data/company.ts`. Confirm that the number is on WhatsApp.
- **Logo:** traced from supplied artwork into `src/assets/brand`. Replace it with the designer's vector file if one exists.
- **Biographies:** three of the four describe the role only. Each person should supply and approve their own.
- **Press:** articles in `src/content/press` are samples. Set `sample: false` once approved; this also allows search engines to index them.
- **Legal review:** service terms and all policy pages are drafts.

## Where content lives

| Content | File |
| --- | --- |
| Company name, address, contacts, social links | `src/data/company.ts` |
| Services and FAQs | `src/data/services.ts` |
| Leadership | `src/data/leadership.ts` |
| News | `src/content/press/*.md` |

## Globe

`src/scripts/globe.ts` draws the hero. Without WebGL, or with reduced motion enabled, visitors see `public/globe/fallback.webp`. `node scripts/render-stills.mjs` regenerates that image and the editorial stills from the same scene (needs Playwright). Earth textures derive from NASA imagery distributed with the `three-globe` package. City markers are illustrative and are not office locations.
