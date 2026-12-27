import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  getHreflangLinks,
  getSwitchLocaleHref,
  isLocalizedBasePath,
  stripLocalePrefix,
} from '../src/data/i18n.ts';
import {
  buildBreadcrumbSchema,
  buildWebsiteSchemas,
  buildToolSchemas,
  normalizeCanonicalUrl,
} from '../src/utils/schema.ts';

describe('Unit tests: src/data/i18n.ts', () => {
  it('strips locale prefixes accurately for en, es, pt, de, hi, ur, ar, tr', () => {
    assert.deepEqual(stripLocalePrefix('/'), { locale: 'en', basePath: '/' });
    assert.deepEqual(stripLocalePrefix('/instagram-story-saver/'), {
      locale: 'en',
      basePath: '/instagram-story-saver',
    });
    assert.deepEqual(stripLocalePrefix('/es/'), { locale: 'es', basePath: '/' });
    assert.deepEqual(stripLocalePrefix('/de/facebook-video-downloader/'), {
      locale: 'de',
      basePath: '/facebook-video-downloader',
    });
    assert.deepEqual(stripLocalePrefix('/ur/youtube-shorts-downloader/'), {
      locale: 'ur',
      basePath: '/youtube-shorts-downloader',
    });
    assert.deepEqual(stripLocalePrefix('/ar/snapchat-story-saver/'), {
      locale: 'ar',
      basePath: '/snapchat-story-saver',
    });
    assert.deepEqual(stripLocalePrefix('/tr/instagram-video-downloader/'), {
      locale: 'tr',
      basePath: '/instagram-video-downloader',
    });
  });

  it('identifies localized vs English-only routes', () => {
    assert.equal(isLocalizedBasePath('/'), true);
    assert.equal(isLocalizedBasePath('/instagram-video-downloader'), true);
    assert.equal(isLocalizedBasePath('/instagram-profile-viewer'), false);
    assert.equal(isLocalizedBasePath('/online-video-downloader'), false);
    assert.equal(isLocalizedBasePath('/youtube-shorts-downloader'), true);
    assert.equal(isLocalizedBasePath('/blog'), false);
    assert.equal(isLocalizedBasePath('/tiktok-to-mp3'), false);
  });

  it('generates bidirectional hreflang links (en, es, pt, de, hi, ur, ar, tr, x-default)', () => {
    const links = getHreflangLinks('/es/tiktok-video-downloader/');
    assert.equal(links.length, 9);
    assert.equal(links[0].hreflang, 'x-default');
    assert.equal(links[0].href, 'https://socialstorysaver.com/tiktok-video-downloader/');
    assert.ok(links.some((l) => l.hreflang === 'de' && l.href.endsWith('/de/tiktok-video-downloader/')));
    assert.ok(links.some((l) => l.hreflang === 'ur' && l.href.endsWith('/ur/tiktok-video-downloader/')));
    assert.ok(links.some((l) => l.hreflang === 'ar' && l.href.endsWith('/ar/tiktok-video-downloader/')));
    assert.ok(links.some((l) => l.hreflang === 'tr' && l.href.endsWith('/tr/tiktok-video-downloader/')));
    assert.deepEqual(getHreflangLinks('/blog/'), []);
  });

  it('computes language switcher target URLs cleanly', () => {
    assert.equal(getSwitchLocaleHref('ar', '/instagram-story-saver/'), '/ar/instagram-story-saver/');
    assert.equal(getSwitchLocaleHref('en', '/es/tiktok-video-downloader/'), '/tiktok-video-downloader/');
    assert.equal(getSwitchLocaleHref('hi', '/blog/'), '/hi/');
    assert.equal(getSwitchLocaleHref('en', '/about/'), '/');
  });
});

describe('Unit tests: src/utils/schema.ts', () => {
  it('normalizes canonical URLs with trailing slashes', () => {
    assert.equal(normalizeCanonicalUrl('/'), 'https://socialstorysaver.com/');
    assert.equal(
      normalizeCanonicalUrl('/instagram-story-saver'),
      'https://socialstorysaver.com/instagram-story-saver/'
    );
    assert.equal(
      normalizeCanonicalUrl('https://socialstorysaver.com/faq'),
      'https://socialstorysaver.com/faq/'
    );
  });

  it('builds valid BreadcrumbList, SoftwareApplication, FAQPage, and Site schemas', () => {
    const bc = buildBreadcrumbSchema([
      { label: 'Home', href: '/' },
      { label: 'FAQ', href: '/faq' },
    ]);
    assert.equal(bc['@type'], 'BreadcrumbList');
    assert.equal(bc.itemListElement.length, 2);
    assert.equal(bc.itemListElement[1].item, 'https://socialstorysaver.com/faq/');

    const toolSchemas = buildToolSchemas({
      name: 'Test Tool',
      description: 'Test Desc',
      url: 'https://socialstorysaver.com/tiktok-video-downloader',
      faqs: [{ question: 'Q1?', answer: 'A1.' }],
      lang: 'en',
    });
    assert.equal(toolSchemas.length, 2);
    assert.equal(toolSchemas[0]['@type'], 'SoftwareApplication');
    assert.equal(toolSchemas[0].inLanguage, 'en');
    assert.equal(toolSchemas[1]['@type'], 'FAQPage');

    const siteSchemas = buildWebsiteSchemas();
    assert.equal(siteSchemas.length, 2);
    assert.equal(siteSchemas[0]['@type'], 'Organization');
    assert.equal(siteSchemas[1]['@type'], 'WebSite');
  });
});
