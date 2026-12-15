import { defineConfig } from 'astro/config';
import sitemap, { ChangeFreqEnum } from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Replace with your live production domain before deploying
const SITE_URL = 'https://socialstorysaver.com';

const LEGAL_PATHS = new Set([
  '/privacy-policy/',
  '/terms-of-service/',
  '/dmca/',
  '/contact/',
]);

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/api/') && !page.includes('/404'),
      serialize(item) {
        const pathname = new URL(item.url).pathname;
        item.lastmod = new Date().toISOString();

        if (pathname === '/') {
          item.changefreq = ChangeFreqEnum.DAILY;
          item.priority = 1.0;
        } else if (LEGAL_PATHS.has(pathname)) {
          item.changefreq = ChangeFreqEnum.MONTHLY;
          item.priority = 0.4;
        } else if (pathname.startsWith('/blog')) {
          item.changefreq = ChangeFreqEnum.WEEKLY;
          item.priority = 0.8;
        } else {
          item.changefreq = ChangeFreqEnum.WEEKLY;
          item.priority = 0.9;
        }
        return item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
