/**
 * Cloudflare Pages Function: POST /api/fetch-media
 *
 * Pure Cloudflare Workers / Pages Functions architecture:
 * 1. Checks Cloudflare Edge Cache (caches.default, 10-minute TTL) for repeat URLs.
 * 2. Uses optional COBALT_API_URL / YTDLP_API_URLS if configured.
 * 3. Otherwise runs native Cloudflare Worker public-page extraction directly
 *    (YouTube Shorts, TikTok, Facebook, Instagram, Snapchat public OpenGraph/JSON)
 *    and returns direct upstream CDN URLs without proxying media bytes.
 */

import { ApiError as TikTokFallbackError, tryTikTokFallback } from '../lib/tiktok-fallback.js';
import {
  MediaFallbackError,
  tryPlatformFallback,
} from '../lib/media-fallback.js';
import { tryRapidApiFallback } from '../lib/rapidapi-fallback.js';

const ALLOWED_DOMAINS = [
  'instagram.com',
  'instagr.am',
  'tiktok.com',
  'facebook.com',
  'fb.watch',
  'fb.com',
  'snapchat.com',
  'youtube.com',
  'youtu.be',
];

const USERNAME_PLATFORMS = new Set(['instagram', 'snapchat']);

const WORKER_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function buildCorsHeaders(env, extra = {}) {
  return {
    'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extra,
  };
}

function jsonResponse(payload, status, env, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: buildCorsHeaders(env, extraHeaders),
  });
}

function isAllowedHostname(hostname) {
  const host = hostname.toLowerCase();
  return ALLOWED_DOMAINS.some(
    (domain) => host === domain || host.endsWith(`.${domain}`)
  );
}

function detectPlatformFromHost(hostname) {
  const host = hostname.toLowerCase();
  if (host.includes('instagram') || host.includes('instagr.am')) return 'instagram';
  if (host.includes('tiktok')) return 'tiktok';
  if (host.includes('facebook') || host.includes('fb.')) return 'facebook';
  if (host.includes('snapchat')) return 'snapchat';
  if (host.includes('youtube') || host.includes('youtu.be')) return 'youtube';
  return 'unknown';
}

const PLATFORM_LABELS = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  facebook: 'Facebook',
  snapchat: 'Snapchat',
  youtube: 'YouTube',
};

function parseUserInput(rawInput, requestedPlatform) {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) {
    return { error: 'Please paste a public video/story URL or enter a @username.' };
  }

  const normalizedRequested = (requestedPlatform || 'all').toLowerCase();

  if (/^https?:\/\//i.test(trimmed)) {
    let parsed;
    try {
      parsed = new URL(trimmed);
    } catch {
      return { error: 'Invalid URL format. Please paste a full https:// link.' };
    }

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { error: 'Only http and https URLs are supported.' };
    }

    if (!isAllowedHostname(parsed.hostname)) {
      return {
        error:
          'Unsupported domain. Supported platforms: Instagram, TikTok, Facebook, Snapchat, and YouTube.',
      };
    }

    const detected = detectPlatformFromHost(parsed.hostname);
    if (
      normalizedRequested !== 'all' &&
      PLATFORM_LABELS[normalizedRequested] &&
      detected !== normalizedRequested
    ) {
      const detectedLabel = PLATFORM_LABELS[detected] || 'another platform';
      const expectedLabel = PLATFORM_LABELS[normalizedRequested];
      return {
        error: `This looks like a ${detectedLabel} link. Please paste a ${expectedLabel} link here, or switch to the ${detectedLabel} Downloader.`,
      };
    }

    return {
      mode: 'url',
      url: parsed.toString(),
      platform: detected,
    };
  }

  if (normalizedRequested !== 'all' && !USERNAME_PLATFORMS.has(normalizedRequested)) {
    const expectedLabel = PLATFORM_LABELS[normalizedRequested] || 'public';
    return {
      error: `Please paste a full ${expectedLabel} URL starting with https://`,
    };
  }

  const username = trimmed.replace(/^@+/, '');
  if (!/^[a-zA-Z0-9._-]{1,64}$/.test(username)) {
    return {
      error:
        'Enter a valid public URL (starting with https://) or a valid @username.',
    };
  }

  const platform = USERNAME_PLATFORMS.has(normalizedRequested)
    ? normalizedRequested
    : 'instagram';

  return {
    mode: 'username',
    username,
    platform,
  };
}

function decodeHtmlEntities(str) {
  if (!str) return '';
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\\u0026/g, '&')
    .replace(/\\\//g, '/');
}

function extractMetaTag(html, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patterns = [
    new RegExp(
      `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["']`,
      'i'
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["']`,
      'i'
    ),
  ];
  for (const re of patterns) {
    const match = html.match(re);
    if (match?.[1]) return decodeHtmlEntities(match[1]);
  }
  return null;
}

function formatDuration(seconds) {
  const num = Number(seconds);
  if (!Number.isFinite(num) || num <= 0) return null;
  const total = Math.floor(num);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function extractBalancedJson(source, anchorRegex) {
  const match = source.match(anchorRegex);
  if (!match || match.index === undefined) return null;
  const start = source.indexOf('{', match.index);
  if (start === -1) return null;

  let depth = 0;
  let inStr = false;
  let escape = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (ch === '\\') {
      escape = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      continue;
    }
    if (!inStr) {
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) {
          try {
            return JSON.parse(source.slice(start, i + 1));
          } catch {
            return null;
          }
        }
      }
    }
  }
  return null;
}

function unescapeJsonUrl(raw) {
  if (!raw) return '';
  return decodeHtmlEntities(
    String(raw)
      .replace(/\\\//g, '/')
      .replace(/\\u0026/gi, '&')
      .replace(/\\u0025/gi, '%')
      .replace(/\\u003d/gi, '=')
  );
}

function extractCookieHeader(headers) {
  const rawList =
    typeof headers.getSetCookie === 'function'
      ? headers.getSetCookie()
      : headers.get('set-cookie')
        ? [headers.get('set-cookie')]
        : [];
  const pairs = [];
  for (const raw of rawList) {
    if (!raw) continue;
    const first = String(raw).split(';')[0]?.trim();
    if (first && first.includes('=')) {
      pairs.push(first);
    }
  }
  return pairs.join('; ');
}

function toBase64Url(str) {
  if (!str) return '';
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function fetchPublicPage(url, extraHeaders = {}) {
  const response = await fetch(url, {
    method: 'GET',
    redirect: 'follow',
    headers: {
      'User-Agent': WORKER_USER_AGENT,
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      'Sec-Fetch-Dest': 'document',
      'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Site': 'none',
      ...extraHeaders,
    },
  });
  const html = await response.text();
  const cookies = extractCookieHeader(response.headers);
  return { ok: response.ok, status: response.status, url: response.url, html, cookies };
}

function extractYouTubeVideoId(urlStr) {
  try {
    const u = new URL(urlStr);
    const host = u.hostname.toLowerCase();
    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\/+/, '').split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    const shortsMatch = u.pathname.match(/^\/shorts\/([a-zA-Z0-9_-]{11})/);
    if (shortsMatch) return shortsMatch[1];
    const v = u.searchParams.get('v');
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
  } catch {}
  return null;
}

async function fetchYouTubeInnertubePlayer(videoId) {
  const clients = [
    {
      clientName: 'IOS',
      clientVersion: '20.10.4',
      deviceModel: 'iPhone16,2',
      userAgent: 'com.google.ios.youtube/20.10.4 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X;)',
    },
    {
      clientName: 'ANDROID',
      clientVersion: '20.10.38',
      androidSdkVersion: 34,
      userAgent: 'com.google.android.youtube/20.10.38 (Linux; U; Android 14) gzip',
    },
  ];

  for (const client of clients) {
    try {
      const res = await fetch('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': client.userAgent,
        },
        body: JSON.stringify({
          videoId,
          context: {
            client: {
              clientName: client.clientName,
              clientVersion: client.clientVersion,
              hl: 'en',
              gl: 'US',
              ...(client.androidSdkVersion ? { androidSdkVersion: client.androidSdkVersion } : {}),
              ...(client.deviceModel ? { deviceModel: client.deviceModel } : {}),
            },
          },
          contentCheckOk: true,
          racyCheckOk: true,
        }),
      });
      if (!res.ok) continue;
      const data = await res.json().catch(() => null);
      if (data?.streamingData && (data.streamingData.formats?.length || data.streamingData.adaptiveFormats?.length)) {
        return data;
      }
    } catch {}
  }
  return null;
}

function buildYouTubeItemsFromPlayer(player, audioOnly, videoId = null) {
  if (!player) return null;

  const details = player.videoDetails || {};
  const streaming = player.streamingData || {};
  const progressive = (streaming.formats || [])
    .filter((f) => f.url && (!f.mimeType || f.mimeType.includes('video/mp4')))
    .sort((a, b) => (b.height || 0) - (a.height || 0));

  const audioOnlyFormats = (streaming.adaptiveFormats || [])
    .filter((f) => f.url && f.mimeType && f.mimeType.startsWith('audio/'))
    .sort((a, b) => {
      const aM4a = a.mimeType.includes('audio/mp4') ? 1 : 0;
      const bM4a = b.mimeType.includes('audio/mp4') ? 1 : 0;
      if (bM4a !== aM4a) return bM4a - aM4a;
      return (b.bitrate || 0) - (a.bitrate || 0);
    });

  const variants = [];
  if (!audioOnly && progressive.length > 0) {
    const hd = progressive.find((f) => (f.height || 0) <= 1080) || progressive[0];
    variants.push({
      label: `Download HD (${hd.height || 720}p MP4)`,
      quality: `${hd.height || 720}p`,
      type: 'video',
      url: hd.url,
      ytid: videoId || details.videoId || null,
      itag: hd.itag || null,
    });
    const sd = progressive.find((f) => f.url !== hd.url && (f.height || 0) <= 480);
    if (sd) {
      variants.push({
        label: `Download SD (${sd.height || 360}p)`,
        quality: `${sd.height || 360}p`,
        type: 'video',
        url: sd.url,
        ytid: videoId || details.videoId || null,
        itag: sd.itag || null,
      });
    }
  }

  if (audioOnlyFormats.length > 0) {
    const bestAudio = audioOnlyFormats[0];
    variants.push({
      label: 'Extract Audio (M4A)',
      quality: 'Audio',
      type: 'audio',
      url: bestAudio.url,
      ytid: videoId || details.videoId || null,
      itag: bestAudio.itag || null,
    });
  }

  if (variants.length === 0) return null;

  const thumbs = details.thumbnail?.thumbnails || [];
  const thumbnail = thumbs.length ? thumbs[thumbs.length - 1].url : null;

  return [
    {
      title: details.title || 'YouTube Shorts Video',
      mediaType: variants[0].type,
      quality: variants[0].quality,
      duration: formatDuration(details.lengthSeconds),
      thumbnail,
      downloadUrl: variants[0].url,
      variants,
    },
  ];
}

function extractYouTubeFromHtml(html, audioOnly) {
  const player = extractBalancedJson(html, /ytInitialPlayerResponse\s*=\s*\{/);
  return buildYouTubeItemsFromPlayer(player, audioOnly);
}

async function extractTikTokViaTikWm(targetUrl, audioOnly) {
  try {
    const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(targetUrl)}&hd=1`;
    const res = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'User-Agent': WORKER_USER_AGENT,
        Accept: 'application/json',
      },
    });
    if (!res.ok) return null;
    const payload = await res.json().catch(() => null);
    const data = payload?.code === 0 ? payload.data : null;
    if (!data) return null;

    // Photo Mode Slideshow support (individual JPG slides + optional audio)
    if (Array.isArray(data.images) && data.images.length > 0) {
      const slideItems = data.images
        .filter((imgUrl) => typeof imgUrl === 'string' && /^https:\/\//i.test(imgUrl))
        .map((imgUrl, idx) => ({
          title: `${data.title || 'TikTok Slideshow'} — Slide ${idx + 1}`,
          mediaType: 'image',
          quality: 'HD JPG',
          duration: null,
          thumbnail: imgUrl,
          downloadUrl: imgUrl,
          variants: [
            {
              label: `Download Slide ${idx + 1} (JPG)`,
              quality: 'Original',
              type: 'image',
              url: imgUrl,
            },
          ],
        }));

      if (data.music && /^https:\/\//i.test(data.music) && slideItems.length > 0) {
        slideItems[0].variants.push({
          label: 'Extract Audio (MP3)',
          quality: 'MP3',
          type: 'audio',
          url: data.music,
        });
      }
      if (slideItems.length > 0) return slideItems;
    }

    const variants = [];
    if (!audioOnly) {
      const hdUrl = data.hdplay && /^https:\/\//i.test(data.hdplay) ? data.hdplay : null;
      const sdUrl = data.play && /^https:\/\//i.test(data.play) ? data.play : null;
      if (sdUrl) {
        variants.push({
          label: 'Download HD (MP4)',
          quality: 'No Watermark',
          type: 'video',
          url: sdUrl,
        });
      }
      if (hdUrl && hdUrl !== sdUrl) {
        variants.push({
          label: 'Download Full HD (1080p MP4)',
          quality: '1080p',
          type: 'video',
          url: hdUrl,
        });
      }
    }
    if (data.music && /^https:\/\//i.test(data.music)) {
      variants.push({
        label: 'Extract Audio (MP3)',
        quality: 'MP3',
        type: 'audio',
        url: data.music,
      });
    }

    if (variants.length === 0) return null;

    return [
      {
        title: data.title || 'TikTok Video',
        mediaType: variants[0].type,
        quality: variants[0].quality,
        duration: formatDuration(data.duration),
        thumbnail: data.cover || data.origin_cover || null,
        downloadUrl: variants[0].url,
        variants,
      },
    ];
  } catch {
    return null;
  }
}

function extractTikTokFromHtml(html, audioOnly) {
  const rehydration = extractBalancedJson(
    html,
    /<script[^>]+id=["']__UNIVERSAL_DATA_FOR_REHYDRATION__["'][^>]*>\s*\{/
  );
  const itemStruct =
    rehydration?.__DEFAULT_SCOPE__?.['webapp.video-detail']?.itemInfo?.itemStruct;

  if (itemStruct?.video) {
    const video = itemStruct.video;
    const playUrl = video.playAddr || video.downloadAddr;
    const musicUrl = itemStruct.music?.playUrl;
    const variants = [];

    if (!audioOnly && playUrl) {
      variants.push({
        label: 'Download HD (MP4)',
        quality: video.ratio || '1080p',
        type: 'video',
        url: playUrl,
      });
    }
    if (musicUrl) {
      variants.push({
        label: 'Extract Audio (MP3)',
        quality: 'MP3',
        type: 'audio',
        url: musicUrl,
      });
    }

    if (variants.length > 0) {
      return [
        {
          title: itemStruct.desc || 'TikTok Video',
          mediaType: variants[0].type,
          quality: variants[0].quality,
          duration: formatDuration(video.duration),
          thumbnail: video.cover || video.originCover || null,
          downloadUrl: variants[0].url,
          variants,
        },
      ];
    }
  }
  return null;
}

function extractOpenGraphFallback(html, platform) {
  const videoUrl =
    extractMetaTag(html, 'og:video:secure_url') ||
    extractMetaTag(html, 'og:video:url') ||
    extractMetaTag(html, 'og:video');
  const imageUrl =
    extractMetaTag(html, 'og:image:secure_url') || extractMetaTag(html, 'og:image');
  const title =
    extractMetaTag(html, 'og:title') ||
    `${platform.toUpperCase()} Public Media`;

  // Also check JSON-LD / inline Facebook & Instagram escaped video URL patterns
  const hdMatch =
    html.match(/"browser_native_hd_url"\s*:\s*"([^"]+)"/) ||
    html.match(/"playable_url_quality_hd"\s*:\s*"([^"]+)"/) ||
    html.match(/"hd_src(?:_no_ratelimit)?"\s*:\s*"([^"]+)"/);
  const sdMatch =
    html.match(/"browser_native_sd_url"\s*:\s*"([^"]+)"/) ||
    html.match(/"playable_url"\s*:\s*"([^"]+)"/) ||
    html.match(/"sd_src(?:_no_ratelimit)?"\s*:\s*"([^"]+)"/) ||
    html.match(/"video_url"\s*:\s*"([^"]+)"/) ||
    html.match(/"contentUrl"\s*:\s*"([^"]+\.mp4[^"]*)"/);

  const hdUrl = hdMatch?.[1] ? unescapeJsonUrl(hdMatch[1]) : null;
  const sdUrl = sdMatch?.[1] ? unescapeJsonUrl(sdMatch[1]) : null;
  const directVideo = videoUrl || hdUrl || sdUrl;

  const variants = [];
  if (hdUrl && /^https?:\/\//i.test(hdUrl)) {
    variants.push({
      label: 'Download HD (MP4)',
      quality: 'HD MP4',
      type: 'video',
      url: hdUrl,
    });
    if (sdUrl && sdUrl !== hdUrl && /^https?:\/\//i.test(sdUrl)) {
      variants.push({
        label: 'Download SD (MP4)',
        quality: 'SD MP4',
        type: 'video',
        url: sdUrl,
      });
    }
  } else if (directVideo && /^https?:\/\//i.test(directVideo)) {
    variants.push({
      label: 'Download HD (MP4)',
      quality: 'HD MP4',
      type: 'video',
      url: directVideo,
    });
  } else if (imageUrl && /^https?:\/\//i.test(imageUrl)) {
    variants.push({
      label: 'Download Photo (HD)',
      quality: 'Original',
      type: 'image',
      url: imageUrl,
    });
  }

  if (variants.length === 0) return null;

  return [
    {
      title,
      mediaType: variants[0].type,
      quality: variants[0].quality,
      duration: null,
      thumbnail: imageUrl,
      downloadUrl: variants[0].url,
      variants,
    },
  ];
}

async function extractDirectInWorker(parsedInput, options) {
  const targetUrl =
    parsedInput.mode === 'username'
      ? buildUsernameTargetUrl(parsedInput)
      : parsedInput.url;

  let items = null;
  let page = { ok: false, status: 0, url: targetUrl, html: '', cookies: '' };

  if (parsedInput.platform === 'youtube') {
    const videoId = extractYouTubeVideoId(targetUrl);
    const [innertubePlayer, ytPage] = await Promise.all([
      videoId ? fetchYouTubeInnertubePlayer(videoId) : Promise.resolve(null),
      fetchPublicPage(targetUrl),
    ]);
    page = ytPage;
    const htmlPlayer = extractBalancedJson(page.html, /ytInitialPlayerResponse\s*=\s*\{/);
    const mergedPlayer =
      innertubePlayer || htmlPlayer
        ? {
            videoDetails: innertubePlayer?.videoDetails || htmlPlayer?.videoDetails || {},
            streamingData: {
              formats: [
                ...(innertubePlayer?.streamingData?.formats || []),
                ...(htmlPlayer?.streamingData?.formats || []),
              ],
              adaptiveFormats: [
                ...(innertubePlayer?.streamingData?.adaptiveFormats || []),
                ...(htmlPlayer?.streamingData?.adaptiveFormats || []),
              ],
            },
          }
        : null;
    items = buildYouTubeItemsFromPlayer(mergedPlayer, options.audioOnly, videoId);
  } else {
    page = await fetchPublicPage(targetUrl);
    if (parsedInput.platform === 'tiktok') {
      items = extractTikTokFromHtml(page.html, options.audioOnly);
      if (!items) {
        items = await extractTikTokViaTikWm(targetUrl, options.audioOnly);
      }
    }
  }

  if (!items) {
    if (!page.html) page = await fetchPublicPage(targetUrl);
    items = extractOpenGraphFallback(page.html, parsedInput.platform);
  }

  if (!items || items.length === 0) {
    const looksLikeLoginWall =
      page.url.includes('/accounts/login') ||
      page.html.includes('accounts/login') ||
      page.status === 401 ||
      page.status === 403 ||
      page.status === 429;

    if (looksLikeLoginWall) {
      throw new Error(
        `${parsedInput.platform.toUpperCase()} returned a login/rate-limit gate to Cloudflare's edge IP. Verify the post is public, or try again shortly.`
      );
    }

    throw new Error(
      `No public downloadable video or image metadata was exposed for this ${parsedInput.platform} link.`
    );
  }

  const cookieParam =
    parsedInput.platform === 'tiktok' && page.cookies ? toBase64Url(page.cookies) : '';

  const streamedItems = items.map((item) => ({
    ...item,
    variants: Array.isArray(item.variants)
      ? item.variants.map((v) => {
          if (!v.url || !/^https:\/\//i.test(v.url)) return v;
          const ext = v.type === 'audio' ? 'm4a' : v.type === 'image' ? 'jpg' : 'mp4';
          const safeTitle = (item.title || 'socialstorysaver')
            .replace(/[^a-zA-Z0-9_-]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 48)
            .toLowerCase();
          const filename = `sss-${safeTitle || 'media'}.${ext}`;
          const params = new URLSearchParams({ url: v.url, filename });
          if (cookieParam) params.set('ck', cookieParam);
          if (v.ytid) params.set('ytid', v.ytid);
          if (v.itag) params.set('itag', String(v.itag));
          return {
            label: v.label,
            quality: v.quality,
            type: v.type,
            url: `/api/stream?${params.toString()}`,
            directSave: true,
          };
        })
      : [],
  }));

  return {
    platform: parsedInput.platform,
    source: 'cloudflare-worker',
    items: streamedItems,
  };
}

function buildUsernameTargetUrl(parsedInput) {
  if (parsedInput.platform === 'snapchat') {
    return `https://www.snapchat.com/add/${encodeURIComponent(parsedInput.username)}`;
  }
  return `https://www.instagram.com/${encodeURIComponent(parsedInput.username)}/`;
}

async function fetchViaCobalt(parsedInput, options, env) {
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  if (env.COBALT_API_KEY) {
    headers.Authorization = `Api-Key ${env.COBALT_API_KEY}`;
  }

  const response = await fetch(env.COBALT_API_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      url: parsedInput.url,
      videoQuality: options.quality || '1080',
      downloadMode: options.audioOnly ? 'audio' : 'auto',
    }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.error?.code || 'Upstream extraction failed.');
  }

  if (data.status === 'error') {
    throw new Error(data.error?.code || 'Unable to extract media from this link.');
  }

  if (data.status === 'picker' && Array.isArray(data.picker)) {
    return {
      platform: parsedInput.platform,
      items: data.picker.map((item, idx) => {
        const quality = item.type === 'photo' ? 'Original' : `${options.quality || '1080'}p`;
        return {
          title: `${parsedInput.platform.toUpperCase()} Item ${idx + 1}`,
          mediaType: item.type === 'photo' ? 'image' : 'video',
          quality,
          duration: null,
          downloadUrl: item.url,
          thumbnail: item.thumb || null,
          variants: [
            {
              label: item.type === 'photo' ? 'Download Photo (HD)' : `Download HD (${quality} MP4)`,
              quality,
              type: item.type === 'photo' ? 'image' : 'video',
              url: item.url,
            },
          ],
        };
      }),
    };
  }

  if (data.url) {
    const label = options.audioOnly
      ? 'Extract Audio (MP3)'
      : `Download HD (${options.quality || '1080'}p MP4)`;
    return {
      platform: parsedInput.platform,
      items: [
        {
          title: data.filename || `${parsedInput.platform.toUpperCase()} Media`,
          mediaType: options.audioOnly ? 'audio' : 'video',
          quality: options.audioOnly ? 'MP3 Audio' : `${options.quality || '1080'}p HD`,
          duration: null,
          downloadUrl: data.url,
          thumbnail: null,
          variants: [
            {
              label,
              quality: options.audioOnly ? 'MP3' : `${options.quality || '1080'}p`,
              type: options.audioOnly ? 'audio' : 'video',
              url: data.url,
            },
          ],
        },
      ],
    };
  }

  throw new Error('Unexpected response from Cobalt extraction service.');
}

async function fetchViaYtDlpUrls(targetUrl, parsedInput, options, env) {
  const rawList = env.YTDLP_API_URLS || env.YTDLP_API_URL || '';
  const endpoints = rawList
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean);

  let lastError = 'Extraction backend returned an error.';
  for (const endpoint of endpoints) {
    try {
      const headers = {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      };
      if (env.YTDLP_API_KEY) {
        headers['X-API-Key'] = env.YTDLP_API_KEY;
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          url: targetUrl,
          audioOnly: Boolean(options.audioOnly),
          quality: options.quality || '1080',
        }),
      });

      const data = await response.json().catch(() => null);
      if (response.ok && data && Array.isArray(data.items) && data.items.length > 0) {
        return {
          platform: parsedInput.platform,
          items: data.items,
        };
      }
      lastError = data?.error || data?.detail || lastError;
    } catch (err) {
      lastError = err instanceof Error ? err.message : lastError;
    }
  }

  throw new Error(lastError);
}

function buildDemoResponse(parsedInput, options) {
  const label =
    parsedInput.mode === 'username'
      ? `@${parsedInput.username} (${parsedInput.platform})`
      : parsedInput.platform.toUpperCase();

  return {
    isDemo: true,
    platform: parsedInput.platform,
    notice:
      'Demo mode active: disable DEMO_MODE to use live Cloudflare Worker extraction or configure YTDLP_API_URL.',
    items: [
      {
        title: `Sample ${label} ${options.audioOnly ? 'Audio' : 'HD Story / Video'}`,
        mediaType: options.audioOnly ? 'audio' : 'video',
        quality: options.audioOnly ? 'MP3 320kbps' : `${options.quality || '1080'}p MP4`,
        duration: '0:24',
        downloadUrl: '#',
        thumbnail: null,
        variants: [
          { label: 'Download HD (1080p MP4)', quality: '1080p', type: 'video', url: '#' },
          { label: 'Download SD (720p)', quality: '720p', type: 'video', url: '#' },
          { label: 'Extract Audio (MP3)', quality: 'MP3', type: 'audio', url: '#' },
        ],
      },
    ],
  };
}

async function buildCacheKey(requestUrl, parsed, options) {
  const origin = new URL(requestUrl).origin;
  const keyTarget = parsed.mode === 'username' ? `${parsed.platform}:@${parsed.username}` : parsed.url;
  const params = new URLSearchParams({
    target: keyTarget,
    q: options.quality,
    a: String(options.audioOnly),
  });
  return new Request(`${origin}/__cache/v10/fetch-media?${params.toString()}`, {
    method: 'GET',
  });
}

export async function onRequestOptions(context) {
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(context.env),
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400, env);
  }

  const parsed = parseUserInput(body?.input, body?.platform);
  if (parsed.error) {
    return jsonResponse({ error: parsed.error }, 400, env);
  }

  const options = {
    quality: ['720', '1080', 'max'].includes(String(body?.quality))
      ? String(body.quality)
      : '1080',
    audioOnly: Boolean(body?.audioOnly),
  };

  if (env.DEMO_MODE === 'true') {
    const demo = buildDemoResponse(parsed, options);
    return jsonResponse({ ok: true, ...demo }, 200, env);
  }

  // 1. Check Cloudflare Edge Cache first (reduces repeat load across viral URLs)
  let cache = null;
  let cacheKey = null;
  try {
    cache = caches?.default || null;
    if (cache) {
      cacheKey = await buildCacheKey(request.url, parsed, options);
      const cachedRes = await cache.match(cacheKey);
      if (cachedRes) {
        const cachedPayload = await cachedRes.json();
        return jsonResponse(cachedPayload, 200, env, { 'X-SSS-Cache': 'HIT' });
      }
    }
  } catch {
    cache = null;
  }

  try {
    let result = null;
    let primaryError = null;

    try {
      if (parsed.mode === 'url' && env.COBALT_API_URL) {
        result = await fetchViaCobalt(parsed, options, env);
      } else if (env.YTDLP_API_URLS || env.YTDLP_API_URL) {
        const targetUrl =
          parsed.mode === 'username' ? buildUsernameTargetUrl(parsed) : parsed.url;
        result = await fetchViaYtDlpUrls(targetUrl, parsed, options, env);
      } else {
        // Default: 100% Pure Cloudflare Worker direct public extraction
        result = await extractDirectInWorker(parsed, options);
      }
    } catch (err) {
      primaryError = err;
    }

    // Detect degraded OpenGraph thumbnail-only results on known video/story URLs (e.g. IG Reels,
    // IG Stories/Highlights, FB Reels/Videos/Stories, YT Shorts, Snap Spotlight) so fallbacks
    // (like RapidAPI) still run to fetch the real story/video instead of returning an og:image avatar.
    const expectsVideoOrAudio =
      parsed.mode === 'url' &&
      /(\/reels?\/|\/stories\/|\/highlights\/|\/watch\b|\/videos?\/|fb\.watch|\/shorts\/|youtu\.be|\/spotlight\/|\/video\/\d+)/i.test(
        parsed.url
      );
    const hasUsableMedia = (res) => {
      if (!res || !Array.isArray(res.items) || res.items.length === 0) return false;
      if (!expectsVideoOrAudio) return true;
      return res.items.some(
        (it) =>
          it.mediaType === 'video' ||
          it.mediaType === 'audio' ||
          (Array.isArray(it.variants) &&
            it.variants.some((v) => v.type === 'video' || v.type === 'audio'))
      );
    };

    const degradedResult =
      result && Array.isArray(result.items) && result.items.length > 0 && !hasUsableMedia(result)
        ? result
        : null;
    if (degradedResult) {
      result = null;
    }

    // Multi-layer fallback for ALL platforms (TikTok, Instagram, Facebook, YouTube, Snapchat):
    // - Instagram & Facebook (when primary Cobalt/yt-dlp fails and RAPIDAPI_KEY is set):
    //   Priority 2 = RapidAPI directly (fast, 2–5 credits, avoids slow login-wall Worker scrapes),
    //   Priority 3 = Cloudflare Worker direct extraction + optional platform provider.
    // - YouTube & TikTok:
    //   Free Worker extraction (Innertube / HTML + TikWM + browser clientProvider) runs before
    //   RapidAPI so free requests cost 0 credits and 15-credit YouTube calls stay last-resort.
    const hasItems = hasUsableMedia(result);
    if (!hasItems) {
      const hasPrimaryBackend = Boolean(
        env.COBALT_API_URL || env.YTDLP_API_URLS || env.YTDLP_API_URL
      );
      const preferRapidApiSecond =
        hasPrimaryBackend &&
        Boolean(env.RAPIDAPI_KEY) &&
        (parsed.platform === 'instagram' || parsed.platform === 'facebook');

      if (preferRapidApiSecond) {
        const rapidTarget =
          parsed.mode === 'username' ? buildUsernameTargetUrl(parsed) : parsed.url;
        const rapid = await tryRapidApiFallback(rapidTarget, parsed.platform, options, env);
        if (rapid) {
          result = rapid;
        }
      }

      if (!hasUsableMedia(result) && hasPrimaryBackend) {
        try {
          const workerRes = await extractDirectInWorker(parsed, options);
          if (hasUsableMedia(workerRes)) result = workerRes;
        } catch (workerErr) {
          primaryError = primaryError || workerErr;
        }
      }

      const stillMissing = !hasUsableMedia(result);
      if (stillMissing && parsed.mode === 'url') {
        if (parsed.platform === 'tiktok') {
          let tiktokErr = null;
          try {
            result = await tryTikTokFallback(parsed.url, env, {
              audioOnly: options.audioOnly,
            });
          } catch (fallbackErr) {
            if (fallbackErr instanceof TikTokFallbackError && fallbackErr.code === 'video_unavailable') {
              throw fallbackErr;
            }
            tiktokErr = fallbackErr;
          }

          const hasTtOutput =
            (result && Array.isArray(result.items) && result.items.length > 0) ||
            Boolean(result?.clientProvider);
          if (!hasTtOutput) {
            const rapid = await tryRapidApiFallback(parsed.url, 'tiktok', options, env);
            if (rapid) {
              result = rapid;
            } else if (degradedResult) {
              result = degradedResult;
            } else {
              throw primaryError || tiktokErr;
            }
          }
        } else {
          let fallbackResult = null;
          try {
            fallbackResult = await tryPlatformFallback(parsed.url, parsed.platform, env, {
              audioOnly: options.audioOnly,
            });
          } catch (fallbackErr) {
            if (fallbackErr instanceof MediaFallbackError && fallbackErr.code === 'video_unavailable') {
              throw fallbackErr;
            }
            primaryError = primaryError || fallbackErr;
          }

          if (fallbackResult) {
            result = fallbackResult;
          } else {
            const rapid = preferRapidApiSecond
              ? null
              : await tryRapidApiFallback(parsed.url, parsed.platform, options, env);
            if (rapid) {
              result = rapid;
            } else if (degradedResult) {
              result = degradedResult;
            } else if (primaryError) {
              throw primaryError;
            }
          }
        }
      } else if (stillMissing && parsed.mode === 'username' && parsed.platform === 'instagram') {
        const rapid = preferRapidApiSecond
          ? null
          : await tryRapidApiFallback(
              buildUsernameTargetUrl(parsed),
              'instagram',
              options,
              env
            );
        if (rapid) {
          result = rapid;
        } else if (primaryError) {
          throw primaryError;
        }
      } else if (stillMissing && degradedResult) {
        result = degradedResult;
      } else if (stillMissing && primaryError) {
        throw primaryError;
      }
    } else if (primaryError) {
      throw primaryError;
    }

    const payload = { ok: true, ...result };

    // Do not Edge-Cache browser-side clientProvider handoffs (only cache resolved media items).
    if (result?.clientProvider && (!Array.isArray(result.items) || result.items.length === 0)) {
      return jsonResponse(payload, 200, env, { 'X-SSS-Cache': 'BYPASS' });
    }

    // Store successful extraction in Cloudflare Edge Cache for 10 minutes
    if (cache && cacheKey) {
      const toCache = new Response(JSON.stringify(payload), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=600',
        },
      });
      context.waitUntil?.(cache.put(cacheKey, toCache));
    }

    return jsonResponse(payload, 200, env, { 'X-SSS-Cache': 'MISS' });
  } catch (err) {
    return jsonResponse(
      {
        error:
          err instanceof Error
            ? err.message
            : 'Failed to process media request.',
      },
      422,
      env
    );
  }
}

export {
  buildUsernameTargetUrl,
  detectPlatformFromHost,
  extractOpenGraphFallback,
  extractTikTokFromHtml,
  extractYouTubeFromHtml,
  isAllowedHostname,
  parseUserInput,
};
