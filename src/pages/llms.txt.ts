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

> SocialStorySaver (SSS) is a fast, 100% free, ad-supported browser-based all-in-one Story Saver and social media video downloader for publicly available Instagram Videos/Stories/Reels/Highlights, watermark-free TikTok videos/MP3/Slideshows, Facebook Videos/Reels/Stories, Snapchat Spotlight/Stories, and 1080p YouTube Shorts (MP4 & MP3). Clean UX with no fake download buttons, no login required, 8 languages (EN, ES, PT, DE, HI, UR, AR, TR), built on Astro + Cloudflare Pages.

## Core Downloader Tools
- [All-in-One Story Saver & Video Downloader](${origin}/): Universal downloader supporting public links across Instagram, TikTok, Facebook, Snapchat, and YouTube Shorts.
- [Online Video Downloader](${origin}/online-video-downloader/): Download video from link in 1080p HD MP4 or MP3 across Instagram, TikTok, Facebook, Snapchat, and YouTube Shorts.
- [Instagram Video Downloader](${origin}/instagram-video-downloader/): Download public Instagram videos, Reels, and posts in 1080p HD MP4 without watermark.
- [Instagram Story Saver](${origin}/instagram-story-saver/): Download public Instagram Stories, Highlights, and Reels in 1080p HD with music anonymously.
- [Anonymous Instagram Story Viewer](${origin}/instagram-story-viewer/): View and save public Instagram Stories without logging in.
- [Instagram Profile Viewer](${origin}/instagram-profile-viewer/): Anonymous Instagram account viewer for public profiles, active stories, and highlights.
- [Instagram Highlights Downloader](${origin}/instagram-highlights-downloader/): Save public Instagram Highlights with original audio to iPhone or Android gallery.
- [Instagram Reels Downloader](${origin}/instagram-reels-downloader/): Download public Instagram Reels in 1080p Full HD MP4 without watermarks.
- [TikTok Video Downloader (No Watermark)](${origin}/tiktok-video-downloader/): Save public TikTok videos in clean HD MP4 without the bouncing TikTok logo.
- [TikTok to MP3 Downloader](${origin}/tiktok-to-mp3/): Extract trending TikTok sounds, music, and voiceovers as MP3/M4A audio.
- [TikTok Slideshow Downloader](${origin}/tiktok-slideshow-downloader/): Save public TikTok Photo Mode slideshows and background audio cleanly.
- [TikTok Story Downloader](${origin}/tiktok-story-downloader/): Download public 24-hour TikTok Stories without watermark.
- [Facebook Video Downloader HD](${origin}/facebook-video-downloader/): Save public Facebook Watch videos, Reels, and fb.watch links in 1080p HD MP4.
- [Facebook Reels Downloader](${origin}/facebook-reels-downloader/): Download public Facebook Reels without watermark on iPhone, Android, and PC.
- [Facebook Story Downloader](${origin}/facebook-story-downloader/): Archive public 24-hour Facebook Stories before expiry.
- [Facebook to MP3 Converter](${origin}/facebook-to-mp3/): Extract clean audio from public Facebook videos and Reels.
- [Snapchat Story Saver](${origin}/snapchat-story-saver/): Save public Snapchat Spotlight videos and creator stories in clean MP4.
- [Anonymous Snapchat Story Viewer](${origin}/snapchat-story-viewer/): View and save public Snapchat Stories without an account.
- [Snapchat Spotlight Downloader](${origin}/snapchat-spotlight-downloader/): Download public Snapchat Spotlight clips as standard .mp4 files without watermark.
- [YouTube Shorts Downloader HD](${origin}/youtube-shorts-downloader/): Save vertical YouTube Shorts in 1080p Full HD MP4 (with synchronized audio) or MP3.
- [YouTube Shorts to MP4 Converter](${origin}/youtube-shorts-to-mp4/): Convert public YouTube Shorts to H.264 1080p/720p MP4 with AAC audio.
- [YouTube Shorts to MP3 Converter](${origin}/youtube-shorts-to-mp3/): Extract crisp MP3/M4A audio tracks from public YouTube Shorts.

## Multilingual Hubs
- [Español (Spanish)](${origin}/es/)
- [Português (Portuguese)](${origin}/pt/)
- [Deutsch (German)](${origin}/de/)
- [हिन्दी (Hindi)](${origin}/hi/)
- [اردو (Urdu - RTL)](${origin}/ur/)
- [العربية (Arabic - RTL)](${origin}/ar/)
- [Türkçe (Turkish)](${origin}/tr/)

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
