import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { LOCALIZED_TOOL_SLUGS, NON_DEFAULT_LOCALES } from '../data/i18n';

interface SitemapEntry {
  pathname: string;
  lastmod: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

const INDEXABLE_LOCALES_ENABLED = false;

const LEGAL_PATHS = new Set([
  '/privacy-policy/',
  '/terms-of-service/',
  '/dmca/',
  '/contact/',
]);

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getMetadata(pathname: string): {
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
} {
  if (pathname === '/') {
    return { changefreq: 'daily', priority: '1.0' };
  }
  if (LEGAL_PATHS.has(pathname)) {
    return { changefreq: 'monthly', priority: '0.3' };
  }
  if (pathname.startsWith('/blog/')) {
    return { changefreq: 'weekly', priority: '0.8' };
  }
  return { changefreq: 'weekly', priority: '0.9' };
}

function filePathToRoute(filePath: string): string | null {
  const relative = filePath.replace(/^\.\//, '');
  if (relative.startsWith('_') || relative.includes('/_')) return null;
  if (relative.includes('[') || relative.includes(']')) return null;
  if (relative === '404.astro' || relative.endsWith('/404.astro')) return null;
  if (relative.startsWith('api/')) return null;

  const withoutExt = relative.replace(/\.astro$/, '');
  if (withoutExt === 'index') return '/';
  if (withoutExt.endsWith('/index')) {
    return `/${withoutExt.slice(0, -'/index'.length)}/`;
  }
  return `/${withoutExt}/`;
}

export const GET: APIRoute = async ({ site }) => {
  const origin = site?.toString().replace(/\/$/, '') || 'https://socialstorysaver.com';
  const buildDate = new Date().toISOString().split('T')[0];

  const entriesMap = new Map<string, SitemapEntry>();

  const addEntry = (pathname: string, lastmod: string) => {
    if (entriesMap.has(pathname)) return;
    const { changefreq, priority } = getMetadata(pathname);
    entriesMap.set(pathname, { pathname, lastmod, changefreq, priority });
  };

  // 1. Automatically collect all static .astro pages
  const staticPageModules = import.meta.glob('./**/*.astro');
  for (const filePath of Object.keys(staticPageModules).sort()) {
    const route = filePathToRoute(filePath);
    if (route) {
      addEntry(route, buildDate);
    }
  }

  // 2. Collect all dynamic blog posts from Content Collections
  const posts = await getCollection('blog');
  const sortedPosts = [...posts].sort((a, b) => a.id.localeCompare(b.id));
  for (const post of sortedPosts) {
    const lastmod = post.data.pubDate
      ? post.data.pubDate.toISOString().split('T')[0]
      : buildDate;
    addEntry(`/blog/${post.id}/`, lastmod);
  }

  // 3. Collect dynamic localized routes only when localized indexing is enabled
  if (INDEXABLE_LOCALES_ENABLED) {
    for (const lang of NON_DEFAULT_LOCALES) {
      addEntry(`/${lang}/`, buildDate);
      for (const tool of LOCALIZED_TOOL_SLUGS) {
        addEntry(`/${lang}/${tool}/`, buildDate);
      }
    }
  }

  // Sort deterministically: homepage first, then alphabetical
  const entries = Array.from(entriesMap.values()).sort((a, b) => {
    if (a.pathname === '/') return -1;
    if (b.pathname === '/') return 1;
    return a.pathname.localeCompare(b.pathname);
  });

  const urlNodes = entries
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(`${origin}${entry.pathname}`)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlNodes}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
