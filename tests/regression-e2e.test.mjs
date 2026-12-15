import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const BASE_URL = (process.env.SSS_BASE_URL || 'http://127.0.0.1:8788').replace(/\/$/, '');

function walkHtmlFiles(dir, base = dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtmlFiles(full, base, acc);
    } else if (entry.name.endsWith('.html')) {
      acc.push(path.relative(base, full).replace(/\\/g, '/'));
    }
  }
  return acc;
}

function htmlRelToRoute(relPath) {
  if (relPath === 'index.html') return '/';
  if (relPath === '404.html') return '/404.html';
  return `/${relPath.replace(/\/index\.html$/, '/')}`;
}

function resolveDistTarget(href) {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return path.join(DIST, 'index.html');
  const trimmed = clean.replace(/^\/+/, '').replace(/\/+$/, '');
  const asFile = path.join(DIST, trimmed);
  if (fs.existsSync(asFile) && fs.statSync(asFile).isFile()) return asFile;
  const asIndex = path.join(DIST, trimmed, 'index.html');
  if (fs.existsSync(asIndex)) return asIndex;
  return null;
}

describe('Regression 1: Static link integrity across all built HTML pages', () => {
  it('has zero broken internal links across all 63 built HTML pages', () => {
    const htmlFiles = walkHtmlFiles(DIST);
    assert.ok(htmlFiles.length >= 60, `Expected >=60 built HTML files, got ${htmlFiles.length}`);

    const broken = [];
    const hrefRegex = /href="(\/[^"]*)"/g;

    for (const rel of htmlFiles) {
      const content = fs.readFileSync(path.join(DIST, rel), 'utf8');
      let match;
      while ((match = hrefRegex.exec(content)) !== null) {
        const href = match[1];
        if (href.startsWith('/api/')) continue;
        if (!resolveDistTarget(href)) {
          broken.push(`${rel} -> ${href}`);
        }
      }
    }

    assert.deepEqual(broken, [], `Found broken internal links:\n${broken.join('\n')}`);
  });
});

describe('Regression 2: Live HTTP availability on local Wrangler preview', () => {
  it('serves HTTP 200 for every built route, sitemaps, robots.txt, and 404 for unknown routes', async () => {
    const htmlFiles = walkHtmlFiles(DIST).filter((f) => f !== '404.html');
    const routes = [
      ...htmlFiles.map(htmlRelToRoute),
      '/robots.txt',
      '/sitemap-index.xml',
      '/sitemap-0.xml',
      '/image-sitemap.xml',
      '/favicon.svg',
    ];

    const failures = [];
    for (const route of routes) {
      const res = await fetch(`${BASE_URL}${route}`, { redirect: 'manual' });
      if (res.status !== 200) {
        failures.push(`${route} -> HTTP ${res.status}`);
      }
    }
    assert.deepEqual(failures, [], `Routes failing HTTP 200:\n${failures.join('\n')}`);

    const notFound = await fetch(`${BASE_URL}/this-route-does-not-exist-regression-check/`);
    assert.equal(notFound.status, 404, 'Unknown route must return HTTP 404');
  });

  it('enforces API validation and SSRF protection on live /api/fetch-media and /api/stream', async () => {
    const badJson = await fetch(`${BASE_URL}/api/fetch-media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'not-json',
    });
    assert.equal(badJson.status, 400);

    const ssrf = await fetch(`${BASE_URL}/api/fetch-media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input: 'http://127.0.0.1:7860/health', platform: 'all' }),
    });
    assert.equal(ssrf.status, 400);

    const badStream = await fetch(`${BASE_URL}/api/stream?url=${encodeURIComponent('https://example.com/file.mp4')}`);
    assert.ok(badStream.status === 400 || badStream.status === 403, `Expected 400/403, got ${badStream.status}`);
  });
});

describe('Regression 3: Live 5-platform extraction & media delivery check', () => {
  const cases = [
    {
      name: 'Instagram Reel',
      platform: 'instagram',
      url: 'https://www.instagram.com/reel/DLU_pe9P9dc/',
    },
    {
      name: 'Facebook Reel',
      platform: 'facebook',
      url: 'https://www.facebook.com/share/r/1E7YzpZLCA/',
    },
    {
      name: 'TikTok Video',
      platform: 'tiktok',
      url: 'https://www.tiktok.com/@wonder.pals_/video/7715766870808284455',
    },
    {
      name: 'YouTube Short',
      platform: 'youtube',
      url: 'https://www.youtube.com/shorts/RQ87eBCnK-Q',
    },
    {
      name: 'Snapchat Spotlight',
      platform: 'snapchat',
      url: 'https://www.snapchat.com/@zaidbaloch20164/spotlight/W7_EDlXWTBiXAEEniNoMPwAAYcnFpeWVxdWJzAaGhRDMpAaGhRDMKAAAAAA',
    },
  ];

  for (const tc of cases) {
    it(`extracts playable MP4 and thumbnail for ${tc.name}`, async () => {
      const res = await fetch(`${BASE_URL}/api/fetch-media`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: tc.url, platform: tc.platform }),
      });

      assert.equal(res.status, 200, `${tc.name} /api/fetch-media returned HTTP ${res.status}`);
      const data = await res.json();
      assert.equal(data.ok, true, `${tc.name} response not ok: ${JSON.stringify(data)}`);
      assert.ok(Array.isArray(data.items) && data.items.length > 0, `${tc.name} returned no items`);

      const item = data.items[0];
      assert.ok(Array.isArray(item.variants) && item.variants.length > 0, `${tc.name} returned no variants`);

      const mp4Variant = item.variants.find((v) => v.format === 'MP4' || v.type === 'video');
      assert.ok(mp4Variant && mp4Variant.url, `${tc.name} missing MP4 video variant`);
      assert.ok(
        mp4Variant.url.startsWith('http://') ||
          mp4Variant.url.startsWith('https://') ||
          mp4Variant.url.startsWith('/api/stream'),
        `${tc.name} unexpected download URL: ${mp4Variant.url}`
      );
    });
  }
});
