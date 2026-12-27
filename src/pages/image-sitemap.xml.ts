import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

interface ImageEntry {
  pagePath: string;
  images: Array<{
    path: string;
    title: string;
    caption: string;
  }>;
}

const IMAGE_MAP: ImageEntry[] = [
  {
    pagePath: '/',
    images: [
      {
        path: '/images/story-saver-hero-preview.png',
        title: 'SocialStorySaver (SSS) Free Online Story Saver & Video Downloader',
        caption:
          'Download Instagram Stories, watermark-free TikToks, Facebook Reels, Snapchat Stories, and YouTube Shorts in 1080p HD MP4.',
      },
      {
        path: '/images/instagram-story-saver-guide.png',
        title: 'Instagram Story Saver Preview Guide',
        caption: '3-step guide to saving public Instagram Stories and Highlights anonymously.',
      },
    ],
  },
  {
    pagePath: '/instagram-story-saver/',
    images: [
      {
        path: '/images/instagram-story-saver-guide.png',
        title: 'Instagram Story Saver — Save IG Stories & Highlights HD',
        caption:
          'Anonymous Instagram Story Saver and viewer guide for saving 1080p HD stories and Highlights with music.',
      },
    ],
  },
  {
    pagePath: '/instagram-video-downloader/',
    images: [
      {
        path: '/images/instagram-story-saver-guide.png',
        title: 'Instagram Video & Reels Downloader Without Watermark Guide',
        caption: 'Download public Instagram videos, Reels, and carousels in 1080p Full HD MP4 without watermark.',
      },
    ],
  },
  {
    pagePath: '/tiktok-video-downloader/',
    images: [
      {
        path: '/images/tiktok-no-watermark-guide.png',
        title: 'SSS TikTok Video Downloader Without Watermark (HD MP4, Slideshow & MP3)',
        caption: 'How to save TikTok videos without watermark in 1080p MP4, Photo Mode slideshows, or extract MP3 audio.',
      },
    ],
  },
  {
    pagePath: '/facebook-video-downloader/',
    images: [
      {
        path: '/images/facebook-video-downloader-guide.png',
        title: 'SSS Facebook Video Downloader HD 1080p',
        caption: 'Download public Facebook Watch videos, FB Reels, and 24-hour Stories in 1080p HD MP4.',
      },
    ],
  },
  {
    pagePath: '/snapchat-story-saver/',
    images: [
      {
        path: '/images/snapchat-story-saver-guide.png',
        title: 'SSS Snapchat Story & Spotlight Saver',
        caption: 'Download public Snapchat Spotlight videos and creator stories anonymously.',
      },
    ],
  },
  {
    pagePath: '/youtube-shorts-downloader/',
    images: [
      {
        path: '/images/youtube-shorts-downloader-guide.png',
        title: 'SSS YouTube Shorts Downloader HD (1080p MP4 & MP3)',
        caption: 'Save vertical YouTube Shorts videos in 1080p Full HD MP4 or convert Shorts to MP3/M4A audio.',
      },
    ],
  },
  {
    pagePath: '/how-it-works/',
    images: [
      {
        path: '/images/story-saver-hero-preview.png',
        title: 'How SocialStorySaver Works Visual Guide',
        caption: '3-step browser workflow to save public stories and short videos in Full HD.',
      },
    ],
  },
];

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ site }) => {
  const origin = site?.toString().replace(/\/$/, '') || 'https://socialstorysaver.com';
  const posts = (await getCollection('blog')).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );

  const blogEntries: ImageEntry[] = posts.map((post) => ({
    pagePath: `/blog/${post.id}/`,
    images: [
      {
        path: post.data.image || `/images/blog/${post.id}.png`,
        title: post.data.title,
        caption: post.data.imageAlt || post.data.description,
      },
    ],
  }));

  const entries = [...IMAGE_MAP, ...blogEntries];

  const urlNodes = entries
    .map((entry) => {
      const pageUrl = `${origin}${entry.pagePath}`;
      const imageTags = entry.images
        .map(
          (img) => `    <image:image>
      <image:loc>${escapeXml(`${origin}${img.path}`)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
      <image:caption>${escapeXml(img.caption)}</image:caption>
    </image:image>`
        )
        .join('\n');

      return `  <url>
    <loc>${escapeXml(pageUrl)}</loc>
${imageTags}
  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlNodes}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
