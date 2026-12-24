import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://stealthinator16.github.io',
  base: '/indian-constitutional-law-dashboard',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
