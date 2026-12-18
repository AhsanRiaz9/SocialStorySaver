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
    pagePath: '/online-video-downloader/',
    images: [
      {
        path: '/images/story-saver-hero-preview.png',
        title: 'Online Video Downloader — Download Video From Link Free HD',
        caption: 'Paste any public video link from Instagram, TikTok, Facebook, Snapchat, or YouTube Shorts to download 1080p HD MP4 or MP3.',
      },
    ],
  },
  {
    pagePath: '/instagram-video-downloader/',
    images: [
      {
        path: '/images/instagram-story-saver-guide.png',
        title: 'Instagram Video Downloader Without Watermark Guide',
        caption: 'Download public Instagram videos and Reels in 1080p Full HD MP4 without watermark.',
      },
    ],
  },
  {
    pagePath: '/instagram-story-saver/',
    images: [
      {
        path: '/images/instagram-story-saver-guide.png',
        title: 'Instagram Story Saver — Save IG Stories, Highlights & Reels HD',
        caption:
          'Anonymous Instagram Story Saver and viewer guide for saving 1080p HD stories with music.',
      },
    ],
  },
  {
    pagePath: '/instagram-story-viewer/',
    images: [
      {
        path: '/images/instagram-story-saver-guide.png',
        title: 'Anonymous Instagram Story Viewer Guide',
        caption: 'View and download public Instagram stories anonymously without logging in.',
      },
    ],
  },
  {
    pagePath: '/instagram-profile-viewer/',
    images: [
      {
        path: '/images/instagram-story-saver-guide.png',
        title: 'Anonymous Instagram Profile & Account Viewer Guide',
        caption: 'Look up public Instagram profiles and save active stories and highlights anonymously.',
      },
    ],
  },
  {
    pagePath: '/instagram-highlights-downloader/',
    images: [
      {
        path: '/images/instagram-story-saver-guide.png',
        title: 'Instagram Highlights Downloader With Music Guide',
        caption: 'Save public Instagram Highlights with music directly to iPhone or Android gallery.',
      },
    ],
  },
  {
    pagePath: '/instagram-reels-downloader/',
    images: [
      {
        path: '/images/instagram-story-saver-guide.png',
        title: 'Instagram Reels Downloader Without Watermark Guide',
        caption: 'Download public Instagram Reels in 1080p Full HD MP4 online.',
      },
    ],
  },
  {
    pagePath: '/tiktok-video-downloader/',
    images: [
      {
        path: '/images/tiktok-no-watermark-guide.png',
        title: 'SSS TikTok Video Downloader Without Watermark (HD MP4 & MP3)',
        caption: 'How to save TikTok videos without watermark in 1080p MP4 or extract MP3 audio.',
      },
    ],
  },
  {
    pagePath: '/tiktok-to-mp3/',
    images: [
      {
        path: '/images/tiktok-no-watermark-guide.png',
        title: 'TikTok to MP3 Audio & Sounds Downloader Guide',
        caption: 'Convert public TikTok videos into crisp MP3 audio files online.',
      },
    ],
  },
  {
    pagePath: '/tiktok-slideshow-downloader/',
    images: [
      {
        path: '/images/tiktok-no-watermark-guide.png',
        title: 'TikTok Photo Slideshow Downloader Without Watermark',
        caption: 'Save public TikTok Photo Mode slideshows and audio cleanly without logos.',
      },
    ],
  },
  {
    pagePath: '/tiktok-story-downloader/',
    images: [
      {
        path: '/images/tiktok-no-watermark-guide.png',
        title: 'TikTok Story Downloader Online Without Watermark',
        caption: 'Download public 24-hour TikTok Stories anonymously in HD MP4.',
      },
    ],
  },
  {
    pagePath: '/facebook-video-downloader/',
    images: [
      {
        path: '/images/facebook-video-downloader-guide.png',
        title: 'SSS Facebook Video, Reels & Story Downloader HD 1080p',
        caption: 'How to download public Facebook Videos, FB Reels, and 24-hour stories in 1080p HD.',
      },
    ],
  },
  {
    pagePath: '/facebook-reels-downloader/',
    images: [
      {
        path: '/images/facebook-video-downloader-guide.png',
        title: 'Facebook Reels Downloader HD Without Watermark Guide',
        caption: 'Save public Facebook Reels in 1080p Full HD MP4 without watermark.',
      },
    ],
  },
  {
    pagePath: '/facebook-story-downloader/',
    images: [
      {
        path: '/images/facebook-video-downloader-guide.png',
        title: 'Facebook Story Downloader — Save Public Stories Before 24 Hours',
        caption: 'Save public Facebook Stories with music in HD MP4 before they expire.',
      },
    ],
  },
  {
    pagePath: '/facebook-to-mp3/',
    images: [
      {
        path: '/images/facebook-video-downloader-guide.png',
        title: 'Facebook Video to MP3 Audio Converter Guide',
        caption: 'Extract crisp MP3/M4A audio tracks from public Facebook videos and Reels.',
      },
    ],
  },
  {
    pagePath: '/snapchat-story-saver/',
    images: [
      {
        path: '/images/snapchat-story-saver-guide.png',
        title: 'SSS Snapchat Story & Spotlight Saver Guide',
        caption: 'Download public Snapchat Spotlight videos and creator stories without an app.',
      },
    ],
  },
  {
    pagePath: '/snapchat-story-viewer/',
    images: [
      {
        path: '/images/snapchat-story-saver-guide.png',
        title: 'Anonymous Snapchat Story Viewer Guide',
        caption: 'View and save public Snapchat creator stories anonymously without an account.',
      },
    ],
  },
  {
    pagePath: '/snapchat-spotlight-downloader/',
    images: [
      {
        path: '/images/snapchat-story-saver-guide.png',
        title: 'Snapchat Spotlight Downloader HD MP4 Guide',
        caption: 'Save public Snapchat Spotlight videos in clean HD MP4 without watermarks.',
      },
    ],
  },
  {
    pagePath: '/youtube-shorts-downloader/',
    images: [
      {
        path: '/images/youtube-shorts-downloader-guide.png',
        title: 'SSS YouTube Shorts Downloader to MP4 HD & MP3',
        caption: 'Save vertical YouTube Shorts videos to phone gallery in 1080p HD MP4 or MP3.',
      },
    ],
  },
  {
    pagePath: '/youtube-shorts-to-mp4/',
    images: [
      {
        path: '/images/youtube-shorts-downloader-guide.png',
        title: 'YouTube Shorts to MP4 1080p HD Converter Guide',
        caption: 'Convert public YouTube Shorts links to 1080p Full HD MP4 without watermark.',
      },
    ],
  },
  {
    pagePath: '/youtube-shorts-to-mp3/',
    images: [
      {
        path: '/images/youtube-shorts-downloader-guide.png',
        title: 'YouTube Shorts to MP3 Audio Converter Guide',
        caption: 'Extract crisp MP3/M4A audio tracks from public YouTube Shorts online.',
      },
    ],
  },
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ site }) => {
  const origin = site?.toString().replace(/\/$/, '') || 'https://socialstorysaver.com';
  const posts = await getCollection('blog');
  const blogEntries: ImageEntry[] = posts.map((post) => ({
    pagePath: `/blog/${post.id}/`,
    images: [
      {
        path: post.data.image || `/images/blog/${post.id}.png`,
        title: post.data.title,
        caption: post.data.description,
      },
    ],
  }));

  const urlNodes = [...IMAGE_MAP, ...blogEntries].map((entry) => {
    const pageUrl = `${origin}${entry.pagePath}`;
    const imageNodes = entry.images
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
${imageNodes}
  </url>`;
  }).join('\n');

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
