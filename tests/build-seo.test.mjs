import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

const EXPECTED_HTML_PAGES = [
  'index.html',
  'instagram-story-saver/index.html',
  'instagram-video-downloader/index.html',
  'tiktok-video-downloader/index.html',
  'facebook-video-downloader/index.html',
  'snapchat-story-saver/index.html',
  'youtube-shorts-downloader/index.html',
  'blog/index.html',
  'blog/download-instagram-stories-without-them-knowing/index.html',
  'blog/clean-ssstik-sssinstagram-alternative-without-popups/index.html',
  'blog/how-to-download-snapchat-spotlight-videos-without-watermark/index.html',
  'blog/how-to-view-public-snapchat-stories-anonymously-without-account/index.html',
  'blog/how-to-save-youtube-shorts-to-gallery-iphone-android/index.html',
  'blog/youtube-shorts-not-downloading-fixes/index.html',
  'blog/how-to-download-facebook-reels-iphone-android-pc/index.html',
  'blog/how-to-download-facebook-stories-before-24-hours/index.html',
  'blog/how-to-save-tiktok-without-watermark-iphone-android/index.html',
  'blog/tiktok-slideshow-and-mp3-audio-guide/index.html',
  'blog/instagram-reels-stories-growth-monetization-guide/index.html',
  'blog/tiktok-creator-rewards-monetization-repurposing-guide/index.html',
  'blog/youtube-shorts-growth-monetization-rpm-guide/index.html',
  'blog/facebook-reels-video-monetization-growth-blueprint/index.html',
  'blog/snapchat-spotlight-public-profile-growth-monetization-guide/index.html',
  'blog/is-content-creation-still-worth-it-in-2027/index.html',
  'blog/socialstorysaver-vs-storysaver-snapinsta-snaptik-savefrom/index.html',
  'blog/best-video-format-reels-tiktok-shorts-mp4-vs-webm-vs-mov/index.html',
  'blog/how-to-repurpose-one-short-video-across-5-platforms/index.html',
  'blog/how-people-earn-money-from-video-clipping-shorts-reels-tiktok/index.html',
  'blog/best-instagram-downloader-viewer-alternatives-igram-fastdl-inflact-dolphin-radar/index.html',
  'about/index.html',
  'how-it-works/index.html',
  'faq/index.html',
  'sitemap/index.html',
  'privacy-policy/index.html',
  'terms-of-service/index.html',
  'dmca/index.html',
  'contact/index.html',
];

const RETIRED_SLUGS = [
  'online-video-downloader',
  'instagram-story-viewer',
  'instagram-profile-viewer',
  'instagram-highlights-downloader',
  'instagram-reels-downloader',
  'tiktok-to-mp3',
  'tiktok-slideshow-downloader',
  'tiktok-story-downloader',
  'facebook-reels-downloader',
  'facebook-story-downloader',
  'facebook-to-mp3',
  'snapchat-story-viewer',
  'snapchat-spotlight-downloader',
  'youtube-shorts-to-mp4',
  'youtube-shorts-to-mp3',
];

const TOOL_PAGES = [
  'index.html',
  'instagram-story-saver/index.html',
  'instagram-video-downloader/index.html',
  'tiktok-video-downloader/index.html',
  'facebook-video-downloader/index.html',
  'snapchat-story-saver/index.html',
  'youtube-shorts-downloader/index.html',
];

const EXPECTED_IMAGES = [
  'story-saver-hero-preview.png',
  'instagram-story-saver-guide.png',
  'tiktok-no-watermark-guide.png',
  'facebook-video-downloader-guide.png',
  'snapchat-story-saver-guide.png',
  'youtube-shorts-downloader-guide.png',
];

describe('Built Astro output, SEO schemas, redirects, and sitemaps', () => {
  it('generates all 37 expected English static HTML pages and retires the 15 merged doorway pages', () => {
    for (const relPath of EXPECTED_HTML_PAGES) {
      const fullPath = path.join(DIST, relPath);
      assert.equal(fs.existsSync(fullPath), true, `Missing built page: ${relPath}`);
    }
    for (const slug of RETIRED_SLUGS) {
      assert.equal(
        fs.existsSync(path.join(DIST, slug, 'index.html')),
        false,
        `Retired doorway page should not exist in dist/: ${slug}`
      );
    }

    const redirects = fs.readFileSync(path.join(DIST, '_redirects'), 'utf8');
    for (const slug of RETIRED_SLUGS) {
      assert.match(redirects, new RegExp(`^/${slug}/\\s+/.*\\s+301$`, 'm'), `Missing 301 rule for /${slug}/`);
      assert.match(redirects, new RegExp(`^/${slug}\\s+/.*\\s+301$`, 'm'), `Missing 301 rule for /${slug}`);
    }
  });

  it('generates clean sitemaps, robots.txt, PNG assets, and pauses ad/service-worker scripts', () => {
    const robots = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
    assert.match(robots, /Sitemap:\s*https:\/\/socialstorysaver\.com\/sitemap\.xml/);
    assert.match(robots, /Sitemap:\s*https:\/\/socialstorysaver\.com\/image-sitemap\.xml/);
    assert.match(robots, /User-agent:\s*OAI-SearchBot/);
    assert.match(robots, /User-agent:\s*PerplexityBot/);
    assert.match(robots, /User-agent:\s*ClaudeBot/);
    assert.match(robots, /User-agent:\s*Google-Extended/);

    assert.equal(fs.existsSync(path.join(DIST, 'sw.js')), false, 'sw.js must be removed during recovery');
    const homeHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
    assert.doesNotMatch(homeHtml, /monetag|n6wxm|nap5k|5gvci|al5sm/i, 'Ad scripts must be paused during recovery');

    const llmsTxt = fs.readFileSync(path.join(DIST, 'llms.txt'), 'utf8');
    assert.match(llmsTxt, /# SocialStorySaver \(SSS\)/);
    assert.match(llmsTxt, /https:\/\/socialstorysaver\.com\/instagram-story-saver\//);
    assert.match(llmsTxt, /contact@socialstorysaver\.com/);

    const llmsFullTxt = fs.readFileSync(path.join(DIST, 'llms-full.txt'), 'utf8');
    assert.match(llmsFullTxt, /Complete LLM & AI Search Reference/);
    assert.match(llmsFullTxt, /Published Creator Guides & Tutorials \(21 Articles\)/);

    assert.equal(
      fs.existsSync(path.join(DIST, 'sitemap-index.xml')),
      false,
      'Legacy nested sitemap-index.xml must not exist'
    );
    assert.equal(
      fs.existsSync(path.join(DIST, 'sitemap-0.xml')),
      false,
      'Legacy nested sitemap-0.xml must not exist'
    );

    const sitemapXml = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
    assert.match(sitemapXml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
    assert.match(sitemapXml, /https:\/\/socialstorysaver\.com\/instagram-story-saver\//);
    assert.match(sitemapXml, /<priority>1\.0<\/priority>/);
    assert.match(sitemapXml, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
    assert.doesNotMatch(sitemapXml, /\/404/, '404 page must not appear in sitemap.xml');
    for (const slug of RETIRED_SLUGS) {
      assert.doesNotMatch(
        sitemapXml,
        new RegExp(`/${slug}/`),
        `Retired 301 slug must not appear in sitemap.xml: ${slug}`
      );
    }

    assert.equal(fs.existsSync(path.join(DIST, '404.html')), true, 'Missing custom 404.html');
    const headersFile = fs.readFileSync(path.join(DIST, '_headers'), 'utf8');
    assert.match(headersFile, /X-Content-Type-Options:\s*nosniff/);
    assert.match(headersFile, /\/images\/\*/);

    const imageSitemap = fs.readFileSync(path.join(DIST, 'image-sitemap.xml'), 'utf8');
    assert.match(
      imageSitemap,
      /xmlns:image="http:\/\/www\.google\.com\/schemas\/sitemap-image\/1\.1"/
    );
    for (const imgName of EXPECTED_IMAGES) {
      assert.match(imageSitemap, new RegExp(`/images/${imgName}`));
      assert.equal(
        fs.existsSync(path.join(DIST, 'images', imgName)),
        true,
        `Missing PNG asset: ${imgName}`
      );
    }
  });

  it('includes canonical, og:image, SoftwareApplication + FAQPage JSON-LD, visual guides, and deep unique content on core hubs', () => {
    for (const relPath of TOOL_PAGES) {
      const html = fs.readFileSync(path.join(DIST, relPath), 'utf8');
      assert.match(html, /<link rel="canonical" href="https:\/\/socialstorysaver\.com\//, `${relPath} missing canonical`);
      assert.match(html, /<meta property="og:image" content="https:\/\/socialstorysaver\.com\/images\//, `${relPath} missing og:image`);
      assert.match(html, /"@type":"SoftwareApplication"/, `${relPath} missing SoftwareApplication schema`);
      assert.match(html, /"@type":"FAQPage"/, `${relPath} missing FAQPage schema`);
      assert.match(html, /<img src="\/images\//, `${relPath} missing visual guide image`);
      assert.match(html, /href="\/instagram-story-saver\/"/, `${relPath} missing Instagram tab link`);
      assert.match(html, /href="\/tiktok-video-downloader\/"/, `${relPath} missing TikTok tab link`);
      assert.match(html, /href="\/facebook-video-downloader\/"/, `${relPath} missing Facebook tab link`);
      assert.match(html, /href="\/snapchat-story-saver\/"/, `${relPath} missing Snapchat tab link`);
      assert.match(html, /href="\/youtube-shorts-downloader\/"/, `${relPath} missing YT Shorts tab link`);

      if (relPath !== 'index.html') {
        const mainHtml = (html.match(/<main[^>]*>([\s\S]*?)<\/main>/) || [])[1] || '';
        const plainWords = mainHtml
          .replace(/<script[\s\S]*?<\/script>/g, ' ')
          .replace(/<style[\s\S]*?<\/style>/g, ' ')
          .replace(/<[^>]+>/g, ' ')
          .trim()
          .split(/\s+/).length;
        assert.ok(
          plainWords >= 650,
          `${relPath} should have >=650 words in <main> for deep content differentiation (got ${plainWords})`
        );
      }
    }
  });

  it('enforces zero internal links to non-trailing-slash or retired 301 paths across English pages', () => {
    const errors = [];
    const retiredSet = new Set(RETIRED_SLUGS.map((s) => `/${s}`));

    for (const relPath of EXPECTED_HTML_PAGES) {
      const html = fs.readFileSync(path.join(DIST, relPath), 'utf8');
      for (const m of html.matchAll(/href="(\/[^"#?]*)"/g)) {
        const href = m[1];
        if (href === '/' || href.startsWith('/_astro/') || /\.[a-z0-9]+$/i.test(href)) {
          continue;
        }
        if (!href.endsWith('/')) {
          errors.push(`${relPath} has non-trailing-slash internal link: ${href}`);
        }
        const clean = href.replace(/\/+$/, '');
        if (retiredSet.has(clean)) {
          errors.push(`${relPath} links to retired 301 URL: ${href}`);
        }
      }
    }

    assert.deepEqual(errors, [], `Internal link audit failures:\n${errors.join('\n')}`);
  });

  it('enforces trailing-slash canonicals, Organization/WebSite on /, BreadcrumbList on all sub-pages, and complete Article schema', () => {
    const homeHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
    assert.match(homeHtml, /"@type":"Organization"/);
    assert.match(homeHtml, /"@type":"WebSite"/);
    assert.match(homeHtml, /<link rel="canonical" href="https:\/\/socialstorysaver\.com\/">/);

    const subPages = EXPECTED_HTML_PAGES.filter((p) => p !== 'index.html');
    for (const relPath of subPages) {
      const html = fs.readFileSync(path.join(DIST, relPath), 'utf8');
      assert.match(
        html,
        /<link rel="canonical" href="https:\/\/socialstorysaver\.com\/[^"]+\/">/,
        `${relPath} canonical must end with trailing slash to match sitemap.xml`
      );
      assert.match(html, /aria-label="Breadcrumb"/, `${relPath} missing visual Breadcrumbs nav`);
      assert.match(html, /"@type":"BreadcrumbList"/, `${relPath} missing BreadcrumbList JSON-LD`);
    }

    const articleHtml = fs.readFileSync(
      path.join(DIST, 'blog/download-instagram-stories-without-them-knowing/index.html'),
      'utf8'
    );
    assert.match(articleHtml, /"@type":"Article"/);
    assert.match(articleHtml, /"publisher":/);
    assert.match(articleHtml, /"mainEntityOfPage":/);
    assert.match(articleHtml, /"image":/);
  });

  it('marks the 49 localized pages noindex and excludes them from sitemap.xml during English recovery', () => {
    const locales = ['es', 'pt', 'de', 'hi', 'ur', 'ar', 'tr'];
    const localizedSlugs = [
      '',
      'instagram-video-downloader',
      'instagram-story-saver',
      'tiktok-video-downloader',
      'facebook-video-downloader',
      'snapchat-story-saver',
      'youtube-shorts-downloader',
    ];

    const sitemapXml = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');

    for (const lang of locales) {
      for (const slug of localizedSlugs) {
        const relPath = slug ? `${lang}/${slug}/index.html` : `${lang}/index.html`;
        const fullPath = path.join(DIST, relPath);
        assert.equal(fs.existsSync(fullPath), true, `Missing localized page: ${relPath}`);

        const html = fs.readFileSync(fullPath, 'utf8');
        const expectedDir = lang === 'ar' || lang === 'ur' ? 'rtl' : 'ltr';
        assert.match(
          html,
          new RegExp(`<html lang="${lang}" dir="${expectedDir}">`),
          `${relPath} missing lang/dir attributes`
        );
        assert.match(html, /<meta name="robots" content="noindex, follow">/, `${relPath} should be noindex during recovery`);
        assert.doesNotMatch(html, /<link rel="canonical"/, `${relPath} should omit canonical when noindex`);
        assert.match(html, /"@type":"SoftwareApplication"/, `${relPath} missing SoftwareApplication schema`);
        assert.match(html, /"@type":"FAQPage"/, `${relPath} missing FAQPage schema`);

        const expectedUrl = slug
          ? `https://socialstorysaver.com/${lang}/${slug}/`
          : `https://socialstorysaver.com/${lang}/`;
        assert.equal(sitemapXml.includes(expectedUrl), false, `sitemap.xml must exclude noindex ${expectedUrl}`);
      }
    }
  });
});
