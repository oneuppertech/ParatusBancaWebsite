import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.paratusbanca.com',
  // Every page is prerendered; only /api/contact runs on the server.
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  // Addresses used by the previous website.
  redirects: { '/about-us': '/about', '/contacts': '/contact' },
  integrations: [sitemap()],
  image: { responsiveStyles: false },
});
