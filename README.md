# Paratus Banca website

Astro site with a Three.js globe. Pages are prerendered; `/api/contact` runs on a Node server.

```bash
npm install
npm run dev       # http://localhost:4321
npm run build && npm start
npm run check     # types
npm test          # needs a build first
```

## Before launch

- **Contact form:** set the variables in `.env.example` on the server. Until then the form says it is unavailable and gives the email address.
- **Logo:** `src/components/Logo.astro` is a typeset wordmark. The previous site had no logo file.
- **Red:** `--red` in `src/styles/global.css` is the working `#C8102E` from the brief. The globe's lighter red is set in `src/scripts/globe.ts`.
- **Press:** articles in `src/content/press` are samples. Set `sample: false` once approved; this also allows search engines to index them.
- **Legal review:** service terms, Privacy Policy and Terms and Conditions are drafts.

## Where content lives

| Content | File |
| --- | --- |
| Company name, address, contacts, social links | `src/data/company.ts` |
| Services and FAQs | `src/data/services.ts` |
| Leadership | `src/data/leadership.ts` |
| News | `src/content/press/*.md` |

## Globe

`src/scripts/globe.ts` draws the hero. Without WebGL, or with reduced motion enabled, visitors see `public/globe/fallback.webp`. `node scripts/render-stills.mjs` regenerates that image and the editorial stills from the same scene (needs Playwright). Earth textures derive from NASA imagery distributed with the `three-globe` package. City markers are illustrative and are not office locations.
