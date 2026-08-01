// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://grazingconcepts.africa',
  output: 'static',
  integrations: [sitemap()],
  vite: {
    // JSDoc cast avoids a spurious type clash between Astro's bundled Vite and
    // the top-level Vite that @tailwindcss/vite is typed against. Runtime is fine.
    plugins: /** @type {any} */ ([tailwindcss()]),
  },
  image: {
    // Allow astro:assets to optimise the verified Unsplash sources used as gap-fillers.
    domains: ['images.unsplash.com'],
  },
});
