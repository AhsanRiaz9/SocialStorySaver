import { defineConfig } from 'astro/config';
import sitemap, { ChangeFreqEnum } from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const SITE_URL = 'https://socialstorysaver.com';
const INDEXABLE_LOCALES_ENABLED = false;
const NON_DEFAULT_LOCALE_RE = /^\/(es|pt|de|hi|ur|ar|tr)(\/|$)/;

const LEGAL_PATHS = new Set([
  '/privacy-policy/',
  '/terms-of-service/',
  '/dmca/',
  '/contact/',
]);

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        if (pathname.startsWith('/api/') || pathname === '/404/' || pathname === '/404') {
          return false;
        }
        if (!INDEXABLE_LOCALES_ENABLED && NON_DEFAULT_LOCALE_RE.test(pathname)) {
          return false;
        }
        return true;
      },
      serialize(item) {
        const pathname = new URL(item.url).pathname;

        if (pathname === '/') {
          item.changefreq = ChangeFreqEnum.DAILY;
          item.priority = 1.0;
        } else if (LEGAL_PATHS.has(pathname)) {
          item.changefreq = ChangeFreqEnum.MONTHLY;
          item.priority = 0.3;
        } else if (pathname.startsWith('/blog/')) {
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
