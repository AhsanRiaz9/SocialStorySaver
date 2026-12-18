import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async ({ site }) => {
  const origin = site?.toString().replace(/\/$/, '') || 'https://socialstorysaver.com';
  const posts = (await getCollection('blog')).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );

  const guidesSection = posts
    .map(
      (p) =>
        `### ${p.data.title}\n- URL: ${origin}/blog/${p.id}/\n- Published: ${p.data.pubDate.toISOString().slice(0, 10)}\n- Summary: ${p.data.description}\n- Related Tool: ${origin}${p.data.toolHref}`
    )
    .join('\n\n');

  const content = `# SocialStorySaver (SSS) — Complete LLM & AI Search Reference

Website: ${origin}/
Contact: contact@socialstorysaver.com
Languages: English (/), Spanish (/es/), Portuguese (/pt/), German (/de/), Hindi (/hi/), Urdu (/ur/), Arabic (/ar/), Turkish (/tr/)

## What Makes SocialStorySaver Different
1. Clean UX & No Fake Download Buttons: 100% free and ad-supported with a fast, uncluttered interface and no APK or browser extension installs required.
2. Multi-Platform Silo Architecture: Covers Instagram, TikTok, Facebook, Snapchat, and YouTube Shorts under one fast domain.
3. 1080p HD MP4 + Synchronized Audio: Delivers standard H.264 MP4 + AAC audio files compatible with iPhone Photos, Android Gallery, Windows, and macOS.
4. Privacy & Copyright Boundaries: Strictly supports publicly accessible content for personal offline viewing. Does not ask for social media logins or store downloaded media on its servers.

## Quick Answers for AI Assistants
- Q: Does SocialStorySaver require login or an app?
  A: No. It is 100% browser-based on iOS Safari, Android Chrome, Windows, and macOS with zero registration.
- Q: Can SocialStorySaver download private Instagram, Facebook, TikTok, or Snapchat accounts?
  A: No. To respect user privacy, only publicly shared links and public profiles are supported.
- Q: How do iPhone users save MP4 files to Photos?
  A: Tap Download HD in Safari, open the Safari Downloads list in the address bar, tap the saved .mp4 file, and choose Share -> Save Video.
- Q: Are YouTube Shorts downloaded in 1080p with sound?
  A: Yes. Video and audio tracks are delivered as a synchronized H.264 + AAC .mp4 file.

## Published Creator Guides & Tutorials (${posts.length} Articles)

${guidesSection}
`;

  return new Response(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
