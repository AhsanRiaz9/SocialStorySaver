import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async ({ site }) => {
  const origin = site?.toString().replace(/\/$/, '') || 'https://socialstorysaver.com';
  const posts = (await getCollection('blog')).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );

  const blogLines = posts
    .map((p) => `- [${p.data.title}](${origin}/blog/${p.id}/): ${p.data.description}`)
    .join('\n');

  const content = `# SocialStorySaver (SSS)

> SocialStorySaver (SSS) is a fast, 100% free browser-based all-in-one Story Saver and social media video downloader for publicly available Instagram Stories/Highlights/Videos/Reels, watermark-free TikTok videos/Slideshows/MP3, Facebook Videos/Reels/Stories, Snapchat Spotlight/Stories, and 1080p YouTube Shorts (MP4 & MP3). Built on Astro + Cloudflare Pages with no login required.

## Core Downloader Hubs
- [All-in-One Story Saver & Video Downloader](${origin}/): Universal downloader supporting public links across Instagram, TikTok, Facebook, Snapchat, and YouTube Shorts.
- [Instagram Story & Highlights Saver](${origin}/instagram-story-saver/): View and download public Instagram Stories and pinned Highlights in 1080p HD with music anonymously.
- [Instagram Video & Reels Downloader](${origin}/instagram-video-downloader/): Download public Instagram Reels, feed videos, and carousels in 1080p HD MP4 without watermark or extract MP3 audio.
- [TikTok Video Downloader (No Watermark)](${origin}/tiktok-video-downloader/): Save public TikTok videos in clean HD MP4, Photo Mode slideshows, 24h TikTok stories, or extract MP3 audio.
- [Facebook Video Downloader HD](${origin}/facebook-video-downloader/): Save public Facebook Watch videos, Reels, fb.watch links, and 24-hour Stories in 1080p HD MP4 or MP3.
- [Snapchat Story & Spotlight Saver](${origin}/snapchat-story-saver/): Save public Snapchat Spotlight clips and creator stories anonymously in clean MP4.
- [YouTube Shorts Downloader HD](${origin}/youtube-shorts-downloader/): Save vertical YouTube Shorts in 1080p Full HD MP4 (with synchronized audio) or extract M4A/MP3 audio.

## Creator Guides, Growth & Tutorials
${blogLines}

## Trust, Help & Sitemaps
- [About SocialStorySaver](${origin}/about/)
- [How It Works](${origin}/how-it-works/)
- [Help & FAQ](${origin}/faq/)
- [Contact Us](${origin}/contact/) (Email: contact@socialstorysaver.com)
- [Privacy Policy](${origin}/privacy-policy/)
- [Terms of Service](${origin}/terms-of-service/)
- [DMCA & Copyright Policy](${origin}/dmca/)
- [HTML Sitemap](${origin}/sitemap/)
- [XML Sitemap](${origin}/sitemap-index.xml)
- [Google Image Sitemap](${origin}/image-sitemap.xml)
- [Full LLM Reference](${origin}/llms-full.txt)
`;

  return new Response(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
