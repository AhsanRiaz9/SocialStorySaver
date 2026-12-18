import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

const EXPECTED_HTML_PAGES = [
  'index.html',
  'online-video-downloader/index.html',
  'instagram-video-downloader/index.html',
  'instagram-story-saver/index.html',
  'instagram-story-viewer/index.html',
  'instagram-profile-viewer/index.html',
  'instagram-highlights-downloader/index.html',
  'instagram-reels-downloader/index.html',
  'tiktok-video-downloader/index.html',
  'tiktok-to-mp3/index.html',
  'tiktok-slideshow-downloader/index.html',
  'tiktok-story-downloader/index.html',
  'facebook-video-downloader/index.html',
  'facebook-reels-downloader/index.html',
  'facebook-story-downloader/index.html',
  'facebook-to-mp3/index.html',
  'snapchat-story-saver/index.html',
  'snapchat-story-viewer/index.html',
  'snapchat-spotlight-downloader/index.html',
  'youtube-shorts-downloader/index.html',
  'youtube-shorts-to-mp4/index.html',
  'youtube-shorts-to-mp3/index.html',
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

const TOOL_PAGES = [
  'index.html',
  'online-video-downloader/index.html',
  'instagram-video-downloader/index.html',
  'instagram-story-saver/index.html',
  'instagram-story-viewer/index.html',
  'instagram-profile-viewer/index.html',
  'instagram-highlights-downloader/index.html',
  'instagram-reels-downloader/index.html',
  'tiktok-video-downloader/index.html',
  'tiktok-to-mp3/index.html',
  'tiktok-slideshow-downloader/index.html',
  'tiktok-story-downloader/index.html',
  'facebook-video-downloader/index.html',
  'facebook-reels-downloader/index.html',
  'facebook-story-downloader/index.html',
  'facebook-to-mp3/index.html',
  'snapchat-story-saver/index.html',
  'snapchat-story-viewer/index.html',
  'snapchat-spotlight-downloader/index.html',
  'youtube-shorts-downloader/index.html',
  'youtube-shorts-to-mp4/index.html',
  'youtube-shorts-to-mp3/index.html',
];

const EXPECTED_IMAGES = [
  'story-saver-hero-preview.png',
  'instagram-story-saver-guide.png',
  'tiktok-no-watermark-guide.png',
  'facebook-video-downloader-guide.png',
  'snapchat-story-saver-guide.png',
  'youtube-shorts-downloader-guide.png',
];

describe('Built Astro output, SEO schemas, and sitemaps', () => {
  it('generates all 52 expected English static HTML pages in dist/', () => {
    for (const relPath of EXPECTED_HTML_PAGES) {
      const fullPath = path.join(DIST, relPath);
      assert.equal(fs.existsSync(fullPath), true, `Missing built page: ${relPath}`);
    }
  });

  it('generates valid sitemaps, image-sitemap.xml, robots.txt, and PNG assets', () => {
    const robots = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
    assert.match(robots, /Sitemap:\s*https:\/\/socialstorysaver\.com\/sitemap-index\.xml/);
    assert.match(robots, /Sitemap:\s*https:\/\/socialstorysaver\.com\/image-sitemap\.xml/);
    assert.match(robots, /User-agent:\s*OAI-SearchBot/);
    assert.match(robots, /User-agent:\s*PerplexityBot/);
    assert.match(robots, /User-agent:\s*ClaudeBot/);
    assert.match(robots, /User-agent:\s*Google-Extended/);

    const llmsTxt = fs.readFileSync(path.join(DIST, 'llms.txt'), 'utf8');
    assert.match(llmsTxt, /# SocialStorySaver \(SSS\)/);
    assert.match(llmsTxt, /https:\/\/socialstorysaver\.com\/instagram-story-saver\//);
    assert.match(llmsTxt, /contact@socialstorysaver\.com/);

    const llmsFullTxt = fs.readFileSync(path.join(DIST, 'llms-full.txt'), 'utf8');
    assert.match(llmsFullTxt, /Complete LLM & AI Search Reference/);
    assert.match(llmsFullTxt, /Published Creator Guides & Tutorials \(21 Articles\)/);

    const sitemapIndex = fs.readFileSync(path.join(DIST, 'sitemap-index.xml'), 'utf8');
    assert.match(sitemapIndex, /sitemap-0\.xml/);

    const sitemapZero = fs.readFileSync(path.join(DIST, 'sitemap-0.xml'), 'utf8');
    assert.match(sitemapZero, /https:\/\/socialstorysaver\.com\/instagram-story-saver\//);
    assert.match(sitemapZero, /<priority>1\.0<\/priority>/);
    assert.doesNotMatch(sitemapZero, /\/404/, '404 page must not appear in sitemap-0.xml');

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

  it('includes canonical, og:image, WebApplication + FAQPage JSON-LD, and visual guides on every tool page', () => {
    for (const relPath of TOOL_PAGES) {
      const html = fs.readFileSync(path.join(DIST, relPath), 'utf8');
      assert.match(html, /<link rel="canonical" href="https:\/\/socialstorysaver\.com\//, `${relPath} missing canonical`);
      assert.match(html, /<meta property="og:image" content="https:\/\/socialstorysaver\.com\/images\//, `${relPath} missing og:image`);
      assert.match(html, /"@type":"WebApplication"/, `${relPath} missing WebApplication schema`);
      assert.match(html, /"@type":"FAQPage"/, `${relPath} missing FAQPage schema`);
      assert.match(html, /<img src="\/images\//, `${relPath} missing visual guide image`);
      assert.match(html, /href="\/instagram-story-saver"/, `${relPath} missing Instagram tab link`);
      assert.match(html, /href="\/tiktok-video-downloader"/, `${relPath} missing TikTok tab link`);
      assert.match(html, /href="\/facebook-video-downloader"/, `${relPath} missing Facebook tab link`);
      assert.match(html, /href="\/snapchat-story-saver"/, `${relPath} missing Snapchat tab link`);
      assert.match(html, /href="\/youtube-shorts-downloader"/, `${relPath} missing YT Shorts tab link`);
    }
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
        `${relPath} canonical must end with trailing slash to match sitemap-0.xml`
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

  it('generates all 77 localized /es/, /pt/, /de/, /hi/, /ur/, /ar/, /tr/ pages with bidirectional hreflang and RTL', () => {
    const locales = ['es', 'pt', 'de', 'hi', 'ur', 'ar', 'tr'];
    const localizedSlugs = [
      '',
      'instagram-video-downloader',
      'instagram-story-saver',
      'instagram-reels-downloader',
      'instagram-story-viewer',
      'instagram-profile-viewer',
      'tiktok-video-downloader',
      'facebook-video-downloader',
      'snapchat-story-saver',
      'youtube-shorts-downloader',
      'online-video-downloader',
    ];

    const sitemapZero = fs.readFileSync(path.join(DIST, 'sitemap-0.xml'), 'utf8');
    const homeHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
    assert.match(homeHtml, /hreflang="x-default" href="https:\/\/socialstorysaver\.com\/"/);
    assert.match(homeHtml, /hreflang="es" href="https:\/\/socialstorysaver\.com\/es\/"/);
    assert.match(homeHtml, /hreflang="de" href="https:\/\/socialstorysaver\.com\/de\/"/);
    assert.match(homeHtml, /hreflang="ur" href="https:\/\/socialstorysaver\.com\/ur\/"/);
    assert.match(homeHtml, /hreflang="ar" href="https:\/\/socialstorysaver\.com\/ar\/"/);
    assert.match(homeHtml, /hreflang="tr" href="https:\/\/socialstorysaver\.com\/tr\/"/);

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
        assert.match(html, /hreflang="x-default"/, `${relPath} missing hreflang x-default`);
        assert.match(html, /hreflang="en"/, `${relPath} missing hreflang en`);
        assert.match(html, /"@type":"WebApplication"/, `${relPath} missing WebApplication schema`);
        assert.match(html, /"@type":"FAQPage"/, `${relPath} missing FAQPage schema`);

        const expectedUrl = slug
          ? `https://socialstorysaver.com/${lang}/${slug}/`
          : `https://socialstorysaver.com/${lang}/`;
        assert.ok(sitemapZero.includes(expectedUrl), `sitemap-0.xml missing ${expectedUrl}`);
      }
    }
  });
});
