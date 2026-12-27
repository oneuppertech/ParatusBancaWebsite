// Renders the static globe fallback and the editorial stills from the live globe scene, so all imagery matches.
// Needs Playwright with Chromium. Usage: node scripts/render-stills.mjs [name…]
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)('playwright');

const shots = {
  // The no-WebGL / loading fallback: transparent, same framing as the live hero.
  fallback: { w: 1200, h: 1200, out: 'public/globe/fallback.webp', o: { bare: true, time: 7 } },
  'west-africa': { w: 1600, h: 1100, o: { lon: 4, lat: 8, extent: 1.25, offset: [0.12, -0.1], time: 9, orbits: false } },
  horizon: { w: 1600, h: 1100, o: { lon: 20, lat: 30, extent: 1.5, offset: [0.35, -0.82], time: 14 } },
  atlantic: { w: 1600, h: 1100, o: { lon: -34, lat: 22, extent: 1.7, offset: [0.2, -0.25], time: 21 } },
  'gulf-asia': { w: 1600, h: 1100, o: { lon: 72, lat: 20, extent: 1.5, offset: [-0.2, -0.15], time: 4 } },
  orbit: { w: 1600, h: 1100, o: { lon: 40, lat: -8, extent: 2.1, offset: [0.6, 0.1], time: 33 } },
  europe: { w: 1600, h: 1100, o: { lon: 12, lat: 38, extent: 1.15, offset: [0, 0], time: 17, orbits: false } },
};
const only = process.argv.slice(2);
const server = await createServer({ configFile: false, root: process.cwd(), server: { port: 4599 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [name, { w, h, o, out }] of Object.entries(shots)) {
  if (only.length && !only.includes(name)) continue;
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('console', (m) => m.type() === 'error' && console.error(name, m.text()));
  await page.goto(`http://localhost:4599/scripts/stills/index.html#${encodeURIComponent(JSON.stringify(o))}`);
  await page.waitForFunction(() => /ready|error/.test(document.title), null, { timeout: 60000 });
  console.log(name, await page.title());
  const png = await page.screenshot({ omitBackground: Boolean(o.bare) });
  await sharp(png).webp({ quality: 84, alphaQuality: 90 }).toFile(out ?? `src/assets/stills/${name}.webp`);
  await page.close();
}
await browser.close();
await server.close();
