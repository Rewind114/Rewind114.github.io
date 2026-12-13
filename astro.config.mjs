import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://rewind114.github.io',
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      wrap: true,
    },
  },
});
