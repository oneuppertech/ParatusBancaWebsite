// Packs three greyscale earth maps into one texture: R = city lights, G = land mask, B = relief.
// Usage: node scripts/pack-earth.mjs <dir with earth-night.jpg, earth-water.png, earth-topology.png>
// Source maps: NASA imagery (public domain) as distributed in the `three-globe` npm package.
import sharp from 'sharp';
const dir = process.argv[2];
const W = 2048, H = 1024;
const grey = (f) => sharp(`${dir}/${f}`).removeAlpha().resize(W, H, { fit: 'fill' }).greyscale().raw().toBuffer();
const [night, water, topo] = await Promise.all(['earth-night.jpg', 'earth-water.png', 'earth-topology.png'].map(grey));
const out = Buffer.alloc(W * H * 3);
for (let i = 0; i < W * H; i++) {
  out[i * 3] = night[i];
  out[i * 3 + 1] = 255 - water[i];
  out[i * 3 + 2] = topo[i];
}
await sharp(out, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 80, smartSubsample: true }).toFile('public/globe/earth.webp');
