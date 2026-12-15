import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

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

describe('Deep Site Audit: Uniqueness, Assets, JSON-LD, Dates & Hreflang', () => {
  const indexableFiles = walkHtmlFiles(DIST).filter((f) => f !== '404.html');

  it('has unique title, unique meta description, and exactly one <h1> on every indexable page', () => {
    assert.ok(indexableFiles.length >= 62, `Expected >=62 indexable pages, got ${indexableFiles.length}`);

    const titles = new Map();
    const descs = new Map();
    const errors = [];

    for (const rel of indexableFiles) {
      const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
      const titleMatch = html.match(/<title>([^<]+)<\/title>/);
      const descMatch = html.match(/<meta name="description" content="([^"]+)"/);
      const h1Count = [...html.matchAll(/<h1\b/g)].length;

      if (!titleMatch) {
        errors.push(`Missing <title>: ${rel}`);
      } else {
        const title = titleMatch[1].trim();
        if (titles.has(title)) {
          errors.push(`Duplicate <title>: ${rel} matches ${titles.get(title)} ("${title}")`);
        } else {
          titles.set(title, rel);
        }
      }

      if (!descMatch) {
        errors.push(`Missing meta description: ${rel}`);
      } else {
        const desc = descMatch[1].trim();
        if (descs.has(desc)) {
          errors.push(`Duplicate meta description: ${rel} matches ${descs.get(desc)}`);
        } else {
          descs.set(desc, rel);
        }
      }

      if (h1Count !== 1) {
        errors.push(`Expected 1 <h1>, found ${h1Count}: ${rel}`);
      }
    }

    assert.deepEqual(errors, [], `SEO uniqueness / H1 audit failures:\n${errors.join('\n')}`);
  });

  it('has zero missing <img> or og:image assets and all 10 blog PNGs indexed in image-sitemap.xml', () => {
    const errors = [];
    for (const rel of indexableFiles) {
      const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
      for (const m of html.matchAll(/<img[^>]+src="(\/[^"]+)"/g)) {
        const target = path.join(DIST, m[1].replace(/^\/+/, ''));
        if (!fs.existsSync(target)) {
          errors.push(`Missing <img> target: ${rel} -> ${m[1]}`);
        }
      }
      const og = (html.match(/property="og:image" content="https:\/\/socialstorysaver\.com(\/[^"]+)"/) || [])[1];
      if (!og) {
        errors.push(`Missing og:image: ${rel}`);
      } else if (!fs.existsSync(path.join(DIST, og.replace(/^\/+/, '')))) {
        errors.push(`Missing og:image file: ${rel} -> ${og}`);
      }
    }

    const blogImgDir = path.join(DIST, 'images', 'blog');
    assert.equal(fs.existsSync(blogImgDir), true, 'Missing dist/images/blog directory');
    const blogPngs = fs.readdirSync(blogImgDir).filter((f) => f.endsWith('.png'));
    assert.ok(blogPngs.length >= 20, `Expected >=20 blog PNGs, got ${blogPngs.length}`);

    const imageSitemap = fs.readFileSync(path.join(DIST, 'image-sitemap.xml'), 'utf8');
    for (const png of blogPngs) {
      if (!imageSitemap.includes(`/images/blog/${png}`)) {
        errors.push(`image-sitemap.xml missing /images/blog/${png}`);
      }
    }

    assert.deepEqual(errors, [], `Asset / image-sitemap audit failures:\n${errors.join('\n')}`);
  });

  it('has valid JSON-LD on every page and zero unrealistic future dates', () => {
    const errors = [];
    const jsonLdRegex = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;

    for (const rel of indexableFiles) {
      const html = fs.readFileSync(path.join(DIST, rel), 'utf8');

      if (/2026-12-/.test(html) || /December 2026/.test(html)) {
        errors.push(`Found future/unrealistic date in ${rel}`);
      }

      let match;
      while ((match = jsonLdRegex.exec(html)) !== null) {
        try {
          const parsed = JSON.parse(match[1]);
          if (!parsed['@context'] || !parsed['@type']) {
            errors.push(`JSON-LD missing @context or @type in ${rel}`);
          }
        } catch (err) {
          errors.push(`Invalid JSON-LD in ${rel}: ${err.message}`);
        }
      }
    }

    assert.deepEqual(errors, [], `JSON-LD / Date audit failures:\n${errors.join('\n')}`);
  });
});
